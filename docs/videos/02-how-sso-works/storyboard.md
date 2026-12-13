# Storyboard: How single sign-on works

Video: `videos/02-how-sso-works` · 9:16 (1080×1920) · ~95 s · no captions.
Narration: `videos/02-how-sso-works/script.md`, approved word for word (Gate A, 2026-12-13).
Cast: Lumen (fictional company), Sarah (leaving), Tom (new hire, Sales), IT.

## The one picture the viewer keeps

Ten app tiles, each with its own padlock, and a single **front door** (the identity
provider) standing in front of all of them. Before SSO, IT locks ten padlocks by hand
and misses one. After SSO, one switch at the door locks all ten at once.

## Stage layout (portrait, one persistent stage)

```text
 y   80  emmanuelbyte · how single sign-on works
 y  190            handwritten chapter: "friday" / "day one" / "one front door" / "monday" / "friday again"
 y  380  [Sarah / Tom person card]                [calendar: FRI 13 DEC]
 y  700  ── act area ──  cold open: IT's offboarding checklist (panel, 10 rows)
                         flashback: stacked login forms, sticky note, the key
                         mechanism: Sarah's phone (left)  ⇄  FRONT DOOR (centre)  ⇄  Slack (right)
 y  900                      [ FRONT DOOR · identity provider ]   (from beat 11)
                     ten links fan out from the door to the tiles
 y 1300  [Slack] [Google] [Zoom] [Jira] [Notion]
 y 1500  [Figma] [Salesforce] [Workday] [DocuSign] [AWS]      <- tiles with padlocks
 y 1720            big counter: "10 passwords" -> "1"
```

The app grid never moves; everything else happens above it. Padlock colours: grey =
locked by hand, teal = open for the right person, red = danger / open when it should not be.

## Beats

