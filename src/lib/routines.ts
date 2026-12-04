/**
 * Preset training splits.
 *
 * Which split suits you is mostly a function of how many days a week you can
 * actually show up. Three days is where full-body wins; four is the classic
 * upper/lower; five and six let you specialise. Each preset names exercises by
 * their library name so they resolve to real ids at seed time.
 */
export interface RoutineTemplate {
  name: string;
  /** 1 = Monday … 7 = Sunday. */
  dayOfWeek: number;
  exercises: string[];
}

export interface SplitTemplate {
  id: string;
  label: string;
  daysPerWeek: number;
  summary: string;
  routines: RoutineTemplate[];
}

const UPPER_A = [
  'Barbell Bench Press',
  'Seated Cable Row',
  'Shoulder Press Machine',
  'Lat Pulldown',
  'Dumbbell Bicep Curl',
  'Rope Tricep Pushdown',
];

const LOWER_A = [
  'Barbell Back Squat',
  'Romanian Deadlift',
  'Leg Press',
  'Seated Leg Curl',
  'Standing Calf Raise Machine',
  'Ab Crunch Machine',
];

const UPPER_B = [
  'Incline Dumbbell Press',
  'Chest-Supported Row Machine',
  'Dumbbell Lateral Raise',
  'Assisted Pull-Up Machine',
  'Hammer Curl',
  'Overhead Cable Tricep Extension',
];

const LOWER_B = [
  'Hack Squat Machine',
  'Barbell Hip Thrust',
  'Leg Extension',
  'Lying Leg Curl',
  'Seated Calf Raise',
  'Hanging Leg Raise',
];

const PUSH = [
  'Barbell Bench Press',
  'Shoulder Press Machine',
  'Incline Chest Press Machine',
  'Dumbbell Lateral Raise',
  'Rope Tricep Pushdown',
  'Tricep Extension Machine',
];

const PULL = [
  'Lat Pulldown',
  'Seated Cable Row',
  'Chest-Supported Row Machine',
  'Face Pull',
  'Barbell Curl',
  'Hammer Curl',
];

const LEGS = [
  'Barbell Back Squat',
  'Romanian Deadlift',
  'Leg Press',
  'Seated Leg Curl',
  'Leg Extension',
  'Standing Calf Raise Machine',
];

const ARMS_CORE = [
  'Cable Bicep Curl',
  'Rope Tricep Pushdown',
  'Hammer Curl',
  'Overhead Cable Tricep Extension',
  'Cable Crunch',
  'Hanging Leg Raise',
];

const FULL_BODY_A = [
  'Barbell Back Squat',
  'Barbell Bench Press',
  'Seated Cable Row',
  'Dumbbell Shoulder Press',
  'Plank',
];

const FULL_BODY_B = [
  'Romanian Deadlift',
  'Incline Dumbbell Press',
  'Lat Pulldown',
  'Leg Press',
  'Ab Crunch Machine',
];

const FULL_BODY_C = [
  'Hack Squat Machine',
  'Chest Press Machine',
  'Assisted Pull-Up Machine',
  'Dumbbell Lateral Raise',
  'Hanging Leg Raise',
];

export const SPLIT_TEMPLATES: SplitTemplate[] = [
  {
    id: 'full-2',
    label: 'Full body ×2',
    daysPerWeek: 2,
    summary: 'Two full-body sessions. The most effective way to train on two days.',
    routines: [
      { name: 'Full Body A', dayOfWeek: 1, exercises: FULL_BODY_A },
      { name: 'Full Body B', dayOfWeek: 4, exercises: FULL_BODY_B },
    ],
  },
  {
    id: 'full-3',
    label: 'Full body ×3',
    daysPerWeek: 3,
    summary: 'Every muscle three times a week. Hard to beat for three days.',
    routines: [
      { name: 'Full Body A', dayOfWeek: 1, exercises: FULL_BODY_A },
      { name: 'Full Body B', dayOfWeek: 3, exercises: FULL_BODY_B },
      { name: 'Full Body C', dayOfWeek: 5, exercises: FULL_BODY_C },
    ],
  },
  {
    id: 'upper-lower-4',
    label: 'Upper / Lower ×4',
    daysPerWeek: 4,
    summary: 'The classic four-day split. Each half of the body twice a week.',
    routines: [
      { name: 'Upper A', dayOfWeek: 1, exercises: UPPER_A },
      { name: 'Lower A', dayOfWeek: 2, exercises: LOWER_A },
      { name: 'Upper B', dayOfWeek: 4, exercises: UPPER_B },
      { name: 'Lower B', dayOfWeek: 5, exercises: LOWER_B },
    ],
  },
  {
    id: 'ppl-5',
    label: 'Push / Pull / Legs +',
    daysPerWeek: 5,
    summary: 'Push, pull, legs, then an upper and lower day to round the week out.',
    routines: [
      { name: 'Push', dayOfWeek: 1, exercises: PUSH },
      { name: 'Pull', dayOfWeek: 2, exercises: PULL },
      { name: 'Legs', dayOfWeek: 3, exercises: LEGS },
      { name: 'Upper', dayOfWeek: 5, exercises: UPPER_B },
      { name: 'Lower', dayOfWeek: 6, exercises: LOWER_B },
    ],
  },
  {
    id: 'ppl-6',
    label: 'Push / Pull / Legs ×2',
    daysPerWeek: 6,
    summary: 'The full PPL rotation twice through. High volume, one rest day.',
    routines: [
      { name: 'Push A', dayOfWeek: 1, exercises: PUSH },
      { name: 'Pull A', dayOfWeek: 2, exercises: PULL },
      { name: 'Legs A', dayOfWeek: 3, exercises: LEGS },
      { name: 'Push B', dayOfWeek: 4, exercises: PUSH },
      { name: 'Pull B', dayOfWeek: 5, exercises: PULL },
      { name: 'Legs B', dayOfWeek: 6, exercises: LEGS },
    ],
  },
  {
    id: 'ppl-7',
    label: 'Push / Pull / Legs ×2 + arms',
    daysPerWeek: 7,
    summary:
      'Every day of the week, finishing with a lighter arms and core session. Worth knowing: seven days leaves no scheduled recovery, and muscle is built while you rest — keep at least one of these easy.',
    routines: [
      { name: 'Push A', dayOfWeek: 1, exercises: PUSH },
      { name: 'Pull A', dayOfWeek: 2, exercises: PULL },
      { name: 'Legs A', dayOfWeek: 3, exercises: LEGS },
      { name: 'Push B', dayOfWeek: 4, exercises: PUSH },
      { name: 'Pull B', dayOfWeek: 5, exercises: PULL },
      { name: 'Legs B', dayOfWeek: 6, exercises: LEGS },
      { name: 'Arms & Core', dayOfWeek: 7, exercises: ARMS_CORE },
    ],
  },
];

