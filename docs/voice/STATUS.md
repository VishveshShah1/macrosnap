# Talk to MacroSnap — where the build stands (2026-11-28, after batch 1)

**2026-12-26, misheard gym commands** (how it works, the say-list and real mishearings: `VOICE-TEST.md`). Built, checked
(tsc, unit, 183/183 voice checks, browser voice/assistant/core/gym/round2/round4/round5) and backed up as
`/Users/shah/macrosnap-voice-backups/app-release-2026-12-26-gym-hearing.apk` (SHA-256 `a509164f…`); installed on
the Pixel 12-26 04:40 (data kept, opens with no crash); not committed, web not deployed.
A second build with the say-list fixes (`app-release-2026-12-26-saylist.apk`, SHA-256 `7ba08ffb…`, 05:00) passes the same
checks and replaced it on the Pixel at 05:04 (data kept, opens with no crash). Whether the recogniser uses the gym words, and how the planner reads real mishearings, can
only be seen on the phone. The voice checks can run side by side (about 3 minutes instead of 15 or more) if each process
gets its own `TMPDIR`: `e2e/unit.js` rewrites a stub file there.

Built (workflow wf_614f560f-c43: five builders + an integrator). `npx tsc --noEmit` is clean and every unit suite passes.
- Planner `src/lib/assistant.ts`, actions `assistantActions.ts`, gym `gymActions.ts` (+ `log-exercise.tsx` now saves through
  `logSetFor`), speech `speech(.web).ts` / `keepAwake(.web).ts` / Kotlin TTS + keep-awake in `modules/macrosnap-native`,
  voice mode `voiceMode.ts` + `components/voice-mode.tsx` (sheet + hands-free bar). The bubble now opens voice, not /coach.
- Contract `assistantTypes.ts`, pure helpers `assistantLogic.ts`, design docs in this folder (BRIEF.md, critique.md, map/).
- 2026-11-27: normalisePlan's empty-say fallback is now `PLAN_FALLBACK.acted` ('Got it.'), not 'Okay.' (a yes-word).

Checks (run from macrosnap/):
- `node e2e/unit.js` — all unit suites (assistantLogic, assistantPlan, assistantActionsText, assistantSafety, voiceset, insights).
- `node e2e/voicechecks.js` — every no-browser voice check in one go: the controller harness `e2e/voicemode/*` (fakes the
  planner, actions, mic, speech and store; run one with `FAKE_OS=web|android node e2e/unit.js e2e/voicemode/<file>`), the
  builders' checks `e2e/voicecheck/*` (actions with lib fakes, gym speech, web/native voice+speech, SQL), and any
  `e2e/review/*.test.js` regression checks.
- Browser: `npm run build:web`, then `node e2e/voice.js` (fake mic + speech + AI; one flow per data family, each checked in
  a backup export, plus undo by voice, by tap and typed). `e2e/assistant.js` now expects the bubble to open voice.
- 2026-11-27 first run of the whole set: every existing suite passes; voice.js 13/13.
- 2026-11-27 first Mac Gradle release build (before the review fixes, not installed): BUILD SUCCESSFUL in 54 min (cold
  caches, machine busy), no Kotlin warnings in macrosnap-native, and the APK's manifest has the TTS_SERVICE `<queries>`
  entry. The installed 11-13 APK is kept at `/Users/shah/macrosnap-voice-backups/app-release-2026-11-13-installed.apk`.

Backups (outside the workspace): `/Users/shah/macrosnap-voice-backups/` — `pre-voice/macrosnap/` is the 2026-11-13 source
from Mac-Transfer.zip (diff against it for regressions); `snap-*.tgz` are snapshots of src/modules/e2e/docs/voice.

Review (2026-11-27, workflow wf_3073a74f-28b; full record in `docs/voice/review-2026-11-27.md`): 14 confirmed findings
(writes-1..6, joins-1..5, regress-1, kotlin-1; kotlin-2 uncertain without a device) plus a coverage gap list (28 things
voice can't do yet; 1 broken screen promise). Failing checks for each are in `e2e/review/` (+ `promises.test.js` for the
contract edits made before the fixes). Fix pass as workflow wf_f6f39ac1-201 (5 fixers by file group, an integrator, a
re-review); snapshot before it: `/Users/shah/macrosnap-voice-backups/before-fixes/`.

Fix pass, 2026-11-27: fixers, integrator and re-review done. All 14 findings are fixed in code, plus the coverage
items that stored wrong records or broke a screen promise (a GLP-1 dose for an earlier day, fasts from a stated time or
the last meal, water taken off, show_day on the Gym tab, finish lands on the summary, CONTEXT gains the water goal,
sugar and sodium and the logging streak, the GLP-1 form no longer refilled while typing, data version on the plateau,
weekly review and protein cards). `npx tsc --noEmit` is clean; every unit suite and every `node e2e/voicechecks.js`
check pass, and each finding has a regression check in `e2e/review/` named after it.

Re-review (2026-11-27, same workflow): every fix confirmed, and 4 new findings. The session fixed them afterwards:
- fixreview-1: a spoken "undo" follows the order things were done in. Putting up or fixing the waiting card or
  question counts as a thing done. A write made after it is reversed first; otherwise a fixed card steps back, a fresh
  card is left unsaved, and a question is asked again. The planner's `undo` never turns a card down (that is `cancel`).
  The session's version deviates from the re-reviewer's draft, which missed a fixed card. Checks: `fixreview-1`,
  `undo-order`.
