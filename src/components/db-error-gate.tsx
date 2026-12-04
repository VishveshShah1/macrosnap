import { Platform, StyleSheet, View } from 'react-native';

import { Button, H1, Muted, Screen } from '@/components/kit';
import { useApp } from '@/lib/store';
import { SPACE, useTheme } from '@/lib/theme';

/**
 * Shown when the database cannot be opened at all. Without this the app would
 * see "no profile" and send the user to onboarding — which reads as "all my
 * data is gone" when it is really just locked by another tab.
 *
 * It overlays the navigator rather than replacing it: with no navigator
 * mounted, expo-router falls back to the first route alphabetically and
 * rewrites the URL to it, so recovery would land on the wrong screen. The
 * store keeps `loading` true while this is up, so nothing behind it redirects.
 */
export function DbErrorGate({ children }: { children: React.ReactNode }) {
  const { dbError, retryLoad } = useApp();
  const t = useTheme();

  const retry = () => {
    // On web the SQLite worker may be wedged after a failed open; only a fresh page clears it.
    if (Platform.OS === 'web' && typeof window !== 'undefined') window.location.reload();
    else retryLoad();
  };

  return (
    <View style={{ flex: 1 }}>
      {children}
      {dbError ? (
        <View style={[styles.overlay, { backgroundColor: t.bg }]}>
          <Screen>
            <H1>Can&apos;t open your data</H1>
            <Muted style={{ marginTop: SPACE.sm }}>{dbError}</Muted>
            <Muted style={{ marginTop: SPACE.sm }}>Nothing has been deleted.</Muted>
            <Button title="Try again" onPress={retry} style={{ marginTop: SPACE.lg }} />
          </Screen>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 100 },
});
