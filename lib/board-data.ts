/**
 * The board's data, read from Slack (the requests' cards) and GitHub (specs/). Same reads as the tracker redraw:
 * the threads with activity in the last 30 days, a first-name lookup per person, one GitHub listing.
 */
import { allRequests, botId, load, nameOf, type Loaded } from "./actions";
import { boardItem, onBoard, plainSlack, specsFrom, type BoardItem, type Spec, type ThreadMessage } from "./board";
import { OWNER, samStandsIn } from "./config";
import { gh } from "./github";
import { decodeRef, encodeRef } from "./records";
import { appMessageLink, channel as requestsChannel } from "./slack";
import { isDeleted } from "./tracker";
import { londonDate } from "./time";

const DAY = 24 * 60 * 60_000;

export async function boardItems(now: number, all?: Loaded[]): Promise<BoardItem[]> {
  const ch = requestsChannel();
  const requests = all ?? (await allRequests(ch, now));
  const names = new Map<string, string>();
  const out: BoardItem[] = [];
  for (const l of requests) {
    const first = l.messages.find((m) => m.ts === l.thread);
    if (isDeleted(first)) continue;
    if (!names.has(l.card.requester)) names.set(l.card.requester, await nameOf(l.card.requester));
    const item = boardItem({
      ref: encodeRef(l),
      card: l.card,
      firstText: first?.text ?? "",
      who: names.get(l.card.requester) ?? "someone",
      askedAt: Number(l.thread) * 1000,
      lastAt: l.messages.reduce((t, m) => Math.max(t, Number(m.ts) * 1000), Number(l.thread) * 1000),
      threadUrl: await appMessageLink(ch, l.thread),
      samStandsIn: samStandsIn(now),
    });
    if (onBoard(item, now)) out.push(item);
  }
  return out.sort((a, b) => b.lastAt - a.lastAt);
}

/** Specs from grills in the last 14 days (fomo-app-requests specs/). */
export async function recentSpecs(now: number): Promise<Spec[]> {
  const res = await gh(`/repos/${OWNER}/fomo-app-requests/contents/specs`, { allow404: true });
  if (res.status === 404) return [];
  const files = (await res.json()) as { name: string; html_url: string }[];
  return specsFrom(files, londonDate(now - 14 * DAY));
}

/**
 * One request's conversation for the board's pop-up (Jamie, 8 Dec 2026): people and this bot, oldest first, without
 * the status card or other bots. One Slack read, only when a card is opened. Null when the request isn't found.
 */
export async function boardThread(refValue: string): Promise<ThreadMessage[] | null> {
  const ref = decodeRef(refValue);
  if (!ref) return null;
  const l = await load(ref.channel, ref.thread);
  if (!l) return null;
  const me = await botId();
  const names = new Map<string, string>();
  const ids = new Set<string>();
  for (const m of l.messages) {
    if (m.user) ids.add(m.user);
    for (const x of (m.text ?? "").matchAll(/<@([A-Z0-9]+)/g)) ids.add(x[1]);
  }
  for (const id of ids) names.set(id, await nameOf(id));
  const out: ThreadMessage[] = [];
  for (const m of l.messages) {
    if (m.ts === l.cardTs) continue;
    const bot = Boolean(m.bot_id);
    if (bot && m.bot_id !== me) continue;
    const files = (m.files ?? []).map((f) => `[${f.name ?? "a file"}]`).join(" ");
    const text = [plainSlack(m.text ?? "", names), files].filter(Boolean).join("\n");
    if (!text) continue;
    out.push({ who: bot ? "App requests bot" : (names.get(m.user ?? "") ?? "someone"), bot, text, at: Number(m.ts) * 1000 });
  }
  return out;
}
