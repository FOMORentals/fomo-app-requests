# Recording overtime that's already been worked

**Asked by:** Sam Knight, 1 December 2026 · **App(s):** Overtime · **Slack thread:** https://team-fomo-hq.slack.com/archives/C0CKKHG4BQQ/p1796040451111229

## In one paragraph
Let the team record overtime after it has been worked, for example a last-minute early opening this morning. Today the shift never reaches anyone's earnings or the month-end summary and has to be tracked by hand.

- **Posting:** the normal /overtime form accepts a start time that has already passed, back to the day the last summary sent to payroll was made.
- **The post:** it goes in #rentals_overtime marked "Already worked". It has an "I worked this" button instead of Claim.
- **Who records it:** each person who worked it presses the button for themselves, so nobody puts anyone else on a shift.
- **Approval:** a paid shift recorded this way doesn't count until Sam approves it from a Slack DM or the admin page (Jamie approves Sam's own).
- **Month end:** anything still waiting is listed in the summary but left out of the totals, and goes into the next summary once approved.

There is no new scheduled job and no Rentman, HubSpot or Xero. The only new outward pieces are Slack DMs.

The one thing for Jamie to confirm: this adds an approval step that today's design doesn't have. Today "a finished shift counts automatically unless an admin flags it". The new step applies only to paid shifts recorded after the event.

## Started as
"On the overtime tracker, please enable us to post overtime slots that have already passed."

As Sam confirmed it: sometimes overtime gets worked before anyone posts it, such as a last-minute early opening this morning. The form blocks it with "That start time has already passed", so the shift can't be recorded. It then never reaches anyone's earnings or the month-end summary, and has to be tracked by hand.

## The outcome Sam wants
- **Who it's for:** everyone who does overtime (Sam, Louis, Rosie, Will, Margarita, Jamie), and Sam as the person who checks overtime before it goes to payroll.
- **The job:** every shift actually worked ends up in the person's earnings and in a month-end summary, with Sam having checked it. Nothing is kept on the side by hand.
- **How often:** "sometimes". Mostly the odd last-minute or forgotten shift. No count was taken in the thread.

## What already exists
From the Overtime app's code and design notes:

**Why lifting the form's block isn't enough**
- The /overtime form refuses any start time that has passed. The rule behind it already has an "allow past times" switch, but nothing uses it.
- Claim, Give away, Withdraw and Assign to a freelancer all refuse a slot that has started.
- The 15-minute check closes a started slot as "happened", with nobody on it.

**What already works in our favour**
- A finished shift counts towards earnings automatically unless an admin leaves it out of pay.
- The month-end summary (Monday before pay day) picks up every finished, unpaid shift up to then, whatever its date. So a shift recorded late isn't lost; it lands in the next summary.
- On the admin page, Sam and Jamie can already "Leave out of pay" any shift. They can also switch a shift between Paid and Time instead until Jamie presses "Sent to payroll". A shift switched to Paid after the summary was made goes into the next month's summary.
- Claiming already has:
  - the Paid / Time instead choice, with a leave-early time on slots before 9am;
  - the clash warning ("You already have overtime booked at that time. Are you sure?");
  - the "two paid shifts within an hour" flag in the summary;
  - the "people needed" cap;
  - freelancer assignment (£0, never in the summary).

**Rules the change must keep**
- Overtime's app card says it must never "change what anyone is paid" or "let someone claim a slot for someone else".

**What's missing:** any way to record a shift after it has happened, and any approval stage. Today nothing waits for approval.

## What to build
All in the Overtime app: the /overtime form (and "Post overtime" on the Home tab), the slot post in #rentals_overtime, the admin page, Sam's month-end summary DM and each person's Home tab.

1. **Past start times on the form.**
   - The form accepts a date and time that has already passed.
   - It goes back as far as the day the last summary sent to payroll was made. Example: if the November summary was made on Mon 23 Nov and sent, a shift on 23 Nov or later can be posted, but 20 Nov is refused.
   - A refused date gets a message saying to sort it out with Sam. Future slots work exactly as now.