- fixreview-2: while something waits, only the planner's yes/no questions and yes words ("Sure.") are dropped, shown
  and spoken. Anything an echo could answer is shown but not said. Open questions and answers stay. Check: `fixreview-2`.
- fixreview-3: an under-18's fast that began 16 or more hours ago is not started, whether from a stated time or from the
  last meal, and the reply carries the fasting screen's warning. Adults are unchanged. Behaviour change in the checks:
  `promises.test.js` and `voicecheck/actions.smoke.js` now test time reading as an adult. The old smoke assertion that
  a teen fast past 16 h *is* recorded was replaced by the refusal.
- fixreview-4: the Add screen applies a panel sent to it (voice, the barcode hand-off, a shortcut) once, then clears it
  from the route. Asking for the same panel after tapping another one now switches back. Checked in `e2e/voice.js`
  ("a screen opens by voice"). It must clear through the screen's own `navigation.setParams`: a first version used
  `router.setParams`, which throws "Attempted to navigate before mounting the Root Layout" on a cold load straight to
  `/search?mode=…`. That broke `core.js` "menu logging" and three more menu steps until it was changed.
Afterwards `npx tsc --noEmit` was clean, every unit suite passed and all 52 voicechecks passed. A second, short
adversarial review of these four fixes (workflow wf_02bc3b24-821) ran alongside the browser suites. Snapshot:
`/Users/shah/macrosnap-voice-backups/snap-20261127-1914-after-fixreview.tgz`.

Round 3, a quick review of those four fixes (workflow wf_02bc3b24-821), found 5 more. All were fixed as round 4, each
with the reviewer's failing check now green (`e2e/review/round3-*`), plus the session's own `round4-filters`:
- round3-warned-undo: the warned card that comes back after a yes counts as a thing done, so "scratch that" is about it,
  not an earlier water.
- round3-lead-yesno / round3-lead-open: one rule, `isYesNoQuestion`, judges a question by its last clause. "How about…?",
  "What about…?" and "… or not?" are yes/no. "Got it, how many reps?" and "… morning or evening?" are not. A yes word
  only leading a sentence ("Okay, how many reps?") is cut off and the rest kept.
- round3-undo-title: "Undone: …" drops command words from a raw chip title (else just "Undone.").
- round3-teen-fast-reopen: an end-fast Undo never reopens an under-18's fast that began 16 or more hours ago.
- From the reviewers' notes:
  - While something waits, the coach's answer (`modelSay`) is filtered like the planner's words, and no sentence with
    a command word is said out loud, the app's read-backs included (they stay on screen).
  - The unit questions ask for the number with the unit. "Was that 500 pounds?" became "500 kilos doesn't look like a
    body weight. If you meant 500 pounds, say 500 pounds."
  - The executor asks "Should weights show in kilos or pounds?" for set_units without a unit. Voice never reaches it:
    normalisePlan drops a set_units with no option.
- writes-6 failed on the Android fake: a "Try saying" chip or Type instead tapped within 700 ms of the app's speech
  was undone when the deferred listen started. `startTyping` now cancels that listen, and a mic-permission answer that
  arrives after the person chose to type no longer starts listening. `e2e/voicechecks.js` now runs every review check
  with both fakes (106 runs). Checks then: tsc clean, every unit suite, all 106 voice checks.

Round 4's review (workflow wf_6c9adb02-ce7: two reviewers of the round-4 diff plus a sweep for serious problems
across the whole assistant) found 12 issues, each with a failing check (`e2e/review/round5-*`). All were fixed in round 5,
plus `round5-rest-on-screen` and glucose cases in `e2e/unit/assistantLogic.test.js`:
- High, from round 4 (round5-coach-screen): the new filter erased any coach sentence holding a yes word, from the
  screen too ("make sure you stick to 12 to 14 hours", "make sure you contact your doctor"). Now only a bare yes
  ("Sure.", "Yes please.") and yes/no questions leave the screen.
- Speech (round5-coach-speech, round5-coach-safety-copy): the model's words are said whole or not at all while
  something waits. The app's own sentences (read-backs, fixed safety copy) go first when a reply is too long, and
  "The rest is on screen." is said whenever some of the model's words are not. This is `spokenReply` in voiceMode.ts.
- isYesNoQuestion holes (round5-or-clause, round5-trailing-wh, round5-abbrev-split): it now judges every clause. Any
  clause opening like a yes/no question ("…, want me to log a cup?", "Should I…, when your fast ends?") makes the
  sentence yes/no unless that clause offers a choice. "8 a.m.", "Dr." and similar no longer split a sentence.
