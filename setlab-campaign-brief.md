# SetLab — Product & Messaging Brief (for email campaigns)

> **Purpose:** Single source of truth for writing accurate SetLab email campaigns (Loops).
> Keep this current — update the "What's New" section whenever a feature ships.
> Last updated: 2026-11-30.

---

## 1. What SetLab is

**SetLab** (setlab.ai) is an AI co-pilot for DJs that connects the entire DJ workflow — **from building your library to walking into the booth ready to play.**

- **Tagline:** *From library to setlist.*
- **Status:** Public **beta**.
- **One-liner:** Upload your DJ library, and SetLab enriches it, plans your set for the exact gig, and exports it straight back to Serato or Rekordbox.

### The core principle (use this to frame everything)
SetLab is a **co-pilot, not an autopilot.** It does the grunt work — analyzing thousands of tracks, matching keys, pacing energy, flagging what you've already played — so the DJ keeps full creative control of the set. Never message SetLab as "AI replaces the DJ." Always "AI clears the busywork so you can focus on the mix."

---

## 2. Who it's for (ICP)

- Working/gigging DJs (clubs, weddings, corporate, lounge, festivals, open-format).
- Serato **and** Rekordbox users.
- DJs with large libraries who spend hours prepping crates and setlists by hand.
- Both established DJs (want speed) and newer DJs (want guidance on harmonic mixing, energy arcs, transitions).

---

## 3. Feature catalog (with benefit framing)

Lead with the **benefit**, support with the **feature**.

### Library
- **Import & instant search** — Upload a Serato DB or Rekordbox XML; the whole library becomes searchable in seconds.
- **AI enrichment** — Every track auto-tagged with BPM, key, energy score, and genre tags. No manual tagging.
- **Library gap analysis** — See where your collection is thin for the gigs you play.

### SetLab AI Set Builder (the flagship)
- **Build a set for the exact gig** — Set genre, crowd, energy arc, duration, and lineup slot; the AI architects a set from *your* library.
- **Multi-axis pool** *(new)* — Define the set by **genre, era, and/or artist** — or from a **Rekordbox playlist** — not just genre.
- **Opener / Headliner mode** — Tell it your slot; pacing and energy adapt to your spot on the lineup.
- **Harmonic (Camelot) mixing** — Builds harmonically adjacent chains so transitions actually blend.
- **Genre-specific transition rules** — Afrobeats→House follows different BPM rules than Hip-Hop→R&B. The AI knows.
- **Genre-aware pacing** *(new)* — Set length now paces by genre (~3 min/track for house, faster for open-format, longer for lounge) instead of a flat estimate, so track counts match how the genre is actually mixed.
- **Do-Not-Repeat logic** — Tracks used in recent sets are excluded so you don't replay yourself.
- **Seed tracks** — Name must-play tracks; they're guaranteed a spot in the set.
- **Gig Intel agent** — Give a venue name; the AI researches the room, resident DJs, and crowd to shape the set.
- **Wordplay (hip-hop)** — Sequences tracks so a chosen word/phrase bridges songs lyrically.
- **Taste loop** — After a gig, log what you actually swapped/skipped/added; SetLab learns your taste and re-ranks future sets.

### Crate Builder
- **Describe a crate in plain language** — "Friday peak 1am", "wedding cocktail hour", "Disco House warmup" → a curated crate from your library.
- **Precise filters** — Genre, BPM range, year range, exclude artists, clean-only.
- **Pick your size** *(new: fills to it)* — Choose a crate size and SetLab fills it; if exact-genre matches fall short it tops up from the wider genre family and tells you the exact-vs-filled split (no more silently short crates).
- **Genre column** *(new)* — See each track's genre at a glance in the crate list.

