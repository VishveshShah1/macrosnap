import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { BodyMap, coloursByGroup, MUSCLE_IDLE } from '@/components/body-map';
import { RankEmblem } from '@/components/rank-emblem';
import { MUSCLE_LABEL } from '@/lib/exercises';
import { MUSCLE_NAME } from '@/data/exerciseGuides';
import { formatSets, TARGET_MUSCLES, VOLUME_COLOUR, VOLUME_TARGET, volumeStatus, type MuscleSets } from '@/lib/muscleVolume';
import type { Muscle } from '@/lib/personal';
import { RADIUS, SPACE, useTheme } from '@/lib/theme';
import { levelFor, TIER_COLOUR, TIERS, type BodyPart, type MuscleLoad, type PartRank, type Tier } from '@/lib/workout';

type Mode = 'rank' | 'recovery' | 'volume';

const RECOVERY = { sore: '#FF3B5C', recovering: '#FF8A3D', almost: '#FFD23F', ready: '#3DDC97' };

function recoveryColour(l: MuscleLoad | undefined): string | undefined {
  if (!l?.lastTrained) return undefined;
  if (l.recovery >= 1) return RECOVERY.ready;
  if (l.recovery > 0.66) return RECOVERY.almost;
  if (l.recovery > 0.33) return RECOVERY.recovering;
  return RECOVERY.sore;
}

/** Overall body rank: the average of the ranked groups, with I/II/III inside a tier. */
export function overallRank(ranks: PartRank[]): { tier: Tier; division: string } | null {
  const ranked = ranks.filter((r) => r.tier);
  if (!ranked.length) return null;
  const score = ranked.reduce((s, r) => s + TIERS.indexOf(r.tier as Tier) + r.progress, 0) / ranked.length;
  const tier = TIERS[Math.min(TIERS.length - 1, Math.floor(score))];
  const frac = score - Math.floor(score);
  return { tier, division: frac < 0.34 ? 'I' : frac < 0.67 ? 'II' : 'III' };
}

