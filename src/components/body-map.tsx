import { View } from 'react-native';
import Svg, { Defs, G, Path, RadialGradient, Stop } from 'react-native-svg';

import { BACK, BACK_DETAILS, BACK_FIBRES, BACK_PATCHES, EARS, FRONT, FRONT_DETAILS, FRONT_FIBRES, HAIR_BACK, HAIR_FRONT, HEAD, SILHOUETTE } from '@/components/body-art';
import type { Muscle } from '@/lib/personal';
import { useTheme } from '@/lib/theme';

/** Lighter (amount > 0) or darker (amount < 0) version of a hex colour. */
export function shade(hex: string, amount: number): string {
  const n = parseInt(hex.replace('#', ''), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(amount > 0 ? v + (255 - v) * amount : v * (1 + amount))));
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => ch(v).toString(16).padStart(2, '0')).join('')}`;
}

/** Colour of a muscle with nothing to show (also used for legend dots). */
export const MUSCLE_IDLE = '#CDD2D9';

/**
 * Anatomy-chart figure: a light body with white seams between the muscles and
 * white fibre lines over them. Coloured muscles get a soft radial shade, light
 * in the middle and deeper at the edges, so they read as rounded.
 */
function Figure({ side, colours, width, onPress }: { side: 'front' | 'back'; colours: Partial<Record<Muscle, string>>; width: number; onPress?: (m: Muscle) => void }) {
  const t = useTheme();
  const skin = t.isDark ? '#ECEEF1' : '#E6E9ED';
  const idle = MUSCLE_IDLE;
  const seam = '#FFFFFF';
  const hair = t.isDark ? '#B7BCC4' : '#BFC4CC';
  const detail = '#C3C8D0';
  const shapes = side === 'front' ? FRONT : BACK;
  const fibres = side === 'front' ? FRONT_FIBRES : BACK_FIBRES;
  const details = side === 'front' ? FRONT_DETAILS : BACK_DETAILS;
  const used = [...new Set(Object.values(colours).filter(Boolean) as string[])];
  const gid = (c: string) => `bm${side}${c.replace('#', '')}`;

  const half = (
    <>
      <Path d={SILHOUETTE} fill={skin} stroke={t.isDark ? 'none' : '#D5DAE1'} strokeWidth={1} />
      {details.map((d) => (
        <Path key={d} d={d} fill="none" stroke={detail} strokeWidth={0.9} strokeLinecap="round" />
      ))}
      {shapes.map(([m, d], i) => (
        <Path
          key={i}
          d={d}
          fill={colours[m] ? `url(#${gid(colours[m] as string)})` : idle}
          stroke={seam}
          strokeWidth={2}
          strokeLinejoin="round"
          onPress={onPress ? () => onPress(m) : undefined}
        />
      ))}
      {side === 'back' ? BACK_PATCHES.map((d) => <Path key={d} d={d} fill={skin} stroke={seam} strokeWidth={1.4} />) : null}
      {fibres.map((d) => (
        <Path key={d} d={d} fill="none" stroke="#FFFFFF" strokeOpacity={0.75} strokeWidth={1.1} strokeLinecap="round" />
      ))}
    </>
  );

  return (
    <Svg width={width} height={width * 2.2} viewBox="0 0 200 440">
      <Defs>
        {used.map((c) => (
          <RadialGradient key={c} id={gid(c)} cx="45%" cy="38%" r="75%">
            <Stop offset="0" stopColor={shade(c, 0.38)} />
            <Stop offset="0.6" stopColor={c} />
            <Stop offset="1" stopColor={shade(c, -0.16)} />
          </RadialGradient>
        ))}
      </Defs>
      <G>{half}</G>
      <G transform="translate(200,0) scale(-1,1)">{half}</G>
      {EARS.map((d) => (
        <Path key={d} d={d} fill={side === 'front' ? skin : shade(skin, -0.06)} />
      ))}
      <Path d={HEAD} fill={skin} />
      <Path d={side === 'front' ? HAIR_FRONT : HAIR_BACK} fill={hair} />
      {side === 'front' ? <Path d="M100 89 L100 216" stroke={seam} strokeWidth={2} /> : <Path d="M100 62 L100 228" stroke={seam} strokeWidth={2} />}
    </Svg>
  );
}

/** Front and back side by side. Pass `onPress` to make muscles tappable. */
export function BodyMap({ colours, width = 150, gap = 6, onPress }: { colours: Partial<Record<Muscle, string>>; width?: number; gap?: number; onPress?: (m: Muscle) => void }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'center', gap }}>
      <Figure side="front" colours={colours} width={width} onPress={onPress} />
      <Figure side="back" colours={colours} width={width} onPress={onPress} />
    </View>
  );
}

/** The app's six training groups spread onto the detailed muscles. */
export const GROUP_MUSCLES: Record<string, Muscle[]> = {
  chest: ['chest'],
  back: ['lats', 'lowerback'],
  shoulders: ['delts', 'traps'],
  arms: ['biceps', 'triceps', 'forearms'],
  legs: ['quads', 'hamstrings', 'glutes', 'adductors', 'calves'],
  core: ['abs', 'obliques'],
};

export function coloursByGroup(byGroup: Partial<Record<string, string>>): Partial<Record<Muscle, string>> {
  const out: Partial<Record<Muscle, string>> = {};
  for (const [g, ms] of Object.entries(GROUP_MUSCLES)) {
    const c = byGroup[g];
    if (c) for (const m of ms) out[m] = c;
  }
  return out;
}
