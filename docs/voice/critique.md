# Design critique (2026-11-26, three critics)

## Lens: Voice loop, state machine and UX (controller in BRIEF section D against voice.ts / voice.web.ts, screen mics, AppState, navigation, iOS PWA, first run, mockup, e2e labels)

**Verdict:** Not safe to build on yet. First, the brief and the eight code maps were deleted with the scratchpad. I recovered exact copies to /private/tmp/claude-501/-Users-shah-StartUP-website/ccc9527b-d4aa-478b-96e8-6c3c12361d0c/scratchpad/recovered/, and they must be restored somewhere durable before any builder starts. Second, the planned mic ownership (a new session silently cancels the old one, plus hands-free re-listening after every reply) would break the existing MicButton and Say your set controls and strand the assistant in 'Listening'. Fixing it needs a VoiceModule in the contract with a 'preempted' end reason, owners and an idle signal. After that, the most important fixes concern the pending item: yes and no must bind to the latest question (askedTurn), a food card must never be docked out of sight or cut from speech, and closing drops the card. Next come an explicit phase and turn-id table, the AppState rules (permission dialog, coming back to the app, keep-awake), Android back, and pausing on hidden routes. The rest of the design is a sound base once these contract and brief changes are made: the planner, actions, gym and speech module split, the strict wire schema with sentinels, forbidden actions, delete questions without 'yes', and the visible-card rule. Even then, hands-free on the Pixel (echo at full volume, beeps on each restart, AirPods) and recognition on the iPhone home-screen app remain unverified until tested on the devices. I did not run tsc, because the review covered the design rather than new code.

### 1. [blocker] BRIEF.md (the whole file) and BRIEF.md 'Read first' item 4 (lines 14-16, the code-map path)