- round5-yes-lead-sign: "Okay, -0.42 kg" and "Sure, .5 mg" keep their sign and point.
- round5-type-gap: Type instead tapped just after a reply leaves the sheet idle, not stuck on "speaking".
- round5-weight-echo, from round 4: the weigh-in hint has no number in it any more ("…in kilos. If you meant pounds,
  tell me your weight again with pounds."). The person's "500 pounds" had been dropped as the reply's own echo.
- round5-fix-notes-question: a question in the AI's notes about a fixed card is not said.
- Teen safety:
  - round5-teen-fast-choices: an under-18 is never offered a fast over 16 h. A non-preset length gets "13, 14 or 16
    hours?", and over 16 h gets the refusal plus the 14 h offer.
  - round5-teen-long-fast-reopen: an end-fast Undo never reopens a teen fast whose goal is over 16 h.
- Hardening from the sweep's notes: a blood sugar logged through its tracker also needs a number said that turn.
Checks after round 5: tsc clean, every unit suite (assistantLogic 404), all 132 voice checks. The smoke test's "non-preset
asks" now expects the teen question for its 17-year-old profile, plus an adult case with the full question.
Snapshot: `/Users/shah/macrosnap-voice-backups/snap-20261127-2112-round5.tgz`. A review of the round-5 diff
(workflow wf_569f1da2-008) ran alongside the browser suites.

Round 6, 2026-11-27 night. A review of the round-5 diff (workflow wf_569f1da2-008, two reviewers) found 13 issues.
Two were high and introduced by round 5:
- the "rest is on screen" line cut the fixed safety copy out of speech;
- "8 p.m." merged two sentences and hid a teen's fasting advice.

Most of the rest were more holes in the yes/no-question filter. With the advisor's agreement the filter was replaced
by a gate (AGENTS.md "The gate"):
- Every word is shown.
- A plain yes or no after a reply that also asked or invited something else answers nothing, and the item's question
  is asked again on its own. The planner's confirm and cancel go through the same gate.
- `spokenReply` follows strict priorities: app sentences first and whole (up to 600 characters), the model's words
  whole or not at all (a coach answer gets 800), then the note. Hands-free opens the sheet when words are withheld.
- `isYesNoQuestion`, `leadWhileWaiting`, their word lists and `ABBREVIATION` are gone.
- Card notes keep only statements (an AI question on the card would take a yes meant for it), and so do the empty
  re-estimate replies.
- A fresh session forgets the last reply for the echo check: the first words after reopening were being dropped when
  they appeared in it.

Behaviour change in the checks:
- `e2e/review/gate-either-question.test.js` is new. It takes every sentence the filter rounds tripped on, as the
  planner's lead and as the coach's answer, plus a bare no, the planner's confirm, and the commonest card reply as a
  control: 160 assertions on each fake. Against the round-5 controller it fails 103 times, because the first yes
  saved the card.
- 41 assertions that a question is "not shown / not spoken" (or that a leading "Sure" leaves the screen) were removed
  from 14 review checks, each marked with a note at the top. The checks' other assertions stand.
- writes-1-controller (a) now checks only that the leading "sure" isn't said and the card question comes last.
- round5-rest-on-screen and round6-docked-note use coach answers longer than the new 800-character room, and
  rest-on-screen also checks that a typical-length coach answer is said whole.
- `e2e/review/known/` holds two failing checks that are deliberately not run (see its README):
  - round6-teen-fast-echo: "14 hours" after "13, 14 or 16 hours?" is dropped once as an echo. Check it on the device
    before loosening isEcho.
  - round6-teen-undo-reason: the teen refusal of an end-fast Undo says "That changed since".

After the gate rework, 2026-11-27 22:4x: all 154 voice checks pass, and all 11 browser suites pass (core.js had the
usual first-load renderer crash, reloaded by lib.js). Gradle rebuilt the APK at 22:46: SHA-256 `bee3e515…ef5029b5`,
63.2 MB, with the gate's strings in its bundle. The last review (workflow wf_fcfef52e-316, defeat-the-gate plus a
serious-outcome sweep) was running when it was built.

Round 7: the last review (workflow wf_fcfef52e-316) had two reviewers, one trying to defeat the gate and one checking
speech and sweeping for serious outcomes. They found no high issues, and six medium or low ones with failing checks
(`e2e/review/round7-*`). All six are fixed:
- round7-teen-offer and round7-teen-offer-gate: the app's own offers are now questions the gate sees ("Want a 14 hour
  fast instead?", "Did you mean X?"), so a yes after them can't save a waiting card or confirm a waiting delete.
- round7-ai-note-invite: AI notes that ask for an answer ("Let me know if it was skim.", any question) are kept off
  the card and out of the fixed card's read-back.
  - The rule is the narrow `asksForReply`, not the gate's broad `invitesAnswer`. The advisor's check showed the broad
    one would have hidden ordinary assumption notes ("Assumed whole milk, not sure of the size.", "Unclear whether or
    not it was fried.", "…definitely more than 1.").
  - The smoke test now requires those to survive.
  - The review screen gets the AI's full note.
  - The meal save never stored notes, so nothing was lost from history either way.
- round7-invite-words: the gate's `invitesAnswer` in assistantLogic.ts also catches offers and opt-outs ("I can add…",
  "Happy to…", "Say the word…", "…unless you'd rather not.", curly apostrophes). They are added to the gate table.
- The planner prompt now says that when a card goes up or waits, `say` is one short plain statement: no question, no
  offer, no "let me know". A real model's offers would make the first yes count for nothing. How often that still
  happens is unmeasured: every check fakes the AI, so it is the first thing to try on the phone.
- round7-gated-replace: when the gate holds a yes or no, a new card in the same plan doesn't replace the waiting one.
  It gets "Tell me the next one after this.".
- round7-android-redock and round7-rest-then-close: a reply that withheld words keeps the sheet. In hands-free it
  stays open until after the next reply, and a screen the same reply opens goes underneath instead of closing it.

Per the advisor, no further open-ended review: the leftovers below go to the Known list.

