'use no memo';
// react-native-android-widget calls widget components as plain functions, outside React, so the React Compiler's
// memo-cache hook would throw ("useMemoCache of null") and the home-screen widget would never redraw.
// e2e/unit/widgetCompiler.test.js checks this line keeps working.

import { FlexWidget, TextWidget } from 'react-native-android-widget';

export interface WidgetSummary {
  left: number;
  eaten: number;
  target: number;
  protein: number;
  proteinTarget: number;
  carbs: number;
  carbTarget: number;
  fat: number;
  fatTarget: number;
}

/** A bar as two flex boxes; widgets have no percentage widths. */
function Bar({ value, target, colour }: { value: number; target: number; colour: `#${string}` }) {
  const done = Math.max(0, Math.min(1, target > 0 ? value / target : 0));
  return (
    <FlexWidget style={{ flexDirection: 'row', height: 5, width: 'match_parent', borderRadius: 3, backgroundColor: '#2A2F3A', overflow: 'hidden' }}>
      <FlexWidget style={{ flex: Math.max(1, Math.round(done * 100)), height: 5, backgroundColor: done > 0 ? colour : '#2A2F3A' }} />
      <FlexWidget style={{ flex: Math.max(1, Math.round((1 - done) * 100)), height: 5 }} />
    </FlexWidget>
  );
}

function Macro({ label, value, target, colour }: { label: string; value: number; target: number; colour: `#${string}` }) {
  return (
    <FlexWidget style={{ flex: 1, flexDirection: 'column', paddingHorizontal: 4 }}>
      <TextWidget text={label} style={{ fontSize: 11, color: '#A3ACBA' }} />
      <TextWidget text={`${Math.round(value)}/${Math.round(target)}g`} style={{ fontSize: 13, fontWeight: '700', color: '#F3F6F8', marginBottom: 3 }} />
      <Bar value={value} target={target} colour={colour} />
    </FlexWidget>
  );
}

/**
 * The widget's card. Its children go in directly, never inside a <>…</> fragment: the library's buildWidgetTree calls
 * every element's type as a function and a fragment's type isn't one, so the whole widget would fall back to the
 * "set up" text (e2e/unit/widgetTree.test.js).
 */
function Card({ children }: { children: unknown }) {
  return (
    <FlexWidget
      clickAction="OPEN_APP"
      style={{
        height: 'match_parent',
        width: 'match_parent',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 14,
        borderRadius: 24,
        backgroundGradient: { from: '#12302B', to: '#241C46', orientation: 'TL_BR' },
      }}>
      {children}
    </FlexWidget>
  );
}

/** Home-screen widget: calories left and today's macros, in the Liquid Glass colours. */
export function CaloriesWidget({ s }: { s: WidgetSummary | null }) {
  if (!s) {
    return (
      <Card>
        <TextWidget text="Open MacroSnap to set up" style={{ fontSize: 14, color: '#F3F6F8' }} />
      </Card>
    );
  }
  return (
    <Card>
      <FlexWidget style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', width: 'match_parent' }}>
        <FlexWidget style={{ flexDirection: 'column' }}>
          <TextWidget text={s.left >= 0 ? 'Calories left' : 'Over target'} style={{ fontSize: 12, color: '#A3ACBA' }} />
          <TextWidget text={String(Math.abs(Math.round(s.left)))} style={{ fontSize: 34, fontWeight: '800', color: s.left >= 0 ? '#F3F6F8' : '#FBBF24' }} />
        </FlexWidget>
        <TextWidget text={`${Math.round(s.eaten)} / ${s.target}`} style={{ fontSize: 12, color: '#6E7787' }} />
      </FlexWidget>
      <FlexWidget style={{ flexDirection: 'row', width: 'match_parent' }}>
        <Macro label="Protein" value={s.protein} target={s.proteinTarget} colour="#FB7185" />
        <Macro label="Carbs" value={s.carbs} target={s.carbTarget} colour="#60A5FA" />
        <Macro label="Fat" value={s.fat} target={s.fatTarget} colour="#FBBF24" />
      </FlexWidget>
    </Card>
  );
}
