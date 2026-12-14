# How single sign-on works

Topic: Single sign-on (SSO) for a whole organisation: onboarding, daily sign-in, offboarding
Format: 9:16 | Target length: ~95 s | Platform: YouTube Shorts, TikTok
Status: **Narration approved by Emmanuel on 2026-12-13, word for word (Gate A passed).** Do not change the words without asking him.
The one thing the viewer keeps: One front door for every app means one account to create and one switch to turn off.
Hero number: 10 apps, 10 passwords, 10 deletions -> 1
Cast: Lumen (fictional company); Sarah (leaving), Tom (new hire in Sales); IT. Real apps: Slack, Google Workspace, Zoom, Jira, Notion, Figma, Salesforce, Workday, DocuSign, AWS. Identity provider shown as a generic "front door" (examples: Okta, Microsoft Entra).
Engineer's nod: sessions already open last until their pass expires, so keep passes short (beat 22).
Structure: cold open on offboarding -> flashback to day one -> SSO mechanism -> whole team (onboarding, groups) -> last day replayed.

Use the official logo files for the real apps; do not redraw them.

## Narration

| # | Part | Narration (keyword in braces) | ~s | What we see | Mute-test meaning |
| --- | --- | --- | --- | --- | --- |
| 1 | Cold open | Friday. Sarah's last day at Lumen. IT opens the {offboarding list}. | 4 | A checklist slides in with ten real app logos | "Someone is leaving; there's a list" |
| 2 | Cold open | {Ten apps} to clean up. Slack. Zoom. Salesforce… and seven more. | 4 | The grid flies in; Slack and Zoom tick and lock as named, the other seven race through | "Lots to clean up, by hand" |
| 3 | (merged into 2, 2026-12-14: the list is shortened; approved by Emmanuel, ADR 0001) | | | | |
| 4 | Cold open | Ten admin panels. Ten logins. {Ten deletions}. | 3 | Counter climbs to 10; admin panels flick past | "Tedious" |
| 5 | Cold open | They close nine. {Salesforce stays open}. | 3 | Nine padlocks lock grey; Salesforce's stays open, glowing red | "One was missed" |
| 6 | Cold open | Three months later, her account can still {export every customer}. | 4 | Calendar flips forward; a "customers.csv" file slides out of Salesforce | "Danger: data walking out" |
| 7 | Flashback | It started on her {first day}. | 2 | Rewind effect; the checklist runs backwards | "Going back in time" |
| 8 | Flashback | Ten apps. Ten accounts. {Ten passwords}. | 3 | Ten login forms stack up | "Too many logins" |
| 9 | Flashback | By Wednesday, they were on a {sticky note}. Or worse, one password everywhere. | 5 | Sticky note with scribbled passwords; then one key slides into every padlock | "Bad habits" |
| 10 | Flashback | One breach, and {every app is open}. | 3 | Red leak from one app; every padlock turns red | "One leak opens everything" |
| 11 | Turn | Too many doors. Too many keys. What if there was {one front door}? | 5 | All doors fade back; one big door appears in the centre | "A better idea" |
| 12 | Mechanism | That's single sign-on. One trusted login service, the {identity provider}, stands in front of every app. | 6 | Identity provider (the front door) appears in front of all ten logos | "One door before all apps" |
| 13 | Mechanism | Sarah opens Slack. Slack doesn't ask for a password. It {sends her to the front door}. | 5 | Request chip travels Slack -> identity provider | "Slack sends her to the door" |
| 14 | Mechanism | She signs in there, {once}, with a code from her phone. | 4 | Password, then phone code prompt; green "signed in" badge | "She proves who she is once" |
| 15 | Mechanism | The provider hands Slack a {signed pass}. Slack checks the seal. Her password never touches Slack. | 6 | Sealed card travels to Slack; Slack checks it against a key; green tick | "A trusted pass gets her in" |
| 16 | Payoff | Then Jira, Salesforce, Figma. The provider {already knows her}. | 4 | Passes flow back instantly to each app; counter drops 10 -> 1 | "No more passwords" |
| 17 | Whole team | Monday. Tom joins sales. IT creates {one account} and adds him to the Sales group. | 5 | New profile card drops into the identity provider and joins a "Sales" group | "New person, one setup" |
| 18 | Whole team | Slack, Google Workspace and Salesforce are {ready before his coffee}. | 4 | Three logos light up teal for Tom; a coffee cup steams | "Ready instantly" |
| 19 | Whole team | Engineering gets Jira and AWS. Finance gets Workday. {Every team}, one front door. | 5 | Groups of people fan out, each linked to its apps, all through one door | "Works for the whole company" |
| 20 | Replay | Friday again. This time, IT disables {one account}. | 3 | Sarah's card greys out at the identity provider | "One switch" |
| 21 | Replay | All ten apps {stop letting her in}. Salesforce too. | 3 | All ten padlocks shut together | "Everything closed at once" |
| 22 | Engineer's nod | One catch: sessions already open last until their pass expires. So {keep passes short}. | 5 | Timer ring on an old pass empties; the pass fades | "Old passes run out" |
| 23 | Close | One door. One key. One switch for the whole company. {That's SSO}. | 4 | The whole company calm, all through one door | "That's the idea" |

## Fact-check

| Claim | Verdict | Note |
| --- | --- | --- |
| The app redirects the user to the identity provider instead of asking for a password | Correct | SP-initiated flow in SAML 2.0 and OpenID Connect |
| The provider issues a signed pass; the app checks the signature; the password never reaches the app | Correct | SAML assertion / OIDC ID token, signed by the IdP and verified with its public key |
| Second app needs no password because the provider already knows her | Correct | IdP session cookie |
| IT creates one account, adds to a group, apps are ready | Simplified but fine | App assignment by group is standard (Okta, Microsoft Entra). Accounts appear inside apps via SCIM provisioning or just-in-time provisioning |
| Disabling one account stops every app letting her in | Correct with beat 22 | New sign-ins are blocked; existing app sessions last until they expire (or are revoked, if the app supports it) |
| All ten apps support SSO | Correct | Some only on business or enterprise plans |

## Numbers used

- 10 apps, 10 passwords, 10 deletions, 9 closed, 1 missed: illustrative
- "Three months later": illustrative

## Pronunciation notes

- "SSO" as "S S O"; "AWS" as "A W S"; "DocuSign" as "Doc-you-sign"; "Jira" as "Jee-ra"
