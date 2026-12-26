import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Card, H2, Muted, Row } from './kit';
import { RADIUS, SPACE, useTheme } from '@/lib/theme';
import { defaultOil, oilLevels } from '@/lib/indianFood';
import { loadHouseholdOil, saveHouseholdOil } from '@/lib/oilPreference';
import type { OilLevel } from '@/data/indianDishes';

export function OilChoice({ level, choose, disabled }: {
  level: OilLevel; choose: (level: OilLevel) => void; disabled?: boolean;
}) {
  const t = useTheme();
  return (
    <Row style={{ gap: SPACE.sm, marginTop: SPACE.sm }}>
      {oilLevels.map(value => {
        const active = level === value;
        return (
          <Pressable key={value} accessibilityRole="radio" accessibilityState={{ checked: active }} aria-checked={active}
            accessibilityLabel={value + ' cooking fat'} disabled={disabled} onPress={() => choose(value)}
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 44, borderRadius: RADIUS.md,
              borderWidth: 1, borderColor: active ? t.accent : t.border, backgroundColor: active ? t.accent : t.cardAlt }}>
            <Text style={{ fontWeight: '700', fontSize: 14, color: active ? t.accentText : t.text }}>
              {value.charAt(0).toUpperCase() + value.slice(1)}
            </Text>
          </Pressable>
        );
      })}
    </Row>
  );
}

export function HouseholdOilCard() {
  const [level, setLevel] = useState(defaultOil);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => { void loadHouseholdOil().then(() => setLevel(defaultOil())); }, []);
  const choose = async (next: OilLevel) => {
    setBusy(true);
    setError(false);
    try { await saveHouseholdOil(next); setLevel(next); }
    catch { setError(true); }
    finally { setBusy(false); }
  };
  return (
    <Card style={{ marginBottom: SPACE.md }}>
      <H2>Household cooking fat</H2>
      <Muted>Default oil, butter or ghee for new Indian dishes. Adjust each dish during review.</Muted>
      <OilChoice level={level} choose={choose} disabled={busy} />
      {error && <Muted>Couldn’t save the change. Try again.</Muted>}
    </Card>
  );
}
