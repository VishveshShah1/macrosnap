export type MuscleGroup = 'chest' | 'back' | 'shoulders' | 'legs' | 'arms' | 'core' | 'cardio';
export type Equipment = 'machine' | 'cable' | 'barbell' | 'dumbbell' | 'smith' | 'bodyweight';

/**
 * How a set is measured:
 *  - weight:     load × reps (the default; plain bodyweight moves like sit-ups too)
 *  - bodyweight: your body weight plus any added weight × reps (pull-ups, dips, push-ups)
 *  - assisted:   your body weight minus the machine's assist × reps
 *  - timed:      seconds held, with optional added weight (planks, dead hangs)
 */
export type ExerciseKind = 'weight' | 'bodyweight' | 'assisted' | 'timed';

export interface SeedExercise {
  name: string;
  muscleGroup: MuscleGroup;
  equipment: Equipment;
  kind?: ExerciseKind;
}

export const KIND_LABEL: Record<ExerciseKind, string> = {
  weight: 'Weight & reps',
  bodyweight: 'Bodyweight + added',
  assisted: 'Assisted',
  timed: 'Timed hold',
};

/**
 * Share of your body weight a bodyweight move actually lifts. Pull-ups, chin-ups
 * and dips move essentially all of it (strength standards count body weight plus
 * added weight for them); a push-up holds about 64% on the hands (Ebben et al.
 * 2011, J Strength Cond Res). Custom bodyweight exercises count all of it.
 */
const BODYWEIGHT_SHARE: Record<string, number> = {
  'Push-Up': 0.64,
};

export function bodyweightShare(name: string): number {
  return BODYWEIGHT_SHARE[name] ?? 1;
}

export const MUSCLE_LABEL: Record<MuscleGroup, string> = {
  chest: 'Chest',
  back: 'Back',
  shoulders: 'Shoulders',
  legs: 'Legs',
  arms: 'Arms',
  core: 'Core',
  cardio: 'Cardio',
};

export const EQUIPMENT_LABEL: Record<Equipment, string> = {
  machine: 'Machine',
  cable: 'Cable',
  barbell: 'Barbell',
  dumbbell: 'Dumbbell',
  smith: 'Smith',
  bodyweight: 'Bodyweight',
};

/**
 * Ships with the plate-loaded and selectorised machines found in a typical
 * commercial gym, plus the free-weight and cable movements people pair with
 * them. Anything missing can be added as a custom exercise from the app.
 */
