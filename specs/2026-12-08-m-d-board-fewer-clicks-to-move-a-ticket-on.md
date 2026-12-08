# M&D board: fewer clicks to move a ticket on
**Asked by:** Will Royal, 2026-12-08 · **App(s):** Inventory dashboard (M&D board); Team Dashboard (its automatic M&D updates) · **Slack thread:** https://team-fomo-hq.slack.com/archives/C0CKKHG4BQQ/p1796747806962789

## In one paragraph
Will runs the M&D board every day, and moving a ticket on takes too many clicks and too much reading: drop-down lists, three different close buttons and a separate chase button. The agreed answer is to simplify the existing board, not to build anything new. On the list: a tidier column order, a coloured bubble for each stage, a look-only drop-down showing each job's kit, and a one-tap Close with Undo. Inside the ticket: buttons instead of drop-downs (Contacted, which turns into Chased, and Invoiced), a single Close with no reason, and items that each have a clickable Lost/Damaged status bubble plus one Resolved button. Nothing new is written to Rentman, HubSpot or Xero and there are no extra Rentman calls. It does change two of Jamie's recorded decisions from 4 Dec 2026 (the three close buttons and the item status list), so it needs his go-ahead.

## Started as
Will asked for these changes to the M&D board:
1. On the homepage, a way to click and drop down the missing and damaged kit to see what is in each job before needing to open the full ticket.
2. On the homepage, no need to see the total cost as a column.
3. The status under the Stage column should be easier to look at, perhaps coloured bubbles that reflect each stage.
4. The ability to close a job from the overview screen.
5. Reorder the homepage columns, left to right: job name, client, items, stage, last contact, invoiced, flags, days open.
6. Inside the ticket, in Move it on, only a single Close button. Reason for closure is not relevant.
7. In Move it on, remove the drop-down list. New is the default and never needs selecting. Buttons for the rest: Contacted and Invoiced. No separate Log a chase button: once Contacted is pressed, it turns into a Chased button.
8. In the items list, remove the drop-down and use buttons. Only one button is needed for resolved: whether returned or replaced is irrelevant, only whether the item is complete.
9. The Marked Lost or Damaged bubbles become clickable and change to the relevant status (client located, replacement required, to repair, etc), replacing the drop-down removed above.

## The outcome Will wants
For Will (owner of most M&D tickets) and anyone who takes a ticket over. The job is the daily round of moving M&D tickets on: seeing what kit each job lost or damaged, seeing at a glance where each ticket is, contacting and chasing the client, marking it invoiced, and closing it. It happens every working day, on every open ticket. Today each step means opening the ticket, using a drop-down or choosing between near-identical buttons. Will wants to read the list at a glance and move a ticket on with one tap.

