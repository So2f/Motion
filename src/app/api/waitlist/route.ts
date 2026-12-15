import { NextResponse, type NextRequest } from "next/server";
import { getWaitlistStore } from "@/server/waitlist/store";
import { unsubscribePath } from "@/server/waitlist/links";
import {
  createRateLimiter,
  joinRequestSchema,
  joinWaitlist,
} from "@/server/waitlist/waitlist";

/**
 * POST /api/waitlist {email, source, website?}
 * 201 {status: "joined", unsubscribePath, simulated} | 200 {status: "already", simulated}
 * 400 invalid_email | 403 forbidden | 413 too_large | 415 unsupported | 429 rate_limited
 * 503 unavailable: no database, or it failed. Nothing is ever reported as saved when it was not.
 *
 * Neither the address nor the IP is logged or stored beyond the entry itself.
 */
export const dynamic = "force-dynamic";

const allow = createRateLimiter(5, 10 * 60 * 1000);
const MAX_BODY = 2048;

const reply = (body: object, status: number) =>
  NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });

export async function POST(request: NextRequest) {
  // Only this site's pages may post here.
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) {
    return reply({ error: "forbidden" }, 403);
  }
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return reply({ error: "unsupported" }, 415);
  }
  const client =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  if (!allow(client, Date.now())) {
    return reply({ error: "rate_limited" }, 429);
  }

  const text = await request.text();
  if (text.length > MAX_BODY) return reply({ error: "too_large" }, 413);
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return reply({ error: "invalid_email" }, 400);
  }
  const parsed = joinRequestSchema.safeParse(body);
  if (!parsed.success) return reply({ error: "invalid_email" }, 400);

  const store = getWaitlistStore();
  if (!store) return reply({ error: "unavailable" }, 503);
  try {
    const result = await joinWaitlist(store, parsed.data, new Date());
    if (result.status === "joined") {
      return reply(
        {
          status: "joined",
          unsubscribePath: unsubscribePath(result.unsubscribeToken),
          simulated: result.simulated,
        },
        201,
      );
    }
    // A bot that filled the hidden field gets an ordinary answer, and nothing is saved.
    return reply(
      {
        status: "already",
        simulated: result.status === "already" ? result.simulated : false,
      },
      200,
    );
  } catch {
    console.error("Waiting list: the database did not answer.");
    return reply({ error: "unavailable" }, 503);
  }
}