2. **"I worked this too" tick box** on the form, shown only for a past slot, so the poster can put themselves on it in the same step.
3. **The post in #rentals_overtime.**
   - It is marked "Already worked" and has only an "I worked this" button: no Claim, Give away or Withdraw.
   - There are no reminders, no noon reposts, no unclaimed alerts to Sam and the poster, and no nudge if nobody presses.
   - The post must stay open for presses. The 15-minute check must not close it as "happened with nobody on it" the way it closes a normal started slot.
4. **Pressing "I worked this".**
   - Each person presses it for themselves.
   - On a paid slot they get the same Paid / Time instead choice as when claiming, including the leave-early time where the slot has one. Free slots skip the choice.
   - The usual clash warning shows if they already have overtime at that time.
   - "People needed" caps how many can press it. The poster, Sam or Jamie can edit the number up if someone was missed.
5. **Calendars.**
   - The slot goes on the shared "FOMO Overtime" team calendar in green with names.
   - Nothing goes on anyone's own calendar.
6. **Approval of paid shifts.**
   - A shift on the Paid route of a paid slot shows as "Waiting for approval" and does not count yet.
   - Sam gets a Slack DM for each one, with Approve and Leave out buttons. A shift Sam worked himself goes to Jamie instead.
   - The admin page has a "Waiting for approval" list with the same buttons. Sam or Jamie can approve.
   - Leave out has the same effect as the existing "Leave out of pay".
   - Shifts worth £0 (Free slots, Time instead, freelancers) count straight away, as now, with no approval.
7. **Marked as recorded after the event.** These shifts are marked as recorded after the event on the admin page and in the month-end summary, so Sam can see which they are.
8. **Telling the person.**
   - They get a short DM when their shift is approved or left out.
   - Their Home tab shows it as "Waiting for approval" until then.
9. **Month end.**
   - Shifts still waiting when the summary is made are left out of the totals and listed under "Still to approve" in Sam's summary DM.
   - Once approved, they go into the next summary. Payroll is never held up.
   - The usual "two paid shifts within an hour" flag still applies.
10. **Undo, edit and cancel.**
    - A person can undo their own "I worked this" until it is approved.
    - The poster, Sam or Jamie can edit or cancel the slot until anyone on it is approved.
    - After that, only Sam or Jamie can change it, using "Leave out of pay" or the Paid / Time instead switch, as now. These are locked once Jamie presses "Sent to payroll".
11. **Freelancers.** A freelancer can be assigned to a past slot as now (£0, never in the summary, no approval).
12. **Audit.** Every press, undo, approval and leave-out is logged with who and when, like every other overtime change today.

## Decisions made in the grilling
**Round 1**
- **Who records a past shift:** each person records their own with "I worked this". The poster ticks a box if they worked it too. Nobody puts anyone else on a shift.
- **How far back:** any date not already in a pay period sent to payroll. Pinned down in round 2.
- **Visibility:** late-recorded shifts are marked, and they don't count until Sam approves each one.
- **Slack and calendars:** posted as "Already worked" with only the "I worked this" button. No Claim, reminders or reposts. On the team calendar in green with names, not on personal calendars.
- **Paid or Time instead:** the person chooses when they press "I worked this", as when claiming.

**Round 2**
- **Cut-off:** back to the day the last summary sent to payroll was made. Anything older is sorted out with Sam outside the app.
- **Approving:**
  - Slack DM to Sam per shift with Approve / Leave out, plus a "Waiting for approval" list on the admin page.
  - Sam or Jamie can approve. Sam's own shifts go to Jamie. £0 shifts need no approval.
- **Month end:** waiting shifts are left out of the totals and listed under "Still to approve". Approved ones go into the next summary.
- **Cap:** "People needed" caps presses. The poster, Sam or Jamie can raise it.
- **Undo and edits:** a person can undo until approved. The poster or an admin can edit or cancel until anyone is approved. After that, only Sam or Jamie can.
- **Nobody presses:** nothing happens. There is no nudge to the poster.

