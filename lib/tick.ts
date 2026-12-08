/**
 * The 15-minute cron (vercel.json, at :07, :22, :37, :52; What's new and Overtime run at :00).
 * 1. Requesters who went quiet: one nudge after 1 working day, closed after 3.
 * 2. Approvals nobody has tapped: one reminder to Sam at 9:00 London the next working morning (Jamie's are in 9).
 * 3. Queued builds start when a slot frees up.
 * 4. Builds that never reported back are marked failed (rule 1). So are looks into the code (questions) after 45 minutes.
 * 5. Merged changes: checks the live deploy actually happened before saying "Live" (rule 5).
 * 6. Gives cards drawn before the "Done elsewhere" button existed the button (once).
 * 7. Requests finished outside the bot: if a pull request merged into the app clearly did one waiting on Jamie or
 *    failed, marks it done with an Undo button (lib/elsewhere.ts, Jamie 24 Nov 2026). At most 2 Claude calls a run,
 *    only when there's time left in the budget.
 * 8. Redraws the Request tracker tab from the requests it has just read (no extra thread reads). This catches up
 *    after a redraw that failed when a request moved on, and moves finished requests off after 14 days.
 * 9. Jamie's morning message at 06:00 London (08:00 his time) on working days: what needs him, what went live, what was
 *    found broken, new specs, and a link to the board (lib/board.ts, Jamie 8 Dec 2026). Sent only when there's something.
 * Runs at most 60 s (maxDuration) against a 15-minute interval, so two runs can't overlap and no lock is needed.
 * It stops itself at 50 s and logs INCOMPLETE (rule 2). One failure doesn't stop the rest; failures are counted (rule 1).
 */
import { allRequests, appOf, buildsRunning, dm, link, postInThread, save, startBuild, tellRequester, type Loaded } from "./actions";
import { DONE_ELSEWHERE_FROM } from "./blocks";
import { checkDoneElsewhere } from "./elsewhere";
import { APPROVER_EMAIL, BOARD_URL, OWNER_EMAIL, deciderEmail, samStandsIn } from "./config";
import { digestText } from "./board";
import { boardItems, recentSpecs } from "./board-data";
import { productionDeploy } from "./github";
import { refreshTracker } from "./tracker";
import { report } from "./report";
import { channel } from "./slack";
import { addWorkingDays, isDigestSlot, isMorningSlot, londonDate } from "./time";

const BUILD_TIMEOUT = 2 * 60 * 60_000;
const LOOK_TIMEOUT = 45 * 60_000;
const DEPLOY_WARN = 45 * 60_000;
const BUDGET = 50_000;

export type TickResult = { nudged: number; closed: number; reminded: number; started: number; live: number; doneElsewhere: number; failures: number; incomplete: boolean; digest: boolean };

/** A card waiting on Jamie that was drawn without the "Done elsewhere" button. Pure, tested. */
export function needsDoneButton(l: Loaded): boolean {
  if (!DONE_ELSEWHERE_FROM.includes(l.card.stage)) return false;
  const card = l.messages.find((m) => m.ts === l.cardTs);
  return !!card && !JSON.stringify(card.blocks ?? []).includes("done_elsewhere");
}

/** What the cron should do with one request. Pure, tested. */
export function due(l: Loaded, now: number): "nudge" | "close" | "remind" | "start" | "timeout" | "look_timeout" | "check_deploy" | null {
  const c = l.card;
  if ((c.stage === "reframe" || c.stage === "grilling" || c.stage === "confirm") && c.askedAt) {
    if (now >= addWorkingDays(c.askedAt, 3)) return "close";
    if (!c.nudged && now >= addWorkingDays(c.askedAt, 1)) return "nudge";
  }
  if ((c.stage === "approval" || c.stage === "proposal") && c.pendingSince && !c.reminded && isMorningSlot(now) && londonDate(c.pendingSince) < londonDate(now))
    return "remind";
  if (c.stage === "queued") return "start";
  if (c.stage === "building" && c.startedAt && now - c.startedAt > BUILD_TIMEOUT) return "timeout";
  if (c.stage === "looking" && c.lookedAt && now - c.lookedAt > LOOK_TIMEOUT) return "look_timeout";
  if (c.stage === "deploying") return "check_deploy";
  return null;
}

