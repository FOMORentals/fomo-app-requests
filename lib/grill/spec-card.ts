/**
 * A finished grill's spec as a proposal on the board (Jamie, 8 Dec 2026: "merge into the flow"): Build it, Not now
 * or Decline, like any bigger change. The build reads the whole spec from specs/ (lib/actions.ts startBuild). Pure.
 */
import { APPS } from "../config";
import type { Card } from "../records";

/** The app the spec names, by the names the team uses; "" when it names none we build, or more than one. */
export function appFromSpec(apps: string): string {
  const said = apps.toLowerCase();
  const hits = APPS.filter((a) => a.mode !== "not_offered" && said.includes(a.name.toLowerCase()));
  return hits.length === 1 ? hits[0].key : "";
}

export function specProposal(c: Card, spec: { title: string; apps: string; started_as: string; ended_as: string }, path: string, now: number): Card {
  c.app = c.app || appFromSpec(spec.apps);
  c.stage = "proposal";
  c.tier = "bigger";
  c.reasons = "Grilled in full; the spec says what to build.";
  c.approver = "jamie";
  c.pendingSince = now;
  c.reminded = false;
  c.askedAt = 0;
  c.note = "";
  c.specPath = path;
  c.summary = { title: spec.title.slice(0, 120), now: spec.started_as, should: spec.ended_as, who: "", done: "", plan: spec.ended_as };
  return c;
}
