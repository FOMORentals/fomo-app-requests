/**
 * The board's data, read from Slack (the requests' cards) and GitHub (specs/). Same reads as the tracker redraw:
 * the threads with activity in the last 30 days, a first-name lookup per person, one GitHub listing.
 */
import { allRequests, nameOf, type Loaded } from "./actions";
import { boardItem, onBoard, specsFrom, type BoardItem, type Spec } from "./board";
import { OWNER, samStandsIn } from "./config";
import { gh } from "./github";
import { encodeRef } from "./records";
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
