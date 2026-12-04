import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { BodyMap } from '@/components/body-map';
import { Card, Row } from '@/components/kit';
import { EXERCISE_GUIDES, MUSCLE_NAME } from '@/data/exerciseGuides';
import type { Muscle } from '@/lib/personal';
import { SPACE, useTheme } from '@/lib/theme';
import type { Exercise } from '@/lib/types';

/** Main muscles in a strong red, helpers lighter — the same reading as the rank map. */
const PRIMARY = '#F2553D';
const SECONDARY = '#F7A590';

/**
 * "How to do it" for a built-in exercise: the muscles it works lit up on the
 * body map, three steps and the cue people miss. Starts folded so it never
 * pushes the logging controls down unless you ask for it.
 */
export function ExerciseGuideCard({ exercise }: { exercise: Exercise }) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  const guide = EXERCISE_GUIDES[exercise.name];
  if (!guide) return null;

  const colours: Partial<Record<Muscle, string>> = {};
  for (const m of guide.secondary) colours[m] = SECONDARY;
  for (const m of guide.primary) colours[m] = PRIMARY;
  const names = (ms: Muscle[]) => ms.map((m) => MUSCLE_NAME[m]).join(', ');

  return (
    <Card style={{ marginTop: SPACE.lg }}>
      <Pressable onPress={() => setOpen((v) => !v)} accessibilityRole="button" accessibilityLabel={open ? 'Hide how to do it' : 'How to do it'}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Row style={{ flex: 1 }}>
            <Ionicons name="information-circle-outline" size={17} color={t.accent} />
            <Text style={{ color: t.text, fontWeight: '700', fontSize: 15, marginLeft: 6 }}>How to do it</Text>
          </Row>
          <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={t.textFaint} />
        </Row>
        <Text style={{ color: t.textDim, fontSize: 12, marginTop: 4 }} numberOfLines={open ? undefined : 1}>
          Works {names(guide.primary)}
          {guide.secondary.length ? ` · also ${names(guide.secondary)}` : ''}
        </Text>
      </Pressable>

      {open ? (
        <View style={{ marginTop: SPACE.md }}>
          <View style={{ alignItems: 'center' }}>
            <BodyMap colours={colours} width={92} gap={10} />
          </View>
          <Row style={{ justifyContent: 'center', gap: SPACE.md, marginTop: SPACE.sm }}>
            <Legend colour={PRIMARY} label="Main" />
            {guide.secondary.length ? <Legend colour={SECONDARY} label="Helps" /> : null}
          </Row>

          <View style={{ marginTop: SPACE.md, gap: SPACE.sm }}>
            {guide.steps.map((step, i) => (
              <Row key={i} style={{ alignItems: 'flex-start' }}>
                <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: t.cardAlt, alignItems: 'center', justifyContent: 'center', marginRight: SPACE.sm }}>
                  <Text style={{ color: t.accent, fontSize: 12, fontWeight: '800' }}>{i + 1}</Text>
                </View>
                <Text style={{ color: t.text, fontSize: 14, lineHeight: 20, flex: 1 }}>{step}</Text>
              </Row>
            ))}
          </View>

          <View style={{ marginTop: SPACE.md, padding: SPACE.md, borderRadius: 12, backgroundColor: t.cardAlt }}>
            <Text style={{ color: t.textDim, fontSize: 11, fontWeight: '800', letterSpacing: 0.4 }}>KEY CUE</Text>
            <Text style={{ color: t.text, fontSize: 13, lineHeight: 19, marginTop: 2 }}>{guide.tip}</Text>
          </View>
        </View>
      ) : null}
    </Card>
  );
}

function Legend({ colour, label }: { colour: string; label: string }) {
  const t = useTheme();
  return (
    <Row>
      <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colour, marginRight: 5 }} />
      <Text style={{ color: t.textDim, fontSize: 11 }}>{label}</Text>
    </Row>
  );
}
