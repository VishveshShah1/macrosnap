import { requestWidgetUpdate } from 'react-native-android-widget';

import { CaloriesWidget } from './CaloriesWidget';
import { GymWidget } from './GymWidget';
import { gymSummary } from './gymSummary';
import { widgetSummary } from './summary';
import { onRestChange } from '@/lib/restAlert';

/** Re-renders the home-screen widgets after anything is logged (no-op if none is placed). */
export async function updateWidget(): Promise<void> {
  try {
    const s = await widgetSummary();
    await requestWidgetUpdate({ widgetName: 'Calories', renderWidget: () => <CaloriesWidget s={s} /> });
  } catch {
    // A widget refresh must never break the app.
  }
  await updateGymWidget();
}

/** The Gym widget alone: after a set, a rest starting or ending, a session starting or finishing. */
export async function updateGymWidget(): Promise<void> {
  try {
    const s = await gymSummary();
    await requestWidgetUpdate({ widgetName: 'Gym', renderWidget: () => <GymWidget s={s} /> });
  } catch {
    // Same: never break the app over a widget.
  }
}

// The widget shows a running rest as its end time: refresh when one starts, stops or runs out.
onRestChange(() => {
  void updateGymWidget();
});
