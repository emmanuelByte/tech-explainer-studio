# Storyboard: Why your app keeps you signed in

Format: 1080×1920 portrait, 60 s target. The narration in
`videos/03-why-you-stay-signed-in/script.md` is approved verbatim. This is an original
Orbit/Ada scenario that borrows teaching techniques, never third-party layouts,
branding, names, or assets.

## Stage layout (portrait)

One persistent stage holds two views of the same subject. The first 14 seconds
use server-side sessions; at 14 seconds, the center credential area transforms
into the signed-token model while Ada, Orbit, and the Profile API keep their
positions. At 35 seconds, the same credential area opens the renewal path.

```text
                 handwritten chapter heading / short annotation
┌──────────────────────────────────────────────────────────────────┐
│  Orbit mobile app               Identity service                 │
│  Ada's profile / sign-in state  session or token issuer          │
│        │                                  │                       │
│        └──── payload chips ───────────────┘                       │
│                         ↘                 ↙                       │
│          Profile API / validation panel                           │
│                         │                                         │
│        session table  OR  credential card / token vault           │
│                         │                                         │
│             lifetime bars / replay and renewal outcome            │
├──────────────────────────────────────────────────────────────────┤
│                  reserved short-phrase caption zone               │
└──────────────────────────────────────────────────────────────────┘
```

The stage uses the hero’s navy field, paper-white app surface, blue request
chips, teal successful/healthy results, amber attention and red threat/failure.
All labels stay at least 22 px at 1080 px wide. The layout is portrait-first;
no 16:9 version is proposed in this video’s scope.

## Beats

| # | Time | Phrase | Before → after (what changes) | Technique (source) | Primitive / action | Status |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 0–3 s | Why log in again after every {tap}? | Orbit repeatedly returns Ada to sign-in; the profile stays locked. | Fixed app actor with meaningful UI state (KK-Auth); concrete hook and app-to-system causality (hero) | `appScreen.setState(locked)` | build |
| 2 | 3–5 s | Ada's app, Orbit, remembers a {session}. | One successful sign-in unlocks Ada’s profile; a session chapter heading writes on. | Persistent actor and chapter heading (KK-Auth); handwriting (hero) | `appScreen.setState(authenticated)`, `annotation` | build / hero candidate |
| 3 | 5–9.5 s | After login, Orbit issues a {random identifier}. That's a {session ID}. | Identity service emits an opaque `sid_…` chip; it lands in Orbit and receives the session label. | Labelled data handoff (KK-Auth); travelling chip (hero) | `credentialCard`, `send` | build / hero candidate |
| 4 | 9.5–11.5 s | The server links it to {Ada}. | The identical ID highlights a row mapping it to Ada in the session store. | Matching key/value row (KK-Auth, CI) | `kvTable`, `lookup` | build |
| 5 | 11.5–14 s | Each request carries it for a {lookup}. | Orbit sends the ID with profile request; Profile API gets the matching session result and unlocks data. | App → backend cause/effect (RS); anchored payload motion (KK-TLS, hero) | `send`, `lookup`, `servicePanel.setState(allowed)` | build |
| 6 | 14–19.5 s | Another design uses a signed {access token}. It identifies Ada and her allowed {actions}. | Session table dims; the credential area becomes a signed card showing `sub: ada`, `scope: profile:read`. | Persistent layout changes state in place (CI, KK-TLS); structured token object (KK-Auth) | `credentialCard.setState(issued)` | build |
| 7 | 19.5–26 s | Her app sends it to the {API}. The API checks its {signature}, issuer, audience, permissions, and {expiry}. | Access-token chip travels to Profile API; five named checks resolve one by one; profile response returns only after they pass. | Ordered exchanges (KK-TLS); service responsibility panel (KK-Auth) | `send`, `servicePanel`, `credentialCard.setState(validated)` | build |
| 8 | 26–32 s | Ours lasts {fifteen minutes}. A stolen bearer token can be {replayed}. Short expiry limits that {window}. | “Illustrative: 15 min” bar counts down; a red copy uses the still-valid token, then crosses the expiry boundary and receives rejection. | State pill/endpoint consequence (KK-TLS, WF); timer and threat state (KK-Auth) | `lifetimeBars`, `credentialCard.setState(stolen|expired)`, `send` | build |
| 9 | 32–37 s | But Ada shouldn't keep entering her {password}. Her app holds a separate {refresh token}. | Legitimate Orbit remains signed in; a distinct purple refresh credential appears in its protected storage area. | Separate data objects and app state (KK-Auth); persistent UI (CI/RV) | `appScreen`, `credentialCard.setState(stored)` | build |
| 10 | 37–41.5 s | It sends that to the {authorization server}, never to the {profile API}. | Refresh token has one allowed route, visibly bypassing Profile API; Profile API path turns unavailable for that credential. | Ordered route and clear prohibited destination (KK-TLS); service roles (KK-Auth) | `send`, `servicePanel.setState(rejectsCredential)` | build |
| 11 | 41.5–49.5 s | If valid, it gets a {new access token}. Orbit also {rotates} the refresh token: issue a replacement; invalidate the {old one}. | Authorization service returns a new access card plus successor refresh card; old refresh card changes to invalid and links to its successor. | Token handoff and lifetime comparison (KK-Auth); visible state transformation (hero) | `rotateCredential` | build |
| 12 | 49.5–54.5 s | If that old token reappears, {stop renewal}. Ada must {sign in again}. | Red replayed predecessor arrives; the active renewal chain is revoked; Orbit moves to sign-in-required state. Existing access token is shown separately and is not claimed to disappear. | Threat actor/consequence (KK-Auth); cause before effect (WF) | `credentialCard.setState(replayed|revoked)`, `appScreen.setState(reloginRequired)` | build |
| 13 | 54.5–60 s | Short-lived access. Controlled renewal. {Fewer password prompts}. | One final unchanged stage shows access route, renewal-only route, and their outcomes; hold for comprehension. | Summary changes pace and typography (CI); big concise outcome (hero) | `summaryState` composed from existing stage | build action support |

