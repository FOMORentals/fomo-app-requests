# M&D board on the Inventory dashboard

**Asked by:** Will Royal, 3 December 2026 · **App(s):** Inventory dashboard (new M&D page), with the Team Dashboard's background worker doing the reading and a small change to its M&D Slack post · **Slack thread:** https://team-fomo-hq.slack.com/archives/C0CKKHG4BQQ/p1796303972641229

## In one paragraph
Will wants a new **M&D** page on the Inventory dashboard that treats each fully checked-in Rentman project with missing or damaged kit as a **ticket**, in the style of the Accounts Receivable tab. Each ticket moves through New → Contacted → Invoiced → Closed. Under it, each lost or damaged item gets an outcome and a cost. One chase clock per ticket raises a red *Needs chasing* flag after 24 working hours with no reply and no action, and a *Late* badge shows on any ticket still open 7 calendar days after it was created. Where it can, the board updates itself, matched on the Rentman project number: the M&D email in HubSpot, the M&D invoice in Xero, and repairs closed or lost kit switched back on in Rentman. Marking still happens in Rentman. The board writes nothing to Rentman, HubSpot or Xero and sends no emails or Slack messages. The existing M&D Slack post stays as the alert, loses its *Chased* button, and links to the board. The reason: after the client is first contacted, M&Ds "get a bit loose and lost". There is no structure for chasing and no quick way to see where each one stands. Building it needs Jamie's OK on extra Rentman, HubSpot and Xero reads, on client names appearing on the Inventory dashboard, and on reversing the 25 Nov *Chased* button decision.

## Started as
"Can we create an app in the inventory dashboard to help manage m&ds. The marking of damaged or lost items will still happen in rentman. In the same way that the slack notification works, jobs are only added to the app once the full job is checked in."

## The outcome Will wants
- **Who it's for:** Will, as the main person working M&Ds. The rest of the team need to see each M&D's status at a glance and take over when he's away.
- **The job it serves:** taking every M&D from "kit came back missing or damaged" to done without anything slipping. That covers:
  - assessing the list and deciding repair or replace
  - contacting and invoicing the client
  - chasing on a clear rhythm
  - tracking returns, repairs and replacements
  - keeping a record of what each M&D cost us, so we can make decisions from it
- **Today's process (Will):**
  1. Kit is marked in Rentman.
  2. Once the whole job is back, the M&D Slack post arrives.
  3. Will checks for missing items and assesses damage (what can be repaired in house).
  4. The client is contacted, and invoiced if required. Invoices are made in Xero and sent from HubSpot on an M&D ticket.
  5. We wait, chase if needed, and conclude once items are returned, repairs are done and any invoice is sent.
  6. Serial numbers of lost kit are removed in Rentman by hand. Replacements are ordered and onboarded by hand.
- **What slips:** nothing records whether a client has been contacted, chased or invoiced, so things get lost after the first contact.
- **How often:** in November there were about 8 repairs and a handful of lost items a month, so a few new tickets a week, each open for days or weeks.
- **Will's target:** lost items returned, and repairs confirmed for repair or replacement, within 7 days.

