import assert from "node:assert/strict";
import { test } from "node:test";
import { actionsOf, boardItem, columnOf, digestText, oneLine, onBoard, plainSlack, specsFrom } from "./board";
import { newCard, type Card, type Stage } from "./records";
import { isDigestSlot } from "./time";

const NOW = Date.parse("2026-12-08T06:07:00Z");
const DAY = 24 * 60 * 60_000;
const summary = {
  title: "Client portal: new invoices show straight away",
  now: "New invoices take up to 30 minutes to show on the portal. Pay now is missing meanwhile.",
  should: "Show at once.",
  who: "Clients.",
  done: "Raise one and see it.",
  plan: "The portal re-reads a client's invoices as soon as Rentman raises one. Nothing else changes.",
};

function card(stage: Stage, extra: Partial<Card> = {}): Card {
  return { ...newCard("U1"), stage, ...extra };
}
function item(c: Card, o: { lastAt?: number; first?: string } = {}) {
  return boardItem({ ref: "C1|1.1", card: c, firstText: o.first ?? "please fix the invoices", who: "Sam", askedAt: NOW - DAY, lastAt: o.lastAt ?? NOW - DAY, threadUrl: "https://x/p1" });
}

test("one line is the first sentence, clipped", () => {
  assert.equal(oneLine(summary.now), "New invoices take up to 30 minutes to show on the portal.");
  assert.equal(oneLine("no full stop here"), "no full stop here");
  assert.ok(oneLine("word ".repeat(60), 40).length <= 40);
  assert.equal(oneLine(""), "");
});

test("each request sits in the column of whoever it's waiting on", () => {
  assert.equal(columnOf(card("proposal")), "jamie");
  assert.equal(columnOf(card("handed")), "jamie");
  assert.equal(columnOf(card("approval", { approver: "jamie" })), "jamie");
  assert.equal(columnOf(card("approval", { approver: "sam" })), "sam");
  assert.equal(columnOf(card("gate")), "sam");
  assert.equal(columnOf(card("failed", { approver: "sam" })), "sam");
  assert.equal(columnOf(card("failed", { approver: "jamie" })), "jamie");
  assert.equal(columnOf(card("grilling")), "team");
  assert.equal(columnOf(card("building")), "building");
  assert.equal(columnOf(card("deploying")), "building");
  assert.equal(columnOf(card("live")), "done");
});

test("the board offers the same buttons as Slack", () => {
  assert.deepEqual(actionsOf(card("proposal")), ["build_it", "not_now", "decline", "done_elsewhere"]);
  assert.deepEqual(actionsOf(card("approval")), ["approve", "changes", "reject"]);
  assert.deepEqual(actionsOf(card("failed")), ["retry", "drop", "done_elsewhere"]);
  assert.deepEqual(actionsOf(card("handed")), ["done_elsewhere"]);
  assert.deepEqual(actionsOf(card("live")), []);
});

test("cards waiting on the team can be cleared; nothing else can", () => {
  for (const s of ["grilling", "confirm", "reframe"] as const) assert.deepEqual(actionsOf(card(s)), ["clear"]);
  assert.deepEqual(actionsOf(card("explained", { verdict: "unsure" })), ["clear"]);
  assert.deepEqual(actionsOf(card("explained", { verdict: "broken" })), []);
  assert.deepEqual(actionsOf(card("gate")), ["gate_grill", "gate_small", "gate_park"]);
});

test("a card is short: title, one-line problem and change", () => {
  const i = item(card("proposal", { summary, tier: "bigger", reasons: "touches Pay now", app: "portal", pendingSince: NOW - 3600_000 }));
  assert.equal(i.title, summary.title);
  assert.equal(i.problem, "New invoices take up to 30 minutes to show on the portal.");
  assert.equal(i.change, "The portal re-reads a client's invoices as soon as Rentman raises one.");
  assert.equal(i.appName, "Client portal");
  assert.equal(i.why, "touches Pay now");
  assert.equal(i.status, "Proposal for Jamie");
  assert.equal(i.waitingSince, NOW - 3600_000);
  const q = item(card("explained", { verdict: "broken" }), { first: "? why is the pill red" });
  assert.equal(q.question, true);
  assert.equal(q.problem, "why is the pill red");
  assert.equal(q.change, "");
});

