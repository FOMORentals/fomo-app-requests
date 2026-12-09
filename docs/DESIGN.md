# App requests: design decisions

Designed with Jamie on 17 Nov 2026 (19 questions, all agreed). The longer write-up is the design doc
https://claude.ai/artifact/XzyLQLrNgBUjrEndwLt6nQ. Keep this file current: when a decision changes,
change it here the same day (rule 7).

## App card
Approved by Jamie, 24 Nov 2026. #app-requests uses this card to tell which app a request belongs to; a request
for something under "Must never" goes against Jamie's decision, so it goes to Jamie as a proposal. Change it
only with Jamie's OK, in the same pull request as the change.

- **What it's for:** This channel: requests, questions, grills, the Start here tab.
- **Who uses it:** The whole team.
- **Must never:** Build or ship without Sam's or Jamie's tap; settle a clash between two people's requests.
- **Belongs elsewhere:** Website listings (/list-kit, its own channel).

## Who and where
- Requests go in Slack **#app-requests**. Threads are visible to the whole channel.
- Only Sam, Louis, Rosie, Will, Margarita and Jamie can request (`lib/config.ts`). Anyone else is told to ask Jamie.

## The mini grill (Jamie, 17 Nov 2026)
- Up to 2 rounds of up to 3 numbered questions, each with a suggested answer, to sharpen the request and
  catch errors of logic. Claude may skip it only when the request is obviously clear. The requester cannot skip it.
- Quiet requester: one nudge after 1 working day, closed after 3 working days, reopened by replying.
  Bank holidays count as working days.

## Checks
- If the app already does it, Claude explains how and nothing is built.
- **If the request contradicts one of Jamie's recorded decisions, Claude quotes it with its date and it
  becomes a proposal for Jamie, even when Sam asked.** Checked on the request and again on the final summary.
- If there is no recorded decision on the topic, Claude says so in the thread and in the approval DM.
- Decisions are read fresh from GitHub at every request: each app's `docs/DESIGN.md` and `CLAUDE.md`.
- The requester taps ✅ on a "Here's what I'll do" summary before anything is built or proposed.

## Small and bigger
- **Small** fixes are built automatically on Team Dashboard, Overtime, What's new and Inventory dashboard.
- **Bigger** requests become proposals only: anything new; deal money, payments or invoices; customer emails;
  Rentman writes or more Rentman calls; HubSpot or Xero writes; logins and who can see what; new scheduled jobs;
  deleting data; anything on this app; any contradiction.
- **Built, Jamie checks** (Jamie, 24 Nov 2026): on Client portal, Website and Consignor portal, small wording, layout or
  display fixes are built and Jamie (not Sam) approves the finished change. Anything that changes what those apps do, store or send is bigger.
  Each app switches on only once its approved `## App card` is in its `docs/DESIGN.md` and it has the build
  workflow; until then its requests stay proposals ("no approved app card yet").
- **Not offered:** Cloud Function, Gmail connector, Rentman core, Status dashboard, and Kit onboarding (including
  the Onboarding section of the inventory dashboard) while it's a work in progress (Jamie, 24 Nov 2026).
- Safety net: a "small" build that turns out to touch a bigger area stops and becomes a proposal (on every tier).

## Approvals
- Sam approves small fixes, including his own, except on the "built, Jamie checks" apps, where Jamie does.
  Jamie approves bigger ones and contradictions.