export const SEED_EXERCISES: SeedExercise[] = [
  // Chest
  { name: 'Chest Press Machine', muscleGroup: 'chest', equipment: 'machine' },
  { name: 'Incline Chest Press Machine', muscleGroup: 'chest', equipment: 'machine' },
  { name: 'Decline Chest Press Machine', muscleGroup: 'chest', equipment: 'machine' },
  { name: 'Pec Deck / Chest Fly Machine', muscleGroup: 'chest', equipment: 'machine' },
  { name: 'Cable Crossover', muscleGroup: 'chest', equipment: 'cable' },
  { name: 'Low Cable Fly', muscleGroup: 'chest', equipment: 'cable' },
  { name: 'Barbell Bench Press', muscleGroup: 'chest', equipment: 'barbell' },
  { name: 'Incline Barbell Bench Press', muscleGroup: 'chest', equipment: 'barbell' },
  { name: 'Dumbbell Bench Press', muscleGroup: 'chest', equipment: 'dumbbell' },
  { name: 'Incline Dumbbell Press', muscleGroup: 'chest', equipment: 'dumbbell' },
  { name: 'Dumbbell Fly', muscleGroup: 'chest', equipment: 'dumbbell' },
  { name: 'Smith Machine Bench Press', muscleGroup: 'chest', equipment: 'smith' },
  { name: 'Push-Up', muscleGroup: 'chest', equipment: 'bodyweight', kind: 'bodyweight' },
  { name: 'Chest Dip', muscleGroup: 'chest', equipment: 'bodyweight', kind: 'bodyweight' },
  { name: 'Assisted Dip Machine', muscleGroup: 'chest', equipment: 'machine', kind: 'assisted' },

  // Back
  { name: 'Lat Pulldown', muscleGroup: 'back', equipment: 'machine' },
  { name: 'Close-Grip Lat Pulldown', muscleGroup: 'back', equipment: 'machine' },
  { name: 'Seated Cable Row', muscleGroup: 'back', equipment: 'cable' },
  { name: 'Seated Row Machine', muscleGroup: 'back', equipment: 'machine' },
  { name: 'Chest-Supported Row Machine', muscleGroup: 'back', equipment: 'machine' },
  { name: 'T-Bar Row', muscleGroup: 'back', equipment: 'barbell' },
  { name: 'Assisted Pull-Up Machine', muscleGroup: 'back', equipment: 'machine', kind: 'assisted' },
  { name: 'Straight-Arm Pulldown', muscleGroup: 'back', equipment: 'cable' },
  { name: 'Barbell Row', muscleGroup: 'back', equipment: 'barbell' },
  { name: 'Dumbbell Row', muscleGroup: 'back', equipment: 'dumbbell' },
  { name: 'Deadlift', muscleGroup: 'back', equipment: 'barbell' },
  { name: 'Rack Pull', muscleGroup: 'back', equipment: 'barbell' },
  { name: 'Back Extension', muscleGroup: 'back', equipment: 'bodyweight' },
  { name: 'Pull-Up', muscleGroup: 'back', equipment: 'bodyweight', kind: 'bodyweight' },
  { name: 'Chin-Up', muscleGroup: 'back', equipment: 'bodyweight', kind: 'bodyweight' },
  { name: 'Shrug Machine', muscleGroup: 'back', equipment: 'machine' },
  { name: 'Dumbbell Shrug', muscleGroup: 'back', equipment: 'dumbbell' },
  { name: 'Dead Hang', muscleGroup: 'back', equipment: 'bodyweight', kind: 'timed' },

  // Shoulders
  { name: 'Shoulder Press Machine', muscleGroup: 'shoulders', equipment: 'machine' },
  { name: 'Lateral Raise Machine', muscleGroup: 'shoulders', equipment: 'machine' },
  { name: 'Reverse Pec Deck', muscleGroup: 'shoulders', equipment: 'machine' },
  { name: 'Overhead Press', muscleGroup: 'shoulders', equipment: 'barbell' },
  { name: 'Dumbbell Shoulder Press', muscleGroup: 'shoulders', equipment: 'dumbbell' },
  { name: 'Arnold Press', muscleGroup: 'shoulders', equipment: 'dumbbell' },
  { name: 'Dumbbell Lateral Raise', muscleGroup: 'shoulders', equipment: 'dumbbell' },
  { name: 'Cable Lateral Raise', muscleGroup: 'shoulders', equipment: 'cable' },
  { name: 'Face Pull', muscleGroup: 'shoulders', equipment: 'cable' },
  { name: 'Front Raise', muscleGroup: 'shoulders', equipment: 'dumbbell' },
  { name: 'Upright Row', muscleGroup: 'shoulders', equipment: 'cable' },

  // Legs
  { name: 'Leg Press', muscleGroup: 'legs', equipment: 'machine' },
  { name: 'Hack Squat Machine', muscleGroup: 'legs', equipment: 'machine' },
  { name: 'Leg Extension', muscleGroup: 'legs', equipment: 'machine' },
  { name: 'Seated Leg Curl', muscleGroup: 'legs', equipment: 'machine' },
  { name: 'Lying Leg Curl', muscleGroup: 'legs', equipment: 'machine' },
  { name: 'Standing Calf Raise Machine', muscleGroup: 'legs', equipment: 'machine' },
  { name: 'Seated Calf Raise', muscleGroup: 'legs', equipment: 'machine' },
  { name: 'Hip Abduction Machine', muscleGroup: 'legs', equipment: 'machine' },
  { name: 'Hip Adduction Machine', muscleGroup: 'legs', equipment: 'machine' },
  { name: 'Glute Kickback Machine', muscleGroup: 'legs', equipment: 'machine' },
  { name: 'Hip Thrust Machine', muscleGroup: 'legs', equipment: 'machine' },
  { name: 'Barbell Back Squat', muscleGroup: 'legs', equipment: 'barbell' },
  { name: 'Front Squat', muscleGroup: 'legs', equipment: 'barbell' },
  { name: 'Romanian Deadlift', muscleGroup: 'legs', equipment: 'barbell' },
  { name: 'Barbell Hip Thrust', muscleGroup: 'legs', equipment: 'barbell' },
  { name: 'Smith Machine Squat', muscleGroup: 'legs', equipment: 'smith' },
  { name: 'Bulgarian Split Squat', muscleGroup: 'legs', equipment: 'dumbbell' },
  { name: 'Walking Lunge', muscleGroup: 'legs', equipment: 'dumbbell' },
  { name: 'Goblet Squat', muscleGroup: 'legs', equipment: 'dumbbell' },
  { name: 'Bodyweight Squat', muscleGroup: 'legs', equipment: 'bodyweight' },
  { name: 'Wall Sit', muscleGroup: 'legs', equipment: 'bodyweight', kind: 'timed' },

  // Arms
  { name: 'Bicep Curl Machine', muscleGroup: 'arms', equipment: 'machine' },
  { name: 'Preacher Curl Machine', muscleGroup: 'arms', equipment: 'machine' },
  { name: 'Tricep Extension Machine', muscleGroup: 'arms', equipment: 'machine' },
  { name: 'Tricep Dip Machine', muscleGroup: 'arms', equipment: 'machine' },
  { name: 'Cable Bicep Curl', muscleGroup: 'arms', equipment: 'cable' },
  { name: 'Cable Tricep Pushdown', muscleGroup: 'arms', equipment: 'cable' },
  { name: 'Rope Tricep Pushdown', muscleGroup: 'arms', equipment: 'cable' },
  { name: 'Overhead Cable Tricep Extension', muscleGroup: 'arms', equipment: 'cable' },
  { name: 'Barbell Curl', muscleGroup: 'arms', equipment: 'barbell' },
  { name: 'EZ-Bar Preacher Curl', muscleGroup: 'arms', equipment: 'barbell' },
  { name: 'Close-Grip Bench Press', muscleGroup: 'arms', equipment: 'barbell' },
  { name: 'Dumbbell Bicep Curl', muscleGroup: 'arms', equipment: 'dumbbell' },
  { name: 'Hammer Curl', muscleGroup: 'arms', equipment: 'dumbbell' },
  { name: 'Incline Dumbbell Curl', muscleGroup: 'arms', equipment: 'dumbbell' },
  { name: 'Skull Crusher', muscleGroup: 'arms', equipment: 'dumbbell' },
  { name: 'Tricep Kickback', muscleGroup: 'arms', equipment: 'dumbbell' },
  { name: 'Wrist Curl', muscleGroup: 'arms', equipment: 'dumbbell' },
  { name: 'Tricep Dip', muscleGroup: 'arms', equipment: 'bodyweight', kind: 'bodyweight' },

  // Core
  { name: 'Ab Crunch Machine', muscleGroup: 'core', equipment: 'machine' },
  { name: 'Torso Rotation Machine', muscleGroup: 'core', equipment: 'machine' },
  { name: 'Cable Crunch', muscleGroup: 'core', equipment: 'cable' },
  { name: 'Cable Woodchop', muscleGroup: 'core', equipment: 'cable' },
  { name: 'Hanging Leg Raise', muscleGroup: 'core', equipment: 'bodyweight' },
  { name: 'Captain’s Chair Knee Raise', muscleGroup: 'core', equipment: 'bodyweight' },
  { name: 'Plank', muscleGroup: 'core', equipment: 'bodyweight', kind: 'timed' },
  { name: 'Russian Twist', muscleGroup: 'core', equipment: 'bodyweight' },
  { name: 'Sit-Up', muscleGroup: 'core', equipment: 'bodyweight' },
  { name: 'Ab Wheel Rollout', muscleGroup: 'core', equipment: 'bodyweight' },
  { name: 'Side Plank', muscleGroup: 'core', equipment: 'bodyweight', kind: 'timed' },
  { name: 'Hollow Body Hold', muscleGroup: 'core', equipment: 'bodyweight', kind: 'timed' },

  // Cardio
  { name: 'Treadmill', muscleGroup: 'cardio', equipment: 'machine' },
  { name: 'Stationary Bike', muscleGroup: 'cardio', equipment: 'machine' },
  { name: 'Elliptical', muscleGroup: 'cardio', equipment: 'machine' },
  { name: 'Rowing Machine', muscleGroup: 'cardio', equipment: 'machine' },
  { name: 'Stair Climber', muscleGroup: 'cardio', equipment: 'machine' },
  { name: 'Assault Bike', muscleGroup: 'cardio', equipment: 'machine' },
];
