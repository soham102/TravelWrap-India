import { NextResponse } from "next/server";
import { adminClient, bearer, userClient } from "@/lib/supabase/server";
import { getDestination } from "@/lib/tourism/destinations";
import { fromPlatform } from "@/lib/tourism/insights";
import { TRAVEL_CATEGORIES } from "@/lib/types";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Aggregated, consent-based platform insights for authorised admins only (ADMIN_EMAILS).
 * The SQL function returns counts over opted-in users and suppresses groups below k=5;
 * no row-level or personal data leaves the database.
 */
export async function GET(req: Request) {
  const token = bearer(req);
  if (!token) return NextResponse.json({ error: "Sign in as an admin to view platform data." }, { status: 401 });
  const { data: auth } = await userClient(token).auth.getUser(token);
  const email = auth.user?.email?.toLowerCase();
  const admins = (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  if (!email || !admins.includes(email)) return NextResponse.json({ error: "Platform data is restricted to authorised admins (ADMIN_EMAILS)." }, { status: 403 });

  const db = adminClient();
  if (!db) return NextResponse.json({ error: "SUPABASE_SERVICE_ROLE_KEY is not configured on the server." }, { status: 500 });

  const q = new URL(req.url).searchParams;
  const from = q.get("from");
  const to = q.get("to");
  const category = q.get("category");
  const dest = q.get("destination") ? getDestination(q.get("destination")!) : null;

  const { data, error } = await db.rpc("tourism_insights", {
    min_k: 5,
    from_date: from && DATE.test(from) ? from : null,
    to_date: to && DATE.test(to) ? to : null,
    p_state: q.get("state")?.slice(0, 100) || null,
    p_category: category && (TRAVEL_CATEGORIES as readonly string[]).includes(category) ? category : null,
    p_destination: dest ? (dest.aliases[0] ?? dest.name) : null,
  });
  if (error) {
    const missing = /tourism_insights|function .* does not exist|schema cache/i.test(error.message);
    return NextResponse.json(
      { error: missing ? "Run supabase/migrations/0003_discovery_insights.sql to enable platform insights." : error.message },
      { status: missing ? 501 : 500 },
    );
  }
  return NextResponse.json(fromPlatform((data ?? {}) as Record<string, unknown>), { headers: { "Cache-Control": "no-store" } });
}