**Defaults Sam accepted in the final check**
- The usual clash warning applies.
- The usual within-an-hour flag applies.
- A freelancer can be assigned to a past slot as now.
- The person gets a DM when their shift is approved or left out.
- The Home tab shows "Waiting for approval".

## Not doing
- **Sam or Jamie picking who worked a shift** (on the post or only on the admin page): it puts someone on a shift for someone else, which Overtime's app card forbids, and the team couldn't record their own.
- **A fixed window** (today only, or 7 days back): Sam chose "back to the last payroll summary" instead.
- **Truly any date:** ruled out so nothing goes back into a pay period that has already been sent.
- **Counting late shifts automatically with just a marker, or no marking at all:** Sam wants to approve each paid one.
- **Approval only on the admin page, with no DMs:** Sam would have to remember to check.
- **Only Sam approving, including his own shifts:** nobody approves their own pay, and the summary shouldn't stall when Sam is off.
- **Holding the month-end summary until everything is approved:** payroll is never held up.
- **No cap on "I worked this":** an unexpected extra name could slip in.
- **Locking posts so nothing can be undone or edited:** people keep the same freedom they have now until Sam signs off.
- **Nudging the poster when nobody presses "I worked this":** Sam chose to leave it.
- **Not posting past slots in the channel:** the channel stays the one record, and the button needs a post.
- **Treating a past slot exactly like a normal one:** Claim, reminders and reposts make no sense for a shift that has happened.
- **Putting past shifts on people's own calendars:** clutter.
- **Always Paid with no choice:** the person who worked it knows which it was.
- **Recording shifts older than the cut-off in the app:** handled with Sam outside it.

## Needs Jamie
Nothing on the list:
- no deal money or customer emails;
- no Rentman, HubSpot or Xero writes, and no Rentman calls at all (Overtime stays Slack, Google Calendar and its own data only);
- no new scheduled job (everything runs on button presses and the existing 15-minute check);
- no deleting data beyond the existing cancel;
- no change to who can see what.

Nothing only a person can supply.

Three things to be aware of:
- **It changes a recorded design decision.** The 5 Nov 2026 design says "a finished shift counts automatically unless an admin flags it". This adds an approval step, for paid shifts recorded after the event only.
- **It touches what goes to payroll.** The app card says Overtime must never change what anyone is paid. No rate or fee changes: approval only decides whether a late-recorded shift is counted, the same power Sam and Jamie already have with "Leave out of pay".
- **Jamie gets approval DMs** for shifts Sam worked himself.

## Open questions
1. **The approval step:** do you agree to it for late-recorded paid shifts, given it departs from "a finished shift counts automatically"?
2. **Team calendar setting:** past slots are meant to show on the shared "FOMO Overtime" calendar, but that calendar only works once its setting is switched on. The status file still lists checking that setting as housekeeping for you. If it's off, past slots won't appear there either.

## How we'll know it works
- **Posting this morning's shift:** Sam posts this morning's 07:30 early opening at 10:00. The form accepts it and the post appears in #rentals_overtime marked "Already worked", with only "I worked this".
- **The two people who worked it:**
  - Each presses "I worked this" and picks Paid.
  - Sam gets two DMs with Approve / Leave out, and the admin page lists both under "Waiting for approval", marked as recorded after the event.
  - Once approved, each person gets a DM and the shift shows in their earnings on the Home tab.
- **No noise:** the post gets no reminders or reposts, and it doesn't vanish as "happened with nobody on it" at the next 15-minute check. The team calendar shows it in green with names; nobody's own calendar gets an entry.
- **The cut-off:** a date before the last payroll summary is refused, with a message to sort it out with Sam.
- **Sam's own shift:** a shift Sam worked goes to Jamie for approval, not to Sam.
- **Month end:** at the next summary, approved late shifts are in the totals, and anything not yet approved is listed under "Still to approve".
- **No hand tracking:** nobody tracks overtime on the side any more.