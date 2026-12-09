import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { report } from "@/lib/report";
import { handleSalesReviewCall, type SalesReviewCall } from "@/lib/sales-review";

// The "Weekly sales review" workflow (FOMORentals/fomo-app-questions) calls here to upload the pack and DM it (Jamie,
// 9 Dec 2026). Signed with QUESTION_CALLBACK_SECRET, the same secret as App question reports from that repo.
export const maxDuration = 60;

function signed(raw: string, sig: string | null): boolean {
  const secret = process.env.QUESTION_CALLBACK_SECRET?.trim();
  if (!secret) throw new Error("QUESTION_CALLBACK_SECRET is not set");
  if (!sig) return false;
  const want = Buffer.from("sha256=" + createHmac("sha256", secret).update(raw).digest("hex"));
  const got = Buffer.from(sig);
  return want.length === got.length && timingSafeEqual(want, got);
}

export async function POST(req: Request) {
  const raw = await req.text();
  if (!signed(raw, req.headers.get("x-signature"))) return new NextResponse("bad signature", { status: 401 });
  let c: SalesReviewCall;
  try {
    c = JSON.parse(raw);
  } catch {
    return new NextResponse("not JSON", { status: 400 });
  }
  try {
    return await handleSalesReviewCall(c);
  } catch (err) {
    report(err, "sales-review.callback", { action: c.action });
    return NextResponse.json({ error: String(err) }, { status: 502 });
  }
}