- When Jamie taps "Build it" on a proposal, the finished change comes back to Jamie, not Sam. On a team app
  ("build" apps: Team Dashboard, Inventory, Overtime, What's new) with passing checks it goes live with no second tap
  (Jamie, 8 Dec 2026: "can it go from build it to launch?"); customer-facing apps still wait for his Ship it.
- "Build it" is Jamie's go-ahead for the reasons the proposal named (for example extra Rentman calls); the builder
  doesn't stop for those. If it stops for something else, Jamie gets a "Couldn't build" message once, never the same
  proposal again (19 Nov 2026, after Will's Kit Prep initials request came to Jamie three times).
- Sam sees proposals and can comment; Jamie decides.
- **Nothing ships without a tap** (Build it counts, above). If Sam doesn't tap, he gets one reminder at 9:00 London
  the next working morning; Jamie's waiting items are in his morning message instead (below).
- What's new announces as usual; Jamie still gets the note by DM first with the 1-hour hold.

## Builds and cost
- Builds run in GitHub Actions with the Claude Code CLI on Jamie's Claude subscription
  (`CLAUDE_CODE_OAUTH_TOKEN`), model Opus 5.5. Switch to a capped API key (£100/month, DM at £80) if his
  limits bite.
- The Slack side uses a small API key on the jamie@fomorentals.co.uk Console org with a spend limit.
- Guard rails: no live keys in builds; builds can't edit `.github/`, `.env` files or `vercel.json`;
  request text is data, not instructions; at most 2 retries per build; at most 3 builds at once.

## Keeping decisions current (Jamie, 17 Nov 2026, all five)
1. Per-app design notes (`docs/DESIGN.md` + `CLAUDE.md`), read fresh at every request.
2. The "Design notes" GitHub check (`templates/design-notes.yml`, copied into each app repo).
3. Decisions made in a chat are written down the same day (engineering rule 7).
4. A Monday sweep compares project memory with the notes and DMs Jamie any gaps.
5. "No recorded decision" is shown in DMs.

## Audit, 19 Nov 2026 (Jamie)
- The questions stay as they are (up to 2 rounds of up to 3, with suggested answers). Jamie: harder questions only if they make a material difference; the first 8 requests showed none. Look again after about 20 requests.
- A change that needs information the design notes don't say the app already has (from Rentman, HubSpot, Xero or anywhere else) is "bigger" and goes to Jamie, never a small fix built on an assumption.
- Small fixes tell the requester Sam checks them; only proposals mention Jamie.
- If the live check for a merged change keeps erroring for 45 minutes, Jamie gets one DM saying why, instead of the error only reaching the logs.
- Changes built side by side can't clash (Jamie, 19 Nov 2026: "as robust as possible"). When a change is approved, the bot checks whether another change to the same files went live after it was built. If so it isn't merged: it's rebuilt on top of the live version (the build robot merges the latest version in and Claude resolves any clash), and comes back for approval. Design notes and team-note pictures don't count as a clash (nearly every change edits them); if GitHub refuses the merge anyway, that also triggers the rebuild. At most twice, then it merges as it is. Chosen over a one-at-a-time queue, which would make a run of requests wait on each approval.

## Two journeys, problem first (Jamie, 24 Nov 2026)
- The Start here page opens by saying there are two things to do in the channel: ask why an app does something
  (looked into, never changed) or ask for a change. Jamie: it read as if the channel were only for building.
- The team is asked to describe the problem, not the fix: what they were trying to do, what got in the way, who it
  affects and how often. The bot works out the fix, so a request isn't steered by an assumption in its wording
  (Jamie). The reading the bot shows first is labelled "The problem", and principle 1 is "Start from the problem,
  not the fix" (it was "Start from the outcome"). Sam's grill starts from the problem too.
- The channel keeps its name, #app-requests (Jamie chose, 24 Nov 2026, over #app-help).

## App principles and app cards (Jamie, 24 Nov 2026)
Jamie: the team (and he) aren't product designers, so the bot should catch poor requests and push them towards good
practice, and it should know exactly what each app does and must never do.
- **FOMO app principles**: `rules/APP-PRINCIPLES.md` in this repo, Jamie's list. Read fresh from GitHub at every request
  and given to every build with the engineering rules, so an edit to the file applies without a deploy. A request that
  goes against one gets one kind line naming it and the better version as the suggested answer; the requester can still
  say no (the plan then says so). Principles steer, they don't block. No file, no check.
- **App cards**: an `## App card` section at the top of each app's `docs/DESIGN.md` (what it's for, who uses it, must
  never, belongs elsewhere). Claude uses it to place a request in the right app; a request that asks an app to do
  something its card says it must never do is a contradiction, so it goes to Jamie.
- Jamie approved both on 24 Nov 2026 (https://claude.ai/artifact/WUBcGLWhLb1NZ8Pf6tb9Rv), with a "House style" section
  in the principles file: only FOMO's own look and words; general design practice is left to Claude (Jamie asked
  whether Claude needs UX rules: no, only what it can't guess). The "works on a phone in the warehouse" principle
  was dropped (Jamie).

## Requests that repeat or clash (Jamie, 24 Nov 2026: "too many cooks spoil the broth")
- Every turn, Claude also sees the other requests posted in #app-requests in the last 30 days (what each person first
  posted; one Slack call). Before, open requests were never compared with each other, only with recorded decisions.
- **A repeat** (someone already asked for the same thing): the bot says so kindly, naming who and when, asks whether
  it's the same, and the summary and Sam's approval DM link the other request. It isn't blocked.
- **A clash** (doing this would undo or pull against what someone else asked for, e.g. hide a column another asked to
  add): it's never settled by whoever asked last. It becomes a proposal for Jamie with both requests linked; Sam sees
  the copy and can comment. Code enforces it (`enforce`).
- Only when it's clear; two requests about the same screen that don't overlap are neither.

## Things only a person can supply (Jamie, 23 Nov 2026)
- After Louis's "In-house prep" request failed at build because nobody had been asked for the Rentman field's ID:
  when a change needs something only a person can create or look up (most often a Rentman extra input field and its
  ID; also a HubSpot property, a Slack channel, a sheet link, a wording or price), Claude says so in so many words,
  in its own "Before this can be built, I need you to" box, separate from the numbered questions: what to create
  (name, Projects / Contacts / Equipment, type) and where to find the ID (Rentman: Settings, Extra input fields, first
  column). It never guesses one.
- It gets one extra round just for that if the questions used up theirs. The summary shows the value it will use
  ("Using: ... 54") so the requester checks it. Still missing then, the request goes to Jamie as a proposal naming
  what's needed, and his Build it asks him for it before anything is built.
- The value goes to the builder in the issue under "Details the team supplied (use exactly these)"; the builder is
  told never to guess one and to say exactly what's missing if it has to stop.
- "Try again" on a failed build opens a box for anything the build needs this time (e.g. the field ID); it can be left
  empty.

## Request tracker (Jamie, 23 Nov 2026)
- After Friday 20 Nov, when requests came in faster than Jamie could follow away from his desk: #app-requests has a
  **Request tracker** tab (the channel canvas), one row per request: what was asked, who asked, which app, the date,
  the status in plain English and links (thread, preview, PR).
- One table (Jamie, 24 Nov 2026: a table per group looked messy), with a "Waiting on" column, sorted in this order:
  Jamie, Sam, the person who asked, the bot working on it, failed, and done in the last 14 days; newest first within
  each. A line above it counts each. Requests from the last 30 days, the same window the bot already reads.
- A request whose post was deleted is left off (Jamie, 24 Nov 2026): there is nothing left to track.
- Chosen over a Slack List: a List can be edited by hand and drift from what the bot knows. The canvas is redrawn
  whole from the requests' cards, so the threads stay the single source of truth.
- Event driven: it is redrawn whenever a request moves on. No new scheduled job; the existing 15-minute tick also
  redraws it from what it already reads, to catch up after a failed redraw. It never overwrites a channel canvas the
  bot didn't write.
- The canvas is fixed by `TRACKER_CANVAS_ID` (in Vercel); the bot never creates one (23 Nov 2026: Slack didn't
  report the channel's canvas back, so the first version made a second canvas on its next redraw).

- **One tab: "Start here"** (Jamie, 24 Nov 2026, tidy-up so the team isn't overwhelmed): the same canvas has a short
  "How #app-requests works" on top and the tracker underneath ("What's in progress"). It replaces the hand-made
  "How to ask for app changes" canvas, which had drifted (it said 3 questions and missed sizes, questions and grills).
  The how-to is written by the bot from `lib/howto.ts` on every redraw, so a change to how the bot works reaches the
  tab within 15 minutes of going live, with no GitHub Actions and no new job. Its numbers come from `lib/config.ts`;
  its words are checked by a test that fails when what the team sees changes (`HOWTO_REVIEWED_FOR`). Jamie: no list of
  apps, no `/list-kit` and no `/grill` on it. The canvas title is set by hand in Slack (setting it from the bot adds a
  duplicate title line).
- **Done elsewhere** (23 Nov 2026): when a request waiting on Jamie (passed to him, a proposal, or a failed build) was
  finished outside the bot, for example built directly in another thread, Jamie taps "Done elsewhere" on its status
  card and can add where (a PR link). It becomes Live (or Answered, for a question), nothing is built, a failed build's
  issue is closed, the requester is told it's done, and the tracker updates. Only Jamie can use it.
- **The bot spots it itself** (Jamie, 24 Nov 2026: "check whether the job has been done elsewhere itself"). On the
  existing 15-minute tick (no new job), for each request waiting on Jamie or failed, it reads the pull requests merged
  into that app since the request was asked and asks Claude whether one clearly does what was asked. If so, it marks the
  request done and posts "this looks done… tap Undo if that's wrong" in the thread. A reply from Jamie in the thread
  saying it's done or sorted counts too, for things sorted without a code change (Jamie, 24 Nov 2026). Jamie, Sam or the requester can
  Undo; that pull request is never matched to it again. Unsure means it's left alone (a wrong "done" is worse than a
  missed one). It doesn't close GitHub issues or settle Jamie's DMs itself. At most 2 Claude calls a run, and only when
  a new pull request has merged or Jamie has replied since the last check.
- **The requester is told by DM when it's live** (Jamie, 26 Nov 2026: "do they get tagged? If not, can they get DM'd
  … a few words saying the changes have been made"). They were already @mentioned in the thread; now they also get a
  short DM: "Your request is live ✅ *name* (app)", a try-it link for the app (`tryAt` in `lib/config.ts`) and a link
  to the thread. It goes out when a built change's live deploy is confirmed, when Jamie taps Done elsewhere, and when
  the bot spots it done itself (then the DM also says "tap Undo there if it isn't right", and an Undo rewrites the DM
  to "Sorry, too soon"). Jamie's own requests get no DM. A failed DM is reported, and the request still goes live.

## "Why is the app doing this?" questions (Jamie, 20 Nov 2026)
- The team can ask why an app behaves the way it does (something not refreshing as expected, a button not doing
  what they thought) in #app-requests itself, not a separate channel: the answer is often "that's broken, fix it",
  and fixes already live here. Aim: they understand the right process, or they find something to fix and get it done.
- If the design notes clearly answer it, Claude answers straight away. Otherwise it **looks into the app, read only**:
  the "App question" workflow (`templates/app-question.yml`, copied into each app repo next to the build robot)
  reads the code, design notes, recent changes, the live deploy's state and failed GitHub runs. It never changes
  anything and never guesses.
- It answers with one of four findings: **Working as designed** (explains the right process), **Looks broken**
  (with a **Fix it** button; Jamie also gets an FYI DM), **Works, but could be better** (Make it a request), or
  **Couldn't tell from the code** (Ask Jamie).
- **Fix it** turns the question into a normal request with the findings already in the thread: the same summary,
  ✅, small/bigger sorting and approvals as any other request. Nothing new skips Sam's or Jamie's tap.
- Every app the team can ask about can be looked into (Jamie, 20 Nov 2026): Team Dashboard, Overtime, What's new,
  Inventory dashboard, Client portal, Website, Consignor portal and App requests itself. Not
  Cloud Function, Rentman core, Gmail connector, Status dashboard or Kit onboarding (a work in progress, 24 Nov
  2026): those questions go to Jamie. On a
  proposals-only app, Fix it becomes a proposal for Jamie as usual.
- A question about the Team Dashboard also reads the Cloud Function's code, read only (Jamie, 20 Nov 2026, after
  the first real question, Spike Wright's job 12084 on Needs Ticket Link, came back "Couldn't tell" because the
  matching happens in the Cloud Function's Rentman linker). Fixes there still go to Jamie; questions about the
  Cloud Function on its own still go to Jamie. Whether its last push deployed can't be seen from the look.
  At most 2 looks per question, then Jamie. A look that doesn't report back in 45 minutes goes to Jamie.
- **Live data (Jamie, 25 Nov 2026, after Margarita's "every Prepped card says Hold" came back "Couldn't tell"):**
  looks now run in one private repo, FOMORentals/fomo-app-questions, which holds read-only access once and also
  reads the live app data (Firestore) and Google Cloud logs, then (in later steps) HubSpot, Xero and Rentman. The
  question issue is opened there, not in the app's repo, so questions stay out of public repos. Claude never sees a
  key; each question has read limits; personal details are hidden; money amounts only when Jamie or Sam asked (the
  issue carries who asked). Its own decisions are in that repo's docs/DESIGN.md. The callback accepts
  QUESTION_CALLBACK_SECRET (that repo) as well as BUILD_CALLBACK_SECRET. Vercel server logs: not yet.

## Website listings, `/list-kit` (Jamie, 23 Nov 2026)
Planned with Jamie in the project thread "Plan Slack tool for new website kit listings" (12 questions, all agreed).
Spec: project file `website-listings/website-listing-tool-spec.md`.
- **For brand new purchases**, and for correcting a listing already live. Kit onboarding is left alone (unfinished).
- **Version 1 only finishes an item someone has already created in Rentman** (name, folder, day rate, stock) and
  given a photo. It never creates Rentman items (the "one step" version is for later) and never uploads photos
  (Rentman's API can't; a robot would need a paid Rentman user).
- **`/list-kit` from any channel**: a Rentman code, id or part of the name, or nothing for "recent ones" (created in
  the last 14 days, not on the website). Cards and approvals live in a new **#website-listings** channel, never in
  #app-requests (the build bot reads everything there).
- **The AI drafts** the name on website (only if different), the short and long descriptions in FOMO's style (copying
  live ones), the camera/lens spec fields and the At a glance rows and tech spec tables, from the manufacturer's own
  website only. "New" is on for new purchases. The AI never sets prices. It fills only blanks: an item already on the
  website starts from what the website shows, and a Brand + Model tech spec page the website already has is reused.
  Model: Haiku (as kit onboarding, Jamie 6 Oct 2026).
- **Anyone on the team** starts and edits a draft (a Slack form). **Only Jamie, Sam or Will** press Publish, Go live
  now and Take off website.
- **Publish refuses** until the item has a photo, a day rate above £0, is in the planner and its folder is under a
  website category, and both descriptions are written; it says what to fix in Rentman, with Check again.
- **Publish** = one Rentman update with only the changed website fields (custom_41-50, both shop descriptions) and
  "visible in webshop" ticked, then a re-read to check it saved. The approver's Publish is also the check of the tech
  spec page, which is saved to the website repo (a pull request merged at once, as kit onboarding does). An edit to a
  live listing shows old next to new and needs Publish again. Publish uses the Rentman writer lease shared with kit
  onboarding.
- **Live** at the next 05:41 website update, or straight away with **Go live now** (approvers, at most 3 a day:
  6 Rentman calls each). After the update the bot says "now live" with the link, or says it didn't appear (and tells
  Jamie).
- **Take off website** unticks "visible in webshop" (approvers), so a mistake can be undone.
- Drafts get one reminder to their owner after 2 untouched days. Nothing touches Rentman before Publish.
- **Rentman budget** (Jamie approved): about 5 calls per listing (find 1-2, draft 1, publish 3), folders and style
  examples cached (a day / a week), plus 6 per Go live now. All through the shared guard.
- This is the first part of this app to call Rentman and Google Cloud (Firestore fomo-bookings-board-v2 for drafts,
  the shared circuit and the writer lease; the website-sync Cloud Run job for Go live now). Drafts live in Firestore,
  not Slack metadata, because long descriptions don't fit there.
- **Cut-out photos** (Jamie, 23 Nov 2026 evening): kit photos go into Rentman cut out (transparent background,
  trimmed, soft shadow: the website's recipe), never raw. Drop a photo in a listing card's thread and the cut-out
  comes back in the thread in about 2 minutes; someone uploads it to the item in Rentman by hand (still no photo
  uploads by the app). The background remover is too big for Vercel, so it runs in GitHub Actions in this repo
  (`.github/workflows/listing-cutout.yml`, Jamie chose it over a new Google Cloud service: a few photos a week). The
  Slack token stays in Vercel: the workflow fetches and returns the photo through `/api/listings/cutout`, signed.

## Sam's grill, `/grill` (Jamie, 23 Nov 2026)
- For ideas more ambitious than a request. **Only Sam** can start one (`GRILLERS` in `lib/config.ts`); anyone else is told
  to post a normal request. (Since 23 Nov a team member's request can also become a full grill once Sam taps *Grill it*: see
  Right-sized grilling.) `/grill <idea>` works from any channel; the grill happens in a thread in #app-requests.
- **Matt Pocock's grill-me skill, word for word** (Jamie: "use the exact skill I'm referencing"). grill-me's SKILL.md only
  says to use his "grilling" skill, so the bot's instructions are `grill/skills/grilling/SKILL.md`, copied unchanged from
  mattpocock-skills 1.2.3 (MIT). Never paraphrase it; to update it, copy the new file over. **The skill decides when it's
  done**, not Sam: when its frontier is empty, Sam gets the shared understanding with "Yes, write the spec" / "Not yet"
  (the skill's "confirm you have reached a shared understanding"). He can also confirm in words.
- Around the skill it gets: where it is running (it looks facts up with read-only GitHub tools where the skill says to use
  a sub-agent, and starts each round with "What I checked"), every app's `docs/DESIGN.md` and `CLAUDE.md` (fresh),
  `grill/context/where-we-are.md` and the weekly sales review skill when they are in `grill/context/`, and Jamie's
  **framing rule**: start from the outcome the person wants, not the solution they asked for, and weigh changing what
  already exists before building anything new. Test case: Sam's "downloadable upcoming deal report" for the morning
  meeting with Louis and Rosie.
- **The spec goes to Jamie only**: a Slack DM with the .md attached, and a copy in this repo's `specs/`. It never goes
  into the build queue; Jamie reviews it with Claude and it gets built from there.
- **Claude reviews each spec automatically** (Jamie, 24 Nov 2026): a scheduled Claude check in Jamie's FOMO Apps
  Claude project runs every weekday at 08:47 SA time, reads any new file in `specs/`, and gives each one its own review
  thread there. The review only reads (code, Rentman, Slack, HubSpot, other work in flight) and ends with
  go / change this / don't build. Nothing is built until Jamie says so. The bot itself is unchanged apart from the DM
  wording; `specs/` is the hand-off, so a spec must keep being saved there.
- **"/grill idea" typed as an ordinary message** in #app-requests also starts a grill, in Sam's own thread (23 Nov 2026:
  Sam's first one arrived as text, before `/grill` was installed in Slack, and the normal request flow asked him 3
  questions). A thread like that which the request flow already took becomes a grill on Sam's next reply there; the
  request is closed. From anyone else, "/grill" as a message is an ordinary request.
- Others can chip in on the thread (Claude reads it), but only Sam's replies move the grill on. No reminders, no new
  scheduled job, not on the Request tracker (it isn't a request). Opus, high effort, on the bot's existing API key.

## Right-sized grilling (Jamie, 23 Nov 2026)
Jamie: the team (and Sam) can't judge when a request needs a full grill, so the bot decides how deep each request goes.
One front door: everyone posts in #app-requests as usual; Sam's `/grill` still goes straight to the full grill.
- **Reframe first.** A change request's first answer is "Here's how I read this": what they're really after (the outcome,
  not the thing they named), what the apps already do, and a size. The requester taps **Yes, that's it**, or replies to
  correct it and the bot reads it again. Not for "why is the app doing this?" questions, Fix it, or apps not offered.
- **Three sizes.** *Quick fix* (typo, wording, a broken button): no question, or one. *Change* (a column, a filter, a
  reminder): the mini grill as before. *New idea* (a new screen, report or routine, another system's data, customer
  emails, a change to how the team works day to day): the full grill. When unsure between change and new idea, the bot
  picks new idea, and Sam decides.
- **Sam OKs a team member's full grill** (Jamie chose Sam). He gets *Grill it / Keep it small / Park* in a DM and in the
  thread (Jamie can press them too). Grill it: the requester gets Matt Pocock's grill in their own thread, as Sam's
  `/grill` does, and the spec goes to Jamie only, with a copy of the link to Sam; never into the build queue. Keep it
  small: the usual few questions. Park: the requester is told it's parked. Sam's and Jamie's own new ideas go straight
  to the full grill.
- **Step up.** If the answers show a change is really a new idea (customer emails, a new screen, another system's
  data, a new routine), the bot says so and asks Sam as above; the requester can instead tap *Keep it small (…)*,
  which drops the part that made it big. A request kept small doesn't step up again.
- **One message, one tap** (Jamie, 24 Nov 2026, tidy-up so the team isn't overwhelmed): for a quick fix or a change,
  "Here's how I read this" and the first questions come in one message, with no "Yes, that's it" button; the
  requester's reply confirms the reading or corrects it. A quick fix with nothing to ask goes straight to the summary,
  with the reading at its top. Only a new idea keeps the "Yes, that's it" button, because Sam is asked next. The
  requester's only tap is ✅ on the summary ("Yes, build it" for a small fix, "Yes, send it to Jamie" for a bigger one).
- **Progress shows in the status line**, not as new messages (Jamie, 24 Nov 2026): queued, building, built (waiting
  for Sam or Jamie, with a Preview link) and going live update the status card at the top of the thread. The thread
  only gets a new message when someone needs to act or something went differently (live ✅, couldn't build, bigger
  than it looked, rebuilt on top of another change, a person's comment).
- Built in `lib/prompt.ts` (`reframe`, `step_up`, `enforce`), `lib/handlers.ts` (buttons) and `lib/grill/`
  (`grillRequest`: the interviewee is whoever asked). The tracker shows "Bigger idea: Sam to say full grill?" under Sam.

## Side conversations (Jamie, 24 Nov 2026)
Jamie: the bot kept joining in when people talked to each other in a request's thread (Rosie's quote 12812 question:
after Jamie wrote "I'm checking this one now", Rosie's reply to him made the bot look into the app again).
- **Once someone other than the requester joins the thread, the bot steps back.** The requester's later replies are left
  to the people talking; the bot doesn't answer, ask or look again.
- **It comes back when mentioned** (@App requests), by the requester or anyone on the team, or when someone taps one of
  its buttons. Once it has posted again it carries on as usual until someone else joins in again.
- The requester gets one note only they can see ("I've stepped back because Jamie has joined in…") on their first reply
  after it steps back, so they know why it went quiet. Not repeated.
- **The same when the requester @mentions someone else** (Jamie, 25 Nov 2026: after the bot answered a question Jamie
  had re-asked for Rosie, his "@Rosie let me know if this answers things for you" got a second answer). A message that
  mentions a person and not the bot is for that person, and so are the requester's replies after it, until the bot is
  mentioned or posts again. Mentioning the bot as well (@Rosie @App requests) still asks the bot.
- The tick (nudges, timeouts, Done detection) is unchanged. Chosen over "only answer @mentions" (more work for the team
  on every request) and a "Leave it to me" button (one more tap; joining in already says it).

## The App requests board (Jamie, 8 Dec 2026)
- **Specs join the Build it flow** (Jamie, 8 Dec 2026, decision card: "Merge into the flow"). A finished grill's spec
  becomes a proposal card under Needs Jamie (Needs Sam while he stands in): Build it / Not now / Decline, with a link
  to the spec. A team member's grill uses its request card; Sam's own /grill gets a new one. The app is the request's,
  else the one app the spec names; if none, Build it asks which. The build issue carries the whole spec. The board's
  Specs tab is gone. Grills still never build by themselves.
- **No decision buttons in Slack threads** (Jamie, 8 Dec 2026 evening, on Will's M&D grill: "why was that button in
  Slack?"). Sam's Grill it / Keep it small / Park is on the board only; the thread just says Sam is deciding on the
  Team Dashboard, then shows the outcome. The status card's "Done elsewhere (Jamie)" button is gone; the cron redraws
  old cards once without it. The team's own buttons stay (Yes that's it, Keep it small, confirm).
- **Clear** (Jamie, 8 Dec 2026, "how do I get rid of these? They're obvs out of date"): any card waiting on the team
  (a question that errored, a requester who never answered, a "couldn't tell" answer) has a Clear button for Jamie or
  Sam. It closes the request quietly (no thread post, no DM); a reply in the thread reopens it, as with "closed".
  Clicking a card on the board opens a pop-up with the conversation (people and this bot, status card and other bots
  left out; one Slack read on open, `/api/board/thread`), its buttons, and Open in Slack (Jamie, 8 Dec 2026: "a pop up
  that cleanly shows the conversation", replacing the jump to Slack the same day).
Jamie found the Slack side too much: about 77 messages to him in two weeks across six places, and a 300-word
proposal. Decided the same day ("Agree", then "build it"):
- **Jamie and Sam see and decide on a board**, the "App requests" tab on the Team Dashboard (Jamie and Sam only):
  one column per stage (With the team, Needs Jamie, Needs Sam, Building, Done in the last 14 days), each card a
  title, a one-line problem and a one-line change; the full summary, thread and change behind a click. Its buttons
  run the same code and rules as the Slack ones (`boardAction` in `lib/handlers.ts`, through `/api/board/action`).
  Data: `/api/board` (`lib/board.ts`, `lib/board-data.ts`), server to server with `BOARD_API_KEY`.
- **No more one-by-one DMs to Jamie**: no proposal DM, no "Ready to ship", no "Couldn't build", no "FYI looks broken",
  "A request/question for you", no spec DM, no 9:00 reminder. Instead **one morning message** at 08:00 Cape Town
  (06:00 London) on working days: what needs him, what went live, what was found broken, new specs, link to the
  board. Sent only when there's something. Alerts that something itself broke (build timed out, deploy failed or
  slow) still DM him (rule 1).
- Sam's DMs are unchanged for now (handover to Sam comes later). The requester's thread is unchanged.

## Sam covers while Jamie is away (Jamie, 8 Dec 2026)
Jamie is away from 9 Dec 2026 for three weeks and chose "Sam covers everything": until `STAND_IN_UNTIL` in
`lib/config.ts` (30 Dec 2026), Sam may press every button Jamie can (Build it, Ship it on customer-facing apps, Done
elsewhere, supplying what a build needs), gets Jamie's 08:00 morning message and alerts, and Jamie's cards show under
Needs Sam on the board. It switches back by itself on that date; to end early or extend, change the date.

## Slack for the team, the board for decisions (Jamie, 8 Dec 2026)
"Slack should become the place where the team propose, questions, chat with the bot, but the team dashboard is where
Sam and I should be making the decisions. Sam and I should be hassled as little as possible by Slack."
- No decision DMs to Sam either: no proposal copy, Ready to ship, Couldn't build, reminder, Grill it gate DM or spec
  link. Sam's Grill it / Keep it small / Park are on the board (and still in the thread, where the requester sees them).
- Jamie and Sam each get one 08:00 (Cape Town) morning message on working days: what waits on them, what went live,
  what was found broken, new specs. Silent when empty. While Sam covers, only Sam gets one.
- Kept as DMs, because nothing may fail silently: a build that never reports back, a failed or missing live deploy,
  a broken question hand-off. They go to Jamie, or Sam while he covers.

## Weekly sales review, `/sales-review` (Jamie, 9 Dec 2026)
- `/sales-review` opens a form with a start and end date (Jamie, 9 Dec 2026): start defaults to the day of the last
  Wednesday pack (then it starts exactly where that pack stopped), end to today; at most 120 days.
- While Jamie is away, Sam runs the Wednesday 11:00 bookings meeting. The sales review pack (HTML + PDF) arrives in
  Sam's Slack DM from this app every Wednesday at 08:17 UK, and `/sales-review` gets a fresh one any time (about 20
  minutes). Only Sam and Jamie may use it or receive it: it shows each bookie's numbers.
- The pack is built by the "Weekly sales review" workflow in FOMORentals/fomo-app-questions (read-only HubSpot, Jamie's
  skill and builder). This app only opens the request (an issue labelled `sales-review`) and delivers the files; the
  Slack token stays here (`/api/sales-review/callback`, signed with QUESTION_CALLBACK_SECRET).
- A failed run DMs the person who would have got the pack, and Sentry.
