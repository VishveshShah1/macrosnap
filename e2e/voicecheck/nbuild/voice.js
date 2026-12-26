"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.voiceModule = void 0;
exports.voiceSupported = voiceSupported;
exports.voiceBusy = voiceBusy;
exports.onVoiceIdle = onVoiceIdle;
exports.ensureMicPermission = ensureMicPermission;
exports.startVoice = startVoice;
const recognition_1 = require("./recognition");
const react_native_1 = require("react-native");
const macrosnapNative_1 = require("./macrosnapNative");
const speech_1 = require("./speech");
// android.speech.SpeechRecognizer error codes.
const NO_SPEECH = 6;
const NO_MATCH = 7;
const INSUFFICIENT_PERMISSIONS = 9;
const LANGUAGE_NOT_SUPPORTED = 12;
const LANGUAGE_UNAVAILABLE = 13;
const MESSAGES = {
    1: 'Voice typing timed out reaching the speech service. Check your connection.',
    2: 'Voice typing needs a connection right now. Check your internet.',
    3: 'The microphone could not record. Another app may be using it.',
    4: 'The speech service had a problem. Try again.',
    5: 'Voice typing stopped.',
    6: "Didn't hear anything. Tap the mic and talk.",
    7: "Didn't catch that. Try again a little closer to the phone.",
    8: 'The speech service is busy. Try again in a second.',
    9: 'MacroSnap needs microphone permission for voice typing.',
    10: 'Too many voice requests. Wait a moment and try again.',
    11: 'The speech service disconnected. Try again.',
    12: "Your phone's speech service does not support this language.",
    13: 'The speech language pack is not downloaded on this phone.',
};
/** What a recogniser error means for the caller (by code, never by message). */
function kindFor(code) {
    if (code === NO_SPEECH || code === NO_MATCH)
        return 'silence';
    if (code === INSUFFICIENT_PERMISSIONS)
        return 'permission';
    // Trying again cannot help without a language pack.
    if (code === LANGUAGE_NOT_SUPPORTED || code === LANGUAGE_UNAVAILABLE)
        return 'unavailable';
    return 'other';
}
/** A session never runs longer than this, so a noisy room cannot keep it listening forever. */
const MAX_SESSION_MS = 3 * 60000;
/** After stop(), give the recogniser this long to hand over the last phrase. */
const STOP_FALLBACK_MS = 1500;
function voiceSupported() {
    if (react_native_1.Platform.OS !== 'android' || !macrosnapNative_1.nativeModule)
        return false;
    try {
        return macrosnapNative_1.nativeModule.speechAvailable();
    }
    catch {
        return false;
    }
}
const join = (a, b) => [a.trim(), b.trim()].filter(Boolean).join(' ');
/** Runs a callback that belongs to someone else (a session being replaced) without letting it break this start. */
function safely(fn) {
    try {
        fn();
    }
    catch {
        // Their problem; the new session still starts.
    }
}
/** The one session that is starting or listening. */
let live = null;
/**
 * The session that most recently asked the recogniser to start. cancelSpeech destroys whichever recogniser is
 * current, and native calls run in order, so a session may stop "its" recogniser only while no newer session has
 * asked for one (otherwise the newer start replaces it anyway, and a cancel would kill the newer one).
 */
let nativeStarter = null;
const idleListeners = new Set();
function claim(session) {
    const previous = live;
    live = session;
    if (previous)
        previous.preempt();
}
function release(session) {
    if (live !== session)
        return;
    live = null;
    // Later, and only if the mic is still free: an onEnd handler may start the next session straight away.
    setTimeout(() => {
        if (live)
            return;
        for (const listener of [...idleListeners])
            safely(listener);
    }, 0);
}
/** Who has the microphone right now (starting or listening), if anyone. */
function voiceBusy() {
    return live?.owner ?? null;
}
/**
 * Called whenever the microphone becomes free (after any session ends, the caller's own included), unless a new
 * session has started by then. Returns an unsubscribe function.
 */
function onVoiceIdle(cb) {
    idleListeners.add(cb);
    return () => {
        idleListeners.delete(cb);
    };
}
async function micPermission(owner) {
    const perm = react_native_1.PermissionsAndroid.PERMISSIONS.RECORD_AUDIO;
    if (await react_native_1.PermissionsAndroid.check(perm))
        return true;
    const result = await react_native_1.PermissionsAndroid.request(perm, owner === 'assistant'
        ? {
            title: 'Talk to MacroSnap',
            message: 'MacroSnap uses the microphone only while it shows it is listening, to hear what you ask.',
            buttonPositive: 'Allow',
            buttonNegative: 'Not now',
        }
        : {
            title: 'Voice typing',
            message: 'MacroSnap uses the microphone only while the mic button is red, to type out what you say.',
            buttonPositive: 'Allow',
            buttonNegative: 'Not now',
        });
    return result === react_native_1.PermissionsAndroid.RESULTS.GRANTED;
}
/**
 * Asks for the microphone if it hasn't been allowed yet (the system dialog pauses the app). The voice assistant calls
 * this before its first listen so the dialog never interrupts a listening session.
 */
async function ensureMicPermission() {
    if (react_native_1.Platform.OS !== 'android')
        return false;
    try {
        return await micPermission('assistant');
    }
    catch {
        return false;
    }
}
/**
 * Starts listening. Resolves to null (after calling onError) if voice typing cannot start; also null, with no
 * callback, for an 'assistant' start while a screen session holds the mic, and null after onEnd('', 'preempted') if
 * another session took the mic while this one was still starting.
 */
