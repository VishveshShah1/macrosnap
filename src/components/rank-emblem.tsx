import Svg, { Circle, Defs, G, LinearGradient, Path, Polygon, RadialGradient, Stop } from 'react-native-svg';

import { shade } from '@/components/body-map';

const CX = 100;
const CY = 70;

function hex(r: number): [number, number][] {
  return Array.from({ length: 6 }, (_, i) => {
    const a = ((-90 + i * 60) * Math.PI) / 180;
    return [CX + r * Math.cos(a), CY + r * Math.sin(a)];
  });
}
const pts = (p: [number, number][]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

/**
 * Left wing (mirrored for the right): a curved leading edge out to the top tip,
 * then a scalloped trailing edge with three more points, like a bat's wing.
 * RIBS are the finger bones from the root to each point.
 */
const WING = 'M70 44 C58 28 36 16 12 12 Q34 34 6 48 Q34 62 14 82 Q44 90 34 110 Q56 100 74 100 Z';
const MEMBRANE = 'M68 50 C58 38 42 28 24 24 Q40 40 20 50 Q40 62 26 76 Q48 84 44 98 Q58 94 72 94 Z';
const RIBS = ['M68 54 C52 38 32 22 12 12', 'M68 60 C48 54 26 50 6 48', 'M68 68 C50 72 32 77 14 82', 'M70 78 C58 90 46 100 34 110'];
const HORN = 'M84 36 C82 26 76 16 64 9 C70 18 72 28 73 40 Z';
const SPIKE = 'M91 110 L100 134 L109 110 Z';

// Gem outline (shield-cut) and its table, as offsets from the gem centre.
const GEM_C: [number, number] = [CX, CY - 2];
const OUTER: [number, number][] = [[-13, -18], [13, -18], [20, -4], [12, 14], [0, 22], [-12, 14], [-20, -4]];
const TABLE: [number, number][] = [[-7, -10], [7, -10], [11, -3], [6, 6], [0, 10], [-6, 6], [-11, -3]];
// Light comes from the top left: tint for each crown facet, starting with the top one.
const FACET_TINT = [0.6, 0.3, -0.12, -0.4, -0.3, 0.02, 0.42];
const at = ([x, y]: [number, number]): [number, number] => [GEM_C[0] + x, GEM_C[1] + y];

/** Which ornaments a tier level (0 Bronze … 5 Champion) gets: wing size (0 = none), horns, spike. */
function ornaments(level: number) {
  return {
    wing: [0, 0.55, 0.72, 0.86, 0.93, 1][level] ?? 0,
    horns: level >= 4,
    spike: level >= 5,
    backWing: level >= 5,
  };
}

/**
 * Rank badge: a faceted gem set in a metal hexagon, with bat-style wings that
 * grow as the tier rises (none at Bronze; full wings, horns and a spike at Champion).
 */
export function RankEmblem({ colour, level = 0, size = 150, muted = false }: { colour: string; level?: number; size?: number; muted?: boolean }) {
  const c = muted ? '#8A909B' : colour;
  const id = `re${c.replace('#', '')}${level}`;
  const o = muted ? ornaments(-1) : ornaments(level);
  const outer = OUTER.map(at);
  const table = TABLE.map(at);
  const top = hex(37).slice(0, 2).concat(hex(37).slice(5));

  const wing = (s: number, back = false) => (
    <G transform={`translate(70 70) scale(${s}) translate(-70 -70)`}>
      <Path d={WING} fill={back ? '#0B0C0F' : `url(#${id}blade)`} stroke={back ? shade(c, -0.45) : c} strokeWidth={back ? 1.2 : 1.8} strokeLinejoin="round" />
      {back ? null : (
        <>
          <Path d={MEMBRANE} fill={c} opacity={0.16} />
          {RIBS.map((d) => (
            <Path key={d} d={d} fill="none" stroke={shade(c, -0.2)} strokeOpacity={0.85} strokeWidth={1.3} strokeLinecap="round" />
          ))}
          <Path d={RIBS[0]} fill="none" stroke="#FFFFFF" strokeOpacity={0.18} strokeWidth={0.7} strokeLinecap="round" transform="translate(0.6 1.2)" />
        </>
      )}
    </G>
  );

  return (
    <Svg width={size} height={(size * 140) / 200} viewBox="0 0 200 140">
      <Defs>
        <RadialGradient id={`${id}glow`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={c} stopOpacity={muted ? 0 : 0.5} />
          <Stop offset="1" stopColor={c} stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id={`${id}blade`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#3A3E46" />
          <Stop offset="1" stopColor="#0C0D10" />
        </LinearGradient>
        <LinearGradient id={`${id}metal`} x1="0.2" y1="0" x2="0.8" y2="1">
          <Stop offset="0" stopColor="#8D939D" />
          <Stop offset="0.45" stopColor="#4A4F58" />
          <Stop offset="1" stopColor="#1C1E23" />
        </LinearGradient>
        <LinearGradient id={`${id}horn`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#F2F4F7" />
          <Stop offset="0.5" stopColor="#9CA2AC" />
          <Stop offset="1" stopColor="#3F444C" />
        </LinearGradient>
        <LinearGradient id={`${id}plate`} x1="0.3" y1="0" x2="0.7" y2="1">
          <Stop offset="0" stopColor={shade(c, 0.25)} />
          <Stop offset="0.55" stopColor={c} />
          <Stop offset="1" stopColor={shade(c, -0.3)} />
        </LinearGradient>
      </Defs>

      <Circle cx={CX} cy={CY} r={68} fill={`url(#${id}glow)`} />

      {[false, true].map((mirror) => (
        <G key={String(mirror)} transform={mirror ? 'translate(200,0) scale(-1,1)' : undefined}>
          {o.backWing ? <G transform="rotate(16 70 70)">{wing(0.92, true)}</G> : null}
          {o.wing ? wing(o.wing) : null}
          {o.horns ? <Path d={HORN} fill={`url(#${id}horn)`} stroke="#15171B" strokeWidth={0.8} /> : null}
        </G>
      ))}
      {o.spike ? <Path d={SPIKE} fill={`url(#${id}blade)`} stroke={shade(c, -0.1)} strokeWidth={1.6} strokeLinejoin="round" /> : null}

      {/* Frame: metal rim, dark tier bevel, coloured plate with a sheen on its top half */}
      <Polygon points={pts(hex(45))} fill={`url(#${id}metal)`} stroke="#0B0C0E" strokeWidth={1.2} />
      <Polygon points={pts(hex(40.5))} fill={shade(c, -0.45)} />
      <Polygon points={pts(hex(37))} fill={`url(#${id}plate)`} />
      <Polygon points={`${pts(top)} ${CX},${CY}`} fill="#FFFFFF" opacity={0.1} />
      <Polygon points={pts(hex(33))} fill="none" stroke={shade(c, 0.45)} strokeOpacity={0.5} strokeWidth={0.8} />

      {/* Gem: crown facets around a table, light from the top left */}
      {outer.map((p, i) => {
        const q = outer[(i + 1) % outer.length];
        return <Polygon key={i} points={pts([p, q, table[(i + 1) % table.length], table[i]])} fill={shade(c, FACET_TINT[i])} />;
      })}
      <Polygon points={pts(table)} fill={shade(c, 0.32)} />
      <Polygon points={pts([table[0], table[1], table[2], at([0, 0])])} fill="#FFFFFF" opacity={0.22} />
      <Polygon points={pts(outer)} fill="none" stroke={shade(c, -0.6)} strokeWidth={1.2} strokeLinejoin="round" />
      <Path d={`M${GEM_C[0] - 9} ${GEM_C[1] - 14} l1.4 3.4 3.4 1.4 -3.4 1.4 -1.4 3.4 -1.4 -3.4 -3.4 -1.4 3.4 -1.4 Z`} fill="#FFFFFF" opacity={muted ? 0.4 : 0.95} />
    </Svg>
  );
}
