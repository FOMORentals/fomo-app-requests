/**
 * Weekly sales review in Slack (Jamie, 9 Dec 2026: Sam runs the Wednesday 11:00 bookings meeting while Jamie is away).
 * The pack (HTML + PDF) is built by the "Weekly sales review" workflow in the private questions repo
 * (FOMORentals/fomo-app-questions): every Wednesday morning on its own, or when Sam or Jamie type /sales-review here.
 * The workflow calls back here (signed, like question reports) to upload the files and DM them; the Slack token never
 * leaves this app. A failed run DMs the person who would have got the pack (rule 1).
 */
import { APPROVER_EMAIL, OWNER_EMAIL, QUESTIONS_REPO } from "./config";
import { openLabelledIssue, SALES_REVIEW_LABEL } from "./github";
import { report } from "./report";
import { dmChannel, slack, userEmail, userIdByEmail } from "./slack";

/** Who may ask for the pack and get it (it shows each bookie's numbers): Jamie and Sam. */
export const SALES_REVIEW_PEOPLE = [OWNER_EMAIL, APPROVER_EMAIL];
export const canRunSalesReview = (email: string): boolean => SALES_REVIEW_PEOPLE.includes(email.trim().toLowerCase());

const MAX_BYTES = 20 * 1024 * 1024;

type Result = { body: Record<string, unknown>; after?: () => Promise<void> };

/** `/sales-review`: opens the issue that starts the workflow; the pack arrives by DM in about 20 minutes. */
export async function handleSalesReviewCommand(p: Record<string, string>): Promise<Result> {
  if (!canRunSalesReview(await userEmail(p.user_id)))
    return { body: { response_type: "ephemeral", text: "The sales review is just for Sam and Jamie." } };
  return {
    body: { response_type: "ephemeral", text: "Building the sales review from HubSpot now. I'll DM you the pack (web page and PDF) in about 20 minutes." },
    after: async () => {
      const day = new Date().toISOString().slice(0, 10);
      await openLabelledIssue(QUESTIONS_REPO, SALES_REVIEW_LABEL, `Sales review ${day}`, `Asked for with /sales-review in Slack.\n\n<!-- sr-for: ${p.user_id} -->`).catch(async (err) => {
        report(err, "sales-review.command");
        await fetch(p.response_url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ response_type: "ephemeral", replace_original: true, text: "Sorry, I couldn't start the sales review. Jamie has been told." }),
        }).catch(() => {});
      });
    },
  };
}

export type SalesReviewCall =
  | { action: "upload"; name: string; length: number }
  | { action: "done"; to?: string; files: { id: string; title: string }[]; summary: string }
  | { action: "failed"; to?: string; reason: string; runUrl?: string };

/** The Slack user the pack goes to: the person who asked (Sam or Jamie only), else Sam. */
export async function recipient(to: string | undefined): Promise<string> {
  if (to && /^[A-Z0-9]{6,15}$/.test(to) && canRunSalesReview(await userEmail(to))) return to;
  return userIdByEmail(APPROVER_EMAIL);
}

export const clip = (s: string, n: number): string => (s.length <= n ? s : s.slice(0, n - 1) + "…");

export async function handleSalesReviewCall(c: SalesReviewCall): Promise<Response> {
  switch (c.action) {
    case "upload": {
      if (!(c.length > 0 && c.length <= MAX_BYTES) || !/\.(html|pdf)$/.test(c.name)) return Response.json({ error: "only an HTML or PDF file under 20 MB" }, { status: 400 });
      const r = await slack<{ upload_url: string; file_id: string }>("files.getUploadURLExternal", { filename: c.name, length: c.length });
      return Response.json({ url: r.upload_url, upload: r.file_id });
    }
    case "done": {
      if (!c.files?.length) return Response.json({ error: "no files" }, { status: 400 });
      const channel = await dmChannel(await recipient(c.to));
      await slack("files.completeUploadExternal", {
        files: c.files.map((f) => ({ id: f.id, title: f.title })),
        channel_id: channel,
        initial_comment: clip(String(c.summary ?? "").trim() || "Here's this week's sales review.", 3500),
      });
      return Response.json({ ok: true });
    }
    case "failed": {
      report(new Error(`Sales review failed: ${c.reason}`), "sales-review", { run: c.runUrl ?? "" });
      const channel = await dmChannel(await recipient(c.to));
      await slack("chat.postMessage", {
        channel,
        text: `Sorry, the sales review couldn't be built: ${clip(c.reason, 300)}${c.runUrl ? ` (<${c.runUrl}|details>)` : ""}. Try again with /sales-review. Jamie has been told.`,
        unfurl_links: false,
      });
      return Response.json({ ok: true });
    }
    default:
      return Response.json({ error: "unknown action" }, { status: 400 });
  }
}