Batch 1, 2026-11-28: nine new voice abilities, covering review coverage-3, -4, -5, -6, -7, -8, -10, -15 and coverage-23's
"delete a fast". Spec, revision log and "As built" record: `docs/voice/BATCH1.md`.
- At once, read back, with an exact Undo:
  - re-log a food eaten before: log_saved with option usual, the new `recent-` ids and from_day ("my usual oats", "oats
    again", "same coffee as yesterday");
  - change a logged meal: edit_meal (the grams of one food, said with a mass unit; its meal slot, day or time);
  - keep a logged meal as a saved meal: save_meal;
  - log a cardio session: log_cardio. Every number is bound to what was said this turn; calories are stored only if said.
- Asked first (all five are in `CARD_ACTION_TYPES`), each with an Undo that puts back the exact row with the same id:
  delete_set, delete_reading (blood sugar and insulin included), delete_dose (GLP-1 mode on only), delete_fast (finished
  fasts only) and discard_workout.
- ACTION_TYPES is now 48: executeAction 29, executeGymAction 12, controller 7.
- Beyond the nine:
  - Criterion K tightened: with nothing waiting, "delete that" or "remove the last one" goes to the planner instead of
    undoing when there is nothing to reverse, or right after a voice delete or discard.
  - "discard it", "throw it away" and "get rid of it" ask a waiting delete question again instead of cancelling it.
  - Hands-free passes a one-word answer to the planner when nothing waits and the app's last reply asked something ("?")
    or was a "Say …" statement. There is no number exemption.
  - delete_meal's Undo keeps the meal's id (`restoreMeal`). Its pick skips meals logged earlier in the same turn, and an
    exact title logged twice means the later one.
  - open_screen gains `meal_builder` and `recipe_builder`.
  - session.tsx no longer auto-starts a workout on a data-version reload. The Log sets screen's Say-your-set line drops its
    Undo once that set is deleted. CardioPanel, RecentPanel, SavedPanel and RecipesPanel reload on the data version.
  - The CONTEXT lists the foods with grams inside each meal and a "Recent foods" table (up to 15 rows, supplements left out),
    and the cardio heading says machines take sessions, never sets.
  - Custom trackers, medication and symptom notes, insulin and GLP-1 doses never have a stored value or text read out.
    Medication and symptom notes are picked by the person's own word.
  - `ActionEnv` gains `createdThisTurn` (one Set per planner turn, so a delete never picks a row this turn's plan just
    wrote) and `heard` (the utterance; it binds a cardio session logged through log_set). `NormaliseContext` gains an
    optional `labels` (the food name of each listed `recent-` id).
- Decisions changed from the brief (BATCH1.md section 0): a reading delete skips Health Connect rows and refuses only when
  every candidate is one; save_meal with nothing named saves the meal logged most recently, and its `meal` is the source
  slot; cardio numbers are bound by measure, not by bare number; a usual match must cover every word said; a set number
  counts only when said as one; exact Undo everywhere; delete_meal gets the same-turn exclusion; edit_meal while a food
  card waits needs a `meal-` id; the day and name helpers moved to assistantLogic.ts; no new PendingConfirm or DoneChip
  fields; the local delete words are narrowed; custom trackers and notes never read their value out.
- How it was built: the spec was designed, then attacked by three reviewers (24 findings, 23 applied). Revision 2 turned
  the dead-end questions into "Say it again with …" statements and dropped the hands-free number exemption. Waves 0 to 3
  had one writer per file, and each wave passed tsc, every unit suite and the full voicechecks gate (167, 169, 171, then
  173 checks). One fresh review then found 5 bugs.
- Revision 3 (the fresh review plus the writers' findings; all fixed, each with a check):
  1. A usual word belongs only to the food it was said next to (`usualMeant` per action). The whole sentence counts only
     when the request names one food, and recent ids are checked against their food name (`NormaliseContext.labels`).
     So "log my usual oats and a big mac" keeps the Big Mac's menu card, and "log my usual oats and 3 eggs" never
     re-logs 300 g of eggs at once. The model's own usual option no longer counts.
  2. While a food card waits, a save_meal never gets a slot, day or name (only a listed `meal-` id keeps its source), so
     "keep it as my usual breakfast" with the confirm dropped can't save another meal at once.
  3. A number followed by reps or a load ("the last set, 5 reps") is never a set number.
  4. One shared note-word list (`NOTE_WORDS`) for normaliseAction and the executor: "metformin tablets" finds the
     metformin note.
  5. A medication or symptom note reached by name with no tracker id also needs the person's word said this turn.
  6. delete_meal with an exact title logged twice picks the later one.
- Checks (final): `npx tsc --noEmit` is clean. Unit suites: assistantActionsText 783/783, assistantLogic 597/597,
  assistantPlan 293/293, assistantSafety 100/100, voiceset 58/58, insights all passed. All 173 voice
  checks pass (new review files `e2e/review/batch1-controller.test.js`, `batch1-gym.test.js` and `batch1-cardio.test.js`;
  `actions.smoke.js` 622 checks, `gym.check.js` 285, `sql.check.mjs` 95). Browser suites: all 11 pass after `npm run build:web` with no page errors (run on the wave 3 build); after the review fixes, a fresh build reran voice.js, assistant.js, core.js, round5.js and gym.js, all passing with no page errors.
- Snapshots in `/Users/shah/macrosnap-voice-backups/`: `snap-20261128-before-batch1.tgz` before it,
  `snap-20261128-batch1-wave0.tgz` … `-wave3.tgz` after each wave, `snap-20261128-batch1-reviewfix.tgz` after Revision 3.

Known, not fixed (by design or for later):
- Speech watchdog: speech.ts gives a reply min(120 s, 5 s + 80 ms per character). For an 800-character coach answer
  read slowly, it could end early and the question could be stamped as heard before it is. Check on the Pixel.
- A yes the planner routes ("yeah sure") after a reply that asked something else: the gate holds confirm and cancel,
  but other writes in the same plan run if the model acts on its own invitation. That depends on the model.
- When the planner keeps asking or inviting while a card waits, the card takes two plain yeses (or a tap). That is
  friction, not a wrong save.
- The app's own sentences past 600 characters minus the question are cut at a sentence end (by design; they stay on
  screen).
- The confirm card keeps the delete styling (red Confirm / Keep it) when it asks about a weigh-in jump. A restyle
  needs a mockup first.
- writes-5 (D), the notification-permission dialog backgrounding the app mid-plan, is unverified.
- Undos of rows the voice created (a meal, a fast) say "Undone" even if the row was already deleted by hand.
- "1 kilos": only "1 litre" got the singular.
- Gym read-backs say an exercise's name raw; "Close-Grip Bench Press" contains "close" (a stop word). The local matcher
  only acts on a whole utterance, so an echo of the full read-back can't close the assistant.
- The fasting screen itself (not voice) only warns under-18s about long protocols, and its "Start from my last meal"
  has no 16 h check. That predates the voice work.
- A voice link to an Add panel replaces the Add tab's params, so a day or meal chosen earlier with Today's "+ Add" is
  forgotten. This predates the voice work.
- The coach's own CONTEXT (`coach.ts` extraContext) lacks the water goal, sugar, sodium and streak.
- Not checkable off-device: echo and ducking on the Pixel's speaker, kotlin-1's link (the recogniser transcribing our
  speech), kotlin-2's trigger, iPhone automatic re-listen and primeSpeech, and calls with a real key.
- Coverage gaps (things voice can't do yet) are listed in `review-2026-11-27.md` for the user to choose from. After batch 1,
  15 of its 28 are still open, 4 of them partly (its status note above the list says which).
- From batch 1:
  - The echo filter (`isEcho`) ignores a one-word answer said within 2 s of a reply whose last four words contain it
    ("lunch" to "Which meal: lunch or dinner?"). A quick answer is dropped once and the repeat works. Pre-existing; it
    affects every "A or B?" question on the phone (round6-teen-fast-echo in `e2e/review/known/` is the same case).
  - Discard words said to a delete question before it was heard go to the planner, whose cancel turns the question down.
    It fails safe: nothing is deleted.
  - A note name like "supplement creatine" with no tracker id gets "Did you mean Medication / supplement?". Safe: no note
    text is shown.
  - batch1-controller's hands-free case runs on the Android fake only (the web fake has no hands-free).
- Not in batch 1 (follow-ups from BATCH1.md):
  - A cardio handle for the Log sets screen: CardioPanel registers nothing, so `log_cardio` needs a target or a name; with
    neither it says "Say the machine with the session, …".
  - Re-logging a whole earlier entry by its title ("log my chicken bowl again" when "Chicken bowl" was only ever an entry,
    not a saved meal). `copy_meals` still copies whole slots.
  - Deleting a cardio session; deleting a side effect; editing a reading, dose or fast; splitting one item out of an entry.
  - Servings edits ("make it 2 servings") and volume edits ("2 cups"): the app asks for grams.
  - `report.tsx` doesn't reload under the sheet (pre-existing).
  - The class above where a log chip's Undo says "Undone" when its row was already gone, for rows outside batch 1.
  - `MSG.leftUnsaved` and `MSG.replacedCard` say "card" for delete questions too (pre-existing wording).

Browser suites after `npm run build:web` (2026-11-27 evening; all 11 pass, no page errors): core 11, round4 12, voice 17,
assistant 4, round2 7, round3 10, round5 7, keys 4, gym 3, onboarding 1, tour OK. `voice.js` gained two steps: "a Try
saying example fills the text box" ("I weigh 72.4" puts "I weigh " in the focused box with the caret at the end, and
makes no planner call) and the Saved-panel repeat above.

Gradle release build after the browser suites (2026-11-27 19:26, warm caches): BUILD SUCCESSFUL in 29 s. The APK is
63.2 MB, SHA-256 `b99dd7ca…88df1`, signed with the in-project key (SHA-1 5e8f1606…, same as the phone's). Its
manifest has the TTS_SERVICE `<queries>` entry. Its bundle carries this evening's strings (the teen-fast line) and its
dex has the kotlin-2 engine reset. Not installed: the Pixel wasn't connected.

After round 4: all 11 browser suites pass again (20:1x; voice 17, core 11, round4 12, …; one headless-Chrome renderer
crash in core.js was reloaded by lib.js and its step passed). Gradle rebuilt the APK at 20:19 in 21 s:
SHA-256 `3801b668…8b2e934`, 63.2 MB, with the round-4 strings in its bundle. Not installed: the Pixel wasn't connected.

**The 11-27 builds from 21:19 (SHA-256 `20bcd74b…`), 22:46 (`bee3e515…`) and 23:34 (`ef18d728…`) are superseded;
don't install them. So is the 11-28 00:01 build (`1687c01c…`), replaced by batch 1's. The current APK is listed under
"Current build" at the end.**

After round 5: all 11 browser suites pass (21:1x). A headless-Chrome "Page crashed!" on the first load after a goto
appeared 3 times in 5 runs: on /search?mode=menus (round4.js, twice), /log-exercise and /tracker (core.js). lib.js
reloaded the tab each time and the step passed; a clean second run of both suites had none. It is the known load
flake, not the app: a render loop would crash every load. Gradle rebuilt the APK at 21:19 in 21 s: SHA-256
`20bcd74b…02972c`, 63.2 MB, with the round-5 strings in its bundle. Not installed: the Pixel wasn't connected.

## Build of 2026-11-28 00:01, after round 7 and the card-notes fix (superseded by batch 1; don't install it)

- Checks:
  - `npx tsc --noEmit` is clean and every unit suite passes.
  - All 167 voice checks pass (`node e2e/voicechecks.js`, each review check on the web and Android fakes). The gate
    check gives 200/200 on each fake.
  - All 11 browser suites pass after `npm run build:web`, with no page errors. round4.js had the known first-load
    renderer crash; lib.js reloaded the page.
- APK: `android/app/build/outputs/apk/release/app-release.apk`, 63.2 MB.
  - SHA-256 `1687c01c78da6fd07732fe16538d94784a78cb6812ca19ff1045e5c9335c60ac`.
  - Its manifest has the TTS_SERVICE entry.
  - It is signed with the in-project key (SHA-1 5e8f1606…, the same as the phone's).
  - Its bundle carries the gate's lines and the new planner prompt sentence (stored as UTF-16, as the prompt has
    non-ASCII characters).
  - A copy is at `/Users/shah/macrosnap-voice-backups/app-release-2026-11-27-voice-final.apk`.
  - Not installed: the Pixel wasn't connected.
- Not independently reviewed: the round-7 fixes and the card-notes fix were checked by their own checks and the full
  run only. Per the advisor, no further open-ended review round.

## Current build (2026-12-05 21:29, voice batch 3; installed 12-05 21:59)

Voice batch 3 (`BATCH3.md`; "make the rest of the app voice activated"): 62 action types. Plates, servings, taking a
food out of a meal or moving it, one earlier meal again, a saved meal by weight, report and nutrient groups, exports
with a range, a test notification, clearing the coach chat, the bubble's corner, lean bulk programs, and cardio
sessions on the machine's own screen. publik's sign-in is unchanged. Source: `284da5d` plus the uncommitted batch 3
changes (snapshots in `/Users/shah/macrosnap-voice-backups/`: `snap-20261205-batch3-wave1.tgz` before the review
fixes, `snap-20261205-batch3-labelfix.tgz` the final source; `snap-20261205-batch3-final.tgz` is older, from before
the label fix, despite its name).
- Review: one fresh reviewer, 12 findings, no safety-rule break; 8 fixed with checks, 4 left as follow-ups (BATCH3.md
  "As built"). One more found afterwards and fixed with checks: logSaved's servings labels counted as 1 once their
  recipe or saved meal was gone (BATCH3.md fix 1).
- Checks on the final code (after the review fixes and the label fix), 2026-12-05 21:27–21:50: `npx tsc --noEmit`
  clean; `node e2e/unit.js` all suites (batch3 276, assistantLogic 672, assistantPlan 360, assistantSafety 120, batch2
  182, assistantActionsText 1125); `node e2e/voicechecks.js` all 181 (actions.smoke 1266, batch3-gym 208 on both
  fakes); browser suites on the final web build (service-worker build `d847c2c99c41`, newer than every source file):
  voice.js 21/21 (new: report_30, export_diary, nutrients_minerals, the bubble moved by voice), assistant.js 4/4,
  core.js 11/11, gym.js 3/3, round2.js 7/7 (the CSV and PDF export taps), round4.js 12/12, no page errors. No browser
  suite covers the lean bulk screen.
- APK: built 2026-12-05 21:29 with `./gradlew assembleRelease` only (no install), 63.8 MB (63,832,959 bytes), SHA-256
  `bee16a09f28774e4947d48da40926967fff715c803f93fbba6e28b8689d15138`, in-project key (SHA-1 5e8f1606…, as on the phone),
  one token-shaped string (the publik app token), and the batch 3 and review-fix strings in its bundle (Gradle re-ran
the JS bundle task, 2119 modules, after the last source edit). Copy:
  `/Users/shah/macrosnap-voice-backups/app-release-2026-12-05-batch3.apk` (it replaced the 21:09 build, which lacked the
  servings-label fix and was never installed).
- Installed on the Pixel 2026-12-05 21:59 at your word ("Install it"), over USB with `adb install -r` (data kept:
  firstInstallTime still 2026-08-21, lastUpdateTime 21:59:26). The phone's screen was on, so the app wasn't opened. The
  home-screen widget's update worker then ran the new bundle twice with result SUCCESS, Play Protect called it not
  harmful, and the crash buffer has no MacroSnap entry. Not yet checked on screen.
- Rollback: `adb install -r /Users/shah/macrosnap-voice-backups/app-release-2026-12-05-publik.apk` (same versionCode 1
  and key, so data is kept).
- Phone-only, not verified: the Android share sheet after a voice export and hands-free resuming after it, the test
  notification, the cardio handle on a real Log sets screen, and how the new lines sound.
- Not verified with a real model: every planner check uses fake plans, so no real model has yet picked the new options
  (plates, servings, remove/move item, the new screens) or sent a time on delete_set.
- Web: not deployed; the live site is still batch 2b.

## Build of 2026-12-05 00:07, publik sign-in (installed 12-05 00:25; replaced on the phone by batch 3 12-05 21:59)

Voice batch 2b plus publik's module (`src/publik/`; AGENTS.md "publik"): the Android app opens on **Sign in with
publik** and counts its users, and Settings has a publik card ("Count app use", "Sign out of publik"). The web build
passes straight through. Source: `284da5d` on `main`.
- Checks: `npx tsc --noEmit` clean. The release bundle carries the app token (inlined) and the gate's strings; a web
  export has none of the publik module. The unit, voice and browser suites were not re-run for this change.
- APK: built 2026-12-05 00:07, 63.8 MB (63,769,255 bytes), SHA-256
  `9c07b3e7fe133c17811e397b2eca7ed98bfe84f77799f038c757b765737fb67d`, in-project key (SHA-1 5e8f1606…, as batch 2b).
  Copy: `/Users/shah/macrosnap-voice-backups/app-release-2026-12-05-publik.apk`.
- Installed on the Pixel 2026-12-05 00:25 over USB at the user's request (`adb install -r`, data kept: firstInstallTime
  is still 2026-08-21). Opened while the phone's screen was off, it started with no error or crash in its log (JS:
  `Running "main"`). On-screen check passed (the user, 12-05): the first screen is Sign in with publik, sign-in stays
  in the app, and it then lands on Today (publik setup.md step 6). The same process ran from launch through the
  sign-in, and the crash buffer has no MacroSnap entry.