Visible state changes occur at 0, 3, 5, 9.5, 11.5, 14, 19.5, 26, 27.5, 30,
32, 35, 37, 39.5, 41.5, 44.5, 47, 49.5 and 52.5 seconds. Nothing becomes a
full-screen text card; the persistent stage carries the explanation.

## New primitives needed

| Primitive | Why this video needs it | Named states / contract | Reused later by |
| --- | --- | --- | --- |
| `appScreen` | A generic, data-driven app surface connects user-visible state to system behavior without prescribing a phone, product, or layout. | `locked`, `authenticated`, `reloginRequired`; receives a declared screen template and local data, not hard-coded Orbit content. | Login, checkout, browser, chat, upload, device-consequence lessons. |
| `servicePanel` | Named service responsibilities and validation outcomes must stay legible as the story changes. | `idle`, `receiving`, `allowed`, `rejected`, `validating`; named rows and attachment ports for messages. | Auth, TLS, load balancer, system-design and observability lessons. |
| `credentialCard` | Sessions, access tokens and refresh tokens are all visible credentials, but have distinct fields and lifecycle states. | `opaque`, `issued`, `inTransit`, `stored`, `validated`, `expired`, `stolen`, `invalidated`, `replayed`, `revoked`; generic typed fields and optional successor relation. | Auth, API keys, signed URLs, service credentials and payment authorization explanations. |
| `kvTable` | The session lookup needs an inspectable store and matched row, not a vague database box. | Rows with typed key/value cells; `idle`, `lookup`, `match`, `miss`, `revoked`. | Sessions, caches, routing, index, partition and feature-flag lessons. |
| `lifetimeBars` | The access/replay trade-off is temporal and needs more than a label. | Multiple named durations, moving “now” marker, `active`, `expired`, `revoked`; values are explicitly illustrative when authored that way. | Tokens, leases, cache TTL, retries, queues, certificates. |
| Semantic action timeline | Existing scene reveal/flow cannot describe payload ownership, state transitions, credential replacement, or route restrictions. This is a compiler capability, not a scene-specific visual. | `setState(target, state)`, `send(from, to, payload)`, `lookup(store, key)`, `validate(target, checks)`, `rotateCredential(old, replacement)`, `revoke(target)`; all refer to stable semantic IDs and cue timing. | Every stateful app, data-flow, protocol and failure explanation. |

`annotation` and the travelling-chip motion are proven in the hero, but remain
compiler gaps: they should be promoted as part of the semantic action timeline
rather than copied into this video. `bigNumber` is not needed in the approved
narration, so this storyboard does not add it.

## Capability gaps

1. The current lesson spec has nodes, edges, emphasis, flow dots and sequence
   overlays, but it cannot describe persistent app UI, semantic data objects, or
   state changes. Add a declarative actor/action model in a focused lesson-spec
   domain module; do not hard-code authentication or Orbit in the compiler.
2. Existing `flow` has unlabeled dots. Add `send` for a labelled payload bound to
   source and destination attachment ports; it owns a frame interval and can
   trigger arrival-dependent state transitions.
3. Existing narration cues already anchor events. Extend the cue grammar and
   validation only to reference declared action IDs. Deterministic compilation
   must produce the same actor states at any requested frame for player/export
   parity.
4. New persisted actor/action fields require a schema version, migration,
   the project schema, pure timing/state tests, and 9:16 demo stills for
   every primitive state before the storyboard’s primitives are marked library.
5. The approved narration says no generic app shell, so `appScreen` must have a
   neutral contract capable of a phone, browser or other surface. The video’s
   Orbit profile is an authored instance, not the component’s default identity.
