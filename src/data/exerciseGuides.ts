import type { Muscle } from '@/lib/personal';

/**
 * How to do every built-in exercise: three short steps, the one cue people get
 * wrong, and the muscles it works (in the body map's terms, so the guide can
 * light them up). General coaching cues, written for this app; not a substitute
 * for a coach checking your form on the big lifts.
 */
export interface ExerciseGuide {
  steps: [string, string, string];
  tip: string;
  primary: Muscle[];
  secondary: Muscle[];
}

const g = (steps: [string, string, string], tip: string, primary: Muscle[], secondary: Muscle[] = []): ExerciseGuide => ({ steps, tip, primary, secondary });

export const EXERCISE_GUIDES: Record<string, ExerciseGuide> = {
  // Chest
  'Chest Press Machine': g(
    ['Set the seat so the handles line up with the middle of your chest.', 'Press forward until your arms are straight but not locked.', 'Let the handles come back slowly until you feel a stretch across your chest.'],
    'Keep your shoulder blades pinned back and down against the pad.',
    ['chest'], ['delts', 'triceps'],
  ),
  'Incline Chest Press Machine': g(
    ['Set the seat so the handles start around upper-chest height.', 'Press up and forward along the machine’s path, stopping short of lockout.', 'Lower under control to a comfortable stretch.'],
    'Keep your lower back on the pad; the incline comes from the machine, not from arching.',
    ['chest'], ['delts', 'triceps'],
  ),
  'Decline Chest Press Machine': g(
    ['Set the seat so the handles line up with your lower chest.', 'Press down and forward until your arms are nearly straight.', 'Return slowly to a stretch.'],
    'Keep your elbows slightly tucked, about 45° from your body.',
    ['chest'], ['triceps', 'delts'],
  ),
  'Pec Deck / Chest Fly Machine': g(
    ['Sit with the handles at chest height and a slight bend in your elbows.', 'Squeeze the handles together in a wide arc until they meet in front of you.', 'Open back out slowly until you feel a stretch across your chest.'],
    'Keep the elbow bend fixed: it’s a hug, not a press.',
    ['chest'], ['delts'],
  ),
  'Cable Crossover': g(
    ['Set both pulleys high, take a handle in each hand and step forward into a split stance.', 'With soft elbows, sweep your hands down and together in front of your hips.', 'Let them return slowly until your chest is stretched.'],
    'Lean slightly forward from the hips and keep your chest up.',
    ['chest'], ['delts'],
  ),
  'Low Cable Fly': g(
    ['Set both pulleys at the bottom and stand between them, one foot forward.', 'With soft elbows, sweep your hands up and together to about chin height.', 'Lower them back out slowly.'],
    'This one hits the upper chest: think “scoop up”, not “curl”.',
    ['chest'], ['delts'],
  ),
  'Barbell Bench Press': g(
    ['Lie with your eyes under the bar, feet flat, shoulder blades squeezed together.', 'Unrack and lower the bar to your mid-chest, elbows about 45° out.', 'Press back up until it’s over your shoulders.'],
    'Keep your butt on the bench, and use a spotter or the safety arms for heavy sets.',
    ['chest'], ['triceps', 'delts'],
  ),
  'Incline Barbell Bench Press': g(
    ['Set the bench to about 30°, eyes under the bar, shoulder blades back.', 'Lower the bar to your upper chest, just below the collarbones.', 'Press up until your arms are straight.'],
    'A steeper bench turns it into a shoulder press; 30° is plenty.',
    ['chest'], ['delts', 'triceps'],
  ),
  'Dumbbell Bench Press': g(
    ['Sit with the dumbbells on your thighs, lie back and bring them to chest level.', 'Press up until your arms are straight, dumbbells nearly touching.', 'Lower slowly until they’re level with your chest.'],
    'Slightly angled palms are easier on the shoulders than a flat grip.',
    ['chest'], ['triceps', 'delts'],
  ),
  'Incline Dumbbell Press': g(
    ['Set the bench to 30–45° and start with the dumbbells at upper-chest level.', 'Press up and slightly in until your arms are straight.', 'Lower slowly to a stretch.'],
    'Keep your elbows under your wrists the whole way.',
    ['chest'], ['delts', 'triceps'],
  ),
  'Dumbbell Fly': g(
    ['Lie on a flat bench, dumbbells above your chest, palms facing each other.', 'With a slight elbow bend, lower them out to the sides in a wide arc.', 'Bring them back up over your chest as if hugging a barrel.'],
    'Stop at a good stretch; going lower only loads the shoulder joint.',
    ['chest'], ['delts'],
  ),
  'Smith Machine Bench Press': g(
    ['Set the bench so the bar comes down to your mid-chest.', 'Unhook the bar and lower it to your chest, elbows about 45° out.', 'Press back up and re-hook by turning your wrists.'],
    'Set the safety stops just below chest height before you start.',
    ['chest'], ['triceps', 'delts'],
  ),
  'Push-Up': g(
    ['Hands slightly wider than your shoulders, body straight from head to heels.', 'Lower until your chest is a fist’s height from the floor, elbows about 45° out.', 'Push back up to straight arms.'],
    'Squeeze your glutes and abs so your hips don’t sag. Knees down makes it easier.',
    ['chest'], ['triceps', 'delts', 'abs'],
  ),
  'Chest Dip': g(
    ['Grip the bars, jump up to straight arms and lean your torso forward.', 'Bend your elbows and lower until your shoulders are just below your elbows.', 'Press back up to straight arms.'],
    'Leaning forward puts the work on your chest. Stop short if your shoulders ache at the bottom.',
    ['chest'], ['triceps', 'delts'],
  ),
  'Assisted Dip Machine': g(
    ['Set the assist weight, kneel or stand on the platform and grip the dip handles.', 'Lower until your elbows are bent about 90°.', 'Press back up to straight arms.'],
    'More assist makes it easier: take some off as you get stronger.',
    ['chest', 'triceps'], ['delts'],
  ),

  // Back
  'Lat Pulldown': g(
    ['Grip the bar a little wider than your shoulders and lock your thighs under the pad.', 'Pull the bar to your upper chest, driving your elbows down and back.', 'Let it rise slowly until your arms are straight.'],
    'Lean back only slightly. If you have to swing, the weight is too heavy.',
    ['lats'], ['biceps', 'forearms', 'delts'],
  ),
  'Close-Grip Lat Pulldown': g(
    ['Use a V-handle or close grip and sit with your thighs under the pad.', 'Pull the handle to your upper chest, elbows close to your sides.', 'Return slowly to a full stretch.'],
    'Think about pulling with your elbows, not your hands.',
    ['lats'], ['biceps', 'forearms'],
  ),
  'Seated Cable Row': g(
    ['Sit with feet on the platform, knees slightly bent, back straight.', 'Pull the handle to your belly, squeezing your shoulder blades together.', 'Let your arms extend slowly without rounding your back.'],
    'Your torso should barely move: don’t rock the weight back.',
    ['lats'], ['traps', 'biceps', 'delts'],
  ),
  'Seated Row Machine': g(
    ['Adjust the seat so the handles are at chest height, chest against the pad.', 'Pull the handles back until your elbows pass your sides.', 'Return slowly to straight arms.'],
    'Pause for a second at the back and squeeze your shoulder blades.',
    ['lats'], ['traps', 'biceps', 'delts'],
  ),
  'Chest-Supported Row Machine': g(
    ['Set the chest pad so you can just reach the handles.', 'Row the handles back, driving your elbows past your torso.', 'Lower slowly until your arms are straight.'],
    'Keep your chest on the pad the whole time; that’s what spares your lower back.',
    ['lats'], ['traps', 'delts', 'biceps'],
  ),
  'T-Bar Row': g(
    ['Straddle the bar, hinge at the hips with a flat back and take the handles.', 'Row the bar to your lower chest.', 'Lower it slowly without letting your back round.'],
    'Soft knees, chest up, and no jerking the weight.',
    ['lats'], ['traps', 'lowerback', 'biceps'],
  ),
  'Assisted Pull-Up Machine': g(
    ['Set the assist weight, kneel or stand on the pad and grip the handles.', 'Pull until your chin is over the handles.', 'Lower slowly to straight arms.'],
    'More assist makes it easier. Drop the assist as you get stronger.',
    ['lats'], ['biceps', 'forearms'],
  ),
  'Straight-Arm Pulldown': g(
    ['Face a high pulley holding a bar or rope, arms straight, leaning slightly forward.', 'Sweep the bar down to your thighs in an arc, arms staying straight.', 'Let it rise slowly back to head height.'],
    'Keep a slight bend in your elbows and don’t let your shoulders shrug up.',
    ['lats'], ['triceps', 'abs'],
  ),
  'Barbell Row': g(
    ['Hold the bar at shoulder width and hinge forward to about 45° with a flat back.', 'Row the bar to your lower ribs.', 'Lower it under control.'],
    'If your torso rises with every rep, the weight is too heavy.',
    ['lats'], ['traps', 'lowerback', 'biceps'],
  ),
  'Dumbbell Row': g(
    ['Put one knee and hand on a bench, back flat, dumbbell hanging under your shoulder.', 'Row the dumbbell to your hip, elbow close to your side.', 'Lower it all the way down.'],
    'Pull toward your hip, not your armpit, to work the lats.',
    ['lats'], ['biceps', 'delts', 'traps'],
  ),
  'Deadlift': g(
    ['Stand with the bar over your mid-foot and grip it just outside your knees.', 'Flatten your back, brace your stomach and push the floor away to stand up.', 'Lower the bar by pushing your hips back, keeping it close to your legs.'],
    'Never round your lower back. Learn it light, and have someone check your form.',
    ['hamstrings', 'glutes', 'lowerback'], ['lats', 'traps', 'quads', 'forearms'],
  ),
  'Rack Pull': g(
    ['Set the bar on pins at knee height and grip it just outside your legs.', 'Brace, then stand up tall by driving your hips forward.', 'Lower it back to the pins under control.'],
    'It’s the top half of a deadlift: keep your back just as flat.',
    ['lowerback', 'traps', 'glutes'], ['hamstrings', 'lats', 'forearms'],
  ),
  'Back Extension': g(
    ['Set the pad just below your hips and cross your arms over your chest.', 'Lower your torso by bending at the hips.', 'Rise until your body is in a straight line.'],
    'Stop at straight. Arching back further strains the lower back.',
    ['lowerback'], ['glutes', 'hamstrings'],
  ),
  'Pull-Up': g(
    ['Hang from the bar, hands a little wider than your shoulders, palms facing away.', 'Pull until your chin clears the bar, driving your elbows down.', 'Lower all the way to straight arms.'],
    'No kicking or swinging. Use the assisted machine or a band until you can do clean reps.',
    ['lats'], ['biceps', 'forearms', 'delts'],
  ),
  'Chin-Up': g(
    ['Hang from the bar with hands shoulder width apart, palms facing you.', 'Pull until your chin clears the bar.', 'Lower slowly to straight arms.'],
    'Chin-ups use your biceps more than pull-ups, so most people get a few more reps.',
    ['lats', 'biceps'], ['forearms'],
  ),
  'Shrug Machine': g(
    ['Stand under the pads or hold the handles with straight arms.', 'Lift your shoulders straight up toward your ears.', 'Hold a second, then lower slowly.'],
    'Shrug straight up; rolling your shoulders adds nothing.',
    ['traps'], ['forearms'],
  ),
  'Dumbbell Shrug': g(
    ['Stand tall with a dumbbell in each hand at your sides.', 'Lift your shoulders straight up toward your ears.', 'Pause, then lower all the way.'],
    'Keep your arms straight and let your shoulders do the lifting.',
    ['traps'], ['forearms'],
  ),
  'Dead Hang': g(
    ['Grab a pull-up bar with an overhand grip, about shoulder width.', 'Hang with straight arms and your shoulders gently pulled down.', 'Breathe steadily and hold for time.'],
    'Builds grip and stretches the shoulders. Step down before your grip gives out.',
    ['forearms'], ['lats'],
  ),

  // Shoulders
  'Shoulder Press Machine': g(
    ['Set the seat so the handles start at about shoulder height.', 'Press up until your arms are straight.', 'Lower slowly back to shoulder level.'],
    'Keep your back against the pad; don’t arch to finish the rep.',
    ['delts'], ['triceps'],
  ),
  'Lateral Raise Machine': g(
    ['Sit with the pads against the outside of your arms, elbows slightly bent.', 'Raise your arms out to the sides until they’re level with your shoulders.', 'Lower slowly.'],
    'Lead with your elbows and keep your shoulders down, away from your ears.',
    ['delts'], ['traps'],
  ),
  'Reverse Pec Deck': g(
    ['Sit facing the pad, arms straight out in front holding the handles.', 'Pull your arms back and out in a wide arc until they line up with your body.', 'Return slowly.'],
    'This works the rear delts. Keep your arms nearly straight and don’t shrug.',
    ['delts'], ['traps'],
  ),
  'Overhead Press': g(
    ['Stand with the bar on your front shoulders, hands just outside shoulder width.', 'Brace your abs and glutes and press straight up, moving your head back out of the way.', 'Lock out overhead, then lower to your shoulders.'],
    'Don’t lean back to finish the rep: squeeze your glutes to stay upright.',
    ['delts'], ['triceps', 'traps', 'abs'],
  ),
  'Dumbbell Shoulder Press': g(
    ['Sit upright with the dumbbells at shoulder height, palms forward.', 'Press up until your arms are straight.', 'Lower until the dumbbells are level with your ears.'],
    'Keep your elbows slightly in front of you, not flared straight out to the sides.',
    ['delts'], ['triceps'],
  ),
  'Arnold Press': g(
    ['Start with the dumbbells at shoulder height, palms facing you.', 'Press up while turning your palms to face forward.', 'Reverse the turn as you lower.'],
    'Go lighter than a normal press; the rotation is the point.',
    ['delts'], ['triceps'],
  ),
  'Dumbbell Lateral Raise': g(
    ['Stand with dumbbells at your sides, a slight bend in your elbows.', 'Raise your arms out to the sides to shoulder height.', 'Lower slowly.'],
    'Light weight and no swinging; the top few inches matter most.',
    ['delts'], ['traps'],
  ),
  'Cable Lateral Raise': g(
    ['Stand side-on to a low pulley with the handle in your far hand.', 'Raise your arm out to the side to shoulder height.', 'Lower slowly, keeping tension on the cable.'],
    'The cable keeps working the delt at the bottom, where dumbbells go slack.',
    ['delts'], ['traps'],
  ),
  'Face Pull': g(
    ['Set a rope at upper-chest height or higher and grip it thumbs back.', 'Pull toward your face, elbows high, hands finishing beside your ears.', 'Return slowly.'],
    'Think “show your biceps” at the end. Good for shoulder health.',
    ['delts'], ['traps'],
  ),
  'Front Raise': g(
    ['Stand with the dumbbells in front of your thighs.', 'Raise your arms forward to shoulder height, elbows soft.', 'Lower slowly.'],
    'Your front delts already work hard in presses, so a few sets is enough.',
    ['delts'], ['chest'],
  ),
  'Upright Row': g(
    ['Hold a cable bar or rope in front of your thighs, hands shoulder width.', 'Pull it up along your body to lower-chest height, elbows leading.', 'Lower slowly.'],
    'Stop at chest height, and widen your grip if your shoulders pinch.',
    ['delts', 'traps'], ['biceps'],
  ),

  // Legs
  'Leg Press': g(
    ['Sit back with your feet shoulder width in the middle of the platform.', 'Lower the platform until your knees are bent about 90°.', 'Press back up without locking your knees.'],
    'Don’t let your lower back peel off the pad at the bottom.',
    ['quads', 'glutes'], ['hamstrings', 'adductors'],
  ),
  'Hack Squat Machine': g(
    ['Stand with your back on the pad, feet shoulder width on the platform.', 'Release the safeties and squat until your thighs are about parallel.', 'Drive back up through your whole foot.'],
    'Keep your knees tracking over your toes.',
    ['quads'], ['glutes', 'adductors'],
  ),
  'Leg Extension': g(
    ['Sit with the pad on your lower shins and your knees lined up with the pivot.', 'Straighten your legs fully.', 'Lower slowly.'],
    'Squeeze at the top for a second, and don’t swing.',
    ['quads'],
  ),
  'Seated Leg Curl': g(
    ['Sit with the pad behind your lower calves and the thigh pad snug.', 'Curl your heels down and back as far as you can.', 'Return slowly.'],
    'Lean your chest slightly forward for a better stretch.',
    ['hamstrings'], ['calves'],
  ),
  'Lying Leg Curl': g(
    ['Lie face down with the pad just above your heels, knees just off the bench.', 'Curl your heels toward your glutes.', 'Lower slowly.'],
    'Keep your hips pressed into the bench.',
    ['hamstrings'], ['calves'],
  ),
  'Standing Calf Raise Machine': g(
    ['Shoulders under the pads, balls of your feet on the edge of the step.', 'Rise onto your toes as high as you can.', 'Lower until your heels drop below the step.'],
    'Pause at the top and the bottom; bouncing does little.',
    ['calves'],
  ),
  'Seated Calf Raise': g(
    ['Sit with the pad on your lower thighs, balls of your feet on the platform.', 'Push up onto your toes.', 'Lower slowly to a full stretch.'],
    'Seated works the deeper soleus muscle: do these as well as standing raises.',
    ['calves'],
  ),
  'Hip Abduction Machine': g(
    ['Sit with the pads on the outside of your knees.', 'Push your knees apart as far as you can.', 'Return slowly.'],
    'Leaning slightly forward shifts more of the work to your glutes.',
    ['glutes'],
  ),
  'Hip Adduction Machine': g(
    ['Sit with the pads on the inside of your knees, legs apart.', 'Squeeze your legs together.', 'Open back up slowly.'],
    'Only spread as far as feels comfortable.',
    ['adductors'],
  ),
  'Glute Kickback Machine': g(
    ['Set up with your chest on the pad and one foot on the plate.', 'Push that leg back and up until your hip is straight.', 'Return slowly.'],
    'Squeeze your glute at the top and don’t arch your lower back.',
    ['glutes'], ['hamstrings'],
  ),
  'Hip Thrust Machine': g(
    ['Sit with your upper back on the pad and the belt across your hips.', 'Drive your hips up until you’re flat from shoulders to knees.', 'Lower slowly.'],
    'Tuck your chin and keep your ribs down so the glutes do the work.',
    ['glutes'], ['hamstrings'],
  ),
  'Barbell Back Squat': g(
    ['Bar on your upper back, feet shoulder width, toes slightly out.', 'Brace, then sit down and back until your hips are at least level with your knees.', 'Drive up through your whole foot.'],
    'Knees follow your toes, chest stays up. Set the safety bars.',
    ['quads', 'glutes'], ['adductors', 'hamstrings', 'lowerback'],
  ),
  'Front Squat': g(
    ['Rest the bar on your front shoulders with your elbows high.', 'Squat down keeping your torso upright.', 'Stand back up, leading with your elbows.'],
    'Elbows up stops the bar rolling forward.',
    ['quads'], ['glutes', 'abs'],
  ),
  'Romanian Deadlift': g(
    ['Hold the bar at your thighs with your knees slightly bent.', 'Push your hips back, sliding the bar down your legs until your hamstrings stretch.', 'Drive your hips forward to stand.'],
    'Keep your back flat: the movement is at the hips, not the spine.',
    ['hamstrings', 'glutes'], ['lowerback', 'forearms'],
  ),
  'Barbell Hip Thrust': g(
    ['Upper back on a bench, bar over your hips on a pad, feet flat.', 'Drive your hips up until you’re level from shoulders to knees.', 'Lower with control.'],
    'Place your feet so your shins are vertical at the top.',
    ['glutes'], ['hamstrings'],
  ),
  'Smith Machine Squat': g(
    ['Bar on your upper back, feet slightly in front of the bar.', 'Unhook and squat until your thighs are about parallel.', 'Push back up and re-hook.'],
    'Set the safety stops just below your lowest point.',
    ['quads', 'glutes'], ['adductors', 'hamstrings'],
  ),
  'Bulgarian Split Squat': g(
    ['Stand a stride in front of a bench, rear foot on it, dumbbells at your sides.', 'Lower your back knee toward the floor.', 'Push up through your front heel.'],
    'Keep most of your weight on the front leg.',
    ['quads', 'glutes'], ['adductors', 'hamstrings'],
  ),
  'Walking Lunge': g(
    ['Hold dumbbells at your sides and take a long step forward.', 'Lower until your back knee nearly touches the floor.', 'Push through the front foot and step into the next lunge.'],
    'Keep your torso tall; longer steps work the glutes more.',
    ['quads', 'glutes'], ['hamstrings', 'adductors'],
  ),
  'Goblet Squat': g(
    ['Hold a dumbbell upright against your chest.', 'Squat down between your knees, chest up.', 'Stand back up.'],
    'Your elbows can brush the inside of your knees at the bottom.',
    ['quads', 'glutes'], ['adductors', 'abs'],
  ),
  'Bodyweight Squat': g(
    ['Feet shoulder width, arms out in front for balance.', 'Sit down and back until your thighs are about parallel.', 'Stand back up.'],
    'Keep your weight across your whole foot, not on your toes.',
    ['quads', 'glutes'], ['adductors', 'hamstrings'],
  ),
  'Wall Sit': g(
    ['Lean your back flat against a wall.', 'Slide down until your knees are bent about 90°.', 'Hold the position for time.'],
    'Knees over your ankles, not past your toes.',
    ['quads'], ['glutes'],
  ),

  // Arms
  'Bicep Curl Machine': g(
    ['Set the seat so your elbows line up with the pivot, upper arms on the pad.', 'Curl the handles toward your shoulders.', 'Lower until your arms are nearly straight.'],
    'Control the way down; that’s half the work.',
    ['biceps'], ['forearms'],
  ),
  'Preacher Curl Machine': g(
    ['Upper arms flat on the pad, armpits snug at the top.', 'Curl up until your forearms are vertical.', 'Lower slowly to almost straight.'],
    'Don’t let the weight drop at the bottom; that’s where elbows get hurt.',
    ['biceps'], ['forearms'],
  ),
  'Tricep Extension Machine': g(
    ['Sit with your upper arms on the pad and your elbows at the pivot.', 'Straighten your arms fully.', 'Return slowly.'],
    'Keep your elbows still: only your forearms move.',
    ['triceps'],
  ),
  'Tricep Dip Machine': g(
    ['Sit upright and grip the handles beside you.', 'Press down until your arms are straight.', 'Return slowly until your elbows are bent about 90°.'],
    'Shoulders down, chest up.',
    ['triceps'], ['chest', 'delts'],
  ),
  'Cable Bicep Curl': g(
    ['Stand facing a low pulley with a bar, palms up.', 'Curl the bar to your shoulders, elbows at your sides.', 'Lower slowly.'],
    'Don’t let your elbows drift forward.',
    ['biceps'], ['forearms'],
  ),
  'Cable Tricep Pushdown': g(
    ['Stand at a high pulley with a straight or angled bar, elbows at your sides.', 'Push the bar down until your arms are straight.', 'Let it come back up to chest height.'],
    'Pin your elbows to your sides and lean only slightly forward.',
    ['triceps'],
  ),
  'Rope Tricep Pushdown': g(
    ['Grip the rope at a high pulley, elbows at your sides.', 'Push down and spread the rope apart at the bottom.', 'Return slowly.'],
    'The spread at the bottom is what makes the rope worth using.',
    ['triceps'],
  ),
  'Overhead Cable Tricep Extension': g(
    ['Face away from a pulley at head height or lower, rope behind your head.', 'Straighten your arms up and forward.', 'Bend your elbows to lower the rope behind your head.'],
    'The overhead stretch works the long head of the triceps hard.',
    ['triceps'],
  ),
  'Barbell Curl': g(
    ['Stand with the bar at your thighs, hands shoulder width, palms up.', 'Curl it to your shoulders without swinging.', 'Lower slowly.'],
    'Elbows stay at your sides. If you have to lean back, go lighter.',
    ['biceps'], ['forearms'],
  ),
  'EZ-Bar Preacher Curl': g(
    ['Upper arms flat on the preacher pad, holding an EZ bar at the angled grips.', 'Curl until your forearms are vertical.', 'Lower slowly to almost straight.'],
    'The angled grip is easier on your wrists.',
    ['biceps'], ['forearms'],
  ),
  'Close-Grip Bench Press': g(
    ['Lie on the bench and grip the bar about shoulder width.', 'Lower it to your lower chest with your elbows close to your body.', 'Press back up.'],
    'Shoulder width is close enough; narrower just strains the wrists.',
    ['triceps'], ['chest', 'delts'],
  ),
  'Dumbbell Bicep Curl': g(
    ['Stand with dumbbells at your sides, palms forward.', 'Curl them to your shoulders.', 'Lower slowly.'],
    'Alternate arms or curl both, just don’t swing.',
    ['biceps'], ['forearms'],
  ),
  'Hammer Curl': g(
    ['Hold dumbbells at your sides, palms facing in.', 'Curl them up with your palms still facing each other.', 'Lower slowly.'],
    'Builds the forearm and the muscle under the biceps.',
    ['biceps', 'forearms'],
  ),
  'Incline Dumbbell Curl': g(
    ['Lie back on a bench set to about 45°, arms hanging straight down.', 'Curl the dumbbells up without moving your upper arms.', 'Lower all the way.'],
    'Starting from a stretch works the biceps’ long head.',
    ['biceps'], ['forearms'],
  ),
  'Skull Crusher': g(
    ['Lie on a bench holding dumbbells or an EZ bar above your chest.', 'Bend at the elbows to lower the weight beside your head.', 'Straighten your arms back up.'],
    'Keep your upper arms still and pointing at the ceiling.',
    ['triceps'],
  ),
  'Tricep Kickback': g(
    ['Hinge forward with one hand on a bench, upper arm tight to your side.', 'Straighten your arm back until it’s in line with your body.', 'Return slowly.'],
    'Go light; the squeeze at the top is what counts.',
    ['triceps'],
  ),
  'Wrist Curl': g(
    ['Sit with your forearms on your thighs, palms up, wrists past your knees.', 'Curl the dumbbells up using only your wrists.', 'Lower slowly.'],
    'Small range, high reps. Flip your palms down to train the other side.',
    ['forearms'],
  ),
  'Tricep Dip': g(
    ['Grip parallel bars and hold yourself up on straight arms, body upright.', 'Lower until your elbows are bent about 90°.', 'Press back up.'],
    'Staying upright keeps the work on the triceps.',
    ['triceps'], ['chest', 'delts'],
  ),

  // Core
  'Ab Crunch Machine': g(
    ['Sit with the pads on your chest or the handles by your head.', 'Curl your torso down toward your hips.', 'Return slowly.'],
    'Curl your ribs toward your hips; don’t pull with your arms.',
    ['abs'], ['obliques'],
  ),
  'Torso Rotation Machine': g(
    ['Sit with your knees locked in and chest against the pad.', 'Rotate your torso to one side under control.', 'Return slowly, then switch sides.'],
    'Small, slow turns. Never fling the weight.',
    ['obliques'], ['abs'],
  ),
  'Cable Crunch': g(
    ['Kneel facing a high pulley with the rope held beside your head.', 'Crunch down, bringing your elbows toward your thighs.', 'Rise slowly.'],
    'Keep your hips still: the movement is in your spine.',
    ['abs'], ['obliques'],
  ),
  'Cable Woodchop': g(
    ['Stand side-on to a high pulley holding the handle with both hands.', 'Pull diagonally down across your body to the opposite hip, turning your torso.', 'Return slowly.'],
    'Rotate from your trunk and pivot your back foot.',
    ['obliques'], ['abs', 'delts'],
  ),
  'Hanging Leg Raise': g(
    ['Hang from a bar with straight arms.', 'Raise your legs until your thighs are at least level with your hips.', 'Lower slowly without swinging.'],
    'Curl your pelvis up at the top to really work the abs.',
    ['abs'], ['obliques', 'forearms'],
  ),
  'Captain’s Chair Knee Raise': g(
    ['Back against the pad, forearms on the rests.', 'Bring your knees up toward your chest.', 'Lower slowly.'],
    'No swinging; lowering slowly is what builds strength.',
    ['abs'], ['obliques'],
  ),
  'Plank': g(
    ['Forearms on the floor, elbows under your shoulders.', 'Lift into a straight line from head to heels.', 'Hold, breathing steadily.'],
    'Squeeze your glutes and don’t let your hips sag or pike up.',
    ['abs'], ['obliques', 'delts'],
  ),
  'Russian Twist': g(
    ['Sit with knees bent and lean back slightly, feet down or raised.', 'Rotate your torso to touch the floor beside your hip.', 'Twist to the other side.'],
    'Turn your shoulders, not just your arms.',
    ['obliques'], ['abs'],
  ),
  'Sit-Up': g(
    ['Lie with knees bent, feet anchored, hands across your chest.', 'Curl up until your chest reaches your thighs.', 'Lower slowly.'],
    'Don’t yank on your neck.',
    ['abs'], ['obliques'],
  ),
  'Ab Wheel Rollout': g(
    ['Kneel with your hands on the wheel under your shoulders.', 'Roll forward slowly, keeping your back flat.', 'Pull back using your abs.'],
    'Only roll as far as you can without your lower back sagging.',
    ['abs'], ['lats', 'delts'],
  ),
  'Side Plank': g(
    ['Lie on your side with your elbow under your shoulder.', 'Lift your hips so your body is in a straight line.', 'Hold, then switch sides.'],
    'Stack your feet, or stagger them for balance.',
    ['obliques'], ['abs', 'glutes'],
  ),
  'Hollow Body Hold': g(
    ['Lie on your back and press your lower back into the floor.', 'Lift your shoulders and legs off the floor, arms reaching past your head.', 'Hold the shape.'],
    'Bend your knees or bring your arms in to make it easier.',
    ['abs'], ['obliques'],
  ),
};

export const MUSCLE_NAME: Record<Muscle, string> = {
  chest: 'Chest',
  delts: 'Shoulders',
  traps: 'Traps',
  biceps: 'Biceps',
  triceps: 'Triceps',
  forearms: 'Forearms',
  abs: 'Abs',
  obliques: 'Obliques',
  lats: 'Lats & upper back',
  lowerback: 'Lower back',
  glutes: 'Glutes',
  quads: 'Quads',
  hamstrings: 'Hamstrings',
  adductors: 'Inner thighs',
  calves: 'Calves',
};
