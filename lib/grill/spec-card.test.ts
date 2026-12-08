import { test } from "node:test";
import assert from "node:assert/strict";
import { newCard } from "../records";
import { actionsOf, boardItem } from "../board";
import { appFromSpec, specProposal } from "./spec-card";

const spec = { title: "M&D board: quicker to move on", apps: "Inventory dashboard", started_as: "Nine changes to the M&D board", ended_as: "Stage bubbles, one Close, Resolved per item" };

test("a finished spec becomes a proposal with Build it, carrying the spec", () => {
  const c = specProposal(newCard("U1"), spec, "specs/2026-12-08-md-board.md", 1000);
  assert.equal(c.stage, "proposal");
  assert.equal(c.app, "inventory");
  assert.equal(c.approver, "jamie");
  assert.equal(c.pendingSince, 1000);
  assert.deepEqual(actionsOf(c), ["build_it", "not_now", "decline", "done_elsewhere"]);
  const item = boardItem({ ref: "r", card: c, firstText: "", who: "Will", askedAt: 0, lastAt: 0, threadUrl: "" });
  assert.equal(item.column, "jamie");
  assert.equal(item.title, spec.title);
  assert.equal(item.specUrl, "https://github.com/FOMORentals/fomo-app-requests/blob/main/specs/2026-12-08-md-board.md");
});

test("a team member's grill keeps the app it was asked about", () => {
  const c = specProposal({ ...newCard("U1"), app: "dashboard", stage: "grill" }, { ...spec, apps: "Inventory dashboard and Team Dashboard" }, "specs/x.md", 1);
  assert.equal(c.app, "dashboard");
});

test("the app comes from the spec only when it names exactly one we build", () => {
  assert.equal(appFromSpec("Team Dashboard"), "dashboard");
  assert.equal(appFromSpec("Team Dashboard and Client portal"), "");
  assert.equal(appFromSpec("Status dashboard"), "");
  assert.equal(appFromSpec("something new"), "");
});
