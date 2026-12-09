/**
 * Weekly sales review in Slack (Jamie, 9 Dec 2026: Sam runs the Wednesday 11:00 bookings meeting while Jamie is away).
 * The pack (HTML + PDF) is built by the "Weekly sales review" workflow in the private questions repo
 * (FOMORentals/fomo-app-questions): every Wednesday morning on its own, or when Sam or Jamie type /sales-review here.
 * The workflow calls back here (signed, like question reports) to upload the files and DM them; the Slack token never
 * leaves this app. A failed run DMs the person who would have got the pack (rule 1).
 */
import { APPROVER_EMAIL, OWNER_EMAIL, QUESTIONS_REPO } from "./config";
import { fileNow, openLabelledIssue, SALES_REVIEW_LABEL } from "./github";
import { report } from "./report";
import { dmChannel, slack, userEmail, userIdByEmail } from "./slack";

/** Who may ask for the pack and get it (it shows each bookie's numbers): Jamie and Sam. */
export const SALES_REVIEW_PEOPLE = [OWNER_EMAIL, APPROVER_EMAIL];
export const canRunSalesReview = (email: string): boolean => SALES_REVIEW_PEOPLE.includes(email.trim().toLowerCase());

const MAX_BYTES = 20 * 1024 * 1024;

type Result = { body: Record<string, unknown>; after?: () => Promise<void> };

const DAY = 86_400_000;
const isoDay = (ms: number): string => new Date(ms).toISOString().slice(0, 10);
export const MAX_SPAN_DAYS = 120;
export const DATES_CALLBACK = "sr_dates";

/**
 * The day of the last Wednesday pack (its ledger's cutoff), or null. Read with a 1.5 s limit, because the form must
 * open within 3 seconds of the command; without it the form starts 7 days back.
 */
export async function lastPackDay(): Promise<string | null> {
  const read = fileNow(QUESTIONS_REPO, "sales-review/last_run.json").then((t) => {
    const c = t ? (JSON.parse(t) as { cutoff?: string }).cutoff : undefined;
    return c && /^\d{4}-\d{2}-\d{2}/.test(c) ? c.slice(0, 10) : null;
  });
  const timeout = new Promise<null>((ok) => setTimeout(() => ok(null), 1500));
  return Promise.race([read, timeout]).catch(() => null);
}

/** The form: start and end date. Starts at the last Wednesday pack, else 7 days back, and ends today (Jamie, 9 Dec 2026). */
export function datesModal(now = Date.now(), lastPack: string | null = null): Record<string, unknown> {
  const picker = (block: string, label: string, initial: string) => ({
    type: "input",
    block_id: block,
    label: { type: "plain_text", text: label },
    element: { type: "datepicker", action_id: "d", initial_date: initial },
  });
  return {
    type: "modal",
    callback_id: DATES_CALLBACK,
    title: { type: "plain_text", text: "Sales review" },
    submit: { type: "plain_text", text: "Build it" },
    close: { type: "plain_text", text: "Cancel" },
    blocks: [
      { type: "section", text: { type: "mrkdwn", text: `Which deals should it cover? Deals closed from the start date to the end date, both included.${lastPack ? " It starts where the last Wednesday pack stopped." : ""} The pack arrives in your DM in about 25 minutes.` } },
      picker("from", "Start date", lastPack && lastPack <= isoDay(now) ? lastPack : isoDay(now - 7 * DAY)),
      picker("to", "End date", isoDay(now)),
    ],
  };
}

/** Checks the two dates. Returns Slack's per-field errors, or the range. Pure. */
export function checkDates(from: string | undefined, to: string | undefined, now = Date.now()): { errors: Record<string, string> } | { from: string; to: string } {
  const ok = (d?: string) => !!d && /^\d{4}-\d{2}-\d{2}$/.test(d);
  if (!ok(from)) return { errors: { from: "Pick a start date." } };
  if (!ok(to)) return { errors: { to: "Pick an end date." } };
  if (to! > isoDay(now)) return { errors: { to: "The end date can't be in the future." } };
  if (from! > to!) return { errors: { from: "The start date must be on or before the end date." } };
  const span = (Date.parse(to!) - Date.parse(from!)) / DAY + 1;
  if (span > MAX_SPAN_DAYS) return { errors: { from: `At most ${MAX_SPAN_DAYS} days at a time.` } };
  return { from: from!, to: to! };
}

/** `/sales-review`: opens the dates form (it must open within 3 seconds of the command). */
export async function handleSalesReviewCommand(p: Record<string, string>): Promise<Result> {
  if (!canRunSalesReview(await userEmail(p.user_id)))
    return { body: { response_type: "ephemeral", text: "The sales review is just for Sam and Jamie." } };
  await slack("views.open", { trigger_id: p.trigger_id, view: datesModal(Date.now(), await lastPackDay()) });
  return { body: {} };
}

export const isSalesReviewForm = (p: { type?: string; view?: { callback_id?: string } }): boolean => p?.type === "view_submission" && p.view?.callback_id === DATES_CALLBACK;

/** The form was sent: check the dates, then open the issue that starts the workflow. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function handleSalesReviewForm(p: any): Promise<Result | Record<string, unknown>> {
  const user: string = p.user?.id;
  if (!canRunSalesReview(await userEmail(user))) return { response_action: "errors", errors: { from: "The sales review is just for Sam and Jamie." } };
  const v = p.view?.state?.values ?? {};
  const r = checkDates(v.from?.d?.selected_date, v.to?.d?.selected_date);
  if ("errors" in r) return { response_action: "errors", errors: r.errors };
  return {
    after: async () => {
      const channel = await dmChannel(user);
      try {
        await openLabelledIssue(QUESTIONS_REPO, SALES_REVIEW_LABEL, `Sales review ${r.from} to ${r.to}`, `Asked for with /sales-review in Slack.\n\n<!-- sr-for: ${user} -->\n<!-- sr-from: ${r.from} -->\n<!-- sr-to: ${r.to} -->`);
        await slack("chat.postMessage", { channel, text: `Building the sales review for ${r.from} to ${r.to} from HubSpot. It will be here in about 25 minutes.` });
      } catch (err) {
        report(err, "sales-review.form");
        await slack("chat.postMessage", { channel, text: "Sorry, I couldn't start the sales review. Jamie has been told." }).catch(() => {});
      }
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
