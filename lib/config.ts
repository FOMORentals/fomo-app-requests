/**
 * Who can ask, who approves, and which apps can be built from a request.
 * Agreed with Jamie on 17 Nov 2026 (docs/DESIGN.md). To change it, edit this file and redeploy.
 */

export type Role = "approver" | "owner" | "team";
export type Person = { email: string; name: string; role: Role };

export const PEOPLE: Person[] = [
  { email: "jamie@fomorentals.co.uk", name: "Jamie", role: "owner" },
  { email: "sam@fomorentals.co.uk", name: "Sam", role: "approver" },
  { email: "louis@fomorentals.co.uk", name: "Louis", role: "team" },
  { email: "rosie@fomorentals.co.uk", name: "Rosie", role: "team" },
  { email: "will@fomorentals.co.uk", name: "Will", role: "team" },
  { email: "margarita@fomorentals.co.uk", name: "Margarita", role: "team" },
];

export const OWNER_EMAIL = "jamie@fomorentals.co.uk";
export const APPROVER_EMAIL = "sam@fomorentals.co.uk";

/**
 * Jamie away from 9 Dec 2026 for three weeks: Sam covers everything Jamie decides (every button, Ship it on customer
 * apps included), and gets Jamie's morning message and alerts; Jamie's cards show under Needs Sam (Jamie, 8 Dec 2026).
 * Ends by itself at STAND_IN_UNTIL. To end early or extend, change the date.
 */
export const STAND_IN_UNTIL = Date.UTC(2026, 11, 30); // 30 Dec 2026, 00:00 UTC
export const samStandsIn = (now = Date.now()): boolean => now < STAND_IN_UNTIL;
/** Who gets Jamie's messages today. */
export const deciderEmail = (now = Date.now()): string => (samStandsIn(now) ? APPROVER_EMAIL : OWNER_EMAIL);
/** May press Jamie's buttons today. */
export const decidesAsJamie = (email: string, now = Date.now()): boolean => email === OWNER_EMAIL || (samStandsIn(now) && email === APPROVER_EMAIL);
/** Who can start a `/grill` (Jamie, 23 Nov 2026: only Sam). */
export const GRILLERS = ["sam@fomorentals.co.uk"];

export function personByEmail(email: string | null | undefined): Person | null {
  const e = (email ?? "").trim().toLowerCase();
  return PEOPLE.find((p) => p.email === e) ?? null;
}

/**
 * build:     small fixes are built, then Sam approves.
 * build_jamie: small wording, layout or display fixes are built, then Jamie approves; only once the app has an
 *             approved app card in its docs/DESIGN.md, otherwise proposals (Jamie, 24 Nov 2026).
 * proposal:  every request is a written proposal; Jamie decides (customers see it, or it writes to Rentman).
 * not_offered: behind the scenes, or only Jamie uses it. Claude says it's one for Jamie.
 */
export type Mode = "build" | "build_jamie" | "proposal" | "not_offered";

export type App = {
  key: string;
  repo: string; // GitHub repo under OWNER
  name: string; // what the team calls it
  mode: Mode;
  about: string; // one line, used to work out which app a request is about
  tryAt?: string; // where to try a change once it's live (Slack mrkdwn), for the requester's "it's live" DM (26 Nov 2026)
};

export const OWNER = "FOMORentals";

