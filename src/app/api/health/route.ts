import { getDb, databaseConfigured } from "@/db";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  let database: "connected" | "unavailable" | "not configured" = "not configured";

  if (databaseConfigured()) {
    try {
      await getDb().execute(sql`select 1`);
      database = "connected";
    } catch {
      database = "unavailable";
    }
  }

  return Response.json({ ok: true, database });
}
