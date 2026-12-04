import { useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import { router, useRootNavigationState } from 'expo-router';

/**
 * Tapping a notification that carries `data.url` (the Sunday weekly review)
 * opens that screen, once the navigator is ready. The response is cleared
 * afterwards so the app doesn't jump there again on the next launch.
 */
export function useNotificationLinks(): void {
  const response = Notifications.useLastNotificationResponse();
  const nav = useRootNavigationState();
  const ready = !!nav?.key;
  useEffect(() => {
    if (!ready || !response || response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
    const url = response.notification.request.content.data?.url;
    if (typeof url !== 'string' || !url.startsWith('/')) return;
    router.push(url as never);
    void Notifications.clearLastNotificationResponseAsync().catch(() => undefined);
  }, [ready, response]);
}