### Export & platforms
- **One-click export** — Serato `.crate`, Rekordbox XML, or M3U playlist. Both Rekordbox formats are first-class: some DJs prefer M3U. Only XML can carry hot cues — the M3U format has no field for them. For M3U users: import the converter XML into Rekordbox **once** (that writes the Serato cues into their collection); after that, M3U exports pick up those cues because Rekordbox matches each file to the collection track. Requires the files to stay at the same paths. Never claim M3U "carries" or "exports" cues.
- **Works with your tools** — Serato DJ Pro, Rekordbox (import + export); Beatport, Traxsource, BPM Supreme, DJcity (purchase bridge — tells you where to buy tracks you don't own yet).

### Serato → Rekordbox converter *(new, free)*
- **Move your whole Serato library to Rekordbox, hot cues and all** — tracks, hot cues (names + colors), saved loops, track colors, comments, and crates as playlists, in one Rekordbox XML. Free for any SetLab account; whole library; no trial. Landing page: setlab.ai/serato-to-rekordbox (tool at setlab.ai/convert).
- **Private by design** — runs in the browser; audio never leaves the DJ's computer and files are never modified.
- **Cues that land on the beat** — corrects the ~26 ms MP3 timing difference between Serato and Rekordbox per file (measured in Rekordbox 7). It is automatic — no manual nudging per track. **Don't claim competitors get this wrong:** we haven't verified how Lexicon or others handle the offset (as of 2026-11-12). Position against Lexicon as complementary: "Lexicon organizes your library; SetLab plans your gig." Lexicon converts free between ~7 DJ apps; ours is Serato → Rekordbox only, so never sell SetLab as the broader converter.
- **Limits to state honestly:** MP3 cues only for now (AIFF/M4A/FLAC tracks move without cues); no beatgrids or smart crates; one direction (Serato → Rekordbox).
- **Pro hook:** once converted, hot cues ride along inside every Rekordbox XML export of SetLab sets and crates ("Include hot cues" toggle).

### More
- **Track ID** — Identify tracks (from a clip/recording).
- **Explore** — Browse public/shared sets for inspiration.
- **Gigs & reflections** — Log gigs and feed the taste loop.
- **Dashboard** — Library stats and trending charts.
- **Wishlist** — Track tunes you want and where to buy them.
- **DJ invoicing** — Generate and send gig invoices.
- **Shareable set pages** — Public links to show off a set.

---

## 4. Pricing

| | **Free** | **Pro — $12/mo** |
|---|---|---|
| AI set & crate generation | Unlimited* | Unlimited |
| Exports (Serato / Rekordbox / M3U) | 3 / month | Unlimited |
| Track IDs | 10 / month | 500 / month |
| Library upload + BPM/key enrichment | ✓ | ✓ |
| Serato → Rekordbox library conversion (with cues) | ✓ | ✓ |
| Hot cues inside set/crate Rekordbox exports | — | ✓ |

- No credit card required for Free. Cancel Pro anytime.
- **Yearly Pro: $96/yr** (works out to $8/mo, saves 33%). Live once the yearly Stripe price is switched on.
- **Pro starts with a 7-day free trial** on a first subscription (card taken at checkout, charged when the trial ends unless canceled). Former subscribers don't get a second trial.
- \*Free generation is "unlimited for normal use" with a light daily anti-abuse cap.
- **The paywall is on exports, not generation** — the natural upgrade trigger is "I've built sets I love and want to load more than 3/month into my gear."

---

## 5. What's New (changelog — use for feature-announcement campaigns)

Most recent first. Convert these into "we just shipped…" emails.

- **Pay yearly and save a third** — Pro can now be billed yearly at $96, which works out to $8 a month instead of $12. Pick Monthly or Yearly on the Account page; the 7-day free trial applies to both. *(Don't announce until the yearly price is switched on in Stripe and Vercel. Good for the end-of-trial and re-engagement emails.)*

- **Try Pro free for 7 days** — Pro now starts with a 7-day free trial: unlimited exports to Serato, Rekordbox and M3U, your hot cues inside every Rekordbox export, and 500 Track IDs a month. A "Try Pro" button sits in the top bar for free accounts, and the Account page spells out what Pro gives you, the price after the trial, and the date to cancel by so you're never charged by surprise. *(Good for a re-engagement email to active free users: "your next 7 days of exports are on us." First subscription only.)*

- **Crates stay clean — no duplicate versions of the same record** — building a crate no longer fills slots with the clean, dirty, intro, and extended edits of the same song. The same one-version-per-song logic the Set Builder already used now applies to Crate Builder too: clean versions win for clean-only or theme-sensitive crates, extended edits otherwise. *(In testing, 9 of 40 tracks in a crate were versions of just 4 songs — now collapsed to one each.)*
- **Trending chart now shows your genre** — the trending tracks card on your dashboard now pulls genre-specific charts (Hip-Hop DJs see Hip-Hop trends, Latin DJs see Latin trends) instead of the same all-genres chart for everyone. Also fixes genre mapping bugs where Latin was showing J-Pop charts, and Afrobeats and Dancehall were showing Hip-Hop. *(Not a campaign on its own, but supports the dashboard's value as "what's hot right now in your world.")*

- **See your exports left — and go Pro in one tap** — after every export, free users now see exactly how many exports remain this month (shown on the setlist page, crate builder, and library). Hit the last one and an "Upgrade to Pro — $12/mo" button appears right there, going straight to checkout. *(Makes the natural upgrade moment impossible to miss. Beta testers are reported as unlimited.)*

- **Tell SetLab when your gig is** — Plan Set now has an optional gig date. Add one and the gig shows up in a countdown on your dashboard ("12 days to go"), and after the night it moves to your past gigs so you can note what worked. New DJs also land in Plan Set with their library's biggest genre and a 60-minute set already filled in. *(Gig dates are the hook for future "your gig is this week" and post-gig emails; none are sent yet. Also fixed: gig dates could show a day early on US clocks, and with several upcoming gigs the dashboard could show the farthest one instead of the next.)*
- **Start with your own music** — new accounts now open on the library page with a short 3-step checklist (upload your library, plan a set, export to your DJ software) that ticks off as you go. Pick Serato or Rekordbox and SetLab shows exactly which file to grab; once the import finishes, one click takes you to your first set. Plan Set no longer quietly builds from sample tracks before you've imported (a demo set is still one click away, clearly marked). *(Good for re-engaging signups who never imported: "your first set is two steps away.")*
- **Sets from libraries without genre tags** — if most of your tracks have no genre, or carry a record pool's name instead of one (e.g. "Peru BPM"), SetLab now builds the set from tracks that fit by tempo and key instead of saying you don't have enough music, and the set notes tell you how many picks were matched that way. Playlists that share a name with another Rekordbox playlist now load properly, and when a set really can't be built the message says why and what to do. *(Before this, most "not enough tracks" refusals came from these cases. Utility files, acapellas, holiday and kids music stay out.)*
- **Your library stays yours on a shared computer** — fixed a bug where signing into a new account on a browser someone else had used could show the previous account's library. Each account now only ever sees its own library, and signing out clears it from the browser. Internal/trust note — not a campaign on its own.
- **"How did you hear about SetLab?"** — new accounts see an optional one-tap question, and SetLab records the link and site a new user first arrived from (domain only), so we can see which channels work. Disclosed in the privacy policy (updated Nov 22). Internal note — read results with the SQL in PR #85; not a campaign.
- **Support chat improvements** — the in-app help bot now knows whether you've imported a library, gives correct advice for Spotify/Apple Music/streaming libraries (buy and download tracks; it never suggests ripping tools), and Kel's notification emails include the bot's answer. Internal note.
- **Serato → Rekordbox page: clearer FAQ** — the converter page now answers whether crates become playlists, how to import the XML, and whether it converts Rekordbox → Serato (not yet). SEO/internal note.
- **Free Serato → Rekordbox converter, hot cues and all** — move your whole Serato library into Rekordbox in a few minutes: every track, your hot cues with their names and colors, saved loops, track colors, comments, and your crates as playlists. It runs in your browser — your music never leaves your computer and your files are never touched — and it fixes the ~26 ms MP3 timing gap that makes copied cues land late in Rekordbox, so cues sit on the beat where you set them. Free with any SetLab account, whole library, no trial: setlab.ai/serato-to-rekordbox. **Pro:** your hot cues now travel inside the Rekordbox XML exports of your SetLab sets and crates too. *(MP3 cues in this version; AIFF/M4A coming. Back up Rekordbox before importing.)*
- **Terms of Service + clearer privacy policy** — SetLab now has Terms (setlab.ai/terms), and the privacy policy spells out exactly which services we use (analytics, error reporting, email). Internal/trust note — not a campaign on its own.
- **Sets stay in your genres, with no repeat songs** — a set now draws from all your tagged tracks in the genres you picked (including the secondary genre and the wider family), so a Disco House / Nu Disco set fills with real house and nu disco instead of untagged or hip-hop filler. Clean, dirty, extended, and intro versions of one song now count as one song, so the same record can't appear twice; SetLab plays the clean version for wedding, corporate, and radio crowds and the extended version otherwise. *(Also fixes the "Nu Disco" genre not being recognized, and makes set planning more reliable.)*
- **Rekordbox & M3U exports now import a populated playlist** — fixed a bug where an exported Rekordbox playlist could import completely empty; your set now lands as a full playlist with every owned track linked. Streaming-only tracks (SoundCloud/TIDAL/etc.) that can't live in a DJ app are now flagged and skipped with a count instead of silently producing an empty file, and M3U exports use standard line endings for clean imports across DJ apps. *(Verified by a real Rekordbox user importing a rebuilt set.)*
- **Auto-tag missing genres (and BPM/key) in one click** — if your Rekordbox or Serato import came in with blank genres, SetLab now estimates and fills them (plus any missing BPM or key) with AI, right from the Library tab. Genre powers genre-based sets and crates, so a library that imported without it can finally build them. *(Rekordbox collections often arrive with no genre at all — this closes that gap.)*
- **Step-by-step import guide after every export** — after downloading a Serato .crate, Rekordbox XML, or M3U playlist, a persistent "How to import" panel now tells you exactly where the file goes and what to do next (Serato: drop into Subcrates + restart; Rekordbox: Preferences → XML import; M3U: File → Import). Replaces the old toast that vanished in seconds. Crate exports get it too — previously there was no guidance at all.
- **Set Builder front and center on the dashboard** — the Set Builder is now the flagship card on your dashboard (bigger, with harmonic mixing / energy arc / do-not-repeat capabilities highlighted), and Crate Builder steps back to a clear secondary slot — so where to start for an upcoming gig is obvious at a glance.
- **Serato exports now load with full metadata** — exported .crate files now correctly pair with your Serato library on import; every track loads with its BPM, key, artist, and genre instead of blank fields. *(Was a path-format bug that caused Serato to miss the library match entirely.)*
- **Rekordbox exports now include Genre and Year** — genre and release year appear on every track when you import a SetLab set into Rekordbox, so your collection stays sortable and filterable the moment it lands in your crates.
- **Smarter library re-sync** — re-importing your library now updates only what changed instead of rebuilding from scratch: it keeps your crates and enrichment intact, restores tracks that briefly went missing (e.g. an unplugged drive), and tells you exactly how many tracks were added, removed, or unchanged.
- **Corporate-aware sets** — for corporate, wedding, radio, and lounge crowds the builder now steers clear of tracks whose *subject matter* isn't right for the room — not just the explicit versions, but the clean edits of songs that are still about the wrong things. It's a smart steer, not a guarantee, so the set comes with a reminder to give it a final read for your client.
- **3-hour sets** — the set length now goes up to 180 minutes, for the long corporate, wedding, and residency slots.
- **Clean-only sets** — one toggle keeps a set corporate-, wedding-, and radio-safe by leaving explicit versions out of the pool.
- **See why the AI picked every track** — tap "Why ▾" on any track in your set to read the AI's reasoning for including it and its planned transition note. The notes were always there; now they're one tap away on every device, including mobile.
- **Shared set links now show the full picture** — purchase links and AI review notes now appear on shared/public set pages, not just in your own view. Everyone you share with sees the same detail you do.
- **Step-by-step visual guides** — new help walkthroughs for importing your library, planning a set, and building a crate, at setlab.ai/help. The help chat links you straight to them.
- **Ask SetLab, in your language** — the in-app help chat now remembers the conversation (follow-ups like "show me" work) and answers in whatever language you write in.
- **Set vs Crate, made clear** — plan an *ordered set* for a specific gig, or build a *reusable crate* of tracks by vibe. The two now have distinct names, framing, and side-by-side entry points on your dashboard.
- **Genre column in the Crate Builder** — see each track's genre in the crate list.
- **Crates fill to your requested size** — ask for 25, get 25 (topped up from the wider genre family, with a transparent split), instead of a silently short crate.
- **Sharper genre matching** — sets and crates stay in-genre; off-genre tracks (a rock or country tune in a house set) no longer slip into the pool, and the library-readiness check reflects your true in-genre depth.
- **Genre-aware set pacing** — set length now reflects how each genre is actually mixed.
- **Multi-axis set pool** — build a set by genre, era, and/or artist, not just genre.
- **Build a set from a Rekordbox playlist** — point the builder at an existing playlist.
- **Thin artist sets auto-expand** — pick an artist and SetLab widens to similar artists to fill the set.

*(Internal note: several of these are quality/accuracy fixes as much as features — frame the DJ-facing benefit, not the bug.)*

---

## 6. Brand voice

- **DJ-native, confident, no fluff.** Short punchy lines. Talks like it's been in the booth.
- Signature phrases: *"Hit the decks." "Do not repeat." "Your library. Your set." "Your next set starts here."*
- Respect the craft — the DJ is the artist; SetLab is the crew that preps the gear.
- Visual identity: dark UI, **amber** accent (#F5A623), mono + display type. Keep email design clean, high-contrast, minimal.
- Avoid: hype-y "revolutionary AI" language, replacing-the-DJ framing, generic SaaS voice.

---

## 7. Campaign angles & segments (starting points)

**Angles**
- *"Stop prepping crates by hand."* — time saved on library/crate work.
- *"Built for the gig, not a generic playlist."* — crowd/slot/energy-aware sets.
- *"Never replay yourself."* — do-not-repeat + taste loop.
- *"Serato or Rekordbox — one click to the booth."* — export/interop.
- *"It learns your taste."* — reflections → better sets over time.

**Segments**
- **New signups (no library yet):** drive the first import → first set. Activation.
- **Imported but never generated:** nudge to build their first set for a real upcoming gig.
- **Free users near 3-export cap:** upgrade prompt (the natural Pro trigger).
- **Active builders:** feature-announcement drips (What's New section).
- **Lapsed:** "your library's still here — here's what's new since you left."

---

## 8. Loops data contract (for Claude cowork)

This is the exact schema the SetLab backend sends to Loops. Build segments and campaigns against **these** names — do **not** invent or rename properties; they already exist on the Loops contact.

**How to read this:** the backend keeps contacts current via two mechanisms. **Properties** describe *who the contact is* (for segmentation) and send nothing on their own. **Events** are *moments* you can trigger campaigns off. Everything is keyed by the contact's **email** (their SetLab account email). All calls are fire-and-forget, so treat them as best-effort signals, not guaranteed-exactly-once.

### Contact properties (segmentation)

| Property | Type | Values | Set when |
|---|---|---|---|
| `subscriptionTier` | string | `'free'` \| `'pro'` | Signup → `free`; Pro upgrade (Stripe) → `pro`; churn/downgrade → `free`. Always current in both directions. |
| `signedUpAt` | string | `YYYY-MM-DD` | Once, at signup. |
| `libraryImported` | boolean | `true` | After the DJ's first successful library import. (Absent/unset = never imported.) |
| `setlistsGenerated` | number | running **all-time** total | After every set generation. Note: all-time, **not** monthly. |

The contact itself is created at signup (`source: 'setlab-signup'`).

### Events (campaign triggers)

| Event | Data fields | Fires when |
|---|---|---|
| `signup` | — | A new user signs up (Google OAuth **or** email). |
| `first_setlist` | `setName` (string) | The user's all-time setlist count reaches **1** (their very first set). |
| `setlist_quota_warning` | `used` (number), `limit` (number, currently `3`) | A **free** user reaches **2 sets in a rolling 30-day window** — i.e. one before the monthly cap of 3. The "1 left, go unlimited" nudge. |

### Segment building blocks (combine the above)

- **Activation — imported but stalled:** `libraryImported = true` AND `setlistsGenerated = 0`.
- **Onboarding — signed up, never imported:** `libraryImported` unset (any tier).
- **Upgrade — engaged free power user:** `subscriptionTier = 'free'` AND `setlistsGenerated ≥ N`.
- **At-the-wall upgrade:** trigger off the `setlist_quota_warning` event (free tier only).
- **Win-back — churned Pro:** `subscriptionTier = 'free'` who previously had `'pro'` (churn now flips this back, so they re-enter free segments automatically).
- **Time-based:** `signedUpAt` for anniversary / age-of-account drips.

*(These are the raw materials; see §7 for the campaign angles to pair them with.)*

---

## 9. Accuracy guardrails (don't overclaim)

- SetLab is in **beta** — fine to say so; conveys "early, improving fast."
- Landing-page stats are **real figures as of 2026-11-12**: "200K+ tracks in DJ libraries" (205K in `serato_tracks`), "150+ sets built" (151), "4 hrs longest set" (max duration). The old "2,400+ tracks analyzed / 98% key accuracy / <30s set generation" figures were retired: unsourced. Don't invent new metrics; re-pull from the DB before updating.
- It does **not** stream/host music or mix audio for you — it plans and exports; the DJ mixes.
- Purchase bridge **links to** stores (Beatport/Traxsource/BPM Supreme/DJcity); it doesn't buy tracks for you.
- Pricing is **$12/mo Pro**; Free is genuinely usable (unlimited generation, 3 exports/mo). Don't imply generation is paywalled.
- Always keep the **co-pilot, not autopilot** framing (§1).
