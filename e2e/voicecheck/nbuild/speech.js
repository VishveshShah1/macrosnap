"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.speechModule = void 0;
exports.speechOutAvailable = speechOutAvailable;
exports.speak = speak;
exports.stopSpeaking = stopSpeaking;
exports.isSpeaking = isSpeaking;
exports.primeSpeech = primeSpeech;
const react_native_1 = require("react-native");
const macrosnapNative_1 = require("./macrosnapNative");
/**
 * Spoken replies on Android, through the phone's own text-to-speech engine (Google's on a Pixel) in the local
 * module. The web build has the same functions in speech.web.ts (the browser's speechSynthesis).
 *
 * speak() resolves on every path — finished, stopped, replaced by the next speak(), engine error, no engine, an old
 * build without the module functions, or a watchdog if the engine never answers — because the voice loop waits on
 * it before it opens the microphone again. It never rejects.
 *
 * The engine starts lazily (it binds a system service), so speechOutAvailable() turns true only once it has started
 * successfully. primeSpeech() and speechOutAvailable() start it early, so it is ready by the first reply; speak()
 * never waits for that answer: it starts the engine if needed and queues the text.
 */
/** Enough for slow speech plus the engine starting, never forever. */
const watchdogMs = (text) => Math.min(120000, 5000 + text.length * 80);
/** Don't ask a missing or broken engine to start more often than this. */
const WARM_UP_GAP_MS = 10000;
let seq = 0;
let pending = null;
let subs = null;
let engineSeen = false;
let lastWarmUp = 0;
/** Resolves the waiting speak() (only the one with this id, when given). */
function settle(id) {
    if (!pending || (id !== undefined && pending.id !== id))
        return;
    const p = pending;
    pending = null;
    clearTimeout(p.timer);
    p.done();
}
/** The native module when this build can speak at all (Android, with the text-to-speech functions). */
function ttsModule() {
    const mod = macrosnapNative_1.nativeModule;
    if (react_native_1.Platform.OS !== 'android' || !mod || typeof mod.speak !== 'function')
        return null;
    return mod;
}
/** A text-to-speech engine is installed. A yes is remembered; a no is asked again next time (a cheap query). */
function engineInstalled() {
    if (engineSeen)
        return true;
    const mod = ttsModule();
    if (!mod || typeof mod.ttsAvailable !== 'function')
        return false;
    try {
        engineSeen = mod.ttsAvailable();
    }
    catch {
        engineSeen = false;
    }
    return engineSeen;
}
/** True once the engine has started. Otherwise starts it (at most every WARM_UP_GAP_MS) and returns false. */
function engineReady() {
    const mod = ttsModule();
    if (!mod || typeof mod.speechOutAvailable !== 'function')
        return false;
    try {
        if (mod.speechOutAvailable())
            return true;
    }
    catch {
        return false;
    }
    if (!engineInstalled() || typeof mod.prepareSpeech !== 'function')
        return false;
    const now = Date.now();
    if (now - lastWarmUp >= WARM_UP_GAP_MS) {
        lastWarmUp = now;
        mod.prepareSpeech().catch(() => undefined);
    }
    return false;
}
function speechOutAvailable() {
    return engineReady();
}
function speak(text) {
    const say = text.trim();
    if (!say)
        return Promise.resolve();
    const mod = ttsModule();
    if (!mod || !engineInstalled())
        return Promise.resolve();
    // The engine flushes whatever was playing (QUEUE_FLUSH); the speak() that was waiting on it resolves now.
    settle();
    // Subscribed once, before the first speak, so no end event can be missed (events with no listener are dropped).
    subs ?? (subs = [mod.addListener('onSpeakDone', ({ id }) => settle(id)), mod.addListener('onSpeakError', ({ id }) => settle(id))]);
    const id = `say-${Date.now()}-${++seq}`;
    return new Promise((done) => {
        pending = { id, done, timer: setTimeout(() => settle(id), watchdogMs(say)) };
        try {
            // Called as a method on the module (not detached), like every other native call in the app.
            mod.speak(say, id).then((queued) => {
                if (queued === false)
                    settle(id);
            }, () => settle(id));
        }
        catch {
            settle(id); // never reject
        }
    });
}
function stopSpeaking() {
    settle();
    // Always tell the engine, even with nothing waiting here: a watchdog may have resolved speak() while the engine
    // was still talking, and the microphone must never open over a reply. The module also lets go of the audio focus.
    const mod = ttsModule();
    if (mod && typeof mod.stopSpeaking === 'function')
        mod.stopSpeaking().catch(() => undefined);
}
function isSpeaking() {
    return pending !== null;
}
/** Android needs no tap before speaking; this only starts the engine early so the first reply isn't delayed. */
function primeSpeech() {
    engineReady();
}
exports.speechModule = { speak, stopSpeaking, isSpeaking, speechOutAvailable, primeSpeech };
