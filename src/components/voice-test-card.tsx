import { useCallback, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Button, Card, H2, Muted, Row } from './kit';
import { RADIUS, SPACE, useTheme } from '@/lib/theme';
import { language, languages, type RecognitionSample, type SpeechLanguage } from '@/lib/recognition';
import { loadSpeechLanguage, saveSpeechLanguage } from '@/lib/speechLanguage';
import { startVoice, type VoiceHandle } from '@/lib/voice';

// Numbered like docs/voice/VOICE-TEST.md: reports come back as "3: it heard …". Each is tried with the words the app
// expects where it would be said ('gym' on the Gym screens, 'test' elsewhere).
const lines: [string, 'gym' | 'test'][] = [
  ['Log 30 pounds for 9 reps on the shoulder press machine.', 'gym'],
  ['Log 50 pounds for 15 reps on the lat pulldown.', 'gym'],
  ['Log 13 reps at 40 pounds on the leg curl.', 'gym'],
  ['Log two twenty-five for 5 on the bench press.', 'gym'],
  ['Leg press, 90 pounds for 8 reps.', 'gym'],
  ['Seated row, 70 pounds for 12 reps.', 'gym'],
  ['Tricep pushdown, 35 pounds for 10 reps.', 'gym'],
  ['Bicep curl, 25 pounds for 14 reps.', 'gym'],
  ['Lateral raise, 15 pounds for 12 reps.', 'gym'],
  ['Warm up set, 20 pounds for 15 on the chest press machine.', 'gym'],
  ['30 pounds for 8.', 'gym'],
  ['Same again.', 'gym'],
  ['Start a 90 second rest.', 'gym'],
  ['Next exercise.', 'gym'],
  ['How much protein do I have left today?', 'test'],
  ['Log two rotli and one katori of bhinda nu shaak.', 'test'],
];

export function VoiceTestCard() {
  const t = useTheme();
  const [locale, setLocale] = useState(language);
  const [busy, setBusy] = useState(false);
  const [index, setIndex] = useState(0);
  const [listening, setListening] = useState(false);
  const [message, setMessage] = useState('');
  const [sample, setSample] = useState<RecognitionSample>();
  const handle = useRef<VoiceHandle | null>(null);
  const generation = useRef(0);
  useFocusEffect(useCallback(() => {
    setListening(false);
    setSample(undefined);
    setMessage('');
    void loadSpeechLanguage().then(() => setLocale(language()));
    return () => { generation.current++; handle.current?.cancel(); handle.current = null; };
  }, []));

  const select = async (next: SpeechLanguage) => {
    setBusy(true);
    setMessage('');
    try { await saveSpeechLanguage(next); setLocale(next); }
    catch { setMessage('Couldn’t save this language.'); }
    finally { setBusy(false); }
  };
  const listen = async () => {
    const id = ++generation.current;
    setSample(undefined);
    setListening(true);
    setMessage('Starting microphone…');
    let error = false;
    const mic = await startVoice({
      onReady: () => { if (id === generation.current) setMessage('Listening…'); },
      onText: words => { if (id === generation.current) setMessage(words); },
      onSample: result => { if (id === generation.current) setSample(result); },
      onError: msg => { error = true; if (id === generation.current) setMessage(msg); },
      onEnd: words => {
        if (id !== generation.current) return;
        generation.current++;
        handle.current = null;
        setListening(false);
        if (!error) setMessage(words ? '' : 'No speech detected. Try again.');
      },
    }, { single: true, vocabulary: lines[index][1] });
    if (id !== generation.current) { mic?.cancel(); return; }
    handle.current = mic;
    if (!mic) setListening(false);
  };
  return (
    <Card style={{ marginBottom: SPACE.md }}>
      <H2>Voice test</H2>
      <Muted>Choose an English accent for voice input, or keep your device language. Tests use the same speech service and never run commands.</Muted>
      <Row style={{ gap: SPACE.sm, flexWrap: 'wrap', marginVertical: SPACE.md }}>
        {(Object.keys(languages) as SpeechLanguage[]).map(key => (
          <Pressable key={key} accessibilityRole="radio" accessibilityState={{ checked: locale === key }} aria-checked={locale === key}
            disabled={busy || listening} onPress={() => select(key)}
            style={{ backgroundColor: locale === key ? t.accent : t.cardAlt, paddingHorizontal: SPACE.sm,
              minHeight: 44, justifyContent: 'center', borderRadius: RADIUS.md }}>
            <Text style={{ color: locale === key ? t.accentText : t.text, fontWeight: '600' }}>{languages[key]}</Text>
          </Pressable>
        ))}
      </Row>
      <Muted>Phrase {index + 1} of {lines.length}</Muted>
      <Text style={{ color: t.text, fontWeight: '700', fontSize: 17, marginVertical: SPACE.sm }}>{lines[index][0]}</Text>
      {message ? <Muted>{message}</Muted> : null}
      {sample && !listening ? (
        <View style={{ gap: SPACE.sm, marginVertical: SPACE.sm }}>
          <Text selectable style={{ color: t.text }}>Heard “{sample.raw}”</Text>
          {sample.chosen !== sample.raw && <Text style={{ color: t.accent }}>Selected “{sample.chosen}”</Text>}
          {sample.alternatives.length > 0 && <Muted>Other matches · {sample.alternatives.join(' · ')}</Muted>}
        </View>
      ) : null}
      <Row style={{ gap: SPACE.sm, marginTop: SPACE.md }}>
        <Button title={listening ? 'Stop' : sample ? 'Try again' : 'Test mic'} disabled={busy}
          onPress={() => listening ? handle.current?.stop() : void listen()} style={{ flex: 1 }} />
        <Button title="Next phrase" variant="secondary" disabled={listening} style={{ flex: 1 }}
          onPress={() => { setMessage(''); setSample(undefined); setIndex((index + 1) % lines.length); }} />
      </Row>
    </Card>
  );
}