export const APPS: App[] = [
  { key: "dashboard", repo: "fomo-bookings-board-v2", name: "Team Dashboard", mode: "build", about: "the bookings board: tickets, enquiries, Order Tracker, Kit Prep, Applications, Accounts Receivable, conversation window, warehouse TV (team-dashboard.fomorentals.co.uk)", tryAt: "<https://team-dashboard.fomorentals.co.uk|Team Dashboard>" },
  { key: "overtime", repo: "fomo-overtime", name: "Overtime", mode: "build", about: "overtime slots in Slack #rentals_overtime, /overtime, claiming and giving away slots, the admin page and CSV", tryAt: "#rentals_overtime in Slack" },
  { key: "whatsnew", repo: "fomo-whats-new", name: "What's new", mode: "build", about: "the #whats-new channel, /whatsnew, the history page, idea votes", tryAt: "#whats-new in Slack" },
  { key: "inventory", repo: "fomo-inventory-dashboard", name: "Inventory dashboard", mode: "build", about: "fleet and kit charts and KPIs: Overview, Explore, buy and sell decisions, cross-hire, data pages; the warehouse stock take; Kit pricing (/pricing: our day rates against London rental houses, price reviews Sam approves; not the website's rate card) (its Onboarding section is Kit onboarding, below)", tryAt: "<https://inventory-dashboard.fomorentals.co.uk|Inventory dashboard>" },
  { key: "portal", repo: "fomo-client-portal", name: "Client portal", mode: "build_jamie", about: "what clients see: quotes, invoices, Pay now, kit builder, packing checklist", tryAt: "<https://client-portal.fomorentals.co.uk|Client portal>" },
  { key: "website", repo: "fomo-rentals-website-rebuild", name: "Website", mode: "build_jamie", about: "the public website fomorentals.co.uk, the Open Account form, the rate card", tryAt: "<https://www.fomorentals.co.uk|fomorentals.co.uk>" },
  { key: "kit", repo: "fomo-kit-onboarding", name: "Kit onboarding", mode: "not_offered", about: "adding new kit to Rentman: the Onboarding section of the inventory dashboard (batches, goods in, push to Rentman) and the job behind it (a work in progress, not in use yet: Jamie, 24 Nov 2026)" },
  { key: "consignor", repo: "fomo-consignor-portal", name: "Consignor portal", mode: "build_jamie", about: "what consignors (kit owners such as FKF One) see about their kit and commission", tryAt: "<https://consignors.fomorentals.co.uk|Consignor portal>" },
  { key: "requests", repo: "fomo-app-requests", name: "App requests", mode: "proposal", about: "this #app-requests channel itself: the questions, approvals and builds", tryAt: "#app-requests in Slack" },
  { key: "status", repo: "fomo-status-dashboard", name: "Status dashboard", mode: "not_offered", about: "Jamie's traffic-light view of every system" },
  { key: "function", repo: "fomo-cloud-function", name: "Rentman-HubSpot link (Cloud Function)", mode: "not_offered", about: "behind the scenes: Rentman to HubSpot deal sync, KPI sheet, Xero export, invoice reminders" },
  { key: "rentmancore", repo: "fomo-rentman-core", name: "Rentman core", mode: "not_offered", about: "behind the scenes: the shared Rentman library" },
  { key: "gmail", repo: "fomo-gmail-mcp", name: "Gmail connector", mode: "not_offered", about: "Jamie's own Gmail connector for Claude" },
];

export function appByKey(key: string | null | undefined): App | undefined {
  const k = (key ?? "").trim().toLowerCase();
  return APPS.find((a) => a.key === k);
}

/** Jamie's app principles (24 Nov 2026), read fresh from this repo at every request and given to every build. */
export const PRINCIPLES_FILE = "rules/APP-PRINCIPLES.md";

/** The files Claude reads, fresh from GitHub at every request, to check a request against Jamie's decisions. */
export const NOTES_FILES = ["docs/DESIGN.md", "CLAUDE.md"];

/** At most this many builds run at once (design: guard rails). */
export const MAX_BUILDS = 3;
/** Times an approved change is rebuilt on top of others that went live first, before it merges as it is. */
export const MAX_CATCH_UPS = 2;
/**
 * "Why is the app doing this?" questions (Jamie, 20 Nov 2026): Claude reads the app's code on GitHub, read only.
 * Every app the team can ask about (build and proposal apps), each with the "App question" workflow. Not the
 * behind-the-scenes ones (Cloud Function, Rentman core, Gmail connector, Status dashboard): Jamie, 20 Nov 2026.
 */
export function canLookInto(app: App | undefined): app is App {
  return !!app && app.mode !== "not_offered";
}
/**
 * Questions are looked into in this private repo, with read-only live data: app data, logs, then HubSpot, Xero and
 * Rentman (Jamie, 25 Nov 2026). It holds the read-only access once, and keeps questions out of public app repos.
 */
export const QUESTIONS_REPO = "fomo-app-questions";
/** At most this many looks into the code per question, then it goes to Jamie. */
export const MAX_LOOKS = 2;

/** Grill: at most this many rounds, of at most this many questions. */
export const MAX_ROUNDS = 2;
export const MAX_QUESTIONS = 3;

/** The App requests board, a Team Dashboard tab for Jamie and Sam (Jamie, 8 Dec 2026). */
export const BOARD_URL = "https://team-dashboard.fomorentals.co.uk/?tab=app-requests";