test("finished requests leave the board after 14 days", () => {
  assert.equal(onBoard(item(card("live"), { lastAt: NOW - 13 * DAY }), NOW), true);
  assert.equal(onBoard(item(card("live"), { lastAt: NOW - 15 * DAY }), NOW), false);
  assert.equal(onBoard(item(card("proposal"), { lastAt: NOW - 25 * DAY }), NOW), true);
});

test("specs are read from their file names, newest first", () => {
  const s = specsFrom(
    [
      { name: "2026-12-03-m-d-board-on-the-inventory-dashboard.md", html_url: "u1" },
      { name: "2026-11-20-old-one.md", html_url: "u2" },
      { name: "2026-12-05-stock-take-2.md", html_url: "u3" },
      { name: "README.md", html_url: "u4" },
    ],
    "2026-11-24",
  );
  assert.deepEqual(s.map((x) => x.title), ["Stock take", "M d board on the inventory dashboard"]);
});

test("the morning message is one line per heading, and nothing when nothing happened", () => {
  const since = NOW - DAY;
  const items = [
    item(card("proposal", { summary }), { lastAt: NOW - 2 * DAY }),
    item(card("live", { summary: { ...summary, title: "Pay now after a new invoice" } }), { lastAt: NOW - 3600_000 }),
    item(card("explained", { verdict: "broken" }), { lastAt: NOW - 3600_000, first: "? kit prep turnaround" }),
    item(card("live", { summary: { ...summary, title: "Old" } }), { lastAt: NOW - 3 * DAY }),
  ];
  const text = digestText(items, [{ title: "M&D board", date: "2026-12-07", url: "u" }], since, "https://board");
  assert.equal(
    text,
    [
      "☀️ *App requests* · <https://board|Open the board>",
      `*Needs you (1):* ${summary.title}`,
      "*Live (1):* Pay now after a new invoice",
      "*Found broken (1):* ? kit prep turnaround (Sam)",
      "*New specs (1):* M&D board",
    ].join("\n"),
  );
  assert.equal(digestText([item(card("live"), { lastAt: NOW - 3 * DAY })], [], since, "https://board"), "");
});

test("the morning message goes at 08:00 Cape Town on working days", () => {
  assert.equal(isDigestSlot(Date.parse("2026-12-08T06:07:00Z")), true); // Tue 06:07 London
  assert.equal(isDigestSlot(Date.parse("2026-12-08T06:22:00Z")), false);
  assert.equal(isDigestSlot(Date.parse("2026-12-12T06:07:00Z")), false); // Saturday
});

test("while Sam stands in, Jamie's cards show under Needs Sam and his morning message counts them", () => {
  assert.equal(columnOf(card("proposal"), true), "sam");
  assert.equal(columnOf(card("approval", { approver: "jamie" }), true), "sam");
  assert.equal(columnOf(card("grilling"), true), "team");
});

test("Sam's Grill it / Keep it small / Park are on the board", () => {
  assert.deepEqual(actionsOf(card("gate")), ["gate_grill", "gate_small", "gate_park"]);
});

test("Slack markup reads as plain words in the pop-up", () => {
  const names = new Map([["U1", "Rosie"]]);
  assert.equal(plainSlack("<@U1|Rosie Femminile> hi &amp; <https://x.co/a|the link> <https://y.co>", names), "@Rosie hi & the link (https://x.co/a) https://y.co");
  assert.equal(plainSlack("<@U9> see <#C1|app-requests> <!here>", names), "@someone see #app-requests @here");
});