export async function runTick(now = Date.now()): Promise<TickResult> {
  const r: TickResult = { nudged: 0, closed: 0, reminded: 0, started: 0, live: 0, doneElsewhere: 0, failures: 0, incomplete: false, digest: false };
  const all = await allRequests(channel(), now);
  let running = buildsRunning(all);
  for (const l of all) {
    if (Date.now() - now > BUDGET) {
      r.incomplete = true;
      console.log("INCOMPLETE tick stopped at its 50 s budget; the rest wait for the next run");
      report(new Error("Tick stopped at its 50 s budget"), "tick.incomplete", { requests: all.length });
      break;
    }
    try {
      const c = l.card;
      // Cards drawn before the "Done elsewhere" button existed get it once (23 Nov 2026). Idempotent.
      if (needsDoneButton(l)) await save(l);
      const what = due(l, now);
      if (!what) continue;
      if (what === "nudge") {
        await postInThread(l.channel, l.thread, `<@${c.requester}> just checking: I need your answers above to get this right. If I don't hear back in 2 working days I'll close it (you can reopen it by replying).`);
        c.nudged = true;
        await save(l);
        r.nudged++;
      } else if (what === "close") {
        c.stage = "closed";
        c.askedAt = 0;
        await save(l);
        await postInThread(l.channel, l.thread, `<@${c.requester}> I've closed this for now. Reply here any time to pick it up again.`);
        r.closed++;
      } else if (what === "remind") {
        // Waiting items are in Jamie's and Sam's morning messages and on the board: no reminder DM (Jamie, 8 Dec 2026).
        c.reminded = true;
        await save(l);
        r.reminded++;
      } else if (what === "start") {
        if ((await startBuild(l, c.approver === "jamie" ? "jamie" : "sam", running, now)) === "started") {
          running++;
          r.started++;
        }
      } else if (what === "timeout") {
        c.stage = "failed";
        c.note = "The build didn't report back within 2 hours.";
        await save(l);
        await dm(deciderEmail(now), `A build didn't report back within 2 hours: "${c.summary?.title}". Check the "App request build" run on GitHub. ${await link(l)}`);
        r.failures++;
        report(new Error(`Build for ${l.card.app} #${c.issue} didn't report back`), "tick.build_timeout");
      } else if (what === "look_timeout") {
        c.stage = "handed";
        c.note = "Looking into the app didn't report back within 45 minutes.";
        await save(l);
        await postInThread(l.channel, l.thread, `<@${c.requester}> I couldn't get to the bottom of this one in time, so I've passed it to Jamie.`);
        // Handed to Jamie: on the board and in his morning message (Jamie, 8 Dec 2026).
        r.failures++;
        report(new Error(`Question look for ${l.card.app} #${c.lookIssue} didn't report back`), "tick.look_timeout");
      } else if (what === "check_deploy") {
        const d = await productionDeploy(appOf(l).repo, c.mergeSha);
        if (d.state === "success") {
          c.stage = "live";
          await save(l);
          await postInThread(l.channel, l.thread, `<@${c.requester}> it's live ✅. What's new will tell the team.`);
          await tellRequester(l, { spotted: false });
          r.live++;
        } else if (d.state === "failure") {
          c.stage = "failed";
          c.note = "It merged but the live deploy failed.";
          await save(l);
          await dm(deciderEmail(now), `The live deploy failed for "${c.summary?.title}" (${appOf(l).name}). ${d.url} ${await link(l)}`);
          r.failures++;
        } else if (now - c.mergedAt > DEPLOY_WARN && !c.nudged) {
          c.nudged = true; // reused as "Jamie has been told the deploy is slow"
          await save(l);
          await dm(deciderEmail(now), `"${c.summary?.title}" was merged ${Math.round((now - c.mergedAt) / 60_000)} minutes ago and the live deploy hasn't shown up yet (${d.state}). ${await link(l)}`);
        }
      }
    } catch (err) {
      r.failures++;
      report(err, "tick.request", { thread: l.thread, stage: l.card.stage });
      // A live check that keeps erroring (e.g. the GitHub key can't read a repo) must reach Jamie, not just the logs (rule 1).
      const c = l.card;
      if (c.stage === "deploying" && now - c.mergedAt > DEPLOY_WARN && !c.nudged) {
        try {
          c.nudged = true;
          await save(l);
          const why = err instanceof Error ? err.message.slice(0, 300) : String(err);
          await dm(deciderEmail(now), `I can't check whether "${c.summary?.title}" (${appOf(l).name}) is live, so its thread is stuck on "Going live". The check fails with: ${why} ${await link(l)}`);
        } catch (e) {
          report(e, "tick.deploy_alert", { thread: l.thread });
        }
      }
    }
  }
  // Leaves at least 20 s of the budget for the tracker redraw.
  r.doneElsewhere = await checkDoneElsewhere(all, () => !r.incomplete && Date.now() - now < BUDGET - 20_000, (err, l) => {
    r.failures++;
    report(err, "tick.done_elsewhere", { thread: l.thread, app: l.card.app });
  });
  if (!(await refreshTracker(all, now))) r.failures++;
  // Jamie's morning message (Jamie, 8 Dec 2026): 08:00 his time on working days, instead of a DM per item.
  if (isDigestSlot(now)) {
    try {
      const since = now - (new Date(now).getUTCDay() === 1 ? 3 : 1) * 24 * 60 * 60_000; // Monday covers the weekend
      // Sam gets one too (Jamie, 8 Dec 2026: Slack for the team, decisions on the board); Jamie's goes to Sam while he covers.
      const items = await boardItems(now, all);
      const specs = await recentSpecs(now);
      const to: [string, "jamie" | "sam"][] = samStandsIn(now) ? [[APPROVER_EMAIL, "sam"]] : [[OWNER_EMAIL, "jamie"], [APPROVER_EMAIL, "sam"]];
      for (const [email, column] of to) {
        const text = digestText(items, specs, since, BOARD_URL, column);
        if (text) await dm(email, text);
        r.digest ||= !!text;
      }
    } catch (err) {
      r.failures++;
      report(err, "tick.digest");
    }
  }
  return r;
}
