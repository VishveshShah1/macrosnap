import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { getTrainingDaysInRange } from '@/lib/db';
import { dayKey } from '@/lib/day';
import { MACRO, RADIUS, SPACE, useTheme } from '@/lib/theme';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/**
 * A month view for jumping to any day. Days with a workout are coloured
 * (strength in the accent, cardio-only in blue); rest days stay plain.
 */
export function WorkoutCalendar({
  visible,
  selected,
  onPick,
  onClose,
}: {
  visible: boolean;
  selected: string;
  onPick: (day: string) => void;
  onClose: () => void;
}) {
  const t = useTheme();
  const [month, setMonth] = useState(() => selected.slice(0, 7));
  const [trained, setTrained] = useState<Record<string, { strength: boolean; cardio: boolean }>>({});
  const today = dayKey();

  // Opening the calendar always starts on the month you are looking at.
  useEffect(() => {
    if (visible) setMonth(selected.slice(0, 7));
  }, [visible, selected]);

  const [y, m] = month.split('-').map(Number);
  const first = new Date(y, m - 1, 1);
  const daysInMonth = new Date(y, m, 0).getDate();
  const lead = (first.getDay() + 6) % 7; // Monday-first grid
  const key = (d: number) => dayKey(new Date(y, m - 1, d));

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    getTrainingDaysInRange(key(1), key(daysInMonth)).then((r) => {
      if (!cancelled) setTrained(r);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, month]);

  const shift = (delta: number) => {
    const d = new Date(y, m - 1 + delta, 1);
    setMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };
  const atCurrentMonth = month >= today.slice(0, 7);
  const count = Object.values(trained).filter((x) => x.strength || x.cardio).length;

  const cells: (number | null)[] = [...Array(lead).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: t.overlay }]} onPress={onClose} />
      <View style={styles.center} pointerEvents="box-none">
        <View style={[styles.sheet, { backgroundColor: t.surface, borderColor: t.border, borderTopColor: t.highlight }]}>
          <View style={styles.header}>
            <Pressable onPress={() => shift(-1)} hitSlop={10} accessibilityLabel="Previous month">
              <Ionicons name="chevron-back" size={20} color={t.text} />
            </Pressable>
            <View style={{ alignItems: 'center' }}>
              <Text style={{ color: t.text, fontSize: 17, fontWeight: '800' }}>
                {first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
              </Text>
              <Text style={{ color: t.textDim, fontSize: 12, marginTop: 2 }}>
                {count} workout day{count === 1 ? '' : 's'}
              </Text>
            </View>
            <Pressable onPress={() => shift(1)} hitSlop={10} disabled={atCurrentMonth} accessibilityLabel="Next month">
              <Ionicons name="chevron-forward" size={20} color={atCurrentMonth ? t.textFaint : t.text} />
            </Pressable>
          </View>

          <View style={styles.row}>
            {WEEKDAYS.map((w) => (
              <Text key={w} style={[styles.weekday, { color: t.textFaint }]}>
                {w}
              </Text>
            ))}
          </View>

          {Array.from({ length: cells.length / 7 }, (_, r) => (
            <View key={r} style={styles.row}>
              {cells.slice(r * 7, r * 7 + 7).map((d, i) => {
                if (d === null) return <View key={i} style={styles.cell} />;
                const k = key(d);
                const info = trained[k];
                const future = k > today;
                const isSel = k === selected;
                const isToday = k === today;
                const fill = info?.strength ? t.accent : info?.cardio ? MACRO.carbs : 'transparent';
                return (
                  <Pressable
                    key={i}
                    disabled={future}
                    onPress={() => {
                      onPick(k);
                      onClose();
                    }}
                    accessibilityLabel={`${k}${info ? ' workout' : ''}`}
                    style={styles.cell}>
                    <View
                      style={[
                        styles.dayDot,
                        {
                          backgroundColor: fill,
                          borderColor: isSel ? t.text : isToday ? t.accent : 'transparent',
                          borderWidth: isSel || isToday ? 2 : 0,
                          opacity: future ? 0.3 : 1,
                        },
                      ]}>
                      <Text
                        style={{
                          color: info?.strength ? t.accentText : info?.cardio ? '#fff' : t.text,
                          fontWeight: info || isSel ? '800' : '500',
                          fontSize: 14,
                        }}>
                        {d}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ))}

          <View style={styles.legend}>
            <Legend color={t.accent} label="Lifting" />
            <Legend color={MACRO.carbs} label="Cardio only" />
            <Legend color={t.cardAlt} label="Rest" border={t.border} />
          </View>
          <Pressable
            onPress={() => {
              onPick(today);
              onClose();
            }}
            style={[styles.todayBtn, { backgroundColor: t.cardAlt, borderColor: t.border }]}>
            <Text style={{ color: t.text, fontWeight: '700' }}>Go to today</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

function Legend({ color, label, border }: { color: string; label: string; border?: string }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: color, borderWidth: border ? 1 : 0, borderColor: border }} />
      <Text style={{ color: t.textDim, fontSize: 12, marginLeft: 6 }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', padding: SPACE.lg },
  sheet: { borderRadius: RADIUS.xl, borderWidth: 1, padding: SPACE.lg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACE.md },
  row: { flexDirection: 'row' },
  weekday: { flex: 1, textAlign: 'center', fontSize: 11, fontWeight: '700', marginBottom: 6 },
  cell: { flex: 1, aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  dayDot: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  legend: { flexDirection: 'row', justifyContent: 'space-around', marginTop: SPACE.md },
  todayBtn: { marginTop: SPACE.md, height: 44, borderRadius: RADIUS.lg, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