- Rollback: `adb install -r /Users/shah/macrosnap-voice-backups/app-release-2026-12-01-batch2b.apk` (same versionCode 1
  and key, so data is kept).
- README path, 12-05 00:45, in a fresh clone of GitHub at `284da5d`: `npm ci`, `npm run android:prebuild` (it loads
  `.env`) and `npm run android:release` all exit 0; the build took 1 min 38 s with a warm Gradle cache. Its APK is
  63,769,255 bytes like the one above, carries the token and has the same key (Expo's template `debug.keystore` is the
  stock one). `expo run:android` installed it over the phone's app (data kept: firstInstallTime unchanged) and opened it
  with a dev-client link, which expo-router sends to the home route. Its log has two `HeadlessJsTaskContext`
  SoftExceptions ("CatalystInstance not available") from the home-screen widget's update worker starting before the
  app's React instance was ready; no crash. The 00:25 launch had none, so it looks like a start-up race.
- Released on GitHub as v1.0.0 (tag at `284da5d`) 2026-12-05 00:50 at the user's request, so publik's listing can move
  off `695ee7b` (no token).
- Web: unchanged, still batch 2b (below).

## Build of 2026-12-01 12:19, voice batch 2b (installed 12-01 12:53; replaced on the phone by the publik build 12-05; still the web build)

