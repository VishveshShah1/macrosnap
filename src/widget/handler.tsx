import type { WidgetTaskHandlerProps } from 'react-native-android-widget';

import { CaloriesWidget } from './CaloriesWidget';
import { GymWidget } from './GymWidget';
import { gymSummary } from './gymSummary';
import { widgetSummary } from './summary';

/** Runs headless when Android asks for a widget (added, resized, every 30 min). */
export async function widgetTaskHandler({ widgetInfo, widgetAction, renderWidget }: WidgetTaskHandlerProps): Promise<void> {
  if (widgetAction === 'WIDGET_DELETED') return;
  if (widgetInfo.widgetName === 'Gym') {
    try {
      renderWidget(<GymWidget s={await gymSummary()} />);
    } catch (e) {
      // Logged so a failed draw shows in logcat (release builds otherwise show only the "set up" text).
      console.warn('Gym widget fell back to its set-up text:', e);
      renderWidget(<GymWidget s={null} />);
    }
    return;
  }
  try {
    renderWidget(<CaloriesWidget s={await widgetSummary()} />);
  } catch (e) {
    console.warn('Calories widget fell back to its set-up text:', e);
    renderWidget(<CaloriesWidget s={null} />);
  }
}
