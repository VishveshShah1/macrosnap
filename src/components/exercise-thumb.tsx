import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Ionicons from '@expo/vector-icons/Ionicons';

import { colorFor, iconFor } from '@/lib/exerciseIcon';
import { RADIUS, useTheme } from '@/lib/theme';
import type { Exercise } from '@/lib/types';

/**
 * Shows the photo the user took of this machine, falling back to an
 * equipment icon tinted by muscle group. The fallback is not a placeholder —
 * it is a perfectly good identifier on its own, so nothing looks broken before
 * any photos exist.
 */
export function ExerciseThumb({
  exercise,
  size = 42,
}: {
  exercise: Pick<Exercise, 'equipment' | 'muscleGroup' | 'photoUri'>;
  size?: number;
}) {
  const t = useTheme();
  const tint = colorFor(exercise.muscleGroup);

  if (exercise.photoUri) {
    return (
      <Image
        source={{ uri: exercise.photoUri }}
        style={{ width: size, height: size, borderRadius: RADIUS.sm, backgroundColor: t.cardAlt }}
        contentFit="cover"
        transition={120}
      />
    );
  }

  return (
    <View
      style={[
        styles.fallback,
        {
          width: size,
          height: size,
          borderRadius: RADIUS.sm,
          backgroundColor: `${tint}1F`,
          borderColor: `${tint}55`,
        },
      ]}>
      <Ionicons name={iconFor(exercise.equipment)} size={Math.round(size * 0.45)} color={tint} />
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});