## What already exists
- **The M&D Slack post (Team Dashboard, Will's spec, live since 25 Nov 2026).** When Kit Prep sees that a whole Rentman project is checked in, it posts once to the M&D channel. The post lists:
  - repairs, with their Remark
  - QR-coded kit marked lost
  - loose kit marked lost that matches only one job being checked in at the time, shown as "likely from this job"
  
  Loose kit it can't match is posted separately as "not matched to a job". Repairs raised with no job are left off. The post is final: anything marked later sends nothing. Each post has one *Chased* button (Will, 25 Nov) and a Rentman link. This is the alert, and its "whole project is back" rule is exactly the rule the board needs.
- **Rentman Repairs is the M&D register** (Jamie, 1–3 Dec 2026). Rentman's repair record already has a status and a cost field. Its "charged to client" field hasn't been used in 2026.
- **The Notion copy has been removed** (Jamie, 3 Dec 2026: the team no longer wants M&D in Notion). Will found it involved a lot of manual checking and listed M&Ds as a flat list of items, not as tickets.
- **Accounts Receivable (Team Dashboard)** is the model Will pointed to: one row per customer, chase settings, a "Last contacted" column and a "Next reminder" column. It is Jamie and Sam only because it shows money.
- **HubSpot:** the Team Dashboard already reads ticket subjects and emails and sorts tickets into an M&D category. A ticket accepted as Missing & Damaged leaves the board and is worked in HubSpot (16 Sep 2026). Nothing in HubSpot links an M&D ticket to its Rentman job today.
- **Xero:** the Cloud Function's weekday Accounts Receivable snapshot reads open invoices, but it keeps only invoice numbers and amounts. It doesn't keep the reference, and paid invoices drop out of it, so it can't tell which invoice is an M&D invoice.
- **How the Inventory dashboard gets data:** it makes no Rentman, HubSpot or Xero calls of its own. For the stock take and Kit pricing, the Team Dashboard's refresh worker reads and the dashboard shows the results. Everyone signed in sees money figures (Jamie, 26 Nov 2026). Outside look-only guests are kept off the stock take and Kit pricing.
- **What's missing:** one place where each M&D is a ticket with a status, an owner, a chase rhythm, item outcomes and costs, kept up to date as much as possible by itself.

## What to build
1. **A new M&D page on the Inventory dashboard**, open to every team member signed in with a fomorentals.co.uk account. They can all view and edit. Outside look-only guests never see the page or its menu item, because it shows client names.
2. **One ticket per Rentman project.**
   - A ticket opens when the whole project is checked in, by exactly the same rule as the Slack post.
   - It holds the repairs and QR-coded kit marked lost on that project, plus loose kit the post shows as "likely from this job".
   - "Likely" loose kit has a *Not from this job* button that takes it off the ticket.
   - Anything marked outside a job, or not matched to a job, never appears.
   - As with the post, nothing marked after check-in is added.
3. **Stages: New → Contacted → Invoiced → Closed.**
   - There are two quick closes:
     - *No charge:* real damage we decide not to charge for.
     - *Resolved:* for lost or damaged items, e.g. the kit turned up, it was marked by mistake, or the damage was there before the hire.
   - *Close* is a button pressed by a person. It is never greyed out, and the board never closes a ticket by itself.
   - A ticket counts as complete once every item is resolved and any invoice has been sent. Resolved means returned, replaced or repaired.
   - You can change the stage by hand.
4. **Chases are logged, not a stage.**
   - Each chase is recorded with when and by whom, and the row shows e.g. "Chased 2×, last Tue".
   - A chase can happen at any stage. It is logged automatically from HubSpot (point 8), or by hand, e.g. after a phone call.
5. **Items, in a drop-down under each ticket, each with an outcome and a cost ex VAT:**
   - **Lost:** Client Located → Returned, or To Replace → Replaced. *Replaced* is ticked once the new kit is onboarded in Rentman.
   - **Damaged:** Internal Repair or External Repair → Repair Complete, or Beyond Repair → Replaced.
   - **Resolved items:** Returned, Repair Complete and Replaced.
   - **Extra cost lines:** you can add these to a ticket for courier or delivery fees (e.g. moving repaired kit).
   - **Costs:** the ticket shows its total cost. Costs are typed on the board and are for tracking only.
6. **One chase clock per ticket (not per item), counted in working hours, weekdays only:**
   - **New ticket:** if there's no M&D email after 24 working hours, a *Contact client* flag shows.
   - **Contacted ticket:** if there's no client reply and nothing has been done for 24 working hours, a red *Needs chasing* flag shows.
   - **What resets the clock:** a client reply on the M&D ticket, an email from us on the M&D ticket, or any change made on the board.
   - **When the clock stops:** when nothing is waiting on the client. Examples: only our own repairs or replacements are left, or the invoice has been sent, since payment is chased by the automatic invoice reminders.
7. **Late badge:** any ticket still open 7 calendar days after it was created shows *Late*. This is separate from *Needs chasing*.
8. **Automatic updates, matched on the Rentman project number** (the same number as on the Rentman project, its job name and the Slack post):
   - **HubSpot:** the first email with subject "FOMO Rentals M&D - [project number]" → *Contacted*. Later emails from us on that ticket → logged as a chase. A client reply → resets the clock.
   - **Xero:** an invoice with reference "M&D - [project number]" → *Invoiced*. This shows as invoiced yes/no only, never an amount.
   - **Rentman:** a repair closed → that item becomes *Repair Complete*. A lost QR-coded item switched back on → *Returned*.
   - **How they appear:** each update is made by the board itself, marked as automatic, and can be changed back by hand.
9. **The list:**
   - **Each row shows:** project number and name, client, stage, the *Needs chasing* / *Contact client* flag and *Late* badge, items (e.g. "2 lost · 1 damaged · 1 of 3 resolved"), owner, last contact and number of chases, invoiced yes/no, total cost logged, and days open.
   - **Sorting:** flagged tickets first, then oldest.
   - **Three tabs:** *Open*, *Ready to close* (every item resolved and the invoice sent) and *Closed*.
10. **Inside a ticket:** the item drop-down with outcomes and costs, the extra cost lines, a notes box, and the *Not from this job* button on "likely" loose kit. There is no change history.
11. **Owner:** each ticket has an owner, Will by default. Anyone can press *Take over*.
12. **The M&D Slack post (Team Dashboard):** it stays as the alert. Its *Chased* button is removed, and its link opens the ticket on the M&D board instead of Rentman. No other Slack messages, no DMs and no reminders.
13. **Day one:** every project posted in the M&D channel since 25 Nov 2026 becomes a ticket at *New*. The automatic updates then catch up by themselves: M&D emails already sent → Contacted, M&D invoices already in Xero → Invoiced. Will fills in item outcomes and closes the finished ones.

## Decisions made in the grilling
- **Where:** a new page on the Inventory dashboard (Will). The Team Dashboard tab and a Slack-only upgrade were offered and declined.
- **Shape:** tickets per job/client, like Accounts Receivable, with the kit in a drop-down. Not a flat list of items like Notion.
- **Stages:** New → Contacted → Invoiced → Closed. *Paid* was dropped, because a ticket is finished once the invoice is sent and payment is left to the invoice reminders. *Chased* is a logged action, not a stage.
- **Quick closes:** *No charge* and *Resolved*. *Resolved* was Will's choice over "Not an M&D" and "Kit found", because it covers both lost and damaged items.
- **Close:** always a manual button, never greyed out.
- **Complete means:** every item returned, replaced or repaired, and any invoice sent.
- **Item outcomes:** Lost: Client Located, Returned, To Replace, Replaced. Damaged: Internal Repair, External Repair, Beyond Repair, Repair Complete, Replaced. *Replaced* was added as its own step.
- **Costs:** ex VAT on items, plus extra lines for courier/delivery. Tracking only, with no "recharge to client" tick.
- **Chase clock:** one per ticket, 24 working hours. It flags *Contact client* on New tickets. It is reset by a client reply, our own email or any board change. It stops when nothing is waiting on the client.
- **Late:** still open 7 calendar days after the ticket was created.
- **Link between systems:** the Rentman project number. The HubSpot subject is "FOMO Rentals M&D - [number]" and the Xero reference is "M&D - [number]".
- **Automatic updates:** the board changes things itself (marked automatic, reversible) rather than suggesting.
- **Which kit:** only kit on a fully checked-in job, exactly as the Slack post. "Likely" loose kit is included, with *Not from this job*. Nothing added after check-in.
- **Invoice on the board:** a yes/no flag only, no amount.
- **People:** owner (Will by default) with *Take over*. Everyone signed in can view and edit. Guests can't see it.
- **Slack post:** keep it, remove *Chased*, point its link to the board.
- **Day one:** all projects posted since 25 Nov become tickets at New.
- **Wording:** the items line stays "1 of 3 resolved" (Will: fine to leave).

## Not doing
- **Building on the Notion copy:** the team no longer wants M&D in Notion (Jamie, 3 Dec), and Will found it too manual and item-based.
- **A Team Dashboard tab or Slack-only status buttons:** Will chose the Inventory dashboard, and Slack can't give one screen of every open M&D.
- **Any new Slack messages, DMs or morning chase lists:** Will said no Slack messaging. The flags live on the board.
- **A *Paid* stage or chasing payment from the board:** the automatic invoice reminders do that.
- **Showing invoice amounts:** a yes/no flag is enough.
- **A "recharge to client" tick on costs:** costs are for tracking and decisions only.
- **Reading repair costs from Rentman's cost field:** costs are typed on the board.
- **A change history on tickets:** Will doesn't need it.
- **A clock per item:** the clock is per ticket.
- **Board closing tickets itself, or a greyed-out Close:** Close is always Will's press.
- **Kit marked outside a job, unmatched loose kit, or kit marked after check-in:** these never appear, the same as the Slack post.
- **The board emailing clients or writing anything** to Rentman, HubSpot or Xero: marking stays in Rentman, emails stay in HubSpot, invoices stay in Xero.

## Needs Jamie
- **More Rentman calls:**
  - reading the status of repairs on open tickets (to spot a repair closed)
  - reading lost QR-coded items (to spot one switched back on)
  - a one-off read to build tickets for every project posted since 25 Nov
  
  These would go through the Team Dashboard worker and the shared guard, as for the stock take. The call budget is to be stated in the build.
- **A new Xero read:** finding invoices with reference "M&D - [number]". Today's snapshot drops the reference and paid invoices, so it can't be reused as is. It needs deciding whether this goes in the Cloud Function's snapshot or elsewhere.
- **HubSpot reads:**
  - searching for tickets and emails with subject "FOMO Rentals M&D - [number]"
  - our later emails and client replies on them
  
  Accepted M&D tickets leave the Team Dashboard today, so they may need their own search. The board's HubSpot app has hit its rate limit before (25 Nov).
- **Who can see what:**
  - The Inventory dashboard would show client and job names, and data from HubSpot and Xero, for the first time. Its app card says it's for fleet and kit numbers, with daily bookings belonging to the Team Dashboard, and it currently makes no HubSpot or Xero calls.
  - Every signed-in team member could see M&D costs, consistent with Jamie's 26 Nov rule that money figures show to the whole team there. Guests would be kept out.
  - The app card would need updating with Jamie's OK.
- **Reversing a recorded decision:** the *Chased* button on the M&D Slack post (Will's choice, 25 Nov 2026) is removed, and the post's Rentman link is replaced by a board link.
- **Scheduled work:** the automatic updates and flags need regular reads. If they can't ride on the worker's existing refreshes, that would be a new scheduled job.
- **Writes, customer emails, deal money, deleting data:** nothing on the list. The board writes only its own tickets and notes, and sends no customer emails.
- **Anything only a person can supply:** nothing, provided the HubSpot subject and Xero reference formats above are used consistently.

## Open questions
1. **Rentman calls:** OK the extra reads, and how often to check open tickets?
2. **Xero:** where should the M&D-reference read live (Cloud Function snapshot or the worker), and is the extra call OK?
3. **HubSpot:** OK the extra reads for M&D subjects and replies?
4. **Visibility:** OK for the Inventory dashboard to show client names and M&D costs to every signed-in team member, and to update its app card?
5. **Chased button:** OK removing the button (Will's own 25 Nov decision) and pointing the post's link at the board?
6. **Invoice reminders:** please check that the automatic invoice reminders treat "M&D - [number]" invoices like any other, so payment is chased once and only once. The board deliberately leaves payment to them.
7. **Day-one tickets:**
   - Should the 7-day *Late* badge and the chase clock count from when each ticket is created on the board (switch-on day), or from the original Slack post date? Counting from the post date would make most older tickets Late at once.
   - Can the projects since 25 Nov be found from Rentman alone, or does the post history need to be stored?
8. **Two small rules to confirm with Will at build:**
   - **"Working hours":** weekdays only was agreed. Which hours of the day, and do bank holidays count?
   - **"Nothing waiting on the client":** the reading here is that a lost item not yet Returned or To Replace is waiting on the client, and our own repairs or replacements are not.
   - **No invoice due:** a ticket with every item resolved but nothing to invoice is closed with *Resolved* or *No charge*, not via *Ready to close*.

## How we'll know it works
- **The page:** Will opens the Inventory dashboard and finds an M&D page with one row per project, every project posted since 25 Nov included. Flagged tickets are at the top.
- **Opening a ticket:** when a whole project with M&Ds is checked in, a New ticket appears with its repairs, lost QR kit and "likely" loose kit. The Slack post arrives without a *Chased* button, and its link opens that ticket.
- **HubSpot updates:** when Will sends "FOMO Rentals M&D - [number]" from HubSpot, the ticket moves to Contacted by itself, marked automatic. A later email from us shows as "Chased 1×". A client reply resets the clock.
- **Xero update:** when an invoice with reference "M&D - [number]" is raised in Xero, the ticket shows Invoiced (yes, no amount).
- **Rentman updates:** when a repair is closed in Rentman, the item shows Repair Complete. When a lost QR item is switched back on, it shows Returned.
- **Flags:**
  - A Contacted ticket with no reply and no action for 24 working hours turns red with *Needs chasing*.
  - A New ticket with no M&D email after 24 working hours shows *Contact client*.
  - Any ticket open 7 calendar days shows *Late*.
- **Costs:** costs typed against items and courier lines add up to a total on the row.
- **Ready to close:** a ticket with every item resolved and the invoice sent moves to Ready to close. Will presses Close, and it moves to Closed.
- **Cover:** when Will is away, someone else presses *Take over* and sees at a glance where every M&D stands.
- **Guests:** outside guests on the Inventory dashboard never see the page.