Batch 2b (BATCH2.md "Batch 2b"): the usual fast (teen limit inside `setUsualFastProtocol`), the full nutrient panel
switch, Health Connect sync, and the spoken "Rest's over." between turns. 61 action types.
- Checks: `tsc` clean; unit suites pass (assistantActionsText 1026, assistantLogic 647, assistantPlan 328,
  assistantSafety 120, batch2 171, …); all 179 voice checks pass (actions.smoke 863, batch2-controller 6, batch2-gym 67
  and batch2-rest 11 on each fake, SQL 109). All 11 browser suites pass on the batch 2b build (76 checks, no page errors).
- APK: built 2026-12-01 12:19, 63.4 MB (63,436,662 bytes), SHA-256
  `c67a5f8ce5d3ba17ef32fa4513183d8e30a7c51026991bb3907ace2f8c9fdbae`, in-project key (SHA-1 5e8f1606…); its bundle has
  the 2b strings. Copy: `/Users/shah/macrosnap-voice-backups/app-release-2026-12-01-batch2b.apk`.
- Installed on the Pixel 2026-12-01 12:53 over USB at the user's request (`adb install -r`, data kept: firstInstallTime
  is still 2026-08-21); it launched with no error or crash in the log. About 1.9 GB free on the phone.
- Web: deployed 2026-12-04 at the user's request (Worker version `e502da52-69f3-4868-a13a-bf52cca3e23b`, service-worker
  build `2acc1d72c7a7`, entry bundle `index-fabf32fd…`). The live JS has the 2b strings, the COOP/COEP headers are
  served, and a fresh browser opened the site with no console errors. Rollback to batch 1: `npx --yes wrangler@4.129.0
  rollback 3604a01f-42f9-414f-ada6-cc746581e57c --name macrosnap`.

