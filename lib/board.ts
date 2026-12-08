/**
 * The App requests board (Jamie, 8 Dec 2026): Jamie and Sam see every request by stage on a Team Dashboard tab and
 * decide there, instead of in Slack DMs. This file is the shape the board reads (pure, tested) and the morning digest
 * that replaced Jamie's one-by-one DMs. The board fetches it through /api/board with BOARD_API_KEY; decisions come
 * back through /api/board/action (lib/handlers.ts `boardAction`), which runs the same code as the Slack buttons.
 */
import { appByKey } from "./config";
import { isQuestion, type Card } from "./records";
import { DONE_DAYS, groupOf, statusOf, titleOf } from "./tracker";

const DAY = 24 * 60 * 60_000;

export type Column = "team" | "jamie" | "sam" | "building" | "done";

export type BoardAction = "build_it" | "not_now" | "decline" | "approve" | "changes" | "reject" | "retry" | "drop" | "done_elsewhere" | "gate_grill" | "gate_small" | "gate_park" | "clear";

/** Actions that need a few words from the person (the Slack buttons open a form for these). */
export const NEEDS_TEXT: BoardAction[] = ["decline", "changes", "reject"];

export type BoardItem = {
  ref: string; // channel and thread, as the Slack buttons carry it
  column: Column;
  stage: Card["stage"];
  status: string; // plain words, no emoji
  title: string;
  problem: string; // one line
  change: string; // one line
  question: boolean;
  appName: string;
  who: string; // first name of the person who asked
  askedAt: number;
  lastAt: number;
  waitingSince: number; // when it started waiting on Jamie or Sam (ms), 0 if not
  approver: "" | "jamie" | "sam";
  found: "" | "as_designed" | "broken" | "should_change" | "unsure";
  why: string; // why it's Jamie's (a proposal's reasons, or a failed build's note)
  needs: string; // what only a person can supply, still missing
  detail: { now: string; should: string; who: string; done: string; plan: string } | null;
  threadUrl: string;
  prUrl: string;
  previewUrl: string;
  actions: BoardAction[];
  specUrl: string; // a grilled idea's spec (Jamie, 8 Dec 2026)
};

export type Spec = { title: string; date: string; url: string };

/** The first sentence, at most `max` characters. Pure. */
export function oneLine(text: string, max = 140): string {
  const t = (text ?? "").replace(/\s+/g, " ").trim();
  if (!t) return "";
  const first = t.match(/^.+?[.!?](?=\s|$)/)?.[0] ?? t;
  return first.length > max ? first.slice(0, max - 1).replace(/\s+\S*$/, "") + "…" : first;
}

/** Which column a request sits in. Pure. */
export function columnOf(c: Card, samStandsIn = false): Column {
  const col = baseColumn(c);
  return samStandsIn && col === "jamie" ? "sam" : col; // Sam covers while Jamie is away (Jamie, 8 Dec 2026)
}

function baseColumn(c: Card): Column {
  const g = groupOf(c);
  if (g === "requester") return "team";
  if (g === "bot") return "building";
  if (g === "failed") return c.approver === "sam" ? "sam" : "jamie";
  if (g === "done" && c.stage === "explained" && c.verdict === "unsure") return "team";
  return g;
}

/** The buttons the board shows for a request. Who may press them is checked again when they are pressed. Pure. */
export function actionsOf(c: Card): BoardAction[] {
  const a: BoardAction[] = [];
  if (c.stage === "gate") a.push("gate_grill", "gate_small", "gate_park");
  if (c.stage === "proposal") a.push("build_it", "not_now", "decline");
  if (c.stage === "approval") a.push("approve", "changes", "reject");
  if (c.stage === "failed") a.push("retry", "drop");
  if (c.stage === "handed" || c.stage === "proposal" || c.stage === "failed") a.push("done_elsewhere");
  if (canClear(c)) a.push("clear");
  return a;
}

/** Waiting on the team (stuck questions, quiet requesters, "couldn't tell" answers): Jamie or Sam can clear it off the board (Jamie, 8 Dec 2026). Pure. */
export function canClear(c: Card): boolean {
  return baseColumn(c) === "team";
}

