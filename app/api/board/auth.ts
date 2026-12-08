import { timingSafeEqual } from "node:crypto";

/** The Team Dashboard calls the board API server to server with BOARD_API_KEY (Vercel, both projects). */
export function boardKeyOk(req: Request): boolean {
  const want = process.env.BOARD_API_KEY?.trim();
  if (!want) throw new Error("BOARD_API_KEY is not set, so the App requests board can't be served");
  const got = req.headers.get("x-board-key") ?? "";
  const a = Buffer.from(got);
  const b = Buffer.from(want);
  return a.length === b.length && timingSafeEqual(a, b);
}