## Build of 2026-12-01 12:01, voice batch 2 (installed 12:05; superseded by batch 2b)

Batch 2 (`docs/voice/BATCH2.md`): the rest of the coverage list that is safe by voice, in three waves, then one fresh
review (9 bugs and 5 risks fixed with checks). 10 new action types (58 in all), the `days` wire field, `isCardAction`.
- Checks on the final code:
  - `npx tsc --noEmit` clean; every unit suite passes (assistantActionsText 1005, assistantLogic 640, assistantPlan 324,
    assistantSafety 100, batch2 156, insights, voiceset 58, widgetCompiler 5, widgetTree 11).
  - All 175 voice checks pass (`node e2e/voicechecks.js`; actions.smoke 839, batch2-gym 67 on each fake, SQL 109).
  - Browser suites on the final build: all 11 pass with no page errors. In the first full run `voice.js` lost its Chrome
    tab part-way ("Attempted to use detached Frame" from its 9th step on, the known Mac renderer flake); run alone it
    passed 17/17 three times. On the wave 3 build all 11 passed after a test-only fix to `e2e/gym.js` (its calendar
    step failed near a month's start; the app was fine).
- APK: `android/app/build/outputs/apk/release/app-release.apk`, built 2026-12-01 12:01 from the final code (after the
  review fixes and the screen-refresh pass), 63.4 MB (63,417,494 bytes), SHA-256
  `177a3c7d5e9e8c4fe694db1f1db3d6a4e42b410e652bb6f12fad7e8491d8047f`, signed with the in-project key (SHA-1 5e8f1606…,
  the same as the phone's); its bundle carries the batch 2 strings. Copy:
  `/Users/shah/macrosnap-voice-backups/app-release-2026-12-01-batch2.apk` (an 11:31 build, `e66e3c2a…`, came before the
  screen-refresh pass and was never installed).
- Installed on the Pixel 2026-12-01 12:05 over USB (`adb install -r`, data kept: firstInstallTime is still 2026-08-21).
  It launched with no error or crash in the log and no widget fallback. The phone has about 1 GB free (99% full).
- Web: built from the same code, not deployed (the live site is still the 11-30 batch 1 build; deploying waits for the
  user's go-ahead).
- Never tried with a real model: the planner prompt grew from 17,140 to 22,276 characters, and no real Claude or
  Gemini call has seen the 58-type prompt.

Next:
1. On the phone, with the real key: a few old and batch 2 commands (the planner prompt is 30% longer and no real model
   has seen it; the 12 s planner limit is unchanged).
2. Deploy the web build when the user says so.
3. Left out on purpose (BATCH2.md): the usual fasting protocol and the full-panel switch (banned by the safety test, the
   user's call), the spoken rest-over signal on the web build and Health Connect sync (a follow-up).

## Build of 2026-11-28 20:02, voice batch 1 + the home-screen widget fixes (superseded by batch 2)

- Checks:
  - `npx tsc --noEmit` is clean and every unit suite passes (counts in the Batch 1 round above, plus
    `widgetCompiler.test.js`, 5 checks, and `widgetTree.test.js`, 11).
  - All 173 voice checks pass (`node e2e/voicechecks.js`, each review check on the web and Android fakes).
  - Browser suites after `npm run build:web`: all 11 pass with no page errors (run on the wave 3 build); after the review fixes, a fresh build reran voice.js, assistant.js, core.js, round5.js and gym.js, all passing with no page errors.
- APK: `android/app/build/outputs/apk/release/app-release.apk`, built 2026-11-28 20:02, 63.3 MB (63,299,842 bytes), SHA-256 `b1d72feddee69b80ab38fbbd3913650a1a168e5a52370f28a15fc073e62dd016`, signed with the in-project key (SHA-1 5e8f1606…, the same as the phone's). It is the batch 1 build (15:54, SHA-256 `4751c57b…`, copy `/Users/shah/macrosnap-voice-backups/app-release-2026-11-28-batch1.apk`) plus both widget fixes below; copy at `/Users/shah/macrosnap-voice-backups/app-release-2026-11-28-widgettree.apk`.
- Installed on the Pixel 2026-11-28 20:03 over USB (`adb install -r`, data kept: firstInstallTime is still 2026-08-21). Before it: batch 1 at 19:49 and the first widget fix at 19:54 (SHA-256 `c329ffbd…`); each launched with no crash.
- Widget fix (predates batch 1): the 19:49 launch logged `Cannot read property 'useMemoCache' of null` three times, once per placed Calories widget, so the home-screen widgets never redrew. react-native-android-widget calls widget components as plain functions, outside React, and the React Compiler (`experiments.reactCompiler`) had added its memo-cache hook to them. `src/widget/CaloriesWidget.tsx` and `GymWidget.tsx` now start with `'use no memo';` (the library's documented fix), and `e2e/unit/widgetCompiler.test.js` compiles every widget file with babel-preset-expo's compiler options and fails if one gets a memo cache (it fails on the old file). After the install, a launch logged no errors.
- Second widget fix: with that installed, the widgets showed "Open MacroSnap to set up" (reported by the user) although the profile exists. Both widgets wrapped their content in a `<>…</>` fragment; buildWidgetTree calls every element's type as a function, a fragment's type is a symbol, so every draw with real numbers threw ("jsxTree.type is not a function") and the handler's catch drew the null state (release builds don't log a caught error or the in-app path's rejection). The widgets now put their children straight into a `Card` component, the handler logs a fallback with `console.warn`, and `e2e/unit/widgetTree.test.js` builds both widgets with the library's own buildWidgetTree on real-looking numbers (it failed 5 of 6 cases before the change) and scans `src/widget/` for fragments. After the 20:03 install, Android's own refresh ran all three Calories widgets headless (WorkManager, `Worker result SUCCESS` ×3) with no fallback logged. The user confirmed on the phone (2026-11-28, 20:05) that the widgets show calories left and the macro bars.
- Reviewed: one fresh review of the built batch 1 code (5 bugs, all fixed with checks as Revision 3).

Next:
1. On the phone, try what only the device shows:
   - echo and ducking through the speaker, and hands-free in a noisy room;
   - the speech watchdog on long coach answers;
   - "14 hours" answered to the teen fast question (e2e/review/known), and a quick one-word answer to a batch 1 "A or
     B?" question ("lunch" to "Which meal: lunch or dinner?"), which the echo filter drops once;
   - the speech engine reset after an engine update;
   - "Say your set" while the assistant is open.
2. Web: deployed 2026-11-30 at the user's request (Worker version `3604a01f…`, build `adb1c00b067a`, entry bundle
   `index-ba05dd7d…`; voice, assistant, core and keys suites passed on that `dist/`). Next is the first real iPhone
   test: the mic in a home-screen app, the automatic re-listen, and a real key. Rollback: `npx --yes wrangler@4.129.0
   rollback f67cdb68-be6c-4307-afd3-5a0502fd0144 --name macrosnap` (the 11-13 version).
3. The coverage list in `review-2026-11-27.md`: 15 things voice can't fully do yet (4 of them partly done), for the user
   to choose from.
