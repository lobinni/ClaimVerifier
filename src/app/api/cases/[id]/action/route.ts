import { resolveAddress } from "@/config/registry";
import { databaseConfigured } from "@/db";
import { humanMessage } from "@/lib/claims/messages";
import { sendWrite } from "@/lib/chain/writes";
import { appendEvent, getClaim, updateClaim } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

const ACTIONS = new Set(["register", "verify", "revoke"]);

export async function POST(request: Request, { params }: Params) {
  const { id } = await params;
  const caseId = decodeURIComponent(id).trim();

  let body: { action?: string; note?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, message: "The request was not readable." }, { status: 400 });
  }

  const action = (body.action ?? "").trim();
  if (!ACTIONS.has(action)) {
    return Response.json(
      { ok: false, message: "That action is not supported." },
      { status: 400 },
    );
  }

  const resolved = resolveAddress();
  if (!resolved.address) {
    return Response.json(
      { ok: false, code: "ADDRESS_NOT_CONFIGURED", message: humanMessage("ADDRESS_NOT_CONFIGURED") },
      { status: 503 },
    );
  }

  const local = await getClaim(caseId).catch(() => null);
  if (!local) {
    const code = databaseConfigured() ? "CASE_NOT_FOUND" : "DATABASE_MISSING";
    return Response.json(
      { ok: false, code, message: humanMessage(code) },
      { status: databaseConfigured() ? 404 : 503 },
    );
  }

  let functionName = "";
  let args: unknown[] = [];
  let nextStatus = local.status;

  if (action === "register") {
    functionName = "register_case";
    args = [local.caseId, local.claim, local.sources];
    nextStatus = "REGISTERED";
  } else if (action === "verify") {
    functionName = "verify_case";
    args = [local.caseId];
    nextStatus = "PENDING";
  } else {
    functionName = "revoke_verdict";
    args = [local.caseId, (body.note ?? "revoked at the desk").slice(0, 200)];
    nextStatus = "REVOKED";
  }

  try {
    const receipt = await sendWrite(functionName, args);
    await updateClaim(caseId, {
      status: nextStatus,
      txHash: receipt.transactionHash,
      network: receipt.network,
    });
    await appendEvent({
      caseId,
      kind:
        action === "register"
          ? "REGISTERED"
          : action === "verify"
            ? "VERIFY_REQUESTED"
            : "REVOKED",
      detail: { network: receipt.network },
      txHash: receipt.transactionHash,
    });

    return Response.json({
      ok: true,
      status: nextStatus,
      transactionHash: receipt.transactionHash,
      message:
        action === "register"
          ? "Registration sent. The contract will confirm it shortly."
          : action === "verify"
            ? "Verification sent. Validators are reading the listed pages now."
            : "Revocation sent. The owner's decision will be recorded shortly.",
    });
  } catch (error) {
    const code = (error as { code?: string }).code;
    return Response.json(
      {
        ok: false,
        code: code ?? "UNKNOWN",
        message: code ? humanMessage(code) : (error as Error).message,
      },
      { status: 503 },
    );
  }
}
