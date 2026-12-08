import { after, NextResponse } from "next/server";
import { boardAction } from "@/lib/handlers";
import { report } from "@/lib/report";
import { refreshTrackerIfChanged } from "@/lib/tracker";
import { boardKeyOk } from "../auth";

export const maxDuration = 300;

/**
 * A decision from the board: the same as pressing the Slack button, by the signed-in person (the Team Dashboard
 * passes their Google email; the bot checks they may). Answers once the decision and its effects are done.
 */
export async function POST(req: Request) {
  if (!boardKeyOk(req)) return new NextResponse("unauthorised", { status: 401 });
  const body = (await req.json().catch(() => ({}))) as { ref?: string; action?: string; text?: string; email?: string };
  try {
    const r = await boardAction(String(body.ref ?? ""), String(body.action ?? ""), String(body.text ?? "").trim(), String(body.email ?? ""));
    // The work runs before answering (no 3-second Slack limit here), so the board never says "done" when it failed
    // (rule 1; 8 Dec 2026: Done elsewhere on a grilled idea answered "Marked done." and then threw).
    if (r.after) {
      try {
        await r.after();
      } catch (err) {
        report(err, "board.action.after", { action: body.action });
        return NextResponse.json({ ok: false, message: "That didn't work. Nothing changed; Claude has the error." }, { status: 500 });
      }
    }
    after(() => refreshTrackerIfChanged());
    return NextResponse.json({ ok: r.ok, message: r.message }, { status: r.ok ? 200 : 400 });
  } catch (err) {
    report(err, "board.action", { action: body.action });
    return NextResponse.json({ ok: false, message: "That didn't work. Jamie has been told." }, { status: 500 });
  }
}