async function startVoice(cb, opts = {}) {
    const owner = opts.owner ?? 'screen';
    const mod = macrosnapNative_1.nativeModule;
    const hints = opts.vocabulary === 'gym' ? recognition_1.gymHints : owner === 'assistant' || opts.vocabulary === 'test' ? recognition_1.commandHints :
        opts.vocabulary === 'meal' ? recognition_1.foodHints : [];
    const locale = (0, recognition_1.language)() || null;
    const begin = () => mod.startSpeechWithHints && hints.length
        ? mod.startSpeechWithHints(locale, hints) : mod.startSpeech(locale);
    if (!mod || !voiceSupported()) {
        cb.onError('Voice typing is not available on this phone.', 'unavailable');
        return null;
    }
    // The assistant never takes the mic from a screen's own mic button.
    if (owner === 'assistant' && live?.owner === 'screen')
        return null;
    // Never listen over a spoken reply: the recogniser would type out the app's own voice.
    (0, speech_1.stopSpeaking)();
    let active = true;
    let ready = false;
    let stopRequested = false;
    let failed = false;
    let committed = '';
    let heardSomething = false;
    let lastError = null;
    let fallback = null;
    let limit = null;
    let subs = [];
    const session = { owner, preempt };
    /** No more callbacks from here on. */
    function teardown() {
        active = false;
        if (limit)
            clearTimeout(limit);
        if (fallback)
            clearTimeout(fallback);
        subs.forEach((s) => s.remove());
        subs = [];
    }
    function cancelNative() {
        if (nativeStarter === session)
            mod.cancelSpeech().catch(() => undefined);
    }
    function preempt() {
        if (!active)
            return;
        teardown();
        cancelNative();
        // Ends like a session that heard nothing, so mic buttons reset the way they always have.
        safely(() => cb.onLevel?.(0));
        safely(() => cb.onEnd('', 'preempted'));
    }
    function end() {
        if (!active)
            return;
        teardown();
        release(session);
        cb.onLevel?.(0);
        cb.onEnd(committed, failed ? 'error' : committed.trim() ? 'done' : 'silence');
    }
    const handle = {
        stop() {
            if (!active || stopRequested)
                return;
            stopRequested = true;
            mod.stopSpeech().catch(() => undefined);
            // Between phrases nothing is listening, so no end event would come.
            fallback = setTimeout(() => {
                cancelNative();
                end();
            }, STOP_FALLBACK_MS);
        },
        cancel() {
            if (!active)
                return;
            teardown();
            cancelNative();
            release(session);
        },
    };
    claim(session);
    // A replaced session's onEnd may itself have started another session.
    if (!active)
        return null;
    let allowed = false;
    try {
        allowed = await micPermission(owner);
    }
    catch {
        allowed = false;
    }
    // Another session took the mic while the permission check (or its dialog) was up: it already got onEnd.
    if (!active)
        return null;
    if (!allowed) {
        teardown();
        release(session);
        cb.onError('Allow microphone access for MacroSnap to use voice typing.', 'permission');
        return null;
    }
    nativeStarter = session;
    try {
        await begin();
    }
    catch (e) {
        if (!active)
            return null;
        teardown();
        cancelNative();
        release(session);
        const code = e?.code;
        if (code === 'ERR_MIC_PERMISSION')
            cb.onError(MESSAGES[INSUFFICIENT_PERMISSIONS], 'permission');
        else
            cb.onError('Voice typing could not start. Try again.', code === 'ERR_SPEECH_UNAVAILABLE' ? 'unavailable' : 'other');
        return null;
    }
    // Taken over while the recogniser was starting: preempt() already stopped it.
    if (!active)
        return null;
    // Listen only now. Events carry no session id, but native answers and events reach JS through one queue in order,
    // so anything still on its way from a recogniser this one replaced arrived before startSpeech's answer, not here.
    subs = [
        mod.addListener('onSpeechStart', () => {
            if (!active || ready)
                return;
            ready = true;
            cb.onReady?.();
        }),
        mod.addListener('onSpeechPartial', ({ text }) => {
            if (!active || !text)
                return;
            heardSomething = true;
            cb.onText(join(committed, text));
        }),
        mod.addListener('onSpeechResult', ({ text, alternatives }) => {
            if (!active)
                return;
            if (text) {
                heardSomething = true;
                const sample = (0, recognition_1.recognitionSample)(text, hints.length ? alternatives : []);
                cb.onSample?.(sample);
                committed = join(committed, sample.chosen);
            }
            cb.onText(committed);
        }),
        mod.addListener('onSpeechVolume', ({ rms }) => {
            // The recogniser reports roughly -2 dB (silence) to 10 dB (loud speech).
            if (active)
                cb.onLevel?.(Math.max(0, Math.min(1, (rms + 2) / 12)));
        }),
        mod.addListener('onSpeechError', ({ code }) => {
            if (active)
                lastError = code;
        }),
        mod.addListener('onSpeechEnd', () => {
            if (!active)
                return;
            const error = lastError;
            lastError = null;
            if (stopRequested)
                return end();
            if (error === null) {
                if (opts.single)
                    return end();
                // A phrase finished: listen for the next one.
                nativeStarter = session;
                begin().catch(() => end());
                return;
            }
            if (error === NO_SPEECH || error === NO_MATCH) {
                // Going quiet after talking is the normal way a session ends.
                if (!heardSomething)
                    cb.onError(MESSAGES[error], 'silence');
                return end();
            }
            failed = true;
            cb.onError(MESSAGES[error] ?? 'Voice typing stopped unexpectedly. Try again.', kindFor(error));
            end();
        }),
    ];
    limit = setTimeout(() => handle.stop(), MAX_SESSION_MS);
    return handle;
}
exports.voiceModule = { startVoice, voiceSupported, voiceBusy, onVoiceIdle, ensureMicPermission };