/** One board card. Pure, tested. */
export function boardItem(o: { ref: string; card: Card; firstText: string; who: string; askedAt: number; lastAt: number; threadUrl: string; samStandsIn?: boolean }): BoardItem {
  const c = o.card;
  const s = c.summary;
  const question = isQuestion(c) && !s;
  const missing = (c.needs ?? []).filter((n) => !n.value?.trim()).map((n) => n.what);
  return {
    ref: o.ref,
    column: columnOf(c, o.samStandsIn),
    stage: c.stage,
    status: statusOf(c).replace(/^:[a-z_]+:\s*/, ""),
    title: titleOf(c, o.firstText),
    problem: s ? oneLine(s.now) : oneLine(o.firstText.replace(/^\?\s*/, ""), 160),
    change: s ? oneLine(s.plan) : "",
    question,
    appName: appByKey(c.app)?.name ?? "",
    who: o.who,
    askedAt: o.askedAt,
    lastAt: o.lastAt,
    waitingSince: c.stage === "proposal" || c.stage === "approval" ? c.pendingSince : 0,
    approver: c.approver,
    found: c.verdict,
    why: c.stage === "failed" ? c.note : c.stage === "proposal" ? c.reasons : c.stage === "handed" ? c.note : "",
    needs: missing.join("; "),
    detail: s ? { now: s.now, should: s.should, who: s.who, done: s.done, plan: s.plan } : null,
    threadUrl: o.threadUrl,
    prUrl: c.prUrl,
    previewUrl: c.preview,
    actions: actionsOf(c),
    specUrl: c.specPath ? `https://github.com/FOMORentals/fomo-app-requests/blob/main/${c.specPath}` : "",
  };
}

/** Finished requests stay on the board for DONE_DAYS after their last activity, like the tracker. Pure. */
export function onBoard(item: BoardItem, now: number): boolean {
  return item.column !== "done" || now - item.lastAt < DONE_DAYS * DAY;
}

/** Specs saved in specs/ as YYYY-MM-DD-slug.md, newest first. Pure. */
export function specsFrom(files: { name: string; html_url: string }[], sinceDate: string): Spec[] {
  return files
    .map((f) => {
      const m = f.name.match(/^(\d{4}-\d{2}-\d{2})-(.+?)(-\d+)?\.md$/);
      if (!m) return null;
      const words = m[2].replace(/-/g, " ");
      return { date: m[1], title: words.charAt(0).toUpperCase() + words.slice(1), url: f.html_url };
    })
    .filter((s): s is Spec => !!s && s.date >= sinceDate)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

/**
 * Jamie's morning message (08:00 his time, working days), instead of a DM per proposal, finished build, finding and
 * spec. One line per heading, a link to the board. Empty when there's nothing to say. Pure, tested.
 */
export function digestText(items: BoardItem[], specs: Spec[], since: number, boardUrl: string, forColumn: Column = "jamie"): string {
  const list = (xs: string[]) => (xs.length > 4 ? `${xs.slice(0, 4).join(" · ")} and ${xs.length - 4} more` : xs.join(" · "));
  const mine = items.filter((i) => i.column === forColumn);
  const live = items.filter((i) => i.stage === "live" && i.lastAt >= since);
  const broken = items.filter((i) => i.found === "broken" && i.lastAt >= since);
  const newSpecs = specs.filter((s) => Date.parse(s.date) >= since - DAY);
  const lines: string[] = [];
  if (mine.length) lines.push(`*Needs you (${mine.length}):* ${list(mine.map((i) => i.title))}`);
  if (live.length) lines.push(`*Live (${live.length}):* ${list(live.map((i) => i.title))}`);
  if (broken.length) lines.push(`*Found broken (${broken.length}):* ${list(broken.map((i) => `${i.title} (${i.who})`))}`);
  if (newSpecs.length) lines.push(`*New specs (${newSpecs.length}):* ${list(newSpecs.map((s) => s.title))}`);
  if (!lines.length) return "";
  return [`☀️ *App requests* · <${boardUrl}|Open the board>`, ...lines].join("\n");
}

export type ThreadMessage = { who: string; bot: boolean; text: string; at: number };

/** Slack's markup as plain words for the board's conversation pop-up: mentions, links, entities. Pure, tested. */
export function plainSlack(text: string, names: Map<string, string>): string {
  return text
    .replace(/<@([A-Z0-9]+)(?:\|([^>]+))?>/g, (_, id: string, label?: string) => `@${names.get(id) ?? label ?? "someone"}`)
    .replace(/<#[A-Z0-9]+\|([^>]*)>/g, "#$1")
    .replace(/<!(here|channel|everyone)>/g, "@$1")
    .replace(/<(https?:[^|>]+)\|([^>]+)>/g, "$2 ($1)")
    .replace(/<(https?:[^>]+)>/g, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .trim();
}