/** Level badge for the middle of the body panel: level number inside a ring that fills towards the next level. */
function LevelRing({ xp, size = 58 }: { xp: number; size?: number }) {
  const t = useTheme();
  const { level, into, span } = levelFor(xp);
  const r = size / 2 - 3;
  const length = 2 * Math.PI * r;
  const progress = span ? Math.min(1, into / span) : 0;
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: t.isDark ? '#0F1116' : '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={t.isDark ? '#262A33' : '#E2E6EC'} strokeWidth={4} fill="none" />
        {progress > 0 ? (
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={t.accent} strokeWidth={4} fill="none" strokeLinecap="round" strokeDasharray={`${length * progress} ${length}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
        ) : null}
      </Svg>
      <Text style={{ color: t.textDim, fontSize: 8, fontWeight: '800', letterSpacing: 1 }}>LEVEL</Text>
      <Text style={{ color: t.text, fontSize: 20, fontWeight: '900', marginTop: -3 }}>{level}</Text>
    </View>
  );
}

/**
 * Liftoff-style body panel: the overall rank and its emblem sitting between
 * the two figures' heads, your level in the middle, and the anatomy map
 * coloured by rank, recovery (red → green over 72 h) or this week's volume.
 */
export function BodyPanel({ loads, ranks, xp = 0, muscleSets = {} }: { loads: MuscleLoad[]; ranks: PartRank[]; xp?: number; muscleSets?: MuscleSets }) {
  const t = useTheme();
  const [mode, setMode] = useState<Mode>('rank');
  const [width, setWidth] = useState(0);
  const byPart = new Map(loads.map((l) => [l.part, l]));
  // Two figures side by side, as big as the card allows; the emblem fits between their heads.
  const gap = 8;
  const figure = width ? Math.min(175, Math.floor((width - gap) / 2)) : 140;
  const figureHeight = figure * 2.2;
  const emblem = Math.round(figure * 0.86);
  const emblemHeight = emblem * 0.7;

  const groupColours: Partial<Record<string, string>> = {};
  if (mode === 'rank') for (const r of ranks) if (r.tier) groupColours[r.part] = TIER_COLOUR[r.tier];
  if (mode === 'recovery') for (const l of loads) groupColours[l.part] = recoveryColour(l);
  // Volume colours each muscle by its own weekly sets, not its group's.
  const muscleColours: Partial<Record<Muscle, string>> = {};
  if (mode === 'volume') {
    for (const [m, n] of Object.entries(muscleSets) as [Muscle, number][]) {
      const status = volumeStatus(n);
      if (status !== 'none') muscleColours[m] = VOLUME_COLOUR[status];
    }
  }
  const overall = overallRank(ranks);
  // Groups with no load entry haven't been trained recently, so they count as ready.
  const ready = (['chest', 'back', 'shoulders', 'arms', 'legs'] as BodyPart[]).filter((p) => {
    const l = byPart.get(p);
    return !l || !l.lastTrained || l.recovery >= 1;
  });
  const sore = loads.filter((l) => l.lastTrained && l.recovery < 1).map((l) => l.part);
  const has = (p: BodyPart) => ready.includes(p);
  const suggestion = has('chest') && has('shoulders') ? 'Push' : has('back') ? 'Pull' : has('legs') ? 'Legs' : has('arms') ? 'Arms' : 'Rest or cardio';

  return (
    <View>
      <View style={{ flexDirection: 'row', backgroundColor: t.cardAlt, borderRadius: 14, padding: 4, borderWidth: 1, borderColor: t.border }}>
        {(['rank', 'recovery', 'volume'] as Mode[]).map((m) => (
          <Pressable key={m} onPress={() => setMode(m)} style={{ flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center', backgroundColor: mode === m ? (t.isDark ? '#fff' : '#0F172A') : 'transparent' }}>
            <Text style={{ color: mode === m ? (t.isDark ? '#000' : '#fff') : t.textDim, fontWeight: '800', fontSize: 13 }}>{m === 'rank' ? 'Rank' : m === 'recovery' ? 'Recovery' : 'Volume'}</Text>
          </Pressable>
        ))}
      </View>

      {mode === 'rank' ? (
        <View style={{ alignItems: 'center', marginTop: SPACE.md, marginBottom: emblemHeight * 0.42 }}>
          <Text style={{ color: t.text, fontSize: 19, fontWeight: '900', letterSpacing: 0.6 }}>OVERALL BODY RANK</Text>
          <Text style={{ color: overall ? TIER_COLOUR[overall.tier] : t.textFaint, fontSize: 24, fontWeight: '900', letterSpacing: 1, marginTop: 1 }}>
            {overall ? `${overall.tier.toUpperCase()} ${overall.division}` : 'UNRANKED'}
          </Text>
        </View>
      ) : null}

      <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ marginTop: mode === 'rank' ? 0 : SPACE.md }}>
        <BodyMap colours={mode === 'volume' ? muscleColours : coloursByGroup(groupColours)} width={figure} gap={gap} />
        {mode === 'rank' ? (
          <>
            <View pointerEvents="none" style={{ position: 'absolute', top: -emblemHeight * 0.42, left: 0, right: 0, alignItems: 'center' }}>
              <RankEmblem colour={overall ? TIER_COLOUR[overall.tier] : '#6B7280'} level={overall ? TIERS.indexOf(overall.tier) : 0} muted={!overall} size={emblem} />
            </View>
            <View pointerEvents="none" style={{ position: 'absolute', top: figureHeight * 0.3 - 29, left: 0, right: 0, alignItems: 'center' }}>
              <LevelRing xp={xp} />
            </View>
          </>
        ) : null}
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, marginTop: SPACE.sm }}>
        {(mode === 'rank'
          ? [['Unranked', MUSCLE_IDLE], ...TIERS.slice(0, 5).map((tier) => [tier, TIER_COLOUR[tier]])]
          : mode === 'recovery'
            ? [['Sore', RECOVERY.sore], ['Recovering', RECOVERY.recovering], ['Almost', RECOVERY.almost], ['Ready', RECOVERY.ready]]
            : [['None', MUSCLE_IDLE], ['1–4 sets', VOLUME_COLOUR.low], ['5–9', VOLUME_COLOUR.under], ['10–20 on target', VOLUME_COLOUR.on], ['20+', VOLUME_COLOUR.over]]
        ).map(([label, colour]) => (
          <View key={label} style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colour, marginRight: 5 }} />
            <Text style={{ color: t.textDim, fontSize: 11 }}>{label}</Text>
          </View>
        ))}
      </View>

      {mode === 'recovery' ? (
        <View style={{ marginTop: SPACE.md, padding: SPACE.md, borderRadius: RADIUS.md, backgroundColor: t.cardAlt, borderWidth: 1, borderColor: t.border }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: t.text, fontWeight: '800' }}>Ready to train</Text>
            <Text style={{ color: RECOVERY.ready, fontWeight: '800' }}>{suggestion}</Text>
          </View>
          <Text style={{ color: t.textDim, fontSize: 12, marginTop: 4, lineHeight: 17 }}>
            {ready.length ? `${ready.map((p) => MUSCLE_LABEL[p]).join(', ')} ${ready.length === 1 ? 'is' : 'are'} recovered.` : 'Everything is still recovering.'}
            {sore.length ? ` ${sore.map((p) => `${MUSCLE_LABEL[p]} ${Math.round((byPart.get(p)?.recovery ?? 0) * 100)}%`).join(', ')}.` : ''}
          </Text>
        </View>
      ) : null}
      {mode === 'volume' ? <VolumeList sets={muscleSets} /> : null}
    </View>
  );
}

/** Weekly sets for each main muscle against the 10–20 target, as bars with the target band marked. */
function VolumeList({ sets }: { sets: MuscleSets }) {
  const t = useTheme();
  const SCALE = 25; // the bar spans 0–25 sets
  const onTarget = TARGET_MUSCLES.filter((m) => volumeStatus(sets[m] ?? 0) === 'on').length;
  return (
    <View style={{ marginTop: SPACE.md, padding: SPACE.md, borderRadius: RADIUS.md, backgroundColor: t.cardAlt, borderWidth: 1, borderColor: t.border }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <Text style={{ color: t.text, fontWeight: '800' }}>Sets per muscle, last 7 days</Text>
        <Text style={{ color: onTarget === TARGET_MUSCLES.length ? VOLUME_COLOUR.on : t.textDim, fontWeight: '800', fontSize: 12 }}>
          {onTarget}/{TARGET_MUSCLES.length} on target
        </Text>
      </View>
      {TARGET_MUSCLES.map((m) => {
        const n = sets[m] ?? 0;
        const status = volumeStatus(n);
        const colour = status === 'none' ? t.textFaint : VOLUME_COLOUR[status];
        const note = status === 'on' ? 'on target' : status === 'over' ? 'a lot' : `${formatSets(VOLUME_TARGET.low - n)} to go`;
        return (
          <View key={m} style={{ marginTop: 10 }} accessibilityLabel={`${MUSCLE_NAME[m]}: ${formatSets(n)} sets, ${note}`}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: t.text, fontSize: 13, fontWeight: '600' }}>{MUSCLE_NAME[m]}</Text>
              <Text style={{ color: t.textDim, fontSize: 12 }}>
                <Text style={{ color: t.text, fontWeight: '800' }}>{formatSets(n)}</Text> sets · <Text style={{ color: colour, fontWeight: '700' }}>{note}</Text>
              </Text>
            </View>
            <View style={{ height: 8, borderRadius: 4, backgroundColor: t.isDark ? '#1C2029' : '#E2E6EC', marginTop: 5, overflow: 'hidden' }}>
              {/* The 10–20 band, so the target is visible even before you reach it. */}
              <View
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: `${(VOLUME_TARGET.low / SCALE) * 100}%`,
                  width: `${((VOLUME_TARGET.high - VOLUME_TARGET.low) / SCALE) * 100}%`,
                  backgroundColor: `${VOLUME_COLOUR.on}33`,
                }}
              />
              <View style={{ height: '100%', width: `${Math.min(100, (n / SCALE) * 100)}%`, borderRadius: 4, backgroundColor: colour }} />
            </View>
          </View>
        );
      })}
      <Text style={{ color: t.textFaint, fontSize: 11, marginTop: SPACE.md, lineHeight: 16 }}>
        A working set counts 1 for the muscles an exercise mainly works and ½ for the ones that help. About 10–20 a week per muscle is the range most growth research supports.
      </Text>
    </View>
  );
}