| # | ~Time | Narration (key) | Before → after: what changes on screen | Technique (source) | Library piece | Status |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 0–4 | Friday. Sarah's last day… {offboarding list} | Sarah's card + calendar "FRI" pop in; IT's checklist panel slides in with ten app rows; the ten tiles appear below, all teal/open | persistent stage, concrete hook (hero); app UI state (KodeKloud) | personCard, calendar, panel, appTile ×10 | build (personCard, calendar, appTile) |
| 2 | 4–8 | {Ten apps}… Slack. Google Workspace. Zoom. Jira. | Each row ticks **as its app is spoken**; matching tile pulses | cause → effect on the word (KodeKloud) | panel `checked`, **word cues**, `targets`+stagger | build (word cues, targets) |
| 3 | 8–12 | Notion. Figma. Salesforce… {AWS}. | More ticks; each tile's padlock clicks shut (grey) as named | same | appTile `lock` | build |
| 4 | 12–15 | Ten admin panels. Ten logins. {Ten deletions}. | Counter climbs 0 → 10 ("deletions"); three admin-panel cards flick past | big number (hero) | bigNumber, card | exists |
| 5 | 15–18 | They close nine. {Salesforce stays open}. | Nine padlocks grey; Salesforce stays open and **glows red**, its row stays unticked | one wrong thing in a calm grid (CodewithIddris) | appTile `tone: red` | build |
| 6 | 18–22 | Three months later… {export every customer}. | Calendar flips FRI 13 DEC → MAR 14; Sarah's card greys "left Lumen"; a `customers.csv` chip slides out of Salesforce to her laptop | time skip; payload chip (hero) | calendar, send, icon `laptop`/`file` | build (calendar, icon) |
| 7 | 22–24 | It started on her {first day}. | Rewind: brief blue tint + checklist unticks backwards; chapter "day one" | rewind cut (So That's How) | **fx: rewind**, panel `checked` 10 → 0 | build (small engine fx) |
| 8 | 24–27 | Ten apps. Ten accounts. {Ten passwords}. | Ten mini login forms stack up over the act area, one per app; counter "10 passwords" | stacking (KodeKloud) | card ×10 with `targets`+stagger, bigNumber | exists + targets |
| 9 | 27–32 | …on a {sticky note}. Or worse, one password everywhere. | Sticky note slaps on with scribbled passwords; then one key chip slides into every padlock | handwriting (hero); fan-out | stickyNote, icon `key`, send ×10 | build (stickyNote) |
| 10 | 32–35 | One breach, and {every app is open}. | One tile flashes red; red chips fan to all others; every padlock turns red | failure spreads (KodeKloud threat) | appTile `tone`, send, targets | exists + targets |
| 11 | 35–40 | Too many doors… {one front door}? | The ten padlocks dim; **one big door** rises in the centre above the grid | hero object reveal (CodewithIddris) | frontDoor | build |
| 12 | 40–46 | That's single sign-on… the {identity provider}… | Door labelled "Identity provider"; ten links draw from the door to every tile | architecture forms in place (Rick) | frontDoor, links ×10 | build (door) |
| 13 | 46–51 | Sarah opens Slack… {sends her to the front door}. | Sarah's phone opens "Slack"; request chip Slack → door (redirect) | protocol hop with label (KodeKloud TLS) | phone, send | exists |
| 14 | 51–55 | She signs in there, {once}, with a code… | Phone shows the Lumen sign-in: password, then a 6-digit code screen; door badge "signed in ✓" | app UI states (KodeKloud) | phone `code` screen, badge | build (phone prop) |
| 15 | 55–61 | …a {signed pass}. Slack checks the seal… | Signed-pass card travels door → Slack; Slack's check panel ticks "seal ✓ · for Slack ✓ · not expired ✓"; "password never touches Slack" with the password chip blocked | credential object + validation (our auth video) | tokenCard, panel, send, badge | exists |
| 16 | 61–65 | Then Jira, Salesforce, Figma. The provider {already knows her}. | Passes fly instantly door → Jira, Salesforce, Figma as named; counter **10 → 1 password** | payoff number (hero) | send, word cues, bigNumber | exists + word cues |
| 17 | 65–70 | Monday. Tom joins sales… {one account}… Sales group. | Calendar "MON"; Tom's card drops into the door and joins a "Sales" pill | onboarding object (KodeKloud) | personCard, pill | build (pill) |
| 18 | 70–74 | Slack, Google Workspace and Salesforce are {ready before his coffee}. | Those three tiles light teal for Tom (passes fly), coffee icon steams beside his card | consequence (So That's How) | send, appTile, icon `coffee` | build (icon) |
| 19 | 74–79 | Engineering… Finance… {Every team}, one front door. | "Engineering" and "Finance" pills appear; each links to its tiles through the door | grouping (Rick system design) | pill, links | exists + pill |
| 20 | 79–82 | Friday again… disables {one account}. | Calendar "FRI"; Sarah's card at the door greys out with a switch flipping off | one switch (hero cause) | personCard `disabled` | build |
| 21 | 82–85 | All ten apps {stop letting her in}. Salesforce too. | All ten padlocks shut together, Salesforce last with a pulse | contrast with beat 5 | appTile, targets | exists + targets |
| 22 | 85–90 | One catch… {keep passes short}. | An old pass already in Slack shows a countdown that empties; then the pass fades | engineer's nod (our auth video) | tokenCard, lifetimeBar | exists |
| 23 | 90–95 | One door. One key. One switch… {That's SSO}. | Whole stage calm: door glowing, ten teal links, handwritten "That's S S O" | close on the one picture | write | exists |

Visible change at least every 3–5 s throughout; nothing is a full-screen text card.

## New library pieces needed

| Piece | Kind | Why this video needs it | Props / states | Reused later by |
| --- | --- | --- | --- | --- |
| `appTile` | component | ten real apps that each lock and unlock | logo, name, `lock` open/locked, `tone` teal/grey/red, `checked` | any multi-service grid: microservices, permissions, SaaS, regions |
| `frontDoor` | component | the identity provider as one door in front of every app | label, sub, `open` 0..1, glow | API gateway, auth proxy, load balancer, firewall |
| `personCard` | component | Sarah and Tom, joining and leaving | name, initials, role, group, `state` active/left/disabled | users, tenants, on-call, permissions |
| `calendar` | component | time skips (Friday, three months later, Monday) | date text, `flip` | TTL, cron, retention, billing cycles |
| `stickyNote` | component | the password sticky note | lines (handwritten), tint | bad practices, todo, notes |
| `pill` | component | groups (Sales, Engineering, Finance) as linkable objects | text, tone | Kafka topics, tags, roles, labels |
| phone `code` | prop on `phone` | the one-time code step of sign-in | code digits, `screen` | MFA, OTP, 2FA videos |
| `targets` + `stagger` | engine (action field) | ten ticks, ten padlocks, ten passes without ten copies of each action | any action may name several targets, spread by `stagger` s | every video with groups of things |
| word cues `beat/word` | engine (time ref) | tick each app **as it is spoken** (beats 2, 3, 16) | `"at": "names/Zoom"`, from the forced alignment we already run | any list read aloud |
| rewind `fx` | engine (screen effect) | the flashback cut | short tint + scanline sweep | flashbacks, "before/after" |
| icons `key`, `coffee`, `laptop`, `file` | icons (in-house) | the key, coffee, the exported file | currentColor line art | many |
| app logos ×10 | icons | Slack, Google Workspace, Zoom, Jira, Notion, Figma, Salesforce, Workday, DocuSign, AWS | see the decision below | any video with real products |
| `sso-sign-in` | recipe | app → door redirect → sign-in → signed pass back → app checks seal | app link, door, pass text | OAuth/OIDC, SAML videos |

## Decision (approved 2026-12-13): official logos where allowed, names otherwise

The script asks for the official logo files. Our rules say every icon records its source
and licence, and no vendor icon packs. Proposed rule: use each company's logo from its
**own brand or press page**, unaltered, only to name the product (no implied
endorsement), and record source + guideline in `icons/SOURCES.md`. If a company's
guidelines refuse that use, or the file is not available, that tile shows the app name
on a neutral tile. AWS, Salesforce and Google have strict brand rules, so expect some
name-only tiles. The alternative is name-only tiles for all ten (always safe, less
recognisable).

## Capability gaps (smallest extensions)

1. `targets` + `stagger` on actions (compile-time expansion; unit test).
2. Word-level time refs: `narrate` stores word times from the aligner for every beat;
   `"beat/word"` resolves to that word (falls back to an even spread before narration).
3. Rewind `fx`: one overlay action in VideoComposition.
4. Ten links fanning from one actor: works today (straight links); check legibility in stills.
