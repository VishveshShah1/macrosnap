const { parseSpokenSet } = require('../../src/lib/voiceSet.ts');

// [said, kind, unit, expected] — w in kg (0.1), r reps, s seconds, t set type.
const cases = [
  ['80 kilos for 8', 'weight', 'kg', { w: 80, r: 8 }],
  ['80 kg for 8 reps', 'weight', 'kg', { w: 80, r: 8 }],
  ['Eighty kilos for eight', 'weight', 'kg', { w: 80, r: 8 }],
  ['80 for 8', 'weight', 'kg', { w: 80, r: 8 }],
  ['80 x 8', 'weight', 'kg', { w: 80, r: 8 }],
  ['80×8', 'weight', 'kg', { w: 80, r: 8 }],
  ['80 times 8', 'weight', 'kg', { w: 80, r: 8 }],
  ['8 times 80', 'weight', 'kg', { w: 80, r: 8 }],
  ['80 4 8', 'weight', 'kg', { w: 80, r: 8 }],
  ['80 kilos 4 8', 'weight', 'kg', { w: 80, r: 8 }],
  ['80 kilos 48', 'weight', 'kg', { w: 80, r: 8 }],
  ['100 kilos 410', 'weight', 'kg', { w: 100, r: 10 }],
  ['185 pounds for 5', 'weight', 'kg', { w: 83.9, r: 5 }],
  ['185 lbs for 5', 'weight', 'lb', { w: 83.9, r: 5 }],
  ['two twenty five for five', 'weight', 'lb', { w: 102.1, r: 5 }],
  ['one thirty five for 10', 'weight', 'lb', { w: 61.2, r: 10 }],
  ['1:35 for 10', 'weight', 'lb', { w: 61.2, r: 10 }],
  ['one hundred and two point five kilos for five', 'weight', 'kg', { w: 102.5, r: 5 }],
  ['52 and a half kilos for 6', 'weight', 'kg', { w: 52.5, r: 6 }],
  ['22.5 kg x 12', 'weight', 'kg', { w: 22.5, r: 12 }],
  ['8 reps at 80', 'weight', 'kg', { w: 80, r: 8 }],
  ['8 at 80', 'weight', 'kg', { w: 80, r: 8 }],
  ['80 for 8 at 9', 'weight', 'kg', { w: 80, r: 8, rpe: 9 }],
  ['100 by 5 at RPE 8', 'weight', 'kg', { w: 100, r: 5, rpe: 8 }],
  ['60 kilos for 10 RPE eight and a half', 'weight', 'kg', { w: 60, r: 10, rpe: 8.5 }],
  ['warm up 60 for 10', 'weight', 'kg', { w: 60, r: 10, t: 'warmup' }],
  ['warm-up set 40 kilos for 12', 'weight', 'kg', { w: 40, r: 12, t: 'warmup' }],
  ['drop set 50 for 12', 'weight', 'kg', { w: 50, r: 12, t: 'drop' }],
  ['70 for 6 to failure', 'weight', 'kg', { w: 70, r: 6, t: 'failure' }],
  ['12 reps', 'weight', 'kg', { w: null, r: 12 }],
  ['for 10', 'weight', 'kg', { w: null, r: 10 }],
  ['8', 'weight', 'kg', { w: null, r: 8 }],
  ['80', 'weight', 'kg', { w: 80, r: null }],
  ['80 kilos', 'weight', 'kg', { w: 80, r: null }],
  ['same again', 'weight', 'kg', { w: null, r: null, same: true }],
  ['same weight for 10', 'weight', 'kg', { w: null, r: 10, same: true }],
  ['bodyweight for 12', 'bodyweight', 'kg', { w: 0, r: 12 }],
  ['body weight 15 reps', 'bodyweight', 'kg', { w: 0, r: 15 }],
  ['plus 20 for 6', 'bodyweight', 'kg', { w: 20, r: 6 }],
  ['+10 kg for 8', 'bodyweight', 'kg', { w: 10, r: 8 }],
  ['with 25 pounds for 8', 'bodyweight', 'kg', { w: 11.3, r: 8 }],
  ['12', 'bodyweight', 'kg', { w: null, r: 12 }],
  ['assist 30 for 10', 'assisted', 'kg', { w: 30, r: 10 }],
  ['30 assist for 8', 'assisted', 'kg', { w: 30, r: 8 }],
  ['no assist 5 reps', 'assisted', 'kg', { w: 0, r: 5 }],
  ['45 seconds', 'timed', 'kg', { s: 45 }],
  ['held it for 45 seconds', 'timed', 'kg', { s: 45 }],
  ['a minute and a half', 'timed', 'kg', { s: 90 }],
  ['1 minute 30', 'timed', 'kg', { s: 90 }],
  ['one minute thirty seconds', 'timed', 'kg', { s: 90 }],
  ['1:30', 'timed', 'kg', { s: 90 }],
  ['half a minute', 'timed', 'kg', { s: 30 }],
  ['60', 'timed', 'kg', { s: 60 }],
  ['plus 10 kilos for 45 seconds', 'timed', 'kg', { w: 10, s: 45 }],
  ['2 minutes', 'timed', 'kg', { s: 120 }],
];

let fail = 0;
const r1 = (n) => (n == null ? null : Math.round(n * 10) / 10);
for (const [said, kind, unit, exp] of cases) {
  const res = parseSpokenSet(said, { kind, unit });
  if (!res.ok) {
    console.log('FAIL (error)', JSON.stringify(said), kind, '->', res.message);
    fail++;
    continue;
  }
  const got = res.set;
  const checks = [
    ['w', r1(got.weightKg), exp.w === undefined ? (kind === 'timed' ? null : undefined) : exp.w],
    ['r', got.reps, exp.r === undefined ? (kind === 'timed' ? null : undefined) : exp.r],
    ['s', got.seconds, exp.s === undefined ? (kind === 'timed' ? undefined : null) : exp.s],
    ['t', got.setType, exp.t ?? null],
    ['rpe', got.rpe, exp.rpe ?? null],
    ['same', got.same, exp.same ?? false],
  ];
  const bad = checks.filter(([, g, e]) => e !== undefined && g !== e);
  if (bad.length) {
    fail++;
    console.log('FAIL', JSON.stringify(said), kind, unit, bad.map(([k, g, e]) => `${k}: got ${g} want ${e}`).join(', '));
  }
}
const errors = [
  ['800 kilos for 8', 'weight', 'kg'],
  ['hello there', 'weight', 'kg'],
  ['80 for 200', 'weight', 'kg'],
];
for (const [said, kind, unit] of errors) {
  const res = parseSpokenSet(said, { kind, unit });
  if (res.ok) {
    fail++;
    console.log('FAIL (should error)', said, JSON.stringify(res.set));
  } else console.log('ok error:', said, '->', res.message);
}
console.log(`${cases.length + errors.length - fail}/${cases.length + errors.length} passed`);
process.exit(fail ? 1 : 0);
