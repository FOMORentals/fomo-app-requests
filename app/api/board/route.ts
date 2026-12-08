import { NextResponse } from "next/server";
import { boardItems, recentSpecs } from "@/lib/board-data";
import { report } from "@/lib/report";
import { boardKeyOk } from "./auth";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

/** Every request on the board, by stage, plus recent specs (Jamie, 8 Dec 2026). Read only. */
export async function GET(req: Request) {
  if (!boardKeyOk(req)) return new NextResponse("unauthorised", { status: 401 });
  try {
    const now = Date.now();
    const [items, specs] = await Promise.all([boardItems(now), recentSpecs(now)]);
    return NextResponse.json({ items, specs, at: now });
  } catch (err) {
    report(err, "board.read");
    return NextResponse.json({ error: "The board couldn't be read. Jamie has been told." }, { status: 500 });
  }
}