## What already exists
The M&D board is a page on the Inventory dashboard (Will's spec 3 Dec 2026, Jamie's "build all of it" 4 Dec 2026). One ticket per Rentman project, opened when the whole project is checked in.
- **The list** has columns Job, Client, Stage, Flags, Items, Owner, Last contact, Invoiced, Cost, Days open, on three tabs: Open, Ready to close, Closed.
- **Stage** shows only as text: New, Contacted, Invoiced, or Closed / No charge / Resolved. Rows that need chasing are already tinted red; Contact client and Late rows are amber.
- **Move it on** (inside the ticket) has a stage drop-down, a Log a chase button, and three close buttons: Close, Close: No charge, Close: Resolved (Jamie's recorded decision, 4 Dec 2026).
- **Invoiced is out of step in one place:** picking Invoiced in the stage drop-down doesn't tick Invoiced; only the separate Mark invoiced button in the ticket's facts does both.
- **Items** each have a drop-down that mixes what we're doing about it (Client Located, To Replace, Internal / External / Beyond Repair) with "it's finished" (Returned, Repair Complete, Replaced). Resolved is defined as Returned, Repair Complete or Replaced (Jamie, 4 Dec 2026).
- **Automatic updates** (done by the Team Dashboard's hourly refresh): a repair completed in Rentman sets Repair Complete; a lost QR item switched back on sets Returned. Each is marked auto and a person can change it back. HubSpot emails move New to Contacted and log chases; a Xero "M&D - <number>" invoice sets Invoiced.
- **Chase clock:** a lost item with nothing chosen or at Client Located counts as waiting on the client; To Replace, Returned or Replaced stops it.
- **Owner:** Will by default; anyone can press Take over.

What's missing: a way to see each job's kit from the list, a stage you can read at a glance, closing from the list, and one-tap stage and item changes.

## What to build
All on the M&D board in the Inventory dashboard, plus one small change to the Team Dashboard's automatic M&D updates (point 12).

**The list (Open and Ready to close tabs)**
1. Columns, left to right: Job, Client, Items, Stage, Last contact, Invoiced, Flags, Days open. The Owner and Cost columns come off the list.
2. Stage shows as a coloured bubble: New grey, Contacted blue, Invoiced purple, Closed green. The small "auto" tag stays next to it. Red and amber keep their current meaning (needs chasing; late or contact client) and are not used for stages.
3. Clicking a row's Items cell opens and closes that job's kit underneath the row. It is look only: quantity, item name, and whether it's Lost or Damaged.
4. Every row on the Open and Ready to close tabs has a Close button. One tap closes the ticket, with an Undo straight after.

**Inside the ticket: Move it on**
5. The stage drop-down goes. A ticket starts at New and shows two buttons: Contacted and Invoiced. Each press has an Undo straight after.
6. Once a ticket is at Contacted, the Contacted button becomes Chased; each press logs a chase (as Log a chase does today, so "Chased 2×, last Tue" carries on working). The separate Log a chase button goes. Chased hides once the ticket is Invoiced.
7. There is one Invoiced button: it ticks Invoiced and moves the stage to Invoiced. The Mark invoiced button in the ticket's facts goes; Invoiced still shows there as Yes / No.
8. There is one Close button, with no reason. Close: No charge and Close: Resolved go. Tickets already closed as No charge or Resolved show as plain Closed. Reopen stays for mistakes.
9. The cost total and the cost boxes stay inside the ticket, unchanged.

**Inside the ticket: items**
10. The item status drop-down goes. The Lost or Damaged bubble becomes clickable, shows the item's current status, and is how the status is changed:
    - Lost → Client located → Replacement required
    - Damaged → Internal repair / External repair / Beyond repair
11. A separate Resolved button marks an item done, whatever the reason. Pressing it again undoes it. A resolved item keeps its last status on the bubble, with a green tick beside it. Returned, Repair Complete and Replaced are no longer choices.
12. When the board picks up a completed repair or a returned QR item from Rentman, it marks the item Resolved itself, still tagged "auto" (today it sets Repair Complete or Returned). This is in the Team Dashboard's automatic updates.
13. Existing items: those at Returned, Repair Complete or Replaced show as resolved (green tick) with a plain Lost or Damaged bubble. Items at To Replace show as Replacement required.
14. The chase clock works as now: a lost item at Lost or Client located counts as waiting on the client; Replacement required, or Resolved, stops it. Ready to close still means every item resolved and the invoice sent.

## Decisions made in the grilling
- **Owner column:** dropped from the list (it's nearly always Will).
- **Cost:** off the list, but the cost total and cost boxes stay inside the ticket.
- **Stage colours:** New grey, Contacted blue, Invoiced purple, Closed green; "auto" tag kept. Red and amber left for chasing and lateness.
- **Mistaken stage presses:** an Undo straight after each press (chosen over no way back, or clicking the bubble to set it back).
- **Invoiced:** one button that both ticks Invoiced and moves the stage; Mark invoiced goes from the facts.
- **Chased:** shows only while the ticket is at Contacted; hides once Invoiced (payment is then chased by the invoice reminders).
- **Items:** a clickable status bubble for what's happening, and one separate Resolved button for done; the board's own Rentman pick-ups press Resolved, marked auto; a resolved item keeps its last status with a green tick.
- **Close:** one Close, no reason; old No charge / Resolved closes shown as plain Closed; Reopen kept.
- **Closing from the list:** on both the Open and Ready to close tabs (some tickets never reach Ready to close, having nothing to invoice), one tap with Undo.
- **Kit drop-down on the list:** look only, showing quantity, item name and Lost or Damaged. Changes stay inside the ticket.

## Not doing
- **An "Are you sure?" pop-up on Close from the list:** an Undo straight after is one tap less and still catches mis-taps.
- **Close only on the Ready to close tab:** tickets with nothing to invoice never get there, and Will wants to close those from the list too.
- **Editing items from the list drop-down:** kept look only so the list stays quick to read; changes happen inside the ticket.
- **Showing item status or the resolved tick in the list drop-down:** Will asked only for quantity, name and Lost or Damaged.
- **Close reasons (No charge, Resolved):** Will says the reason isn't relevant.
- **Separate Returned / Repair Complete / Replaced choices:** only whether the item is complete matters.
- **Clicking the stage bubble to change the stage:** buttons with Undo chosen instead.
- **Chased after invoicing:** the chase clock has stopped by then and the invoice reminders chase payment.

## Needs Jamie
- **Changes Jamie's recorded decisions of 4 Dec 2026** on the M&D board: the stage quick closes (Close, No charge, Resolved) become one Close; the item statuses lose Returned, Repair Complete and Replaced in favour of a single Resolved, and "To Replace" is renamed "Replacement required". Resolved is no longer defined as "Returned, Repair Complete or Replaced" but as the Resolved button.
- **Deleting data:** none intended. Old close reasons and old item statuses are shown in the new form (plain Closed; resolved with a green tick). Recommendation: keep the stored values as they are and only change how they display, so nothing is lost.
- Otherwise nothing on the list: no deal money, no customer emails, no writes to Rentman, HubSpot or Xero, no extra Rentman calls, no new scheduled job, no change to who can see the board.

## Open questions
1. Do you agree to replace your 4 Dec decisions (three close buttons; the item status list) as above?
2. Should old close reasons and old item statuses be kept behind the scenes (recommended) or rewritten to the new values?
3. Should a Chased press also get an Undo straight after, like Contacted and Invoiced? Not discussed in the grilling.

## How we'll know it works
- The list reads Job, Client, Items, Stage, Last contact, Invoiced, Flags, Days open, with no Owner or Cost column.
- Stages show as grey, blue, purple and green bubbles; red and amber rows are the same tickets as before the change.
- Clicking a row's Items cell shows that job's kit (quantity, name, Lost or Damaged) without opening the ticket, and clicking again folds it.
- Will can close a ticket from the Open or Ready to close tab in one tap, and Undo brings it back.
- Inside a ticket, Move it on shows Contacted and Invoiced buttons; after Contacted, the button reads Chased and each press adds to "Chased N×"; Chased disappears once Invoiced; pressing Invoiced also shows Invoiced: Yes in the facts.
- There is one Close button and no reason to pick; old No charge / Resolved tickets show as Closed; Reopen still works.
- Each item's Lost or Damaged bubble can be clicked to change its status; Resolved adds a green tick and a second press removes it.
- A repair completed in Rentman, or a lost QR item switched back on, shows up as Resolved (auto) after the next hourly refresh.
- Existing tickets with Returned, Repair Complete or Replaced items show those items ticked, and the same tickets sit in Ready to close as before.