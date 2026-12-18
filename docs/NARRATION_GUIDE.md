# Narration guide for Tech Explainer Studio

Written 2026-12-13. Read this before writing or reviewing any narration (studio-script skill, Gate A).

## The intent and the mute test

A script is ready when someone who has never written code can watch the video with the sound off and still tell what is happening and why it matters. The narration exists to drive pictures. Every sentence is also a shot instruction for the agent.

We make backend engineering and system design explainers for YouTube, TikTok and other platforms, in portrait 9:16 by default. The quality bar is the approved caching hero shot and the KodeKloud-style references: concrete things moving on screen, never a slideshow of labelled boxes.

Every script must pass three tests before it goes to the agent:

- **Mute test.** Read only the "What we see" column. A non-technical friend should be able to retell the story: something was slow or broken, this thing fixed it, here is the result.
- **Picture test.** Every sentence has a shot you can describe in one line. If you cannot picture it, rewrite or cut the sentence.
- **Engineer nod.** At least one detail a senior backend engineer would agree with, such as a trade-off, a failure mode or an edge case.

Show the real technology. If the video is about Redis, the viewer should see Redis: a request entering it, the key sitting inside it, and the answer coming back.

## The eight-part story shape

Every video follows one running scenario from pain to payoff. A 60 to 90 second video has 8 to 14 beats, and each beat is one sentence or two short ones.

1. **Hook (0 to 3 s).** A concrete situation with a visible number or visible pain. "Your profile page takes 900 milliseconds to load." Never a definition, and never "In this video".
2. **The world.** A fictional app and person (Orbit, Clara, Daniel) and the real parts behind them: phone, app server, database. Name each part as it appears on screen.
3. **The pain, shown.** Make the problem physical. A meter fills red, requests pile up, the database glows, the spinner keeps spinning.
4. **Why the obvious answer fails** (optional). Bigger server, more retries. Show it not working in one beat.
5. **The mechanism, step by step.** Follow one request through the system in order: who sends what, to whom, and what changes. This is the heart of the video, so give it the most beats.
6. **The payoff.** The hero number changes in front of the viewer (900 ms to 40 ms), the meter drops, the red turns teal.
7. **The engineer's nod.** One honest catch: stale data, expiry, a stampede, a cost. Show it in one beat.
8. **The close.** One sentence the viewer keeps, plus an optional tease for the next episode.

Give about half of the running time to parts 3 to 6. Parts 1, 2 and 8 should be fast.

## Sentence rules: write for the eye and the ear

Short spoken sentences built from things you can draw and verbs you can animate.

- **Show first, name second.** Let the viewer see the thing happen, then give it its name. "The answer is now sitting in memory. That's a cache."
- **One idea per sentence**, about 6 to 14 words. Each sentence becomes one beat on screen.
- **Pace:** about 2.5 words per second. A 60 second video is about 150 words. If you go over, cut words rather than speeding up.
- **Motion verbs:** sends, waits, checks, finds, misses, stores, returns, piles up, drops. They tell the agent what moves.
- **Concrete nouns:** a request, the database, Redis, the phone. Avoid "the system", "things" and "data flow".
- **One hero number** that changes on screen. Keep every number consistent from start to finish.
- **Jargon once, with its picture.** Introduce each technical term only when it is on screen, and at most three new terms per video.
- **Talk to the viewer:** "your app", "your database".
- **One keyword per beat.** Wrap it in braces, like `{900 ms}`. It becomes the highlighted word in the caption, and it must appear in the sentence word for word.
- **Write for the voice.** Spell out what the TTS will mispronounce ("T T L", "forty milliseconds"). Use full stops for pauses. Avoid brackets, slashes and symbols.
- **Banned openers and fillers:** "In this video", "Let's dive in", "Have you ever wondered", "simply", "basically".

## Visual vocabulary: turning concepts into pictures

Write with these pictures in mind. They keep colours and motion consistent across videos, and the agent can store each one in the library to reuse. Colours carry meaning: blue is a request, teal is healthy or cached, amber is attention, red is pressure or failure.

| Concept | What we see on screen | What a non-technical viewer reads |
| --- | --- | --- |
| A request | A labelled chip travels along a line between two parts | "Something was sent over there" |
| Latency | A big counter ticking up, or a spinner on the phone | "It's slow" |
| Load or pressure | A meter filling to red; the part glows red | "It's overloaded" |
| Cache hit | The chip bounces straight back, a green HIT flash, the counter drops | "Found it fast" |
| Cache miss | The chip takes the long path to the database, a red MISS | "Had to go the long way" |
| Storing data | An entry (`profile:42`) appears inside the box | "It remembered" |
| Expiry (TTL) | A timer ring empties, then the entry fades out | "It forgot after a while" |
| Queue | Items stack up in a line and leave one by one | "Waiting their turn" |
| Failure | The part turns grey or red with an X; chips stop arriving | "That broke" |
| Retry | A chip bounces off, waits, and is sent again | "Trying again" |
| Scaling out | One server becomes three; traffic splits across them | "More hands" |
| Load balancer | A gate in front of servers sends each chip to a different one | "Sharing the work" |
| Rate limit | A bucket of tokens; each request takes one; empty means rejected | "Only so many allowed" |
| Auth token | A card or badge carried with the request and checked at the door | "Showing ID" |
| Replication | Copies flow from the main database to the replicas | "Backups kept in sync" |
| Message broker (Kafka, RabbitMQ) | Messages drop into a log or queue and consumers pull them out | "A mailbox in the middle" |

