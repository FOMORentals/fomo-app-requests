import { after, NextResponse } from "next/server";
import { handleGrillCommand } from "@/lib/grill/handlers";
import { handleCommand } from "@/lib/listings/handlers";
import { report } from "@/lib/report";
import { handleSalesReviewCommand } from "@/lib/sales-review";
import { verifySlackSignature } from "@/lib/slack";

// `/list-kit` (website listings) and `/grill` (Sam's grill), Jamie 23 Nov 2026; `/sales-review` (the weekly sales
// review pack, Sam and Jamie), Jamie 9 Dec 2026. Slack wants an answer within 3 seconds;
// the slow part (Rentman, or Claude) runs afterwards.
export const maxDuration = 300;

export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifySlackSignature(raw, req.headers.get("x-slack-request-timestamp"), req.headers.get("x-slack-signature")))
    return new NextResponse("bad signature", { status: 401 });
  const p = Object.fromEntries(new URLSearchParams(raw));
  try {
    const commands: Record<string, (p: Record<string, string>) => Promise<{ body?: unknown; after?: () => Promise<void> }>> = { "/list-kit": handleCommand, "/grill": handleGrillCommand, "/sales-review": handleSalesReviewCommand };
    const run = commands[p.command];
    if (!run) return NextResponse.json({ response_type: "ephemeral", text: "I don't know that command." });
    const r = await run(p);
    if (r.after) {
      const work = r.after;
      after(() => work().catch((err) => report(err, "slack.command", { command: p.command })));
    }
    return NextResponse.json(r.body ?? {});
  } catch (err) {
    report(err, "slack.command", { command: p.command });
    return NextResponse.json({ response_type: "ephemeral", text: "Sorry, that didn't work. Jamie has been told." });
  }
}
