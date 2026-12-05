// PublikGate.tsx: draws publik's gate screens before the app. From publikhq.com/sdk/publik.rn.md, in MacroSnap's
// colours. The gate itself (which screen, when, the words) is in publik.ts. The web build uses PublikGate.web.tsx.
import { useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { Button, H1, Muted } from '@/components/kit';
import { SPACE, useTheme } from '@/lib/theme';
import { ensureSignedIn, type GateAction, type GateResult, type GateScreen } from './publik';
import { PublikSignIn } from './PublikSignIn';

/**
 * Holds the app back until publik's gate passes. It wraps the root <Stack> in _layout.tsx, so the navigator mounts
 * once, after the gate (like a font-loading gate), and is never unmounted afterwards: signOut() takes effect at the
 * next start.
 */
export function PublikGate({ children, onPassed }: { children: ReactNode; onPassed?: (gate: GateResult) => void }) {
  const t = useTheme();
  const [shown, setShown] = useState<{ screen: GateScreen; press: (a: GateAction) => void } | null>(null);
  const [view, setView] = useState<{ url: string; end: (result: 'done' | 'closed') => void } | null>(null);
  const [passed, setPassed] = useState(false);
  useEffect(() => {
    let alive = true;
    void ensureSignedIn({
      show: (screen) => new Promise((press) => { if (alive) setShown({ screen, press }); }),
      // Sign in with publik inside the app: publik's page in a full-screen web view. No browser opens.
      signIn: (url) => new Promise((end) => { if (alive) setView({ url, end: (result) => { setView(null); end(result); } }); }),
    }).then((gate) => {
      if (!alive) return;
      setPassed(true);
      onPassed?.(gate);
    });
    return () => { alive = false; };
  }, []);

  if (passed) return <>{children}</>;
  if (!shown) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: t.bg }}>
        <ActivityIndicator color={t.accent} />
      </View>
    );
  }
  const s = shown.screen;
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: SPACE.lg, backgroundColor: t.bg }}>
      <H1>{s.title}</H1>
      <Muted style={{ marginTop: SPACE.sm }}>{s.body}</Muted>
      {s.note ? (
        <Text style={{ color: t.textFaint, fontSize: 13, lineHeight: 18, marginTop: SPACE.sm }}>{s.note}</Text>
      ) : null}
      {s.buttons.map((b, i) => (
        <Button
          key={b.action}
          title={b.label}
          variant={i === 0 ? 'primary' : 'secondary'}
          onPress={() => shown.press(b.action)}
          style={{ marginTop: i === 0 ? SPACE.lg : SPACE.sm }}
        />
      ))}
      {view ? <PublikSignIn url={view.url} onEnd={view.end} /> : null}
    </View>
  );
}
