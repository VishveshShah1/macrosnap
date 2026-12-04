import Ionicons from '@expo/vector-icons/Ionicons';
import type { Equipment, MuscleGroup } from './exercises';

type IconName = keyof typeof Ionicons.glyphMap;

/**
 * Visual identity for an exercise without shipping photographs.
 *
 * Two dimensions are encoded so rows are distinguishable at a glance: the icon
 * says what kind of equipment it is, the colour says which muscle group. Stock
 * photos were rejected deliberately — licensing aside, a generic "leg press"
 * image rarely matches the machine actually in front of you, which is the whole
 * reason for wanting a picture. Users photograph their own instead.
 */
const EQUIPMENT_ICON: Record<Equipment, IconName> = {
  machine: 'cog',
  cable: 'git-network',
  barbell: 'barbell',
  dumbbell: 'fitness',
  smith: 'reorder-four',
  bodyweight: 'body',
};

const MUSCLE_COLOR: Record<MuscleGroup, string> = {
  chest: '#F43F5E',
  back: '#3B82F6',
  shoulders: '#F59E0B',
  legs: '#10B981',
  arms: '#8B5CF6',
  core: '#EC4899',
  cardio: '#06B6D4',
};

export function iconFor(equipment: string): IconName {
  return EQUIPMENT_ICON[equipment as Equipment] ?? 'ellipse';
}

export function colorFor(muscleGroup: string): string {
  return MUSCLE_COLOR[muscleGroup as MuscleGroup] ?? '#98A2B3';
}
