"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.keepAwakeModule = void 0;
exports.setKeepScreenOn = setKeepScreenOn;
/**
 * Keeps the screen on while hands-free voice is listening, web build: the Screen Wake Lock API.
 *
 * The browser drops the lock whenever the page is hidden (another app, the lock button), and doesn't give it back
 * by itself. So the wish is remembered here, and the lock is asked for again each time the page becomes visible
 * while it is still wanted. Failure only means the screen may dim (battery saver, an old Safari, a policy).
 */
let wanted = false;
let sentinel = null;
/** A request in flight, so two quick calls never leave a second lock that nobody releases. */
let acquiring = null;
function supported() {
    // lib.dom types navigator.wakeLock as always present; older browsers lack it.
    return typeof navigator !== 'undefined' && 'wakeLock' in navigator && !!navigator.wakeLock;
}
function acquire() {
    if (!wanted || sentinel || !supported() || typeof document === 'undefined' || document.visibilityState !== 'visible') {
        return Promise.resolve();
    }
    if (acquiring)
        return acquiring;
    acquiring = (async () => {
        try {
            const s = await navigator.wakeLock.request('screen');
            if (!wanted) {
                // Turned off while the request was in flight.
                void s.release().catch(() => undefined);
                return;
            }
            sentinel = s;
            // The browser releases it on its own when the page is hidden; forget it then so the next visible asks again.
            s.addEventListener('release', () => {
                if (sentinel === s)
                    sentinel = null;
            });
        }
        catch {
            // NotAllowedError (hidden page, battery saver, permissions policy): the screen may dim, nothing else.
        }
        finally {
            acquiring = null;
        }
    })();
    return acquiring;
}
if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible')
            void acquire();
    });
}
/** Wanted until set false; the lock is asked for again whenever the page becomes visible while wanted. */
async function setKeepScreenOn(on) {
    wanted = on;
    if (on)
        return acquire();
    const s = sentinel;
    sentinel = null;
    if (s)
        await s.release().catch(() => undefined);
}
exports.keepAwakeModule = { setKeepScreenOn };
