'use no memo';
// react-native-android-widget calls widget components as plain functions, outside React, so the React Compiler's
// memo-cache hook would throw ("useMemoCache of null") and the home-screen widget would never redraw.
// e2e/unit/widgetCompiler.test.js checks this line keeps working.

import { FlexWidget, TextWidget } from 'react-native-android-widget';

import type { GymSummary } from './gymSummary';

/** "5:42 PM" (widgets render headless, so no locale formatting to lean on). */
function clock(ms: number): string {
  const d = new Date(ms);
  const h = d.getHours();
  return `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

/**
 * Home-screen Gym widget: the next workout (or the one in progress), the last
 * one, this week's count, and either the rest timer's end time or a button
 * that starts a workout. Liftoff-flat colours to match the app.
 */
export function GymWidget({ s }: { s: GymSummary | null }) {
  const headline = s?.live ? `${s.live.name} in progress` : s?.next ? `Next: ${s.next.title}` : 'No workout planned';
  const sub = s?.live
    ? `Started ${clock(s.live.startTs)}`
    : [s?.next?.when, s?.last ? `Last: ${s.last.title}, ${s.last.when.toLowerCase()}` : null].filter(Boolean).join(' · ');
  if (!s) {
    return (
      <Card>
        <TextWidget text="Open MacroSnap to set up" style={{ fontSize: 14, color: '#F3F6F8' }} />
      </Card>
    );
  }
  return (
    <Card>
      <FlexWidget style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: 'match_parent' }}>
        <TextWidget text="GYM" style={{ fontSize: 11, fontWeight: '800', color: '#5EEAD4', letterSpacing: 0.1 }} />
        <TextWidget
          text={`${s.weekDays} workout${s.weekDays === 1 ? '' : 's'} · ${s.weekSets} sets this week`}
          style={{ fontSize: 11, color: '#8B93A1' }}
        />
      </FlexWidget>
      <FlexWidget style={{ flexDirection: 'column', width: 'match_parent' }}>
        <TextWidget text={headline} maxLines={1} truncate="END" style={{ fontSize: 20, fontWeight: '800', color: '#F3F6F8' }} />
        {sub ? <TextWidget text={sub} maxLines={1} truncate="END" style={{ fontSize: 12, color: '#A3ACBA', marginTop: 2 }} /> : null}
      </FlexWidget>
      {s.restEndsAt ? (
        <FlexWidget
          clickAction="OPEN_URI"
          clickActionData={{ uri: 'macrosnap://workouts' }}
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: 'match_parent', height: 36, borderRadius: 18, backgroundColor: '#3A1220' }}>
          <TextWidget
            text={`Rest until ${clock(s.restEndsAt)}${s.restLabel ? ` · ${s.restLabel}` : ''}`}
            maxLines={1}
            truncate="END"
            style={{ fontSize: 14, fontWeight: '800', color: '#FF8FA3' }}
          />
        </FlexWidget>
      ) : (
        <FlexWidget
          clickAction="OPEN_URI"
          clickActionData={{ uri: s.live ? 'macrosnap://session' : 'macrosnap://session?start=1' }}
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: 'match_parent', height: 36, borderRadius: 18, backgroundColor: '#5EEAD4' }}>
          <TextWidget text={s.live ? 'Resume workout' : 'Start workout'} style={{ fontSize: 14, fontWeight: '800', color: '#04221D' }} />
        </FlexWidget>
      )}
    </Card>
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
      clickAction="OPEN_URI"
      clickActionData={{ uri: 'macrosnap://workouts' }}
      style={{
        height: 'match_parent',
        width: 'match_parent',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 14,
        borderRadius: 24,
        backgroundColor: '#0F1116',
      }}>
      {children}
    </FlexWidget>
  );
}
