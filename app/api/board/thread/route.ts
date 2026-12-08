import { NextResponse } from "next/server";
import { boardThread } from "@/lib/board-data";
import { report } from "@/lib/report";
import { boardKeyOk } from "../auth";

export const dynamic = "force-dynamic";

/** One request's conversation, for the board's pop-up (Jamie, 8 Dec 2026). Read only, one Slack read. */
export async function GET(req: Request) {
  if (!boardKeyOk(req)) return new NextResponse("unauthorised", { status: 401 });
  const ref = new URL(req.url).searchParams.get("ref") ?? "";
  try {
    const messages = await boardThread(ref);
    if (!messages) return NextResponse.json({ error: "That request wasn't found." }, { status: 404 });
    return NextResponse.json({ messages });
  } catch (err) {
    report(err, "board.thread");
    return NextResponse.json({ error: "The conversation couldn't be read. Claude has the error." }, { status: 500 });
  }
}
