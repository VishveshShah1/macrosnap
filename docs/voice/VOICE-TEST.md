# Voice recognition check

What the recogniser hears is measured, not guessed: the person says the numbered lines below and reports, per line,
**what it heard, what it did or asked, and whether they had to repeat it**. Those three tell the stages apart: the
recogniser (wrong words), the planner (right or close words, wrong action), the name matcher ("Which one…", "I
couldn't find…"), or the mic ("Didn't catch that").

Settings → Voice test shows the same lines with the same numbers, the raw recognition and the recogniser's other
matches. It never runs a command, and clears on leaving the screen. It is only in builds from 2026-12-22 on; in an older
build the lines are said to the assistant itself, and each set logged is taken off with its Undo. The language picker
there (Device, Canada, India, US) applies to all voice input: repeat the worst lines with each and keep the best.

| # | Say | Where |
|---|---|---|
| 1 | Log 30 pounds for 9 reps on the shoulder press machine | Gym tab |
| 2 | Log 50 pounds for 15 reps on the lat pulldown | Gym tab |
| 3 | Log 13 reps at 40 pounds on the leg curl | Gym tab |
| 4 | Log two twenty-five for 5 on the bench press | Gym tab |
| 5 | Leg press, 90 pounds for 8 reps | Gym tab |
| 6 | Seated row, 70 pounds for 12 reps | Gym tab |
| 7 | Tricep pushdown, 35 pounds for 10 reps | Gym tab |
| 8 | Bicep curl, 25 pounds for 14 reps | Gym tab |
| 9 | Lateral raise, 15 pounds for 12 reps | Gym tab |
| 10 | Warm up set, 20 pounds for 15 on the chest press machine | Gym tab |
| 11 | 30 pounds for 8 | an exercise open |
| 12 | Same again | an exercise open |
| 13 | Start a 90 second rest | an exercise open |
| 14 | Next exercise | a workout running |
| 15 | How much protein do I have left today? | Today |
| 16 | Log two rotli and one katori of bhinda nu shaak | Today |

Said to the assistant only (they need the planner, so the Voice test can't show them):

| | Say | What it shows |
|---|---|---|
| A | Log 25 pounds for 10 on the leg curl, then answer "Which one" with just the name | the numbers are kept, with no repeat of the whole sentence |
| B | Log 30 pounds for 10 kettlebell swings | an exercise the app doesn't have: it should say so, not log another one |
| C | Log two eggs and a banana, said on the Gym tab | the gym words don't spoil food; leave the card unsaved |

## Real mishearings so far

| Said | Heard | Since |
|---|---|---|
| log 30 pounds for 9 reps on the shoulder press machine | lock 30 lb for 9 rubs on the shoulder pressure tree | 2026-12-26 (that build still logged it right) |
| 3: … on the leg curl | on the light girl | 2026-12-26 (logged on Lying Leg Curl) |
| 4: two twenty-five for 5 | 225 for $5 | 2026-12-26 (logged right) |
| 5: 90 pounds for 8 reps | 90 pounds for egg wraps | 2026-12-26 (logged right) |
| 16: two rotli and one katori of bhinda nu shaak | to rotly and one katoti of bindanushak | 2026-12-26 (right card) |

First run of the list (2026-12-26, the build installed that morning; where it was said is not known): 1, 2, 6–13 and 15 heard
right; 3, 4, 5 and 16 misheard but done right; 14 not used by choice; A, B and C not reported yet. The planner had
rescued 3, 5 and 16, so the code now reads them itself: `asMeant` (gymHearing.ts), `repCountsHeard` (voiceSet.ts) and
`asSaid` (indianFood.ts, only when the whole meal is then known dishes).

Add each new one to `e2e/unit/gymHearing.test.js` (gym) or `e2e/unit/indianIntegration.test.js` (food).

## How a misheard gym command is worked out (2026-12-26)

1. **Expected words.** On the Gym screens and "Say your set" the recogniser gets `gymHints` (recognition.ts): the words
   of a set and the built-in exercise names, through
   [EXTRA_BIASING_STRINGS](https://developer.android.com/reference/android/speech/RecognizerIntent#EXTRA_BIASING_STRINGS)
   (Android 13+). Elsewhere `commandHints`, for meals `foodHints`. Public words only: never custom exercise names, log
   entries or profile data. Android documents no limit and no promise that the service uses them.
2. **Other guesses.** Up to 4 other matches; `otherReadings()` (assistantLogic.ts) passes at most 3 to the planner, only
   those with the same numbers and no added or lost yes, no, undo or delete.
3. **The moment.** CONTEXT lists the running workout's planned exercises, those done today and those done in the last 60
   days, and the prompt ("Hearing them") tells the planner to match by sound and to those.
4. **The name.** If the planner returns a name instead of an id, `resolveExercise()` (gymHearing.ts) tries the words, then
   the sound, then what is in play (open on Log sets, planned, done today, today's routine, done lately). The last three
   count only with a telling likeness: nearly the same sound, or a word in common that isn't just the movement ("press",
   "curl"). A set logged this way is read back by its proper name, with Undo.

Never worked out from a near match (one exception: a word that sounds the same as the count right before "reps", "egg
wraps" = 8 reps): numbers, yes, no, undo and stop. Taking an exercise out of a routine and a
**delete** match by words only in the app; the planner is told to give an id for a delete only when the exercise was heard
by its listed name, and a delete always asks first, naming the exercise. "Running" never becomes Rowing Machine.

Known: an exercise the app doesn't list can still be taken for a similar one that is open or in the running workout
("belt squat" while Goblet Squat is planned), and "dead bug" for Dead Hang when that was done lately. The read-back names
the exercise, and Undo takes it off.