When the topic is a named technology (Redis, PostgreSQL, Kafka, Nginx), show its recognisable mark from the library. If the mark isn't in the library yet, the agent adds it.

## Script template with beat table

Copy this for every new video. Write the narration column first, then fill in "What we see" for each line. If that cell is hard to fill, the sentence needs rewriting.

```markdown
# <Video title>
Topic: <e.g. How caching works>
Format: 9:16 | Target length: <60-90> s | Platform: YouTube Shorts, TikTok
The one thing the viewer keeps: <one sentence>
Hero number: <e.g. 900 ms -> 40 ms>
Cast: <fictional app> and <user>; real parts: <phone, app server, Redis, PostgreSQL>
Engineer's nod: <the trade-off or failure mode we show>

| # | Part | Narration (keyword in braces) | ~s | What we see | Mute-test meaning |
| 1 | Hook | Your profile page takes {900 milliseconds}. | 3 | Phone with spinner; counter ticks to 900 ms in amber | "It's slow" |
| 2 | ...  | ... | ... | ... | ... |

Numbers used: <list; mark which are illustrative>
Pronunciation notes: <words the voice must say a certain way>
```

The agent turns each row into one beat. The narration column becomes the voice and the captions, and "What we see" becomes the actors and actions for that beat.

## Worked example: caching with Redis

This is a 45 second script of about 110 words in the style of the approved hero shot. The numbers are illustrative and stay consistent throughout. Read only the last column and the story still holds.

| # | Part | Narration | \~s | What we see | Mute-test meaning |
| --- | --- | --- | --- | --- | --- |
| 1 | Hook | Ada opens her profile on Orbit. It takes {900 milliseconds}. | 4 | Phone with a loading skeleton; big amber counter climbs to 900 ms | "It's slow" |
| 2 | World | Behind that screen, the app server asks the {database} for her profile. | 4 | Camera pulls back: phone, app server, PostgreSQL drawn and linked | "There's machinery behind it" |
| 3 | Pain | Now a million people open profiles. Every one is the {same query}. | 4 | Request chips stream down the line; DB load meter fills to red | "Too many people asking" |
| 4 | Pain | The database is {drowning}. | 2 | Database glows red, chips slow down, counter creeps up | "It's overloaded" |
| 5 | Mechanism | So we put {Redis} in front of it. It keeps answers in memory. | 4 | Redis appears between server and database with "in memory" inside | "A helper moved in" |
| 6 | Mechanism | The first request misses. Redis has {nothing yet}. | 3 | Chip goes to Redis, red MISS badge | "Not there yet" |
| 7 | Mechanism | So it goes to the database, and Redis {keeps a copy}. | 4 | Chip takes the long path to the DB and back; `profile:42` appears inside Redis | "It remembered" |
| 8 | Payoff | The next request is a {hit}. Straight from memory. | 3 | Chip bounces straight back from Redis; green HIT flash | "Found it fast" |
| 9 | Payoff | Ada's page now loads in {40 milliseconds}. | 4 | Counter drops 900 to 40 and turns teal; "was 900 ms" struck through; DB meter falls | "Much faster, and the DB is calm" |
| 10 | Engineer's nod | But a copy can go {stale}. So every entry gets a T T L. | 5 | Ada edits her bio; Redis still shows the old one; a timer ring empties and the entry fades | "Old copies get thrown out" |
| 11 | Close | Fast reads come from memory. {The database only answers once}. | 4 | Handwritten note: "same question, same answer"; the whole system calm | "Remember the answer, don't ask twice" |
| 12 | Tease | Next: what happens when the cache {goes down}? | 3 | Redis flickers to grey; chips pile up at the DB | "Uh oh, next time" |

## Lists: name a few

Do not read out a long list. Name two or three items and summarise the rest
("Slack. Zoom. Salesforce… and seven more."); the picture shows the full set. If one
item matters later in the story, make it one of the named ones.

## Checklist before handing to the agent

Tick every item, then give the agent the script file with one line: "Make this video with the studio-video skill. The narration is approved word for word."

- [ ] Hook in the first 3 seconds, with a visible number or visible pain
- [ ] One fictional app and person carried through the whole video
- [ ] Every row has a "What we see" you can picture in one line
- [ ] Mute test passes: the last column alone tells the story
- [ ] The mechanism follows one request, in order
- [ ] The hero number changes on screen, and every number stays consistent
- [ ] At most three new technical terms, each named while on screen
- [ ] One engineer's-nod beat (trade-off or failure mode)
- [ ] One keyword per beat, in braces, appearing word for word in the sentence
- [ ] About 2.5 words per second; total length on target
- [ ] Read aloud once: no tongue-twisters, and tricky words spelled for the voice
- [ ] Technical claims fact-checked (the studio-script skill does this and lists sources)

After the render, you review the video and each beat's audio clip. Note any line to trim, re-record or retime, and the agent applies the notes without touching the other beats.
