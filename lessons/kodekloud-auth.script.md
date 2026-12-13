# Why your app keeps you signed in

Target: 9:16, approximately 60 s; reference topic: KodeKloud Authentication,
session ID → access token → refresh token (00:42–02:32). Original script.
Status: approved verbatim at Gate A on 2026-10-22. Braces mark caption emphasis,
not speech. The narration text is frozen; revisions require a new approval.
Scenario: Ada uses our fictional app Orbit. Compare two credential designs for
the same profile request; do not depict a session ID turning into an access token.

## Narration

| # | Phrase (with {keyword}) | Approx s | What we see |
| --- | --- | --- | --- |
| 1 | Why log in again after every {tap}? | 0–3 | Ada opens her profile; repeated password prompts frame the problem. |
| 2 | Ada's app, Orbit, remembers a {session}. | 3–5 | One successful sign-in opens her profile. |
| 3 | After login, Orbit issues a {random identifier}. | 5–8 | An opaque credential travels from the server to the app. |
| 4 | That's a {session ID}. | 8–9.5 | The credential receives its label. |
| 5 | The server links it to {Ada}. | 9.5–11.5 | A session-store row maps the identifier to Ada. |
| 6 | Each request carries it for a {lookup}. | 11.5–14 | Profile request reaches the server; the matching session row lights up. |
| 7 | Another design uses a signed {access token}. | 14–17 | Explicit “another design” transition retains Ada and the profile service. |
| 8 | It identifies Ada and her allowed {actions}. | 17–19.5 | Token fields show subject and profile-read permission. |
| 9 | Her app sends it to the {API}. | 19.5–22 | Access token accompanies a profile request. |
| 10 | The API checks its {signature}, | 22–24 | Signature validation succeeds using the trusted issuer's key. |
| 11 | issuer, audience, permissions, and {expiry}. | 24–26 | Validation indicators complete before profile data returns. |
| 12 | Ours lasts {fifteen minutes}. | 26–27.5 | Timer marked “illustrative lifetime” starts. |
| 13 | A stolen bearer token can be {replayed}. | 27.5–30 | A copied access token reaches the same API while still valid. |
| 14 | Short expiry limits that {window}. | 30–32 | Time advances; the expired copy is rejected. |
| 15 | But Ada shouldn't keep entering her {password}. | 32–34.5 | Ada's legitimate session continues toward renewal. |
| 16 | Her app holds a separate {refresh token}. | 34.5–37 | A distinctly labelled refresh credential appears in protected app storage. |
| 17 | It sends that to the {authorization server}, | 37–39.5 | Refresh token travels to the token endpoint. |
| 18 | never to the {profile API}. | 39.5–41.5 | The profile service remains a separate destination. |
| 19 | If valid, it gets a {new access token}. | 41.5–44.5 | Authorization server returns a replacement access token. |
| 20 | Orbit also {rotates} the refresh token: | 44.5–47 | A new refresh credential accompanies the response. |
| 21 | issue a replacement; invalidate the {old one}. | 47–49.5 | Old credential becomes invalid; the server retains its relationship to the new one. |
| 22 | If that old token reappears, {stop renewal}. | 49.5–52.5 | A stolen old refresh token is replayed; the active refresh token in its family is revoked. |
| 23 | Ada must {sign in again}. | 52.5–54.5 | Orbit requires a fresh sign-in for further renewal. |
| 24 | Short-lived access. Controlled renewal. {Fewer password prompts}. | 54.5–58 | Recap the separate access and renewal paths on the existing layout. |

58–60 s: hold the takeaway. Times are estimates, not measured narration.
Pronunciation: speak API as “A P I”; fifteen is already spelled out. Any phonetic
TTS representation must preserve the approved spoken words and caption spelling.
The “What we see” column establishes showable intent only; the full storyboard
and component choices remain subject to Gate B.

## Fact-check

Checked 2026-10-22 against primary standards and OWASP guidance. No unresolved
needs-source claims.

| Claim | Verdict | Source / note |
| --- | --- | --- |
| A session can avoid a fresh login on each request. | Correct | [OWASP session management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html): the session connects authentication to subsequent HTTP requests. |
| A conventional server-side session uses an unpredictable opaque ID, with user association retained at the server. | Correct | [OWASP ID content](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html#session-id-content-or-value). Any shortened on-screen ID is illustrative, not a secure production length. |
| The request presents the ID for a session lookup. | Simplified-but-fine | Same OWASP source; a browser commonly carries it in a cookie. The clip abstracts transport, storage, timeout and cookie protections. |
| A signed access token is an alternative example, containing subject and authorization information. | Correct for this design | [RFC 9068 §2.2](https://www.rfc-editor.org/rfc/rfc9068.html#section-2.2). Access tokens need not be JWTs; sessions and OAuth tokens can coexist. This is a comparison, not a required upgrade sequence. “Identifies Ada” means a subject identifier, not necessarily her name. |
| The resource API validates the signature, issuer, audience, expiry and requested permission. | Correct, abbreviated | [RFC 9068 §4](https://www.rfc-editor.org/rfc/rfc9068.html#section-4). This is not an exhaustive implementation checklist; token type, allowed algorithms and other applicable claims also matter. OAuth access tokens authorize resource access; they are not interchangeable with identity tokens. |
| Fifteen minutes is the token lifetime. | Illustrative | Our fictional configuration only; no universal OAuth default is claimed. |
| Possession of a bearer token permits replay; short expiry reduces exposure. | Correct | [RFC 6750 §§1.2, 5.2](https://www.rfc-editor.org/rfc/rfc6750.html#section-5.2). Expiry does not prevent theft. The example assumes a bearer token without sender binding. |
| A refresh token is a separate credential used at the authorization server, not the resource API, to obtain new access tokens. | Correct | [RFC 6749 §1.5](https://www.rfc-editor.org/rfc/rfc6749.html#section-1.5). Issuance is optional; Orbit is an example that receives one. Secure transport and storage are assumed. |
| Orbit replaces the refresh token and invalidates its predecessor. | Correct for the chosen rotation design | [RFC 9700 §4.14.2](https://www.rfc-editor.org/rfc/rfc9700.html#section-4.14.2). The server retains the relationship so it can detect replay. Rotation is not the only supported protection. |
| Reuse of an invalidated refresh token triggers revocation and fresh sign-in. | Simplified-but-fine | [RFC 9700 §4.14.2](https://www.rfc-editor.org/rfc/rfc9700.html#section-4.14.2) calls for revoking the active refresh token and a fresh authorization grant; Orbit deliberately requires fresh sign-in. This blocks renewal, not necessarily already-issued access tokens. Show a distinct refresh-token theft/replay event, not transformation of the stolen access token. |
| Short access lifetime plus controlled renewal reduces routine password prompts. | Correct | [RFC 9700 §4.14](https://www.rfc-editor.org/rfc/rfc9700.html#section-4.14). Revocation and policy can still require user interaction. |

## Numbers used

- Fifteen minutes: illustrative access-token lifetime, equivalent to 900 seconds.
- Approximately 60 seconds: production target; narration duration not measured yet.
- No fixed refresh-token lifetime or request-volume claim. Do not introduce weeks,
  a million users, or throughput figures as facts in the visuals.

## Scope for the next gate

Preserve the session → access → refresh topic progression and the reuse failure
mode. Choose reusable actors, data displays and actions for these beats; the
hero's particular phone/profile composition is not mandatory. The queue's
technique list is a candidate inventory, not authorization to add unrelated crowd
or scale scenes to this short script. Gate B must explicitly settle what fits.
