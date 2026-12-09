import { test } from "node:test";
import assert from "node:assert/strict";
import { canRunSalesReview, checkDates, clip, datesModal } from "./sales-review";

test("only Sam and Jamie get the sales review (it shows each bookie's numbers)", () => {
  assert.equal(canRunSalesReview("sam@fomorentals.co.uk"), true);
  assert.equal(canRunSalesReview("Jamie@fomorentals.co.uk "), true);
  assert.equal(canRunSalesReview("louis@fomorentals.co.uk"), false);
  assert.equal(canRunSalesReview(""), false);
});

test("the Slack comment is cut to fit", () => {
  assert.equal(clip("abc", 5), "abc");
  assert.equal(clip("abcdef", 4), "abc…");
});

const NOW = Date.parse("2026-12-09T08:30:00Z");
test("the dates form starts at the last 7 days", () => {
  const m = datesModal(NOW) as { blocks: { element?: { initial_date?: string } }[] };
  assert.deepEqual(m.blocks.slice(1).map((b) => b.element?.initial_date), ["2026-12-02", "2026-12-09"]);
});

test("dates are checked before anything is built", () => {
  assert.deepEqual(checkDates("2026-12-01", "2026-12-08", NOW), { from: "2026-12-01", to: "2026-12-08" });
  assert.deepEqual(checkDates("2026-12-09", "2026-12-09", NOW), { from: "2026-12-09", to: "2026-12-09" });
  assert.ok("errors" in checkDates("2026-12-08", "2026-12-01", NOW));
  assert.ok("errors" in checkDates("2026-12-01", "2026-12-10", NOW)); // future
  assert.ok("errors" in checkDates(undefined, "2026-12-01", NOW));
  assert.ok("errors" in checkDates("2026-01-01", "2026-12-01", NOW)); // over 120 days
});

test("the form starts where the last Wednesday pack stopped (Jamie, 9 Dec 2026)", () => {
  const m = datesModal(NOW, "2026-12-02") as { blocks: { element?: { initial_date?: string } }[] };
  assert.equal(m.blocks[1].element?.initial_date, "2026-12-02");
  assert.equal(m.blocks[2].element?.initial_date, "2026-12-09");
});
