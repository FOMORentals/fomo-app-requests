import { test } from "node:test";
import assert from "node:assert/strict";
import { canRunSalesReview, clip } from "./sales-review";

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