**Problem:** The brief and all eight code maps it tells builders to read no longer exist. The session scratchpad was cleared (it now holds only other agents' files), so any builder sent to voice-build/BRIEF.md or voice-map/*.md finds nothing. The brief survives only in the session transcript, and the maps only as structured results in the workflow journal. Builders would lose the verified gotchas they depend on, for example that Events() replaces rather than appends, which C needs.

**Evidence:** `ls .../scratchpad/voice-build` and `.../voice-map` both return 'No such file or directory' (checked at 22:40 and again at 22:47). `find /private/tmp/claude-501 -name 'BRIEF*.md'` finds nothing. BRIEF.md was written once (Write at 2026-11-25T20:31:54Z in ccc9527b-d4aa-478b-96e8-6c3c12361d0c.jsonl, with no later Edits). The maps are the `result` entries in subagents/workflows/wf_644dd51a-7ef/journal.jsonl. I recovered exact copies to /private/tmp/claude-501/-Users-shah-StartUP-website/ccc9527b-d4aa-478b-96e8-6c3c12361d0c/scratchpad/recovered/ as voice-build__BRIEF.md and map_<agentId>.json: a4152d70 = speech, aa181b4b = shell, a4557a26 = nav, a3e1bff8 = tests, a6c1d842 = food, a7df8c04 = health, a5a8ca6e = gym, a495b6a8 = ai. All BRIEF line numbers below refer to that copy.

**Fix:** Before launching builders, write the brief and the eight maps to a durable folder outside the scratchpad, rendering the maps from the recovered JSON. Point BRIEF.md 'Read first' item 4 and every builder prompt at that folder, and apply the fixes below to the restored brief.

### 2. [blocker] BRIEF.md C (line 141: 'an exclusive owner (a new startVoice cancels the live one)'; line 143) and D hard rule 'one mic at a time' (line 166); assistantTypes.ts 'module surfaces' (lines 436-476, which have no VoiceModule)

**Problem:** As written, preemption is a silent cancel(), and cancel() never calls onEnd. MicButton and SayYourSet clear their handle and listening state only in onEnd. When the assistant's automatic re-listen preempts one of them, it stays red on 'Stop listening' permanently. Its next tap calls handle.stop(), which returns early on the dead session, and MicButton's start() refuses to run while handle.current is set. The reverse fails too: when a screen mic preempts the assistant, the controller never learns that its session ended. It keeps showing 'Listening' while the mic is off, and hands-free never resumes. Because hands-free re-listens after every reply, it would also keep taking the mic from whatever the person is dictating (coach box, scan hint, Add panel, Say your set). This contradicts the brief's own line 143: 'Existing callers (MicButton, SayYourSet) must behave exactly as before'. The voice.ts additions that D codes against (owner, onReady, error kind, ensureMicPermission) are also missing from the contract, so C and D will each guess their shapes.

**Evidence:** voice.ts:165-172 (cancel removes the listeners and never calls cb.onEnd); voice.ts:155-156 (stop() returns when !active); voice.web.ts:94-100 (cancel sets onend to null, then aborts); log-exercise.tsx:702-726 (handle.current = null and setListening(false) happen only in onEnd, and toggle calls handle.current.stop() whenever handle is set); mic-button.tsx:52-72 ('if (handle.current) return;', reset only in onEnd); BRIEF line 164 (hands-free: 'always' listen again). The shell map's recommendation, which the brief dropped: 'calls voiceMode.onForeignMic(owner). Hands-free resumes only after the foreign session's onEnd'. Five screen mics exist: coach.tsx, review.tsx, log-exercise.tsx, (tabs)/scan.tsx and add-panels.tsx.

**Fix:** Contract: add `export interface VoiceModule` to assistantTypes.ts with:
- `startVoice(cb, opts: { single?: boolean; owner?: 'assistant' | 'screen' })`
- callbacks `onEnd(spoken: string, reason?: 'done' | 'silence' | 'error' | 'preempted')`, `onError(message: string, kind?: 'silence' | 'permission' | 'unavailable' | 'other')` and `onReady?()`
- `voiceBusy(): 'assistant' | 'screen' | null`
- `onVoiceIdle(cb): () => void`
- `ensureMicPermission(): Promise<boolean>`
Brief C: preempting a session ends it through its own `onEnd('', 'preempted')`, never a silent cancel, so MicButton and SayYourSet reset exactly as they do after silence. A 'screen' start always preempts the assistant. An 'assistant' start never preempts a 'screen' session; it returns null.
Brief D: listen with owner 'assistant'. On reason 'preempted', move to phase 'paused' (show 'Paused while you use the mic') and, if hands-free is on, resume from onVoiceIdle. Never start an automatic listen while voiceBusy() === 'screen'.

### 3. [major] BRIEF.md D: public API (lines 146-149), controller loop (lines 150-164), hard rules (lines 165-167); assistantTypes.ts has no phase or state type

**Problem:** The brief names tapOrb, submitText and closeVoice and says 'ignore results from an older turn (turn ids)'. It never defines the phases, what each input does in each phase, or which async steps check the turn id. Concrete holes:
(a) startVoice can resolve late (on Android it awaits the permission check first), so a handle can arrive after the person closed the sheet or typed. The result is a live mic nobody owns.
(b) A planTurn that returns after close, or after a newer typed turn, would still carry out its writes.
(c) Tapping the orb while it speaks is undefined, so a long ask_coach answer cannot be interrupted.
(d) submitText while listening leaves the mic session running, and it later produces a second turn.
(e) 'Never listen while speaking' depends on speak() resolving on time, but on web a watchdog can resolve it while audio is still playing.
(f) The brief never says to listen with { single: true }. A default (continuous) session restarts after each phrase and ends only on the engine's no-speech timeout, which adds seconds of dead air to every turn.

**Evidence:** BRIEF line 147 lists tapOrb() with no semantics. Line 166: 'ignore results from an older turn (turn ids)'; 'start listening only after speak() resolves + 300 ms / 400 ms'. Line 139: the web 'watchdog resolves after length-based max time'. voice.ts:82-91 (micPermission is awaited before any handle exists); voice.ts:126-130 (a non-single session restarts after each phrase and ends only on NO_SPEECH or NO_MATCH). Speech map: 'Headless Chrome may never fire onend for speechSynthesis, so only the watchdog would end speak()'.

**Fix:** Contract: add `export type VoicePhase = 'idle' | 'listening' | 'thinking' | 'speaking' | 'paused'` and a `VoiceModeState` with: open, docked, phase, handsFree, voiceReplies, typing, liveText, turns, chips, pending, turnId and error.
Brief D: add a table of inputs by phase.
- tapOrb: idle or paused, start listening; listening, handle.stop() (finish the phrase); thinking, ignored; speaking, stopSpeaking() and then listen (barge-in by tap).
- submitText: cancel the live mic first; ignored while thinking.
- Every listen uses { single: true, owner: 'assistant' }.
- Increment turnId on each listen start, submitText, closeVoice and background. Every continuation compares its captured id and stops if it is stale: the startVoice resolution, onText and onEnd, the planTurn result, each executeAction, the speak() resolution and the settle timer.
- Cancel a startVoice handle at once if it resolves stale.
- closeVoice during 'thinking' discards the plan, so no actions run.
- Call stopSpeaking() before every startVoice, so a watchdog that resolved early cannot leave the reply playing into the mic.

### 4. [major] BRIEF.md D step 3 (lines 154-155); assistantTypes.ts PendingFood/PendingConfirm (lines 363-388) and DoneChip (lines 344-355); assistantLogic.ts UNDO and STOP sets

**Problem:** Step 3 sends any bare yes or no to whatever is pending, whatever was asked last. B1 is told to answer ambiguity with ok:false and a question, which leaves the earlier pending item in place, so a 'yeah' meant for the clarification confirms the stale card or delete. Two examples:
- 'Two eggs and toast, 236 calories. Want me to log it?', then 'and a Big Mac', then 'Did you mean the Big Mac or the Double Big Mac?', then 'yeah': the eggs are saved and the Big Mac is not.
- 'Delete Porridge, 320 calories, from today?', then a side question whose answer ends in another question, then 'sure': the porridge is deleted.
The same blind spot applies to the other local words:
- 'go back' (navigation) is in UNDO, so it silently removes the last logged item.
- 'done' and 'I'm done' are STOP words, so saying 'I'm done' to end a workout closes the assistant instead of running finish_workout.
- Chips have no undone state, so saying undo twice, or tapping Undo in both the sheet and the bar, runs the same closure twice (for example addWater(day, -ml) twice).
isEcho cannot screen one-word confirmations (it needs at least 2 words), and the YES set holds many single words: okay, sure, right, correct, perfect, anyway.

**Evidence:** BRIEF lines 154-155: 'yes/no with something pending -> confirmPending/cancelPending'. BRIEF line 97: 'act only when clear, otherwise ok:false and say the top 2-3 candidates as a question'. BRIEF line 116: 'ok:false + a short question'. assistantTypes.ts:403-406 (pending changes only through a new pending or clearPending). assistantLogic.ts:38-42 (UNDO includes 'go back', 'delete that', 'remove that'); :44-51 (STOP includes 'done', 'im done', 'all done'); :22-29 (single-word YES entries); :310 ('if (h.length < 2 ...) return false'). The mockup's screen 4 hint chip says 'finish workout'. DoneChip has no undone flag.

**Fix:** Contract: add `askedTurn: number` to PendingFood and PendingConfirm (the turn in which the item was created or last read out), and `undone?: boolean` to DoneChip.
Brief D step 3:
- A local yes or no goes to confirmPending/cancelPending only when pending.askedTurn is the latest assistant turn. Otherwise send the utterance to planTurn, which sees summarisePending and can return confirm or cancel itself.
- A local undo acts only when the latest assistant turn produced an undoable chip or a card; otherwise it goes to the planner.
- While a workout is live (getExerciseScreen() is set or a session is running), the STOP words 'done', 'im done' and 'all done' go to the planner.
- After an undo runs, set chip.undone and remove its undo. The sheet and the bar share one chip object, so a second undo reaches the previous chip.
Lead: remove 'go back' from UNDO in assistantLogic.ts and from its unit test.
Brief A and B1: a spoken question never ends with a word from the YES set (no 'Sound right?').

### 5. [major] BRIEF.md D step 7 (lines 162-164), docked bar spec (line 175), closeVoice and hard rule 'stop everything on close' (line 167), step 6 (line 161)

**Problem:** The contract makes the visible card the review: estimates 'wait on a visible food card in the sheet; a spoken yes on that card is the review'. But step 7 docks the sheet into the bar on any navigation while hands-free is on, and the bar spec shows no card. So 'log two eggs and open my trends' leaves an invisible card that a later 'yes' saves. Hand-off (scan) and close (X, back, 'stop') say nothing about the card. Because state lives at module level, the card also survives into the next openVoice, whose first view shows only the orb. Separately, step 6 speaks forSpeech(plan.say + outcome says), and forSpeech cuts at 300 characters on a sentence end. A wordy plan.say plus a water read-back can cut the card's closing question ('Want me to log it?') from speech, so in hands-free the person never hears that something is waiting.

**Evidence:** assistantTypes.ts:21-23. BRIEF line 163: 'navigate (router.push; hands-free -> dock the sheet into the bar; otherwise close the sheet unless a food card is waiting)'. BRIEF line 175: the bar holds 'mini orb, Hands-free ● listening, Switch, last heard line, the last chip with Undo', and no card. BRIEF line 167 has no rule for pending items. assistantLogic.ts:296-300 (cut to the last sentence end before 300 characters).

**Fix:** Brief D:
- Never dock while a PendingFood is waiting. Either keep the sheet open (the navigation still happens underneath) or show the card in the bar (meal, kcal, Log it / Cancel, label 'Food card').
- On hand-off, closeVoice and back-close, call cancelPending first and show (and speak) 'Left the card unsaved'.
- openVoice always starts with pending = null.
- Build the spoken reply as forSpeech(plan.say + the other says, 300 minus the question's length) followed by the pending item's question, untrimmed and always last.

### 6. [major] BRIEF.md D hard rules (line 167, AppState) and C keepAwake (line 140)

**Problem:** (a) On first use, startVoice asks for the mic permission inside the call. The Android permission dialog pauses the activity, which RN reports as AppState 'background', so the rule 'background -> stop mic, stop speech, keep-awake off' fires while the dialog is up. After 'Allow', the late handle either runs with nobody owning it or is dropped, and the person's first tap appears to do nothing.
(b) There is no rule for coming back to 'active'. Hands-free stays switched on and the bar keeps saying 'listening' while the mic is off.
(c) C re-acquires the web wake lock on visibilitychange, but D switches keep-awake off on background and never back on. After one glance at another app, the screen sleeps mid-workout.

**Evidence:** voice.ts:69-79 and :88 (PermissionsAndroid.request runs inside startVoice). Speech map: 'Permission dialogs (voice.ts:72, restAlert.ts:80) pause the Activity, which RN is believed to report as background. Don't end the loop then.' Shell map: 'hands-free must stop on background/inactive and resume on active'. BRIEF line 167: 'app background (AppState) -> stop mic, stop speech, keep-awake off', with no foreground rule. BRIEF line 140: 'web navigator.wakeLock (re-acquire on visibilitychange)'.

**Fix:** Brief D:
- On openVoice (native), await ensureMicPermission() before the first listen, and ignore AppState changes while it is pending. If permission is denied, switch to typed mode.
- On 'background': bump turnId, cancel the mic, call stopSpeaking() and set phase 'paused'. Leave handsFree and keep-awake as they are; the OS releases both.
- On 'active': if hands-free is on and the route allows the bar, call setKeepScreenOn(true) again, then listen (native) or show 'Tap to resume' (web). Otherwise set phase 'idle'.
Brief C: setKeepScreenOn(true) stays wanted until setKeepScreenOn(false), and the web module re-acquires the wake lock on visibilitychange while it is wanted.

### 7. [major] BRIEF.md D UI and docked bar (lines 168-178), DoneChip.openHref (assistantTypes.ts:353-354)

**Problem:** (a) There is no Android back handling. With the sheet open, back pops the screen underneath (or backgrounds the app from Today) and the sheet stays up.
(b) The bar is hidden on capture, onboarding, keys and review, but nothing stops hands-free listening there. The mic stays live with nothing on screen to show it, and a stray 'yes' on /review costs a planner call.
(c) Tapping a chip's Open ('Set up AI key', 'Started Push day Open ›') pushes the route underneath the sheet. On Android the sheet draws above every route, so nothing visible happens.
(d) The bar has no position or size rule. A bar pinned to the bottom covers the floating tab bar on tab routes and the bottom controls of other screens. In the mockup's screen 4 it takes the bottom quarter of Log sets, with a heard line, a chip and four hint chips.

**Evidence:** Shell map: 'There is no BackHandler anywhere in src ... Android back pops the screen under the open sheet, or backgrounds the app from Today'. Shell map: 'an absolute sibling View draws above every route, /review and /coach included'. BRIEF line 175: bar 'on every screen except capture/onboarding/keys/review', with no rule about listening there. AGENTS.md: 'The tab bar floats (absolute pill). Tab screens get bottom room from TAB_BAR_CLEARANCE in Screen'. voice-board.png screen 4.

**Fix:** Brief D:
- While the sheet is open, register a BackHandler for 'hardwareBackPress' that closes the sheet (or docks it if hands-free is on) and returns true. Don't intercept back while docked.
- On capture, onboarding, keys and review, pause hands-free (mic off, phase 'paused') and resume when the person leaves.
- Chip Open and any outcome.navigate close or dock the sheet before router.push.
- On tab routes the bar sits above the tab bar (bottom = TAB_BAR_CLEARANCE). It is at most two rows: orb, status and Switch, plus one line for the heard text or the last chip.
- The bar exports its height, and Screen pads its bottom by that height while the bar shows. Add kit.tsx to D's files for this.

### 8. [major] BRIEF.md D steps 1 and 4 (hands-free, lines 151-152 and 156), voice replies setting (line 148)

**Problem:** Hands-free pauses only on silence or 'repeated errors'. In a gym, music and nearby talk produce non-empty transcripts, and each one costs a planner call on the person's own key. That is the same key and model the photo scanner uses, so a noisy hour can use up the free Gemini daily quota and break food scans for the rest of the day (or spend Claude credit). Background speech can also log water or sets. The 2-minute silence pause is shorter than common rests between sets, so hands-free tends to switch itself off just before the next set. Each single-phrase restart may also beep on the Pixel. Finally, if voice replies are off during hands-free, logged numbers are no longer read back, and the brief relies on read-backs to catch misheard numbers.

**Evidence:** BRIEF lines 151-152: 'hands-free keeps listening (pause after ~2 min of silence; back off after repeated errors)'. Line 156: every non-local utterance goes to planTurn. Nav map: 'structured() and chat() always use the selected vision model and its key (ai.ts:16-31)'. Mockup screen 4: rest 1:52 and '2:00 rest started'. Speech map: 'test on the Pixel: ... the beep each listen'. BRIEF line 33: 'Read back logged numbers ... (speech recognition mishears numbers)'.

**Fix:** Brief D, hands-free rules:
- Pause hands-free after 3 turns in a row with no action and no pending item, or after 20 planner calls in 10 minutes, and say 'Paused hands-free. Tap to resume.'
- A quota (429) or key error from spokenError switches hands-free off at once, with no backoff retries.
- While a workout is live, silence pauses hands-free after the active rest length plus 60 s; otherwise after 2 minutes.
- Hands-free forces spoken replies on, so the voice-replies toggle is disabled while hands-free is on.
- Add 'beep on each restart' to the Pixel test list.

### 9. [major] BRIEF.md D (bubble line 179, openVoice, step 4 line 157, step 7, Hands-free row line 171) and C web (lines 138-143)

**Problem:** (a) The brief only requires primeSpeech() to run inside the tap. aiKeyReady() is async, and C adds ensureMicPermission(). If openVoice awaits either, or speaks a greeting, before startVoice, the first listen runs outside the tap, and iOS Safari can refuse it.
(b) Some home-screen web apps have no SpeechRecognition at all, as voice.web.ts itself notes. The brief has no layout for that case, so the iPhone sheet would show a big orb that only errors.
(c) Hands-free, and the conversation-mode re-listen after each reply, start recognition without a gesture. On iOS that may fail every time and show an error line after every reply. The speech map recommended keeping the iPhone tap-to-talk, but the brief offers the Hands-free switch everywhere.
(d) Web reports no audio level, so the 'level ring' never moves.

**Evidence:** BRIEF line 179: 'tap -> primeSpeech() synchronously, then openVoice'. aiReady.ts:5: 'export async function aiKeyReady(): Promise<boolean>'. voice.web.ts:5-8: 'Where the browser has no speech recognition (some home-screen web apps), the mic button simply does not appear'. voice.web.ts:86-87: rec.start() runs synchronously only if startVoice itself is called synchronously. voice.web.ts never calls onLevel. Speech map: 'Hands-free: Android first. The iPhone stays tap-to-talk unless device tests show recognition restarts and the wake lock work in the home-screen app'. Shell map: 'on web it must end in Tap to talk'.

**Fix:** Brief D, web:
- openVoice and tapOrb call startVoice synchronously inside the tap, with nothing awaited before it. Run aiKeyReady() in parallel and cancel the listen if it returns false.
- If !voiceSupported(), open straight into typed mode: input focused, orb and Hands-free row hidden, one line 'Voice isn't available in this browser. Type instead.'
- When Platform.OS === 'web', hide the Hands-free switch and refuse the hands_free action until it has been tested on the iPhone.
- An automatic listen (one not started by a tap) that fails on web goes quietly to idle 'Tap to talk', with no error line.
- On web, the orb pulses on a timer while listening, in place of the level ring.

### 10. [major] BRIEF.md D step 4 (line 157: 'Before the first turn, if aiKeyReady() is false, say so and offer /keys'), step 7 (line 164), typed fallback (line 170)

**Problem:** (a) Read literally, the sheet opens and listens, the person speaks a whole request, and only then hears that nothing can work. Every request except yes, no, undo and stop needs a key.
(b) Mic permission denied, or recognition unavailable, arrives as a new error kind from C, but D never says what to do with it. The person is left with an orb that errors on every tap.
(c) The conversation-mode rule 'one more listen after each reply' also applies to typed turns. Someone typing because they can't talk out loud (in class, in a library) gets the mic switched on after every message.

**Evidence:** BRIEF line 157; aiReady.ts:5 (async). BRIEF line 142: error kind 'silence' | 'permission' | 'unavailable' | 'other', with no handler for it in D. BRIEF line 164: 'conversation mode: one more listen after each reply'. Mockup screen 1: 'Tap ✦ once. It listens.'

**Fix:** Brief D:
- At openVoice, check aiKeyReady(). If it is false, show a no-key card instead of listening: 'Talk to MacroSnap needs an AI key.' with a 'Set up AI key' button that closes the sheet and pushes /keys. No mic and no speech in this state.
- On onError kind 'permission' or 'unavailable', switch to typed mode with one line ('The microphone is off for MacroSnap. Type instead, or allow it in Settings.') and a 'Try the mic again' button.
- A turn typed into the input never opens the mic afterwards; the next listen needs a tap.

### 11. [major] BRIEF.md D UI and accessibility label list (lines 172-178); module ownership table (no owner for e2e)

**Problem:** The UI spec gives the food card tap buttons but gives PendingConfirm (delete questions) none, even though confirmTap and cancelTap exist. Someone in typed mode, or with the mic off, has to type 'yes' to answer a delete.
The label list is also missing what a headless suite needs: the typed input, a chip's Open button, the 'Set up AI key' button, the delete Confirm and Keep buttons, and a way to wait for the loop to settle. The phase isn't exposed, and the tests map warns that text checks pass on stale turns.
Two sets of labels collide:
- The orb's 'Stop listening' is already SayYourSet's label on Log sets.
- The bar's 'Hands-free' and `Undo ${chip.title}` duplicate the sheet's if both stay mounted.
Nobody owns e2e/assistant.js, which clicks the bubble and expects 'Coach'. It breaks as soon as the bubble opens voice instead.

**Evidence:** BRIEF lines 176-178 (label list) and line 147 (confirmTap()/cancelTap()). log-exercise.tsx:731: `accessibilityLabel={listening ? 'Stop listening' : 'Say your set'}`. ai-bubble.tsx:92: 'Open AI assistant'. Tests map: 't.has passes on stale text from earlier turns and on the sheet's own transcript or chips'. Shell map: 'Changing the bubble tap breaks e2e/assistant.js:58-68'. The ownership table has no e2e row.

**Fix:** Brief D UI:
- Show a PendingConfirm as a card with its question and two buttons, labelled 'Confirm' and 'Keep it'.
- Add labels: 'Voice message' (the input), `Open ${chip.title}`, 'Set up AI key' and 'Try the mic again'.
- Rename the orb labels to 'Talk to MacroSnap' and 'Stop MacroSnap listening'.
- Unmount the sheet while docked, so 'Hands-free' and `Undo ${title}` stay unique.
- Expose the phase as accessibilityValue {text: phase} on the 'Voice assistant' sheet and the 'Open voice assistant' bar.
- Keep the bubble's label 'Open AI assistant'.
Assign the e2e/assistant.js update (the bubble now opens the sheet) and the new voice suite to a builder, or to the integration step.

### 12. [minor] BRIEF.md D UI (lines 168-178) vs docs/ui-mockups/voice/voice-board.png

**Problem:** (a) Screen 2's read-back says 'Say yes to log breakfast', with 'yes' highlighted. The contract forbids 'yes' in a spoken question, and the shown text is the spoken text, so a builder matching the mockup either breaks the echo rule or cannot match it.
(b) The mockup shows '● Listening' in the header only on the first view. In the conversation views the header stays 'MacroSnap' and the bottom pill shows Listening. The brief puts it in the header whenever the mic is on, which gives two indicators.
(c) The first view in the mockup has no voice-replies button; the brief shows it on every view.
(d) The pill says 'stops after 8 s of quiet', but nothing provides 8 s (the native no-speech timeout is set by the engine), so the hint would be wrong.
(e) The bar's hint chips ('same again', 'how long left?', 'next exercise', 'finish workout') aren't in the brief.
(f) The brief's Log it / Edit / Cancel buttons aren't in the mockup, which shows only a 'Check it' pill. They're a good addition, but unless the brief says so, D may drop them to match the picture.

**Evidence:** voice-board.png screens 1-4. assistantTypes.ts:384: 'Never contains the word yes'. assistantTypes.ts:168: say is 'Spoken ... and shown in full'. BRIEF lines 87-88: 'the question never contains the word yes'. BRIEF line 169: the header rule. Speech map: 'The silence extras are 2500/2000 ms ... Whether they are ignored is unverified'.

**Fix:** Brief D UI:
- Read-back wording is 'Want me to log it?', with no 'yes'. Keep 'say "yes" or "make it three eggs"' only in the pill hint, which is never spoken.
- Show '● Listening' in the header only on the first view; the conversation view shows the state in the pill.
- Show the voice-replies button once a conversation exists.
- Change the pill hint to 'Stops when you go quiet', or implement 8 s by listening once more after silence.
- Bar hint chips are optional and limited to one row.
- State that Log it / Edit / Cancel are a deliberate addition to the mockup.

## Lens: Safety and app invariants. I traced the actions in ACTION_DOCS through the contract into the real app functions they will call, and checked the planner-to-executor boundary.

**Verdict:** Not yet safe to give to five parallel builders, but close. The core design is sound: the list of actions is closed, the AI never writes to the database, and food estimates go through describeMeal() and then guardAnalysis(). Every write I read uses bound SQL parameters, so I found no path for model output to inject SQL, and `npx tsc --noEmit` passes on the current contract. The holes sit at the boundaries the invariants depend on. First, the planner-to-executor check (normalisePlan, the wire schema, which id prefix each action accepts, allowed option values, numeric bounds) is not specified anywhere. Second, the yes that saves an AI estimate or confirms a delete can come from the app's own speech or from the model's interpretation. Third, plan_meal's free text and lib- items get around the review card. Fourth, GLP-1 and insulin 'record only' relies on the prompt alone, while the GLP-1 screen it would copy writes settings. Fifth, undo cannot be exact with today's lib function signatures, so it could delete the person's own rows or Health Connect rows without asking. Sixth, the teen rules and a fasting limit are missing from the planner. Once the contract and brief carry the fixes above, it is safe to build on: the tables and normalisePlan in tested pure code, the timing-based echo gate, deletes confirmed only by a local yes or a tap, the plan_meal and lib- changes, the rule that a dose number must appear in what was said, lib changes that return ids assigned to one builder, COACH_RULES in the planner, and the start_fast gate. Caveat: BRIEF.md and the code maps were missing, so this review traced only the contract against the source code. Some of these rules may already be in a brief I could not see, and the brief has to be rebuilt in a lasting folder before builders start.

### 1. [blocker] BRIEF.md and voice-map/*.md (scratchpad/voice-build, scratchpad/voice-map)

**Problem:** The build brief and the code maps are not at the paths the builders and reviewers were given. The session scratchpad is empty, probably cleared. Five parallel builders told to follow BRIEF.md would have only the contract. Because of this, the review could only trace the contract against the source code. Where a fix below says 'BRIEF.md must state', the rebuilt brief has to say it.

**Evidence:** Read of /private/tmp/claude-501/-Users-shah-StartUP-website/ccc9527b-d4aa-478b-96e8-6c3c12361d0c/scratchpad/voice-build/BRIEF.md -> 'File does not exist'. `ls -la .../scratchpad/` -> 'total 0'. `find /private/tmp/claude-501 \( -name 'BRIEF*.md' -o -path '*voice-map*' -o -path '*voice-build*' \)` -> no results.

**Fix:** Write BRIEF.md and the maps again into a lasting project folder (e.g. macrosnap/docs/voice/BRIEF.md and docs/voice/map-*.md), not the scratchpad, which a reboot or cleanup can wipe. Point every builder there. Re-run the brief-specific checks of this review on it before any builder starts.

### 2. [blocker] assistantTypes.ts FORBIDDEN_WORDS (:90-91), PlannedAction.targetId/option (:128-164); assistantLogic.ts (no normalisePlan)

**Problem:** The boundary between model output and the executor exists only in comments. normalisePlan has no signature. The wire schema with its '' / -1 / 'none' sentinels is not defined, and plan validation is missing from the unit-tested helpers the header promises. Keeping an id 'only if the context listed it' does not stop a listed id of the wrong kind. delete_meal with 'saved-12' would ask to delete meal 12, a different meal that already exists, and log_saved with 'meal-88' would log saved meal 88 at once. `option` accepts any string. FORBIDDEN_WORDS does not say which field it checks. As a substring filter on text, name or screen, it blocks 'key lime pie', Target-brand foods, the 'keys' and 'targets' screens that SCREENS offers, and the wire name target_id. Applied to action types it does nothing, because that list is closed. Numbers have no bounds. SQL injection is not a risk: every write I read uses bound parameters.

**Evidence:** assistantTypes.ts:91 "export const FORBIDDEN_WORDS = ['reset', 'restore', 'api_key', 'key', 'target', 'onboarding', 'dose_calc']" with :90 "(checked again in normalisePlan)". :125 "AFTER normalisePlan(): the wire format's sentinels ('' / -1 / 'none') are null here". :133 "normalisePlan keeps it only if the context listed it". :163 "option: string | null;". The :7 header says assistantLogic.ts holds "plan validation", but grep for normalisePlan|validatePlan in src/ and e2e/ finds only these comments. SCREEN_IDS :251 'targets', :260 'keys'. assistantLogic.ts:217-223 toKg checks only > 0. trackers.ts:39 waist 'min: 40, max: 200' is never checked by addTrackerEntry (:111-130). Bound parameters: planner.ts:42, trackers.ts:121, db.ts:661.

**Fix:** Add five things to assistantTypes.ts. (1) PLAN_WIRE_SCHEMA: the strict structured() schema with every enum (type, screen, meal, unit) and the sentinels. (2) ACTION_TARGET_PREFIXES: Record<ActionType, readonly string[]>: log_saved and plan_meal saved-/recipe-/lib-; log_planned plan-; delete_meal meal-; log_supplement supp-; start_workout routine-; log_set and repeat_set ex-; log_tracker tracker-; set_reminder reminder-; open_screen tracker- for 'tracker' and ex- for 'exercise'; none for every other action. (3) ACTION_OPTIONS: set_units kg|lb; set_appearance dark|light|system; log_set normal|warmup|drop|failure; log_glucose the GLUCOSE_TAGS ids; log_side_effect mild|moderate|severe. (4) Numeric ranges per action: body weight 20-400 kg after toKg, each TrackerDef's min/max, water up to 3000 ml per action, rest 10-600 s. (5) `normalisePlan(raw: unknown, ctx: { ids: ReadonlySet<string>; utterance: string; hasPending: boolean }): PlanResult`, implemented as a pure, unit-tested function in assistantLogic.ts. Its rules: drop an action with an unknown type, screen, unit or option; null a targetId that is unlisted or has the wrong prefix; keep at most 5 actions and at most one delete_meal; drop confirm/cancel when nothing is pending; trim text and name to 200 characters. Delete FORBIDDEN_WORDS. In its place, add a unit test that fails if assistant.ts, assistantActions.ts, gymActions.ts or voiceMode.ts imports backup restore, reset, API-key setters, target/goal/lean-bulk/adaptive setters, setBodyFatPct, setGlp1Settings or onboarding.

### 3. [blocker] assistantLogic.ts isEcho (:307-321) and the YES/UNDO sets; PendingFood and PendingConfirm (assistantTypes.ts:362-388); approved mockup panel 2

**Problem:** The app's own speech can supply the yes that saves an AI estimate or confirms a delete. isEcho never flags a one-word utterance, and the YES set holds single words that replies naturally end with. The contract bans only the literal word 'yes', and only in PendingConfirm.question. The model-written planner `say` and the outcome `say` are spoken in the same reply, and the approved food-card reply itself says 'Say yes'. On a card with an error-level warning, the second yes 'saves anyway', and 'anyway' is itself a YES phrase. One-word UNDO entries ('undo', 'revert', 'oops') can be echoed back the same way and remove the assistant's last write.

**Evidence:** assistantLogic.ts:310 "if (h.length < 2 || !s.length) return false;". e2e/unit/assistantLogic.test.js:105 "ok('not echo: user yes', !L.isEcho('yes', 'Want me to log it?'));". YES (assistantLogic.ts:22-29) includes 'ok', 'okay', 'sure', 'right', 'perfect', 'confirm', 'log it', 'save it' and 'anyway'. assistantTypes.ts:384 'Never contains the word "yes" (so the reply's echo cannot confirm it)' applies to PendingConfirm only. :374 'Set after an error-level warning was read out: the next yes saves anyway.' voice-board.png panel 2: 'Say yes to log breakfast, or tell me what to change.' and the bar 'say "yes" or "make it three eggs"'.

**Fix:** Make the protection structural, written into voiceMode and SpeechModule in the contract. (a) The recogniser never runs while speak() is pending, and restarts only 700 ms after it resolves. A result from a listening session that overlapped speech can only mean 'stop'. (b) While a Pending exists, a yes counts only from a listening session that began after that pending's prompt finished speaking; add `promptSpokenAt: number` to Pending. (c) Change isEcho to isEcho(heard, said, msSinceSpeechEnd) so it also flags a one-word utterance found among the last 4 spoken words within 2 s, with unit tests. (d) Add `hasLocalIntentPhrase(text)` to assistantLogic. The spoken form (forSpeech) of anything said while a Pending exists must contain no YES, NO or UNDO phrase: the screen may still show 'Say yes', but the voice says 'Should I log breakfast?'. (e) Remove 'anyway' from YES. A card with an error-level warning needs its yes in a new listening session that began after the error was read out.

### 4. [blocker] PlannedAction.text (assistantTypes.ts:139-143); ACTION_DOCS.plan_meal (:214)

**Problem:** plan_meal accepts the food as free text. Turning that text into plan items requires describeMeal(), and addPlanEntry stores the items without showing a card. Later, log_planned (by voice) or the planner screen's one-tap log writes them through logPlanEntry, which calls addMeal with source 'manual'. The result is an AI estimate in the diary that was never reviewed and is labelled as manual.

**Evidence:** assistantTypes.ts:140 'the food as said ("two eggs and toast") for log_food / plan_meal'. :214 "plan_meal: 'Add a saved meal, recipe or menu item to the meal plan. target_id or name or text; meal; day.'" planner.ts:40 addPlanEntry inserts the items unchecked. planner.ts:63-71 logPlanEntry -> addMeal({ ... source: 'manual', ... }). app/planner.tsx:159 'await logPlanEntry(e);'.

**Fix:** Remove 'or text' from ACTION_DOCS.plan_meal and '/ plan_meal' from the PlannedAction.text doc. plan_meal then needs a target_id (saved-, recipe- or lib-), or a `name` that bestMatch resolves as `clear` against those lists; otherwise the assistant asks. normalisePlan drops a plan_meal that carries only text. BRIEF.md must state that plan entries come only from saved meals, recipes or library items (scaled with scaleItem), never from describeMeal().

### 5. [major] ACTION_DOCS.confirm (assistantTypes.ts:194); PendingFood (:362-378); ActionsModule.confirmPending (:451)

**Problem:** A delete can be approved by the model's reading of what was said rather than by a spoken yes. The planner may return `confirm` for anything it takes as agreement: 'is that right?', 'yeah, no', or a bystander's words in hands-free mode. The contract says the food card waits 'visible ... in the sheet', but the approved hands-free mode shrinks the sheet to a bar that shows no card. A yes given there approves an estimate the person cannot see.

**Evidence:** assistantTypes.ts:194 "confirm: 'Yes to the card or question that is waiting.'" :28-29 'Deleting anything that already existed needs a spoken yes'. :21-22 'wait on a visible food card in the sheet'. voice-board.png panel 4: the docked 'Hands-free listening' bar shows only 'Heard "80 for 6, RPE 9"' and chips.

**Fix:** Contract changes: a PendingConfirm resolves only on a local 'yes' (localIntent) or a tap. If the planner returns `confirm` while a PendingConfirm waits, the app asks the question again. A planner `confirm` resolves a PendingFood only when the utterance also contains a YES phrase (hasLocalIntentPhrase). Creating any Pending undocks hands-free mode and opens the sheet. A yes counts only while the card or question is on screen and the app is in the foreground. delete_meal is not offered from the docked bar; the reply is 'Open the sheet to delete'.

### 6. [major] ACTION_DOCS.log_saved (assistantTypes.ts:185-186); header :24; PendingFood (:363-378)

**Problem:** Voice logs menu and restaurant items 'at once'. The app's own Add screen sends every library item through the review card with a note that it is an estimate, and some library items are flagged as estimates rather than published data. Saved meals and recipes already log directly in the app, so those are fine. PendingFood also lacks a `source` field, so a builder copying the review card's addMeal call 'field for field' has to hard-code one.

**Evidence:** assistantTypes.ts:185-186 'Log a saved meal, recipe or menu/restaurant item at once'. components/menus-panel.tsx:43-56 setPendingScan({ ..., notes: 'Published nutrition information, rounded. ... treat it as a good estimate.' }), then router.push('/review'). foodLibrary.ts:33-37 'True when the figures are a considered estimate rather than published nutrition data ... estimated?: boolean'. Direct logs in the app: search.tsx:372 (saved meals), :493 (recipes). review.tsx:240 "source: pending?.source ?? 'manual',".

**Fix:** ACTION_DOCS.log_saved: saved- and recipe- items log at once with Undo. lib- items become a food card: a PendingFood built from libraryItemToFood(), with the total read out and 'that's an estimate' added when item.estimated is true. The card needs a yes. Add `source: 'ai' | 'manual'` and `notes: string | null` to PendingFood, and have confirmPending and openFullCard pass both through. Change the comment at :362 to 'describeMeal()/fixAnalysis() (guarded) or a library item'.

### 7. [major] ACTION_DOCS.log_glp1_dose (assistantTypes.ts:202-203) and log_tracker (:197-198); header :26

**Problem:** 'Record only' depends on the prompt alone, and the GLP-1 screen a builder would copy does more than record. glp1.tsx fills the dose in from settings and, after logDose, writes Glp1Settings (startDay and doseMg). The coach context, which the planner will likely reuse, prints the saved dose, so the model can copy it into `amount` when the person says only 'I took my shot'. The insulin and medication trackers can be reached through log_tracker, which has no 'only what they said' rule at all.

**Evidence:** app/glp1.tsx:57 "setDoseText(settings.doseMg !== null ? String(settings.doseMg) : '');". :93-98 'await logDose({ medication: s.medication, doseMg: ..., site: med.injection ? site : null, note }); ... if (!s.startDay) patch.startDay = dayKey(); if (Number.isFinite(mg) && mg !== s.doseMg) patch.doseMg = mg; if (Object.keys(patch).length) await update(patch);'. coach.ts:187 'GLP-1: ${medById(g.medication).label}${g.doseMg ? ` ${g.doseMg} mg` : ""}, next dose in ...'. trackers.ts:59 insulin: 'A record of what you took. MacroSnap never works out a dose.' :60 medication tracker.

**Fix:** ACTION_DOCS and BRIEF.md: log_glp1_dose runs exactly `logDose({ medication: settings.medication, doseMg: amount, site: null })`. It never calls setGlp1Settings or suggestSite(), and never falls back to settings.doseMg or an earlier dose. Add a pure `numbersIn(text): number[]` to assistantLogic, reusing voiceSet's number words. normalisePlan drops log_glp1_dose, and log_tracker on tracker-insulin or tracker-medication, unless `amount` appears in the utterance. Unit tests: 'I took my shot' is dropped; 'two point five' keeps 2.5. Leave doseMg and past insulin amounts out of the voice context.

### 8. [major] DoneChip.undo (assistantTypes.ts:351-352); ACTION_DOCS.log_tracker (:197-198); the lib write functions

**Problem:** Undo promises to reverse 'exactly what was done' without asking for a yes. But most of the writes it will call return no id, and recordWeight overwrites that day's row. An undo that removes 'the latest row', 'rows with that timestamp' or 'that day's weight' would delete the person's own earlier entries, or a weigh-in imported from Health Connect, without asking. Five builders each patching these shared lib files will also produce conflicting edits. 'Steps and sleep are the day's total' invites updating or deleting the day's rows, even though Health Connect sync already gives way to rows the person entered.

**Evidence:** These return Promise<void>: trackers.ts:111-119 addTrackerEntry; glp1.ts:97 logDose; planner.ts:40 addPlanEntry; planner.ts:95 addShoppingItem; fasting.ts:57 startFast. logging.ts:56 copyMeals 'Returns how many.', and every copy shares timestampForDay(toDay). db.ts:658-662 recordWeight 'ON CONFLICT(day) DO UPDATE SET weight_kg = excluded.weight_kg, timestamp = excluded.timestamp, source = NULL'. healthConnect.ts:211 "const skip = await ownDays('steps', fromDay);", and :137 deletes only rows with source = 'hc'.

**Fix:** The contract lists the lib changes and assigns all of them to one builder. addTrackerEntry, logDose, addPlanEntry, addShoppingItem and startFast return Promise<number> (the new id), and copyMeals returns number[]. log_weight first reads the day's existing row ({ weight_kg, timestamp, source }, or none), and undo restores exactly that through a new db helper. Settings actions save the old value before changing it. An undo closure deletes only ids it created. ACTION_DOCS.log_tracker: always insert a new manual row, and never update or delete existing rows, whether imported or the person's own. The undo stack covers the current conversation only. A local 'undo' with nothing on the stack says there is nothing to undo and never falls through to delete_meal. Remove 'go back' from UNDO (assistantLogic.ts:41): on the Log sets screen it means 'go back a screen' and would delete the last set. (Batch 1, 2026-11-28, criterion K tightened, `docs/voice/BATCH1.md` 5.3: with nothing waiting, a delete/remove verb such as 'delete that' or 'remove the last one' now goes to the planner as a request to delete a record when there is nothing to reverse, or when the newest change is itself a delete or discard, which reversing would put back. Every delete asks first. 'undo' and 'scratch that' with nothing on the stack still say there is nothing to undo.)

### 9. [major] assistantTypes.ts header rules (:19-29); ACTION_DOCS.ask_coach (:221-222) and start_fast (:200)

**Problem:** The teen-safety and no-medication-advice rules live only in coach.ts's private COACH_PROMPT, and the contract never mentions them. The planner is told to answer simple questions itself, and in the approved mockup it gives food advice, so those answers skip the rules. start_fast takes any number of hours, with no cap and no age check. The fasting screen offers presets up to 36 h and warns under-18s above 16 h, but that warning is display-only.

**Evidence:** coach.ts:193 'const COACH_PROMPT = `' (not exported). :199 "Never recommend eating below the person's calorie target or skipping meals ... Under-18s: never suggest aggressive cuts, extended fasts or extreme diets." assistantTypes.ts:222 'Answer simple facts in the voice context yourself instead.' voice-board.png panel 3: 'A chicken breast at dinner plus a Greek yogurt covers it.' :200 "start_fast: 'Start a fast now. amount = target hours (none = their usual).'" fasting.ts:22-23 OMAD 'Not recommended while bulking or for teens.', then the 36 h preset. fasting.tsx:83 'const teen = (profile?.age ?? 30) < 18;', :130 '{teen && protocol.hours > 16 ? ('.

**Fix:** Export the rules block from coach.ts as COACH_RULES and add a 'Teen safety' bullet to the contract header. The planner's system prompt includes COACH_RULES word for word, plus 'under 18: yes/no' taken from profile.age. The planner's `say` never suggests eating below the target, skipping meals, fasting or a dose. start_fast: the hours must equal a FAST_PROTOCOLS preset, or the assistant asks. If profile.age < 18 and the hours are above 16, it does not start the fast: it says the fasting screen's warning and offers 14 h.

### 10. [major] ACTION_DOCS.log_set and repeat_set (assistantTypes.ts:206-208); voiceRegistry.ts

**Problem:** The registry can only reach the exercise screen that is open, yet log_set may name any exercise. The load that counts for bodyweight, assisted and timed sets is worked out inside log-exercise.tsx. A gymActions fallback that calls addWorkoutSet with parseSpokenSet's weightKg (which can be the added weight or the assist) would store the wrong load, corrupting volume, PRs and ranks. Nothing in the contract says the end-of-workout summary must leave out warm-ups.

**Evidence:** voiceRegistry.ts:43-45 getExerciseScreen() returns only `current`. assistantTypes.ts:207 'target_id (ex-...) or name; none = the exercise open on screen.' log-exercise.tsx:151 'const share = bodyweightShare(exercise.name);', :238 'await addWorkoutSet(exercise.id, round3(loadKg), reps, day, extra);'. voiceSet.ts:19 'The weight said, in kg: the load, the weight added, or the assist.' workout.ts:93 "const work = (s: RawSet) => s.set_type !== 'warmup';", and sessionSummary at :106.

**Fix:** Contract: gymActions never calls addWorkoutSet. For an exercise that is not open, it opens that exercise's screen and waits on a new `waitForExerciseScreen(exerciseId: number, timeoutMs?: number): Promise<ExerciseScreenHandle | null>` in voiceRegistry, then calls handle.logSpoken. If the wait times out, it says 'Open the exercise first'. finish_workout reads back sessionSummary(), and no spoken read-back counts sets of type 'warmup'.

### 11. [minor] DoneChip.openHref (:353-354), ActionOutcome.navigate (:407-408), ActionsModule.openFullCard (:457); ACTION_DOCS.scan_food (:192)

**Problem:** Only a comment stops model text from reaching router.push: the route fields are plain strings, so a likely fallback such as `/tracker?id=${action.name}` compiles. The scan screen keeps its notes in local state and accepts no route parameters. The scan_food hint can therefore only get there through a new URL parameter, and the hint becomes the scan notes that the photo estimate trusts.

**Evidence:** assistantTypes.ts:354 'openHref?: string;', :408 'navigate?: string;', :457 'openFullCard(pending: PendingFood): string;', :274 'Never push a string the model wrote: only these.' app/(tabs)/scan.tsx:39 "const [hint, setHint] = useState('');". :192 scan_food 'text = an optional hint for the scan.'

**Fix:** Add `type AppHref = string & { readonly __appHref: true }`. Its only constructors are `screenHref(id: ScreenId, param?: number | string): AppHref` (param must be a resolved database or tracker id, passed through encodeURIComponent) and a REVIEW_HREF constant. Type navigate, openHref and openFullCard's return value as AppHref. Pass the scan hint through module state (setScanHint/takeScanHint in pending.ts, like setPendingScan), never through the URL.

### 12. [minor] ACTION_DOCS.copy_meals (:188) and log_supplement (:190)

**Problem:** Copying 'the whole day' (meal = none) also copies the supplements section, which doubles supplement doses. Neither path runs the upper-limit check that the supplements screen shows, and those limits depend on age.

**Evidence:** logging.ts:57-73 copyMeals copies every meal of the day ('source: m.source'), including category 'supplements'. supplements.ts:158-167 logSupplement -> addMeal({ category: 'supplements', ... source: 'supplement' }). app/supplements.tsx:79 'const warnings = supplementWarnings(today.flatMap((e) => e.items), profile?.age ?? 30);'.

**Fix:** copy_meals skips the 'supplements' category; ACTION_MEALS cannot name it anyway. After log_supplement, run supplementWarnings(today's items, profile.age) and speak any warning that is new in outcome.say.

## Lens: INTEGRATION FEASIBILITY

**Verdict:** Not safe to build on yet. The pure layer is sound: assistantLogic.ts and the contract compile (`tsc --noEmit` is clean) and 170 checks pass. The useApp bridge names and signatures match the real store (setUnit(unit): Promise<void>, setDay(day): void, refresh(): Promise<void>), and so do addMeal, describeMeal() and fixAnalysis(). structured() already carries the schema and effort 'low'. Four blockers would still leave five parallel builders with incompatible or unbuildable pieces: (1) the brief and code maps are missing, so I could not check ownership overlaps or the B1->B2 split against them; (2) the wire schema and normalisePlan exist only as comments; (3) gymActions, the voiceMode store and the data version have no surfaces; (4) native text-to-speech needs a user-approved native dependency and a prebuild, which must wait until the waiting APK is installed. Going by the contract alone, at least ten existing files must change and none is assigned: store.tsx, log-exercise.tsx, rest-timer.tsx, voice.ts, mic-button.tsx, ai-bubble.tsx, _layout.tsx, scan.tsx, claude.ts and gemini.ts. Once the blockers are fixed, the handle, review-card, undo/env, data-version and mic changes are written into assistantTypes.ts, and BRIEF.md is regenerated at a durable path with one owner per file, the design can be built in parallel. Not verified here: strict mode's limits on optional and union parameters, and Gemini's enum limits (the recommended all-required sentinel shape avoids both); also whether only `expo start`, or `expo export` as well, regenerates the typed routes.

### 1. [blocker] BRIEF.md and voice-map/*.md, the paths the builders are told to read

**Problem:** The build brief and the code maps do not exist. Builders pointed at them get no file ownership, no B1/B2 split and no location for the wire schema, and the contract does not define those either. I could not check ownership overlaps or the B1->B2 delegation against the brief.

**Evidence:** `ls .../ccc9527b-d4aa-478b-96e8-6c3c12361d0c/scratchpad`: the folder is empty (no voice-build/, no voice-map/). `find /private/tmp /private/var/folders -maxdepth 9 -name BRIEF.md` and a search of ~/Library/Application Support/Claude for BRIEF.md, voice-build and voice-map found nothing. side-session-notes/local_3b045c20 holds only unrelated notes from 11-21 to 11-24. assistantTypes.ts:7-17 lists the modules but names no owners.

**Fix:** Regenerate BRIEF.md at a durable path in the project (e.g. macrosnap/docs/voice/BRIEF.md; the scratchpad is wiped on reboot) and point every builder at it. Add a file -> owner table: exactly one owner per file, covering every contract module plus the existing files the issues below show must change (store.tsx, log-exercise.tsx, rest-timer.tsx, voice.ts, voice.web.ts, mic-button.tsx, ai-bubble.tsx, _layout.tsx, scan.tsx, claude.ts, gemini.ts, package.json/app.json). Add the rule that nobody edits a file they do not own. Re-run this review against the new brief.

### 2. [blocker] assistantTypes.ts:7-8, :90-91, :125-163 (PlannedAction), PlannerModule; normalisePlan does not exist

**Problem:** The contract leans on a wire format and a normalisePlan() that do not exist; the header promises plan validation in assistantLogic.ts, but that file has none.
- Wire field names are undefined: ACTION_DOCS, which feeds the prompt, uses target_id and from_day, while PlannedAction uses targetId and fromDay.
- `on: boolean | null` has no sentinel among '' / -1 / 'none'. A required boolean forces “move my water reminder to 9” to emit on=true or false, so the reminder can switch off.
- The allowed schema keywords are not stated. claude.ts posts the schema raw, and strict mode does not support minimum/maximum/minLength/maxLength (the SDKs strip them; this fetch client does not).
- The FORBIDDEN_WORDS match rule is unstated. A substring check would block the contract's own screens 'targets' and 'keys' and foods like 'turkey' or 'key lime pie'.
- e2e/unit.js cannot test anything that awaits a stubbed module. Its stub's `then` returns the stub itself, so awaiting any stubbed kv/SQLite call never settles. Derived from the stub code: such a test stops silently, exits 0 and counts as passed. planTurn is therefore not unit-testable; only pure parts are.

**Evidence:** grep normalisePlan finds only comments at assistantTypes.ts:90, :125, :133. assistantLogic.ts exports no plan function. ACTION_DOCS :179 'target_id', :188 'from_day'. :158 `on: boolean | null`. SCREENS :296 targets, :305 keys ('open only'). claude.ts:110 `tools: [{ ..., strict: true, input_schema: req.schema }]`. gemini.ts stripUnsupported removes only additionalProperties. assistantLogic.test.js:110 checks FORBIDDEN only against ACTION_TYPES. e2e/unit.js:18 stub `get:(t,k)=>... :p`, so p.then === p.

**Fix:** In assistantTypes.ts:
- Add `interface WireAction` with keys spelled exactly as ACTION_DOCS spells them: type, target_id, screen, text, name, meal, day, from_day, amount, amount2, unit, time, on, option. screen/meal/unit are enums plus 'none'; `on` is 'on'|'off'|'none'; strings use '' and numbers -1. Add `interface WirePlan { say: string; actions: WireAction[] }`.
- Export one static `PLANNER_SCHEMA`: every property required, additionalProperties:false, no anyOf, no type arrays, no min/max/length keywords, no per-request enums. Static keeps Claude's 24-hour schema compile cache valid; ids are checked afterwards.
- Declare `normalisePlan(raw: unknown, knownIds: ReadonlySet<string>): PlanResult` in assistantLogic.ts: pure, unit-tested, owned by the planner builder. It maps sentinels to null, drops unknown ids and caps the action count.
- Say FORBIDDEN_WORDS applies only to whole `type` values, never to screen/text/name, or delete it: the strict enum already excludes those words.

In BRIEF.md: assistant.ts does only DB reads and the AI call; the context-text builder is a pure function in assistantLogic.ts that takes data.

Strict mode's limits on the number of optional and union parameters are unverified here; the all-required sentinel shape avoids them either way.

### 3. [blocker] assistantTypes.ts:436-476 (module surfaces); :12 gymActions.ts; :16-17 voiceMode.ts / voice-mode.tsx; :415-416 data version

**Problem:** Only Planner, Actions, Speech and KeepAwake have surfaces.
- gymActions.ts has no exported signature and no list of the ActionTypes it owns. executeAction (B1) cannot hand gym actions to B2 without guessing names, so the parallel builds will not link, or both builders will implement log_set.
- voiceMode.ts, the store that voice-mode.tsx renders, has no state shape or API.
- The data version that ActionOutcome.changed bumps has no surface.

**Evidence:** Lines 438-476 define only PlannerModule, ActionsModule, SpeechModule and KeepAwakeModule. :12 says 'gymActions.ts the gym actions, shared with the Log sets screen' with no interface. :415 says 'bumps the data version', and grep dataVersion in src finds nothing.

**Fix:** Add:
- `export const GYM_ACTION_TYPES = ['start_workout','log_set','repeat_set','start_rest','stop_rest','rest_status','next_exercise','finish_workout','set_rest_length'] as const satisfies readonly ActionType[]`.
- `export interface GymActionsModule { executeGymAction(action: PlannedAction, env: ActionEnv): Promise<ActionOutcome>; prepareGym(): Promise<void>; logSetFor(exerciseId: number, entered: { kg: number; reps: number; seconds: number; type: SetType; rpe: number | null }, day: string): Promise<SpokenSetResult> }`. Document that executeAction forwards GYM_ACTION_TYPES and implements none of them, and that StrengthPanel's logSet calls logSetFor, so the path used when the screen is closed applies the screen's load rules.
- `export interface VoiceModeState { open: boolean; status: 'idle'|'listening'|'thinking'|'speaking'; heard: string; turns: TurnRecord[]; chips: DoneChip[]; pending: Pending | null; handsFree: boolean }`.
- `VoiceModeModule { useVoiceMode(): VoiceModeState; openVoice(): void; closeVoice(): void; setHandsFree(on: boolean): void; voiceModeActive(): boolean }`.

### 4. [blocker] SpeechModule / KeepAwakeModule (assistantTypes.ts:464-476); speech.ts, keepAwake.ts

**Problem:** Nothing in the repo lets speech.ts speak on Android.
- `import 'expo-speech'` fails to resolve in Metro (blank screen, as with the Anthropic SDK) and fails tsc.
- A no-op leaves the Pixel, the main target, silent, against the approved board (“It answers out loud”).
- Adding expo-speech is a new native package, which CLAUDE.md says to ask about first. It also needs `expo prebuild`, which wipes android/ including the 11-13 APK that is still not installed.
- expo-keep-awake is only a transitive dependency of expo.

**Evidence:** package.json lists only `"expo": "~57.0.14"` from the expo family; node_modules has no expo-speech (expo-keep-awake is present, transitively). macrosnapNative.ts:9-22 exposes only onSpeechStart/End/Partial/Result/Error/Volume. grep -ri TextToSpeech in modules/macrosnap-native finds nothing. CLAUDE.md: 'Ask first before adding native packages'; 'Install the copied APK on the Pixel before any prebuild or clean'.

**Fix:** BRIEF.md must record the user's decision before anyone writes speech.ts, and name one owner for package.json/app.json:
- (a) `adb install -r` the waiting APK, then `npx expo install expo-speech expo-keep-awake`, prebuild and make a release build; or
- (b) add TextToSpeech to modules/macrosnap-native.

In SpeechModule, name the backing API per platform (web: speechSynthesis; native: the chosen option). Until native speech lands, native speechOutAvailable() returns false and replies show as text. No other builder adds dependencies.

### 5. [major] voiceRegistry.ts:17-31 (ExerciseScreenHandle) vs log-exercise.tsx StrengthPanel and components/rest-timer.tsx

**Problem:** The handle cannot be built as written without changing files nobody owns:
1. State lives in StrengthPanel, not the screen, and the spoken path returns void into React state.
2. A handle registered once on mount captures bodyweight=null, which loads later, so bodyweight and assisted sets fail ('Log your body weight first') or skip the load rule.
3. logSet never computes isPR.
4. RestTimer can only restart with the saved default. It has no external stop and no custom duration, and it ignores restAlert.onRestChange, so cancelRestAlert() called from outside leaves the on-screen countdown running. startRest(seconds), stopRest() and undoSet's rest cancel all need rest-timer.tsx changes.
5. Rest length is clamped to 90-300 s on read, while toSeconds() is not, so “rest 45 seconds” is read back wrong.
6. Cardio exercises render CardioPanel and register nothing.
7. The screen logs to useApp().day, but day null means today in the contract, so the same “80 for 8” lands on different days depending on whether the screen is open.

**Evidence:** log-exercise.tsx:136-166 holds all state in StrengthPanel. :160 `const [bodyweight, setBodyweight] = useState<number | null>(null)`, set at :184. :227 `if (bodyKind && bodyweight != null)`. :251 `return { id, label: setLabel(saved, kind, unit) }` with no PR. :262-283 onSpoken returns void. :111 CardioPanel. :51 `const { day, unit, setUnit } = useApp()`. rest-timer.tsx:15-22 props are {seconds, onChangeSeconds, restartSignal, label}; :67-71 stop() is internal; :74-80 restart uses `seconds`. restAlert.ts:100-103 cancelRestAlert resets restEndsAt and calls changed(). settings.ts:130 `Math.min(300, Math.max(90, parsed))`. assistantLogic.ts:226-233 toSeconds does not clamp. assistantTypes.ts:147 'Null = today'.

**Fix:** In voiceRegistry.ts:
- StrengthPanel registers a ref-backed handle (its methods read refs updated every render) and re-registers when the exercise changes.
- logSpoken returns isPR from `(await getExercisePR(exerciseId))?.id === newId`.
- rest_status reads restAlert.activeRest() (restAlert.ts:46), not the handle.

Add RestTimer prop `command?: { n: number; action: 'start' | 'stop'; seconds?: number }` and subscribe RestTimer to onRestChange.

In BRIEF.md:
- Assign rest-timer.tsx and log-exercise.tsx to the gym builder.
- Clamp start_rest and set_rest_length to REST_MIN_SECONDS..REST_MAX_SECONDS and speak the clamped value.
- For gym actions, day null means env.viewedDay (what the screen uses).
- log_set on a cardio exercise returns ok:false with a plain reason.

### 6. [major] assistantTypes.ts:357-378 (FoodCardWarning, PendingFood.warnings) and :456-457 (openFullCard)

**Problem:** Three mismatches with the review card:
1. setPendingScan needs guards' `Warning` with `itemIndex`. FoodCardWarning has no itemIndex, so openFullCard does not type-check unless it invents values.
2. PendingFood.warnings mixes guard and diet-quality notes. review.tsx recomputes dietQualityWarnings live and concatenates them with the passed warnings, so they show twice.
3. openFullCard returns only a route and nothing clears the voice pending. After the person saves on /review, a later spoken “yes” runs confirmPending and logs the same meal again.

**Evidence:** pending.ts:12-23 `warnings: Warning[]`. guards.ts:3-7 `itemIndex: number | null; level; message`. review.tsx:125 `dietQualityWarnings(items)`; :256 `[...scanWarnings, ...qualityWarnings]`; :235-250 calls addMeal, then clearPendingScan, refresh and router.replace. assistantTypes.ts:457 `openFullCard(pending: PendingFood): string`.

**Fix:** - Replace `warnings: FoodCardWarning[]` with `guardWarnings: Warning[]` (import type from './guards'), holding exactly what describeMeal()/fixAnalysis() return. Compute dietQualityWarnings(analysis.items) when the card is shown or read aloud.
- Change openFullCard to return `ActionOutcome`: `{ ok: true, navigate: '/review', clearPending: true, handOff: true }`, after `setPendingScan({ title: a.dish_name, items: a.items, photoUri: null, confidence: a.confidence, source: 'ai', category: pending.meal, warnings: pending.guardWarnings, notes: a.notes, day: pending.day })`.
- Spell out confirmPending's save to match review.tsx:235-244: `addMeal({ category: pending.meal, title: a.dish_name.trim() || 'Meal', items: a.items, photoUri: null, source: 'ai', confidence: a.confidence, timestamp: timestampForDay(pending.day) })`. The chip's undo calls deleteMeal(id).

### 7. [major] ActionOutcome.changed (assistantTypes.ts:415-416), ActionEnv; store.tsx AppState

**Problem:** The controller is told to 'bump the data version', but none exists. useApp().refresh re-reads only the viewed day and the streak. 21 screens load their data only in useFocusEffect, and an overlay sheet or docked hands-free bar never changes focus. So “start a fast” on /fasting, “add eggs to my shopping list” on /planner, “remind me at 8” on /reminders or “start push day” on /workouts leave that screen stale. No contract module owns store.tsx.

**Evidence:** store.tsx:18-41 AppState has no version field. :99-105 refresh = getDayLog(day) + getStreak(). grep dataVersion in src finds nothing. useFocusEffect loaders are in fasting, glp1, glucose, planner, reminders, supplements, tracker, trackers, session, routines, prs, ranks, photos, targets, lean-bulk, log-exercise, and (tabs)/index, trends, workouts, search, scan (21 files).

**Fix:** Add `dataVersion: number` and `bumpDataVersion: () => void` to AppState in store.tsx, and `bumpData: () => void` to ActionEnv. The controller calls it once per turn if any outcome had changed:true. BRIEF.md assigns store.tsx and the loaders that must add dataVersion to their focus-effect deps to one owner: at least workouts, session, fasting, planner, reminders, supplements, trackers, tracker, glucose, glp1, trends and index.

### 8. [major] ActionsModule.executeAction (:449), ACTION_DOCS.undo (:223), DoneChip.undo (:351-352), PendingFood.previous (:376-377), ActionEnv (:420-434)

**Problem:** executeAction is supposed to handle 'undo', but the undo closures live on DoneChips in the controller's store, and executeAction(action, env, pending) gets neither the chips nor the history. 'undo' also has a second meaning (revert a card fix through PendingFood.previous) with no rule for which wins.

ActionEnv is a snapshot of React closures. useApp().refresh is memoised over `day`, so after show_day calls env.setDay(d), a later env.refresh() in the same turn re-reads the old day. Its setLog races the store's own [day] load effect and can put the old day's meals under the new date. env.viewedDay also stays stale for every later action in the plan.

**Evidence:** assistantTypes.ts:449 `executeAction(action: PlannedAction, env: ActionEnv, pending: Pending | null)`. :352 `undo?: () => Promise<void>` sits on the chip. :377 `previous: AnalysisResult[]`. store.tsx:99-105 `const refresh = useCallback(async () => { const [nextLog, nextStreak] = await Promise.all([getDayLog(day), getStreak()]); setLog(nextLog); ... }, [day]);`.

**Fix:** Contract rules:
- 'undo', LocalIntent 'undo', 'stop' and 'hands_free' are handled in voiceMode.ts and never reach executeAction.
- Undo order: if a food card is pending and previous.length > 0, revert the card; otherwise pop the newest chip that has an undo, await it, then bump data.
- Replace `viewedDay: string` with `getViewedDay(): string`.
- voice-mode.tsx keeps env in a ref updated every render (`envRef.current = { ...useApp() }`). The controller re-reads envRef before every action and calls refresh once, after the turn's last action.

### 9. [major] ActionOutcome.pending (:403-404 'Replaces any earlier pending'), ActionOutcome.navigate (:407-408 'after speaking'), ACTION_DOCS.log_set (:206-207)

**Problem:** Plans with more than one action break the single slots:
- “Oatmeal for breakfast and a turkey sandwich for lunch” yields two log_food actions. The second card silently replaces the first, so breakfast is never saved and nobody is told.
- In [open_screen exercise, log_set], navigation happens after speaking, so log_set runs while another exercise's handle (or none) is registered. Trusting getExerciseScreen() would log the set to the wrong exercise.

**Evidence:** assistantTypes.ts:403 'Replaces any earlier pending.' :407 'A route the controller opens (router.push) after speaking.' voiceRegistry.ts:43-45 returns whatever screen is open. :207 'none = the exercise open on screen'.

**Fix:** normalisePlan keeps the first card-making action (log_food or delete_meal) per turn. The rest go to a controller `deferred: PlannedAction[]` that runs once the card is answered, or they are dropped and `say` asks “Lunch next?”.

Contract rule: use the handle only when `handle.exerciseId === resolvedExerciseId`, or when target_id and name are both null; otherwise take the gymActions path.

### 10. [major] src/lib/voice.ts (not in the contract), log-exercise.tsx SayYourSet, components/mic-button.tsx; board panel 4

**Problem:** The microphone has no single owner.
- Every startVoice() session subscribes to the same native recogniser events, each guarded only by its own `active` flag.
- With hands-free on over Log sets (board panel 4), tapping “Say your set” (or the review or coach mic) starts a second session, and both receive “80 for 6”. SayYourSet logs it through the screen and the controller logs it again through the handle: a duplicate set.
- Sessions are capped at 3 minutes.
- There is no configurable silence timeout, which the board's “stops after 8 s of quiet” needs.

**Evidence:** voice.ts:100-140 `mod.addListener('onSpeechResult', ({ text }) => { if (!active) return; ...` per session. :56 `MAX_SESSION_MS = 3 * 60_000`. :24-27 VoiceOptions has only `single`. log-exercise.tsx:678 SayYourSet listens with startVoice({ single: true }).

**Fix:** Contract:
- voice.ts keeps one module-level active session; startVoice() cancels the previous one first, calling its onEnd.
- Add `silenceMs?: number` and `maxMs?: number` to VoiceOptions.
- voiceMode.ts exports `voiceModeActive(): boolean`; SayYourSet and MicButton hide, or route into voice mode, while it is true.

BRIEF.md assigns voice.ts, voice.web.ts and mic-button.tsx to the controller builder.

### 11. [major] PlannerModule.planTurn (assistantTypes.ts:443); StructuredRequest (claude.ts:41-55); gemini.ts withFallbacks

**Problem:** structured() already carries the schema and effort:'low', but a voice turn cannot be cancelled or bounded.
- There is no AbortSignal or timeout: a stalled network leaves hands-free stuck in 'thinking', and “stop” or a new utterance cannot abort it.
- A Gemini 503 retries with 1.2 s and 3 s sleeps on each of 3 models: more than 12 s of sleeping before the turn fails.
- claude.ts sends output_config.effort to every model, including the selectable claude-haiku-4-5. Anthropic's model table says effort errors on Haiku 4.5 (unverified here; this already affects every feature).

**Evidence:** claude.ts:67 and gemini.ts:110 call `fetch(API_URL, {...})` with no signal. gemini.ts:79-80 `FALLBACK_MODELS = ['gemini-3.8-flash','gemini-3.6-flash','gemini-3.5-flash-lite']`, `RETRY_DELAYS_MS = [1200, 3000]`. claude.ts:109 `output_config: { effort: req.effort ?? 'medium' }`. vision.ts:39 lists 'claude-haiku-4-5'.

**Fix:** - Add `signal?: AbortSignal` and `quick?: boolean` (no retry sleeps, no model fallback) to StructuredRequest, and pass the signal to fetch in claude.ts and gemini.ts.
- Contract: `planTurn(input: PlanInput, signal?: AbortSignal): Promise<PlanResult>`. The controller aborts on stop, on a new utterance, or after about 12 s, then speaks spokenError().
- BRIEF.md assigns claude.ts, gemini.ts and ai.ts to the planner builder.
- Optional: add `supportsEffort` to VisionModelSpec and omit output_config when it is false.

### 12. [minor] ScreenSpec.href / DoneChip.openHref / ActionOutcome.navigate (plain strings); ACTION_DOCS.scan_food (:192) and scan_barcode (:193); where the voice UI mounts

**Problem:** Four routing gaps:
- tsc accepts string hrefs today only because .expo/types was not copied. typedRoutes is on, so `router.push(spec.href...)` stops type-checking once `expo start` regenerates the types.
- scan_food promises a meal and a hint, but scan.tsx reads no route params.
- scan_barcode has no route, though search.tsx accepts ?mode=barcode.
- AiBubble (the ✦ entry) returns null on /session, /review, /scan, /coach and /keys. If the sheet or docked bar is rendered inside it, start_workout, edit_card or the open-keys offer unmounts the conversation mid-turn.

**Evidence:** app.json:114 `"typedRoutes": true`. expo-router typed-routes/types.d.ts:51: Href derives from the generated ExpoRouter.__routes. .expo/types is absent. notificationLinks.ts:18 `router.push(url as never)`. scan.tsx:39 keeps hint as local state, :49 calls setLogDay(null) on focus, and it has no useLocalSearchParams. search.tsx:65 reads `params.mode`. ai-bubble.tsx:18 HIDDEN includes '/session' and '/review'; :86 returns null. _layout.tsx:152 renders <AiBubble />.

**Fix:** - Add `ACTION_ROUTES = { scan_barcode: '/search?mode=barcode', start_workout: '/session' } as const`, `screenHref(id: ScreenId, param?: string | number): string`, and one `openRoute(href: string)` helper that casts `as never`, matching notificationLinks.ts.
- Either drop meal and hint from ACTION_DOCS.scan_food, or assign scan.tsx (read `hint` and `category` params) to an owner.
- BRIEF.md: mount voice-mode.tsx in _layout.tsx as a sibling of <AiBubble/>, not inside it, visible on every route except onboarding. The bubble's onPress calls primeSpeech() synchronously before opening voice mode. ai-bubble.tsx and _layout.tsx go to the UI builder.