/** Standalone upper/lower routines, for adding without committing to a split. */
export const STANDALONE_TEMPLATES: RoutineTemplate[] = [
  { name: 'Upper Body', dayOfWeek: 0, exercises: UPPER_A },
  { name: 'Lower Body', dayOfWeek: 0, exercises: LOWER_A },
  { name: 'Push', dayOfWeek: 0, exercises: PUSH },
  { name: 'Pull', dayOfWeek: 0, exercises: PULL },
  { name: 'Legs', dayOfWeek: 0, exercises: LEGS },
  { name: 'Full Body', dayOfWeek: 0, exercises: FULL_BODY_A },
];

export const DAY_NAMES = ['Any day', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/* ---------------------------------------------------------- lean bulk */

/**
 * Programs recommended alongside the lean-bulk goal.
 *
 * A surplus only turns into muscle if training gives it a reason to, so these
 * are hypertrophy programs: compound lifts first, 6–12 reps on most work, and
 * roughly 10–20 hard sets per muscle per week. Sets become routine targets when
 * added; the rep ranges are guidance shown in the card.
 */
export interface ProgramExercise {
  name: string;
  sets: number;
  reps: string;
}

export interface ProgramDay {
  name: string;
  dayOfWeek: number;
  exercises: ProgramExercise[];
}

export interface LeanBulkProgram {
  id: string;
  label: string;
  daysPerWeek: number;
  summary: string;
  /** Short descriptors shown as chips: who it suits, what it needs. */
  tags: string[];
  days: ProgramDay[];
}

const ex = (name: string, sets: number, reps: string): ProgramExercise => ({ name, sets, reps });

export const LEAN_BULK_PROGRAMS: LeanBulkProgram[] = [
  {
    id: 'lb-full-2',
    tags: ['Beginner', 'Time-efficient'],
    label: 'Full body ×2',
    daysPerWeek: 2,
    summary: 'Two full-body sessions. Every muscle twice a week, which is the minimum that works.',
    days: [
      {
        name: 'Lean Bulk · 2-Day Full Body A',
        dayOfWeek: 1,
        exercises: [
          ex('Barbell Back Squat', 4, '6–8'),
          ex('Barbell Bench Press', 4, '6–10'),
          ex('Barbell Row', 4, '8–10'),
          ex('Dumbbell Lateral Raise', 3, '12–15'),
          ex('Dumbbell Bicep Curl', 3, '10–12'),
          ex('Rope Tricep Pushdown', 3, '10–12'),
        ],
      },
      {
        name: 'Lean Bulk · 2-Day Full Body B',
        dayOfWeek: 4,
        exercises: [
          ex('Romanian Deadlift', 4, '8–10'),
          ex('Incline Dumbbell Press', 4, '8–10'),
          ex('Lat Pulldown', 4, '8–12'),
          ex('Dumbbell Shoulder Press', 3, '8–10'),
          ex('Leg Press', 3, '10–12'),
          ex('Standing Calf Raise Machine', 3, '10–15'),
        ],
      },
    ],
  },
  {
    id: 'lb-full-3',
    tags: ['Beginner', 'Balanced'],
    label: 'Full body ×3',
    daysPerWeek: 3,
    summary: 'Three full-body days. Hard to beat for muscle gain on a three-day week.',
    days: [
      {
        name: 'Lean Bulk · 3-Day Full Body A',
        dayOfWeek: 1,
        exercises: [
          ex('Barbell Back Squat', 3, '6–8'),
          ex('Barbell Bench Press', 3, '6–10'),
          ex('Barbell Row', 3, '8–10'),
          ex('Dumbbell Lateral Raise', 3, '12–15'),
          ex('Dumbbell Bicep Curl', 2, '10–12'),
          ex('Rope Tricep Pushdown', 2, '10–12'),
        ],
      },
      {
        name: 'Lean Bulk · 3-Day Full Body B',
        dayOfWeek: 3,
        exercises: [
          ex('Romanian Deadlift', 3, '8–10'),
          ex('Incline Dumbbell Press', 3, '8–10'),
          ex('Lat Pulldown', 3, '8–12'),
          ex('Dumbbell Shoulder Press', 3, '8–10'),
          ex('Seated Leg Curl', 3, '10–12'),
          ex('Standing Calf Raise Machine', 3, '10–15'),
        ],
      },
      {
        name: 'Lean Bulk · 3-Day Full Body C',
        dayOfWeek: 5,
        exercises: [
          ex('Leg Press', 3, '10–12'),
          ex('Chest Press Machine', 3, '8–12'),
          ex('Seated Cable Row', 3, '8–12'),
          ex('Face Pull', 3, '12–15'),
          ex('Hammer Curl', 2, '10–12'),
          ex('Overhead Cable Tricep Extension', 2, '10–12'),
          ex('Hanging Leg Raise', 3, '10–15'),
        ],
      },
    ],
  },
  {
    id: 'lb-upper-lower-4',
    tags: ['Most popular', 'Balanced'],
    label: 'Upper / Lower ×4',
    daysPerWeek: 4,
    summary: 'The classic lean-bulk split. Each muscle twice a week with room to recover.',
    days: [
      {
        name: 'Lean Bulk · Upper A',
        dayOfWeek: 1,
        exercises: [
          ex('Barbell Bench Press', 4, '6–10'),
          ex('Barbell Row', 4, '6–10'),
          ex('Overhead Press', 3, '8–10'),
          ex('Lat Pulldown', 3, '8–12'),
          ex('Dumbbell Bicep Curl', 3, '10–12'),
          ex('Rope Tricep Pushdown', 3, '10–12'),
        ],
      },
      {
        name: 'Lean Bulk · Lower A',
        dayOfWeek: 2,
        exercises: [
          ex('Barbell Back Squat', 4, '6–8'),
          ex('Romanian Deadlift', 3, '8–10'),
          ex('Leg Press', 3, '10–12'),
          ex('Seated Leg Curl', 3, '10–12'),
          ex('Standing Calf Raise Machine', 4, '10–15'),
          ex('Cable Crunch', 3, '10–15'),
        ],
      },
      {
        name: 'Lean Bulk · Upper B',
        dayOfWeek: 4,
        exercises: [
          ex('Incline Dumbbell Press', 4, '8–10'),
          ex('Chest-Supported Row Machine', 4, '8–12'),
          ex('Pec Deck / Chest Fly Machine', 3, '12–15'),
          ex('Dumbbell Lateral Raise', 4, '12–15'),
          ex('Assisted Pull-Up Machine', 3, '6–10'),
          ex('Hammer Curl', 3, '10–12'),
          ex('Overhead Cable Tricep Extension', 3, '10–12'),
        ],
      },
      {
        name: 'Lean Bulk · Lower B',
        dayOfWeek: 5,
        exercises: [
          ex('Hack Squat Machine', 4, '8–10'),
          ex('Barbell Hip Thrust', 3, '8–12'),
          ex('Leg Extension', 3, '12–15'),
          ex('Lying Leg Curl', 3, '10–12'),
          ex('Seated Calf Raise', 4, '12–15'),
          ex('Hanging Leg Raise', 3, '10–15'),
        ],
      },
    ],
  },
  {
    id: 'lb-ulppl-5',
    tags: ['Intermediate', 'Balanced'],
    label: 'Upper / Lower / Push / Pull / Legs',
    daysPerWeek: 5,
    summary: 'Five days: an upper/lower pair early in the week, then push, pull and legs.',
    days: [
      {
        name: 'Lean Bulk · Upper',
        dayOfWeek: 1,
        exercises: [
          ex('Barbell Bench Press', 4, '6–10'),
          ex('Barbell Row', 4, '6–10'),
          ex('Overhead Press', 3, '8–10'),
          ex('Lat Pulldown', 3, '8–12'),
          ex('Dumbbell Bicep Curl', 2, '10–12'),
          ex('Rope Tricep Pushdown', 2, '10–12'),
        ],
      },
      {
        name: 'Lean Bulk · Lower',
        dayOfWeek: 2,
        exercises: [
          ex('Barbell Back Squat', 4, '6–8'),
          ex('Romanian Deadlift', 3, '8–10'),
          ex('Leg Press', 3, '10–12'),
          ex('Seated Leg Curl', 3, '10–12'),
          ex('Standing Calf Raise Machine', 4, '10–15'),
        ],
      },
      {
        name: 'Lean Bulk · Push',
        dayOfWeek: 3,
        exercises: [
          ex('Incline Dumbbell Press', 4, '8–10'),
          ex('Shoulder Press Machine', 3, '8–12'),
          ex('Pec Deck / Chest Fly Machine', 3, '12–15'),
          ex('Dumbbell Lateral Raise', 4, '12–15'),
          ex('Overhead Cable Tricep Extension', 3, '10–12'),
        ],
      },
      {
        name: 'Lean Bulk · Pull',
        dayOfWeek: 5,
        exercises: [
          ex('Assisted Pull-Up Machine', 3, '6–10'),
          ex('Chest-Supported Row Machine', 4, '8–12'),
          ex('Seated Cable Row', 3, '10–12'),
          ex('Face Pull', 3, '12–15'),
          ex('Hammer Curl', 3, '10–12'),
          ex('Cable Bicep Curl', 2, '10–12'),
        ],
      },
      {
        name: 'Lean Bulk · Legs',
        dayOfWeek: 6,
        exercises: [
          ex('Hack Squat Machine', 4, '8–10'),
          ex('Barbell Hip Thrust', 3, '8–12'),
          ex('Leg Extension', 3, '12–15'),
          ex('Lying Leg Curl', 3, '10–12'),
          ex('Seated Calf Raise', 4, '12–15'),
          ex('Hanging Leg Raise', 3, '10–15'),
        ],
      },
    ],
  },
  {
    id: 'lb-ppl-6',
    tags: ['Advanced', 'High volume'],
    label: 'Push / Pull / Legs ×2',
    daysPerWeek: 6,
    summary: 'The full PPL rotation twice. The most volume here — recovery has to keep up.',
    days: [
      {
        name: 'Lean Bulk · Push A',
        dayOfWeek: 1,
        exercises: [
          ex('Barbell Bench Press', 4, '6–10'),
          ex('Overhead Press', 3, '8–10'),
          ex('Incline Chest Press Machine', 3, '10–12'),
          ex('Dumbbell Lateral Raise', 3, '12–15'),
          ex('Rope Tricep Pushdown', 3, '10–12'),
        ],
      },
      {
        name: 'Lean Bulk · Pull A',
        dayOfWeek: 2,
        exercises: [
          ex('Barbell Row', 4, '6–10'),
          ex('Lat Pulldown', 3, '8–12'),
          ex('Face Pull', 3, '12–15'),
          ex('Barbell Curl', 3, '8–12'),
          ex('Hammer Curl', 2, '10–12'),
        ],
      },
      {
        name: 'Lean Bulk · Legs A',
        dayOfWeek: 3,
        exercises: [
          ex('Barbell Back Squat', 4, '6–8'),
          ex('Romanian Deadlift', 3, '8–10'),
          ex('Leg Press', 3, '10–12'),
          ex('Seated Leg Curl', 3, '10–12'),
          ex('Standing Calf Raise Machine', 4, '10–15'),
        ],
      },
      {
        name: 'Lean Bulk · Push B',
        dayOfWeek: 4,
        exercises: [
          ex('Incline Dumbbell Press', 4, '8–10'),
          ex('Shoulder Press Machine', 3, '8–12'),
          ex('Pec Deck / Chest Fly Machine', 3, '12–15'),
          ex('Dumbbell Lateral Raise', 3, '12–15'),
          ex('Overhead Cable Tricep Extension', 3, '10–12'),
        ],
      },
      {
        name: 'Lean Bulk · Pull B',
        dayOfWeek: 5,
        exercises: [
          ex('Assisted Pull-Up Machine', 3, '6–10'),
          ex('Chest-Supported Row Machine', 4, '8–12'),
          ex('Seated Cable Row', 3, '10–12'),
          ex('Cable Bicep Curl', 3, '10–12'),
          ex('Face Pull', 2, '12–15'),
        ],
      },
      {
        name: 'Lean Bulk · Legs B',
        dayOfWeek: 6,
        exercises: [
          ex('Hack Squat Machine', 4, '8–10'),
          ex('Barbell Hip Thrust', 3, '8–12'),
          ex('Leg Extension', 3, '12–15'),
          ex('Lying Leg Curl', 3, '10–12'),
          ex('Seated Calf Raise', 4, '12–15'),
          ex('Cable Crunch', 3, '10–15'),
        ],
      },
    ],
  },
  {
    id: 'lb-machines-3',
    label: 'Machines only ×3',
    daysPerWeek: 3,
    summary: 'Every lift on a machine. Easiest to learn, safest to push hard, no spotter needed.',
    tags: ['Beginner', 'Machines only'],
    days: [
      {
        name: 'Lean Bulk · Machines A',
        dayOfWeek: 1,
        exercises: [
          ex('Leg Press', 3, '10–12'),
          ex('Chest Press Machine', 3, '8–12'),
          ex('Seated Row Machine', 3, '8–12'),
          ex('Shoulder Press Machine', 3, '8–12'),
          ex('Seated Leg Curl', 3, '10–12'),
          ex('Bicep Curl Machine', 2, '10–15'),
          ex('Ab Crunch Machine', 2, '12–15'),
        ],
      },
      {
        name: 'Lean Bulk · Machines B',
        dayOfWeek: 3,
        exercises: [
          ex('Hack Squat Machine', 3, '8–12'),
          ex('Pec Deck / Chest Fly Machine', 3, '12–15'),
          ex('Lat Pulldown', 3, '8–12'),
          ex('Lateral Raise Machine', 3, '12–15'),
          ex('Leg Extension', 3, '12–15'),
          ex('Tricep Extension Machine', 2, '10–15'),
          ex('Standing Calf Raise Machine', 3, '10–15'),
        ],
      },
      {
        name: 'Lean Bulk · Machines C',
        dayOfWeek: 5,
        exercises: [
          ex('Hip Thrust Machine', 3, '8–12'),
          ex('Chest Press Machine', 3, '10–12'),
          ex('Chest-Supported Row Machine', 3, '8–12'),
          ex('Assisted Pull-Up Machine', 3, '6–10'),
          ex('Lying Leg Curl', 3, '10–12'),
          ex('Preacher Curl Machine', 2, '10–12'),
          ex('Tricep Dip Machine', 2, '10–12'),
        ],
      },
    ],
  },
  {
    id: 'lb-dumbbells-3',
    label: 'Dumbbells only ×3',
    daysPerWeek: 3,
    summary: 'Nothing but a set of dumbbells and a bench. Works at home or in a crowded gym.',
    tags: ['Home friendly', 'Dumbbells only'],
    days: [
      {
        name: 'Lean Bulk · Dumbbell A',
        dayOfWeek: 1,
        exercises: [
          ex('Goblet Squat', 4, '10–12'),
          ex('Dumbbell Bench Press', 4, '8–10'),
          ex('Dumbbell Row', 4, '8–12'),
          ex('Dumbbell Lateral Raise', 3, '12–15'),
          ex('Dumbbell Bicep Curl', 3, '10–12'),
        ],
      },
      {
        name: 'Lean Bulk · Dumbbell B',
        dayOfWeek: 3,
        exercises: [
          ex('Bulgarian Split Squat', 3, '8–12'),
          ex('Incline Dumbbell Press', 4, '8–10'),
          ex('Dumbbell Shoulder Press', 3, '8–10'),
          ex('Dumbbell Shrug', 3, '10–15'),
          ex('Skull Crusher', 3, '10–12'),
        ],
      },
      {
        name: 'Lean Bulk · Dumbbell C',
        dayOfWeek: 5,
        exercises: [
          ex('Walking Lunge', 3, '10–12'),
          ex('Dumbbell Fly', 3, '10–12'),
          ex('Dumbbell Row', 4, '10–12'),
          ex('Arnold Press', 3, '8–12'),
          ex('Hammer Curl', 3, '10–12'),
          ex('Tricep Kickback', 2, '12–15'),
        ],
      },
    ],
  },
  {
    id: 'lb-phul-4',
    label: 'PHUL — Power / Hypertrophy',
    daysPerWeek: 4,
    summary: 'Two heavy days for strength, two pump days for size. Get stronger and bigger together.',
    tags: ['Intermediate', 'Strength + size'],
    days: [
      {
        name: 'Lean Bulk · PHUL Upper Power',
        dayOfWeek: 1,
        exercises: [
          ex('Barbell Bench Press', 4, '3–5'),
          ex('Barbell Row', 4, '3–5'),
          ex('Overhead Press', 3, '5–8'),
          ex('Lat Pulldown', 3, '6–10'),
          ex('Barbell Curl', 2, '6–10'),
          ex('Skull Crusher', 2, '6–10'),
        ],
      },
      {
        name: 'Lean Bulk · PHUL Lower Power',
        dayOfWeek: 2,
        exercises: [
          ex('Barbell Back Squat', 4, '3–5'),
          ex('Deadlift', 3, '3–5'),
          ex('Leg Press', 3, '8–10'),
          ex('Lying Leg Curl', 3, '6–10'),
          ex('Standing Calf Raise Machine', 4, '6–10'),
        ],
      },
      {
        name: 'Lean Bulk · PHUL Upper Hypertrophy',
        dayOfWeek: 4,
        exercises: [
          ex('Incline Dumbbell Press', 4, '8–12'),
          ex('Pec Deck / Chest Fly Machine', 3, '10–15'),
          ex('Seated Cable Row', 4, '8–12'),
          ex('Dumbbell Lateral Raise', 4, '12–15'),
          ex('Incline Dumbbell Curl', 3, '8–12'),
          ex('Cable Tricep Pushdown', 3, '8–12'),
        ],
      },
      {
        name: 'Lean Bulk · PHUL Lower Hypertrophy',
        dayOfWeek: 5,
        exercises: [
          ex('Front Squat', 4, '8–12'),
          ex('Romanian Deadlift', 3, '8–12'),
          ex('Walking Lunge', 3, '10–12'),
          ex('Leg Extension', 3, '10–15'),
          ex('Seated Leg Curl', 3, '10–15'),
          ex('Seated Calf Raise', 4, '10–15'),
        ],
      },
    ],
  },
  {
    id: 'lb-glutes-4',
    label: 'Glutes & legs focus ×4',
    daysPerWeek: 4,
    summary: 'Two lower days built around glutes, hamstrings and quads, with two lighter upper days.',
    tags: ['Lower-body focus', 'Balanced'],
    days: [
      {
        name: 'Lean Bulk · Glutes & Hamstrings',
        dayOfWeek: 1,
        exercises: [
          ex('Barbell Hip Thrust', 4, '8–12'),
          ex('Romanian Deadlift', 4, '8–10'),
          ex('Bulgarian Split Squat', 3, '8–12'),
          ex('Lying Leg Curl', 3, '10–12'),
          ex('Hip Abduction Machine', 3, '12–20'),
        ],
      },
      {
        name: 'Lean Bulk · Upper Light A',
        dayOfWeek: 2,
        exercises: [
          ex('Incline Dumbbell Press', 3, '8–12'),
          ex('Lat Pulldown', 3, '8–12'),
          ex('Seated Cable Row', 3, '10–12'),
          ex('Dumbbell Lateral Raise', 3, '12–15'),
          ex('Face Pull', 3, '12–15'),
        ],
      },
      {
        name: 'Lean Bulk · Quads & Glutes',
        dayOfWeek: 4,
        exercises: [
          ex('Barbell Back Squat', 4, '6–10'),
          ex('Leg Press', 3, '10–12'),
          ex('Walking Lunge', 3, '10–12'),
          ex('Leg Extension', 3, '12–15'),
          ex('Glute Kickback Machine', 3, '12–15'),
          ex('Standing Calf Raise Machine', 3, '10–15'),
        ],
      },
      {
        name: 'Lean Bulk · Upper Light B',
        dayOfWeek: 5,
        exercises: [
          ex('Shoulder Press Machine', 3, '8–12'),
          ex('Chest-Supported Row Machine', 3, '8–12'),
          ex('Chest Press Machine', 3, '10–12'),
          ex('Hammer Curl', 2, '10–12'),
          ex('Rope Tricep Pushdown', 2, '10–12'),
          ex('Cable Crunch', 3, '10–15'),
        ],
      },
    ],
  },
  {
    id: 'lb-upper-priority-4',
    label: 'Upper-body priority ×4',
    daysPerWeek: 4,
    summary: 'Three upper days and one lower. For building chest, back, shoulders and arms first.',
    tags: ['Upper-body focus', 'Aesthetics'],
    days: [
      {
        name: 'Lean Bulk · Upper-Priority Chest & Back',
        dayOfWeek: 1,
        exercises: [
          ex('Barbell Bench Press', 4, '6–10'),
          ex('Barbell Row', 4, '6–10'),
          ex('Incline Dumbbell Press', 3, '8–12'),
          ex('Lat Pulldown', 3, '8–12'),
          ex('Cable Crossover', 3, '12–15'),
        ],
      },
      {
        name: 'Lean Bulk · Upper-Priority Legs',
        dayOfWeek: 2,
        exercises: [
          ex('Barbell Back Squat', 4, '6–10'),
          ex('Romanian Deadlift', 3, '8–10'),
          ex('Leg Press', 3, '10–12'),
          ex('Seated Leg Curl', 3, '10–12'),
          ex('Standing Calf Raise Machine', 3, '10–15'),
        ],
      },
      {
        name: 'Lean Bulk · Upper-Priority Shoulders & Arms',
        dayOfWeek: 4,
        exercises: [
          ex('Overhead Press', 4, '6–10'),
          ex('Dumbbell Lateral Raise', 4, '12–15'),
          ex('Reverse Pec Deck', 3, '12–15'),
          ex('Barbell Curl', 3, '8–12'),
          ex('Close-Grip Bench Press', 3, '6–10'),
          ex('Hammer Curl', 3, '10–12'),
        ],
      },
      {
        name: 'Lean Bulk · Upper-Priority Pump',
        dayOfWeek: 6,
        exercises: [
          ex('Chest Press Machine', 3, '10–12'),
          ex('Chest-Supported Row Machine', 3, '10–12'),
          ex('Cable Lateral Raise', 3, '12–15'),
          ex('Pec Deck / Chest Fly Machine', 3, '12–15'),
          ex('Cable Bicep Curl', 3, '12–15'),
          ex('Overhead Cable Tricep Extension', 3, '12–15'),
        ],
      },
    ],
  },
  {
    id: 'lb-bro-5',
    label: 'Body-part split ×5',
    daysPerWeek: 5,
    summary: 'The classic bodybuilding week: chest, back, legs, shoulders, arms — one big day each.',
    tags: ['Intermediate', 'Aesthetics'],
    days: [
      {
        name: 'Lean Bulk · Chest Day',
        dayOfWeek: 1,
        exercises: [
          ex('Barbell Bench Press', 4, '6–10'),
          ex('Incline Dumbbell Press', 4, '8–10'),
          ex('Chest Press Machine', 3, '10–12'),
          ex('Cable Crossover', 3, '12–15'),
          ex('Chest Dip', 3, '8–12'),
        ],
      },
      {
        name: 'Lean Bulk · Back Day',
        dayOfWeek: 2,
        exercises: [
          ex('Deadlift', 3, '4–6'),
          ex('Lat Pulldown', 4, '8–12'),
          ex('Seated Cable Row', 4, '8–12'),
          ex('Dumbbell Row', 3, '8–12'),
          ex('Straight-Arm Pulldown', 3, '12–15'),
        ],
      },
      {
        name: 'Lean Bulk · Leg Day',
        dayOfWeek: 3,
        exercises: [
          ex('Barbell Back Squat', 4, '6–10'),
          ex('Leg Press', 4, '10–12'),
          ex('Romanian Deadlift', 3, '8–10'),
          ex('Leg Extension', 3, '12–15'),
          ex('Seated Leg Curl', 3, '10–12'),
          ex('Standing Calf Raise Machine', 4, '10–15'),
        ],
      },
      {
        name: 'Lean Bulk · Shoulder Day',
        dayOfWeek: 5,
        exercises: [
          ex('Overhead Press', 4, '6–10'),
          ex('Dumbbell Lateral Raise', 4, '12–15'),
          ex('Cable Lateral Raise', 3, '12–15'),
          ex('Reverse Pec Deck', 3, '12–15'),
          ex('Dumbbell Shrug', 3, '10–15'),
        ],
      },
      {
        name: 'Lean Bulk · Arm Day',
        dayOfWeek: 6,
        exercises: [
          ex('Barbell Curl', 3, '8–12'),
          ex('Close-Grip Bench Press', 3, '6–10'),
          ex('Incline Dumbbell Curl', 3, '10–12'),
          ex('Rope Tricep Pushdown', 3, '10–12'),
          ex('Hammer Curl', 3, '10–12'),
          ex('Overhead Cable Tricep Extension', 3, '10–12'),
        ],
      },
    ],
  },
  {
    id: 'lb-arnold-6',
    label: 'Arnold split ×6',
    daysPerWeek: 6,
    summary: 'Chest & back, shoulders & arms, legs — twice a week. Big volume for the upper body.',
    tags: ['Advanced', 'Aesthetics'],
    days: [
      {
        name: 'Lean Bulk · Arnold Chest & Back A',
        dayOfWeek: 1,
        exercises: [
          ex('Barbell Bench Press', 4, '6–10'),
          ex('Pull-Up', 4, '6–10'),
          ex('Incline Dumbbell Press', 3, '8–12'),
          ex('Barbell Row', 3, '8–10'),
          ex('Dumbbell Fly', 3, '10–12'),
        ],
      },
      {
        name: 'Lean Bulk · Arnold Shoulders & Arms A',
        dayOfWeek: 2,
        exercises: [
          ex('Overhead Press', 4, '6–10'),
          ex('Dumbbell Lateral Raise', 4, '12–15'),
          ex('Barbell Curl', 3, '8–12'),
          ex('Close-Grip Bench Press', 3, '6–10'),
          ex('Hammer Curl', 3, '10–12'),
        ],
      },
      {
        name: 'Lean Bulk · Arnold Legs A',
        dayOfWeek: 3,
        exercises: [
          ex('Barbell Back Squat', 4, '6–10'),
          ex('Romanian Deadlift', 3, '8–10'),
          ex('Leg Press', 3, '10–12'),
          ex('Lying Leg Curl', 3, '10–12'),
          ex('Standing Calf Raise Machine', 4, '10–15'),
        ],
      },
      {
        name: 'Lean Bulk · Arnold Chest & Back B',
        dayOfWeek: 4,
        exercises: [
          ex('Incline Dumbbell Press', 4, '8–10'),
          ex('T-Bar Row', 4, '8–10'),
          ex('Chest Press Machine', 3, '10–12'),
          ex('Lat Pulldown', 3, '10–12'),
          ex('Cable Crossover', 3, '12–15'),
        ],
      },
      {
        name: 'Lean Bulk · Arnold Shoulders & Arms B',
        dayOfWeek: 5,
        exercises: [
          ex('Arnold Press', 4, '8–12'),
          ex('Reverse Pec Deck', 3, '12–15'),
          ex('Incline Dumbbell Curl', 3, '10–12'),
          ex('Skull Crusher', 3, '8–12'),
          ex('Cable Bicep Curl', 2, '12–15'),
          ex('Rope Tricep Pushdown', 2, '12–15'),
        ],
      },
      {
        name: 'Lean Bulk · Arnold Legs B',
        dayOfWeek: 6,
        exercises: [
          ex('Front Squat', 4, '8–10'),
          ex('Barbell Hip Thrust', 3, '8–12'),
          ex('Leg Extension', 3, '12–15'),
          ex('Seated Leg Curl', 3, '10–12'),
          ex('Seated Calf Raise', 4, '12–15'),
          ex('Cable Crunch', 3, '10–15'),
        ],
      },
    ],
  },
  {
    id: 'lb-vtaper-3',
    label: 'V-Taper Aesthetics ×3',
    daysPerWeek: 3,
    summary:
      'Full body, weighted toward shoulders, lats and upper chest — the muscles that make a physique look wide and tapered.',
    tags: ['Aesthetics', 'V-taper', 'Beginner'],
    days: [
      {
        name: 'Lean Bulk · V-Taper 3 · Day A',
        dayOfWeek: 1,
        exercises: [
          ex('Incline Dumbbell Press', 3, '8–10'),
          ex('Lat Pulldown', 3, '8–12'),
          ex('Dumbbell Lateral Raise', 4, '12–15'),
          ex('Leg Press', 3, '10–12'),
          ex('Incline Dumbbell Curl', 2, '10–12'),
          ex('Overhead Cable Tricep Extension', 2, '10–12'),
        ],
      },
      {
        name: 'Lean Bulk · V-Taper 3 · Day B',
        dayOfWeek: 3,
        exercises: [
          ex('Pull-Up', 3, '6–10'),
          ex('Overhead Press', 3, '6–10'),
          ex('Chest-Supported Row Machine', 3, '8–12'),
          ex('Romanian Deadlift', 3, '8–10'),
          ex('Cable Lateral Raise', 3, '12–15'),
          ex('Hanging Leg Raise', 3, '10–15'),
        ],
      },
      {
        name: 'Lean Bulk · V-Taper 3 · Day C',
        dayOfWeek: 5,
        exercises: [
          ex('Incline Chest Press Machine', 3, '8–12'),
          ex('Close-Grip Lat Pulldown', 3, '10–12'),
          ex('Lateral Raise Machine', 3, '12–15'),
          ex('Reverse Pec Deck', 3, '12–15'),
          ex('Hack Squat Machine', 3, '8–12'),
          ex('Hammer Curl', 2, '10–12'),
          ex('Rope Tricep Pushdown', 2, '10–12'),
        ],
      },
    ],
  },
  {
    id: 'lb-vtaper-4',
    label: 'V-Taper Aesthetics ×4',
    daysPerWeek: 4,
    summary:
      'One day for back width and delts, one for upper chest and arms, two leg days that keep you in proportion.',
    tags: ['Aesthetics', 'V-taper', 'Intermediate'],
    days: [
      {
        name: 'Lean Bulk · V-Taper 4 · Width',
        dayOfWeek: 1,
        exercises: [
          ex('Pull-Up', 4, '6–10'),
          ex('Lat Pulldown', 3, '8–12'),
          ex('Straight-Arm Pulldown', 3, '12–15'),
          ex('Dumbbell Lateral Raise', 4, '12–15'),
          ex('Reverse Pec Deck', 3, '12–15'),
          ex('Barbell Curl', 3, '8–12'),
        ],
      },
      {
        name: 'Lean Bulk · V-Taper 4 · Lower',
        dayOfWeek: 2,
        exercises: [
          ex('Hack Squat Machine', 4, '8–10'),
          ex('Romanian Deadlift', 3, '8–10'),
          ex('Leg Extension', 3, '12–15'),
          ex('Lying Leg Curl', 3, '10–12'),
          ex('Standing Calf Raise Machine', 4, '10–15'),
        ],
      },
      {
        name: 'Lean Bulk · V-Taper 4 · Chest & Arms',
        dayOfWeek: 4,
        exercises: [
          ex('Incline Dumbbell Press', 4, '8–10'),
          ex('Incline Chest Press Machine', 3, '10–12'),
          ex('Low Cable Fly', 3, '12–15'),
          ex('Overhead Cable Tricep Extension', 3, '10–12'),
          ex('Incline Dumbbell Curl', 3, '10–12'),
          ex('Hammer Curl', 2, '10–12'),
        ],
      },
      {
        name: 'Lean Bulk · V-Taper 4 · Legs & Delts',
        dayOfWeek: 5,
        exercises: [
          ex('Leg Press', 4, '10–12'),
          ex('Bulgarian Split Squat', 3, '8–12'),
          ex('Seated Leg Curl', 3, '10–12'),
          ex('Cable Lateral Raise', 4, '12–15'),
          ex('Face Pull', 3, '12–15'),
          ex('Seated Calf Raise', 3, '12–15'),
          ex('Cable Crunch', 3, '10–15'),
        ],
      },
    ],
  },
  {
    id: 'lb-vtaper-5',
    label: 'V-Taper Aesthetics ×5',
    daysPerWeek: 5,
    summary:
      'The most shoulder and back volume here: side delts four times a week, lats twice, plus dedicated arm and upper-chest days.',
    tags: ['Aesthetics', 'V-taper', 'Advanced'],
    days: [
      {
        name: 'Lean Bulk · V-Taper 5 · Back Width',
        dayOfWeek: 1,
        exercises: [
          ex('Pull-Up', 4, '6–10'),
          ex('Close-Grip Lat Pulldown', 3, '8–12'),
          ex('Chest-Supported Row Machine', 3, '8–12'),
          ex('Straight-Arm Pulldown', 3, '12–15'),
          ex('Reverse Pec Deck', 3, '12–15'),
          ex('Face Pull', 2, '12–15'),
        ],
      },
      {
        name: 'Lean Bulk · V-Taper 5 · Upper Chest & Delts',
        dayOfWeek: 2,
        exercises: [
          ex('Incline Dumbbell Press', 4, '8–10'),
          ex('Incline Chest Press Machine', 3, '10–12'),
          ex('Low Cable Fly', 3, '12–15'),
          ex('Dumbbell Lateral Raise', 4, '12–15'),
          ex('Cable Lateral Raise', 3, '12–15'),
        ],
      },
      {
        name: 'Lean Bulk · V-Taper 5 · Legs',
        dayOfWeek: 3,
        exercises: [
          ex('Hack Squat Machine', 4, '8–10'),
          ex('Romanian Deadlift', 3, '8–10'),
          ex('Leg Extension', 3, '12–15'),
          ex('Lying Leg Curl', 3, '10–12'),
          ex('Standing Calf Raise Machine', 4, '10–15'),
          ex('Hanging Leg Raise', 3, '10–15'),
        ],
      },
      {
        name: 'Lean Bulk · V-Taper 5 · Arms & Delts',
        dayOfWeek: 5,
        exercises: [
          ex('Barbell Curl', 3, '8–12'),
          ex('Skull Crusher', 3, '8–12'),
          ex('Incline Dumbbell Curl', 3, '10–12'),
          ex('Overhead Cable Tricep Extension', 3, '10–12'),
          ex('Lateral Raise Machine', 4, '12–20'),
          ex('Hammer Curl', 2, '10–12'),
        ],
      },
      {
        name: 'Lean Bulk · V-Taper 5 · Upper Mix',
        dayOfWeek: 6,
        exercises: [
          ex('Lat Pulldown', 3, '8–12'),
          ex('T-Bar Row', 3, '8–10'),
          ex('Barbell Bench Press', 3, '6–10'),
          ex('Arnold Press', 3, '8–12'),
          ex('Dumbbell Lateral Raise', 3, '12–15'),
          ex('Rope Tricep Pushdown', 2, '10–12'),
          ex('Preacher Curl Machine', 2, '10–12'),
        ],
      },
    ],
  },
];

/**
 * Best aesthetics-focused program for a schedule. The V-taper programs cover
 * three to five days; six and seven days get the Arnold split, which carries
 * the most upper-body volume. Two days falls back to the three-day V-taper,
 * since no two-day program can give the delts and lats enough frequency.
 */
export function aestheticProgramFor(daysPerWeek: number): LeanBulkProgram {
  const id =
    daysPerWeek >= 6
      ? 'lb-arnold-6'
      : daysPerWeek === 5
        ? 'lb-vtaper-5'
        : daysPerWeek === 4
          ? 'lb-vtaper-4'
          : 'lb-vtaper-3';
  return LEAN_BULK_PROGRAMS.find((p) => p.id === id)!;
}

/**
 * Picks the program matching how often you train. Seven days maps to the six-day
 * program on purpose: on a lean bulk the seventh day is better spent recovering.
 * With no saved preference, four days is the sensible default.
 */
export function leanBulkProgramFor(daysPerWeek: number): LeanBulkProgram {
  const target = daysPerWeek >= 6 ? 6 : daysPerWeek >= 2 ? daysPerWeek : 4;
  return (
    LEAN_BULK_PROGRAMS.find((p) => p.daysPerWeek === target) ??
    LEAN_BULK_PROGRAMS.find((p) => p.daysPerWeek === 4)!
  );
}
