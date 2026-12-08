import assert from "node:assert/strict";
import { test } from "node:test";
import { STAND_IN_UNTIL, decidesAsJamie, deciderEmail } from "./config";

test("Sam decides as Jamie until the stand-in date, then it switches back by itself", () => {
  const before = STAND_IN_UNTIL - 1;
  assert.equal(decidesAsJamie("sam@fomorentals.co.uk", before), true);
  assert.equal(decidesAsJamie("jamie@fomorentals.co.uk", before), true);
  assert.equal(decidesAsJamie("louis@fomorentals.co.uk", before), false);
  assert.equal(deciderEmail(before), "sam@fomorentals.co.uk");
  assert.equal(decidesAsJamie("sam@fomorentals.co.uk", STAND_IN_UNTIL), false);
  assert.equal(deciderEmail(STAND_IN_UNTIL), "jamie@fomorentals.co.uk");
});
