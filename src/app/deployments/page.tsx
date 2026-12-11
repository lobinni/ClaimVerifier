import { listNetworks, resolveAddress } from "@/config/registry";
import { CommandButton, CopyPill } from "@/components/CopyPill";
import { Chip, DefinitionRow, SectionHeading } from "@/components/ui";
import { absoluteTime, shortAddress } from "@/lib/format";

export const metadata = {
  title: "Deployment records — Claim Verifier",
  description: "Every network this reader can point at, and where each contract address comes from.",
};

export default function DeploymentsPage() {
  const networks = listNetworks();
  const resolved = resolveAddress();

  return (
    <div className="mx-auto max-w-[1180px] px-5 py-14 sm:px-8">
      <SectionHeading
        index="Records — deployments"
        title="Where the contract lives"
        lede="One file decides every address this project uses. Editing it, or setting a single environment variable, is the whole replacement procedure — no source file changes."
      />

      <div className="certificate grain relative mb-10 p-6 sm:p-8">
        <dl className="text-sm">
          <DefinitionRow label="Active network">{resolved.network}</DefinitionRow>
          <DefinitionRow label="Address source">
            {resolved.source === "environment"
              ? "Environment override"
              : resolved.source === "registry"
                ? "Deployment record"
                : "Nothing published yet"}
          </DefinitionRow>
          <DefinitionRow label="Address">
            <span className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-[0.82rem]">
                {resolved.address ? shortAddress(resolved.address, 12) : "not published"}
              </span>
              {resolved.address ? <CopyPill value={resolved.address} label="Copy address" /> : null}
            </span>
          </DefinitionRow>
          <DefinitionRow label="Registry file">deployments/registry.json</DefinitionRow>
          <DefinitionRow label="Environment override">
            <span className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-[0.82rem]">NEXT_PUBLIC_CLAIM_VERIFIER_ADDRESS</span>
              <CopyPill
                value="NEXT_PUBLIC_CLAIM_VERIFIER_ADDRESS"
                label="Copy name"
                mono
              />
            </span>
          </DefinitionRow>
        </dl>

        {!resolved.address ? (
          <p className="mt-5 border-l-2 border-caution bg-caution-wash px-4 py-3 text-sm leading-relaxed text-caution">
            No address is published yet. Deploy the contract, then fill in its entry in the
            deployment record — the reader picks it up on the next request.
          </p>
        ) : null}

        <div className="mt-6">
          <CommandButton
            command="node scripts/read_case.mjs --info"
            label="Copy the confirmation command"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] border-collapse text-left">
          <thead>
            <tr className="border-b-2 border-ink">
              <th className="field-label pb-2">Network</th>
              <th className="field-label pb-2">Chain</th>
              <th className="field-label pb-2">Contract address</th>
              <th className="field-label pb-2">State</th>
              <th className="field-label pb-2">Explorer</th>
              <th className="field-label pb-2">Note</th>
            </tr>
          </thead>
          <tbody>
            {networks.map((network) => {
              const claim = network.contracts.claimVerifier;
              const active = network.name === resolved.network;
              return (
                <tr
                  key={network.name}
                  className={`border-b border-rule align-top ${active ? "bg-verify-wash/60" : ""}`}
                >
                  <td className="py-3 pr-4">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-ink">{network.label}</span>
                      {active ? <Chip value="VERIFIED" /> : null}
                    </span>
                    <span className="mt-1 block font-mono text-[0.74rem] text-ink-faint">
                      {network.name}
                    </span>
                  </td>
                  <td className="py-3 pr-4 tabular text-sm text-ink-soft">
                    {network.chainId ?? "assigned at runtime"}
                  </td>
                  <td className="py-3 pr-4">
                    {claim.address ? (
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[0.78rem]">
                          {shortAddress(claim.address, 8)}
                        </span>
                        <CopyPill value={claim.address} label="Copy" />
                      </span>
                    ) : (
                      <span className="text-sm text-ink-faint">not published</span>
                    )}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`text-[0.72rem] font-semibold uppercase tracking-[0.14em] ${
                        claim.status === "deployed" ? "text-verify" : "text-ink-faint"
                      }`}
                    >
                      {claim.status === "deployed" ? "deployed" : "awaiting deployment"}
                    </span>
                    {claim.deployedAt ? (
                      <span className="mt-1 block text-[0.72rem] text-ink-faint">
                        {absoluteTime(claim.deployedAt)}
                      </span>
                    ) : null}
                  </td>
                  <td className="py-3 pr-4">
                    <a
                      href={network.explorer}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="link-underline text-sm"
                    >
                      Open explorer
                    </a>
                  </td>
                  <td className="max-w-[22rem] py-3 text-[0.8rem] leading-snug text-ink-soft">
                    {claim.notes}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <div className="border border-rule-strong bg-panel p-6">
          <span className="field-label">Replacing an address</span>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            Fill in the entry for the network you deployed to, save, and reload. For an
            ephemeral deployment, set the environment override instead so the repository stays
            clean. Both paths resolve through the same module, so the reader and the command
            line helpers can never point at different contracts.
          </p>
        </div>
        <div className="border border-rule-strong bg-panel p-6">
          <span className="field-label">Guard rails</span>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            A static check walks the application tree and fails the build if any file other than
            the registry module contains a literal address. A separate scan fails on anything
            that looks like a private key. Between them, the record stays authoritative rather
            than merely conventional.
          </p>
        </div>
      </div>
    </div>
  );
}
