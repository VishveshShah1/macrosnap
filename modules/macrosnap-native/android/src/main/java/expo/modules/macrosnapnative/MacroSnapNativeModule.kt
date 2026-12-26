package expo.modules.macrosnapnative

import android.Manifest
import android.annotation.SuppressLint
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.view.WindowManager
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.util.Locale

private const val REST_CHANNEL = "rest-countdown"
private const val REST_NOTIFICATION_ID = 4711

/** onSpeakError code when Android refused the audio focus (e.g. during a phone call). */
private const val ERR_NO_FOCUS = -100

/** An engine that refuses to speak is dropped at most this often (ms): a broken one isn't rebound for every reply. */
private const val TTS_RESET_GAP_MS = 10_000L

private class MicPermissionException :
  CodedException("ERR_MIC_PERMISSION", "Microphone permission has not been granted.", null)

private class SpeechUnavailableException :
  CodedException("ERR_SPEECH_UNAVAILABLE", "No speech recogniser is installed on this phone.", null)

/**
 * The few things MacroSnap needs from Android that no installed package provides:
 *
 *  - Voice typing through the phone's own speech recogniser (SpeechRecognizer),
 *    with live partial results so words appear while you talk. (Speech IN:
 *    startSpeech / stopSpeech / cancelSpeech and the onSpeech* events.)
 *  - Spoken replies for the voice assistant through the phone's text-to-speech
 *    engine. (Speech OUT: speak / stopSpeaking and the onSpeak* events. The
 *    names are two letters apart from the recogniser's on purpose: don't mix them.)
 *  - Keeping the screen on while hands-free voice listens (a window flag).
 *  - A rest-timer countdown in the notification shade and on the lock screen.
 *    Android draws the ticking clock itself (a count-down chronometer), so it
 *    keeps time while the app is asleep. The alert when rest ends is scheduled
 *    separately with expo-notifications, which survives the app being killed.
 */
class MacroSnapNativeModule : Module() {
  private var recognizer: SpeechRecognizer? = null
  private var lastVolumeAt = 0L
  private val main = Handler(Looper.getMainLooper())

  // Text-to-speech. Touched only on the main thread, except ttsReady, which a synchronous JS call reads.
  private var tts: TextToSpeech? = null
  @Volatile private var ttsReady = false
  /** Bumped whenever an engine is created or shut down, so a late onInit from an old engine is ignored. */
  private var ttsGeneration = 0
  /** The newest request made while the engine was still starting (text to utterance id). */
  private var pendingUtterance: Pair<String, String>? = null
  /** The utterance holding the audio focus. */
  private var currentUtterance: String? = null
  /** When a refusing engine was last dropped (elapsedRealtime). Starts a full gap back, so the first failure resets. */
  private var lastTtsReset = -TTS_RESET_GAP_MS
  private var focusRequest: AudioFocusRequest? = null
  private var audioManager: AudioManager? = null
  private var keepScreenOn = false

  /** Replies are an assistant talking: Android routes and ducks them as such (they follow the media volume). */
  private val speechAttributes: AudioAttributes = AudioAttributes.Builder()
    .setUsage(AudioAttributes.USAGE_ASSISTANT)
    .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
    .build()

  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("MacroSnapNative")

    // Exactly one Events() call: a second one would REPLACE this list, and sendEvent throws for any name missing here.
    Events(
      "onSpeechStart", "onSpeechPartial", "onSpeechResult", "onSpeechError", "onSpeechEnd", "onSpeechVolume",
      "onSpeakStart", "onSpeakDone", "onSpeakError"
    )

    Function("speechAvailable") {
      val ctx = appContext.reactContext ?: return@Function false
      SpeechRecognizer.isRecognitionAvailable(ctx)
    }

    // SpeechRecognizer must be created and driven on the main thread.
    AsyncFunction("startSpeech") { language: String? ->
      startListening(language)
    }.runOnQueue(Queues.MAIN)

    AsyncFunction("startSpeechWithHints") { language: String?, hints: List<String> ->
      startListening(language, hints)
    }.runOnQueue(Queues.MAIN)

    AsyncFunction("stopSpeech") {
      recognizer?.stopListening()
      Unit
    }.runOnQueue(Queues.MAIN)

    AsyncFunction("cancelSpeech") {
      destroyRecognizer()
    }.runOnQueue(Queues.MAIN)

    /* ---- speech out ---- */

    // A text-to-speech engine is installed. Cheap; does not start the engine.
    Function("ttsAvailable") {
      val ctx = appContext.reactContext ?: return@Function false
      ttsEngineInstalled(ctx)
    }

    // True only once the engine has started successfully (until it is shut down).
    Function("speechOutAvailable") {
      ttsReady
    }

    // Starts the engine without saying anything, so the first reply doesn't wait for it to bind.
    AsyncFunction("prepareSpeech") {
      if (tts == null) createTts()
      ttsReady
    }.runOnQueue(Queues.MAIN)

    // Resolves true when queued (or waiting for the engine to start), false when it failed. Completion arrives as
    // onSpeakDone / onSpeakError with the same id.
    AsyncFunction("speak") { text: String, utteranceId: String ->
      speakNow(text, utteranceId)
    }.runOnQueue(Queues.MAIN)

    AsyncFunction("stopSpeaking") {
      stopTts()
    }.runOnQueue(Queues.MAIN)

    /* ---- hands-free ---- */

    // Window flags may only change on the main thread.
    AsyncFunction("setKeepScreenOn") { on: Boolean ->
      keepScreenOn = on
      applyKeepScreenOn()
    }.runOnQueue(Queues.MAIN)

    /* ---- rest countdown ---- */

    AsyncFunction("showRestCountdown") { endAtMs: Double, title: String, body: String ->
      showCountdown(endAtMs.toLong(), title, body)
    }

    AsyncFunction("clearRestCountdown") {
      NotificationManagerCompat.from(context).cancel(REST_NOTIFICATION_ID)
    }

    // A recreated Activity gets a fresh window without the flag; put it back while hands-free still wants it.
    OnActivityEntersForeground {
      main.post { if (keepScreenOn) applyKeepScreenOn() }
    }

    OnDestroy {
      // The app context is going away (and its main queue is cancelled right after this), so read what the cleanup
      // needs now and finish through this module's own Handler.
      val activity = try {
        appContext.currentActivity
      } catch (_: Exception) {
        null
      }
      main.post {
        destroyRecognizer()
        shutdownTts()
        if (keepScreenOn) {
          keepScreenOn = false
          try {
            activity?.window?.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
          } catch (_: Exception) {
          }
        }
      }
    }
  }

  /* ------------------------------------------------------------ speech */

  private fun startListening(language: String?, hints: List<String> = emptyList()) {
    val ctx = context
    if (ContextCompat.checkSelfPermission(ctx, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
      throw MicPermissionException()
    }
    if (!SpeechRecognizer.isRecognitionAvailable(ctx)) throw SpeechUnavailableException()

    destroyRecognizer()
    val r = SpeechRecognizer.createSpeechRecognizer(ctx)
    r.setRecognitionListener(listenerFor(r))
    recognizer = r

    val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
      putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
      putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
      putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5)
      if (Build.VERSION.SDK_INT >= 33 && hints.isNotEmpty()) {
        putStringArrayListExtra(RecognizerIntent.EXTRA_BIASING_STRINGS, ArrayList(hints))
      }
      putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, ctx.packageName)
      if (!language.isNullOrBlank()) putExtra(RecognizerIntent.EXTRA_LANGUAGE, language)
      // Ask for a longer pause before it decides you have finished. Recognisers may ignore these;
      // the JS side restarts listening after each phrase anyway, so long notes still work.
      putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 2500L)
      putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 2000L)
    }
    r.startListening(intent)
  }

  private fun destroyRecognizer() {
    recognizer?.let {
      try {
        it.cancel()
      } catch (_: Exception) {
      }
      it.destroy()
    }
    recognizer = null
  }

  /**
   * Ends one recogniser. Only that instance is destroyed: JS restarts listening
   * straight after each phrase, and a late cleanup must not kill the new one.
   */
  private fun finish(owner: SpeechRecognizer) {
    main.post {
      try {
        owner.destroy()
      } catch (_: Exception) {
      }
      if (recognizer === owner) recognizer = null
    }
    sendEvent("onSpeechEnd", emptyMap<String, Any?>())
  }

  /** Events only flow from the recogniser that is current, never from one being torn down. */
  private fun listenerFor(owner: SpeechRecognizer) = object : RecognitionListener {
    private val current get() = recognizer === owner

    override fun onReadyForSpeech(params: Bundle?) {
      if (current) sendEvent("onSpeechStart", emptyMap<String, Any?>())
    }

    override fun onBeginningOfSpeech() {}

    override fun onRmsChanged(rmsdB: Float) {
      if (!current) return
      // Roughly ten updates a second is plenty for a level meter.
      val now = SystemClock.uptimeMillis()
      if (now - lastVolumeAt < 90) return
      lastVolumeAt = now
      sendEvent("onSpeechVolume", mapOf("rms" to rmsdB.toDouble()))
    }

    override fun onBufferReceived(buffer: ByteArray?) {}

    override fun onEndOfSpeech() {}

    override fun onError(error: Int) {
      if (!current) return
      sendEvent("onSpeechError", mapOf("code" to error))
      finish(owner)
    }

    override fun onResults(results: Bundle?) {
      if (!current) return
      val choices = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION).orEmpty()
      sendEvent("onSpeechResult", mapOf("text" to choices.firstOrNull().orEmpty(), "alternatives" to choices.drop(1).take(4)))
      finish(owner)
    }

    override fun onPartialResults(partialResults: Bundle?) {
      if (!current) return
      val text = partialResults?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull() ?: return
      sendEvent("onSpeechPartial", mapOf("text" to text))
    }

    override fun onEvent(eventType: Int, params: Bundle?) {}
  }

  /* ------------------------------------------------------- speech out */

  /**
   * Android 11+ hides other apps' services unless declared: the manifest's <queries> lists TTS_SERVICE for this.
   * (The int-flags query is deprecated from Android 13, hence the suppression for the older branch.)
   */
  @Suppress("DEPRECATION")
  private fun ttsEngineInstalled(ctx: Context): Boolean {
    return try {
      val intent = Intent(TextToSpeech.Engine.INTENT_ACTION_TTS_SERVICE)
      val pm = ctx.packageManager
      val found = if (Build.VERSION.SDK_INT >= 33) {
        pm.queryIntentServices(intent, PackageManager.ResolveInfoFlags.of(0L))
      } else {
        pm.queryIntentServices(intent, 0)
      }
      found.isNotEmpty()
    } catch (_: Exception) {
      false
    }
  }

  /** Starts binding the engine. Returns false if it could not even be created. */
  private fun createTts(): Boolean {
    return try {
      val ctx = appContext.reactContext ?: return false
      val generation = ++ttsGeneration
      val engine = TextToSpeech(ctx.applicationContext ?: ctx, TextToSpeech.OnInitListener { status ->
        // On failure this can run before the constructor returns, so finish on the main thread once `tts` is set.
        main.post { onTtsInit(generation, status) }
      })
      engine.setOnUtteranceProgressListener(progress)
      tts = engine
      true
    } catch (_: Exception) {
      false
    }
  }

  private fun onTtsInit(generation: Int, status: Int) {
    if (generation != ttsGeneration) return
    val engine = tts ?: return
    val waiting = pendingUtterance
    pendingUtterance = null
    if (status != TextToSpeech.SUCCESS) {
      // No usable engine: say so for the waiting reply. The next speak() or prepareSpeech() starts from scratch.
      shutdownTts()
      waiting?.let { (_, id) -> emit("onSpeakError", mapOf("id" to id, "code" to status)) }
      return
    }
    try {
      engine.setAudioAttributes(speechAttributes)
      chooseLanguage(engine)
    } catch (_: Exception) {
      // Keep the engine's defaults.
    }
    ttsReady = true
    waiting?.let { (text, id) -> startUtterance(engine, text, id) }
  }

  /** The replies are English: the phone's English (en-CA, en-GB…) when it has one, else US English, else the engine's default. */
  private fun chooseLanguage(engine: TextToSpeech) {
    val phone = Locale.getDefault()
    val wanted = if (phone.language == Locale.ENGLISH.language) phone else Locale.US
    for (locale in listOf(wanted, Locale.US)) {
      if (engine.isLanguageAvailable(locale) >= TextToSpeech.LANG_AVAILABLE) {
        engine.setLanguage(locale)
        return
      }
    }
  }

  private fun speakNow(text: String, id: String): Boolean {
    val engine = tts
    if (engine != null && ttsReady) return startUtterance(engine, text, id)
    // Still starting (or not started): keep only the newest request, as QUEUE_FLUSH would.
    pendingUtterance?.let { (_, old) -> emit("onSpeakDone", mapOf("id" to old, "stopped" to true)) }
    pendingUtterance = text to id
    if (engine == null && !createTts()) {
      pendingUtterance = null
      emit("onSpeakError", mapOf("id" to id, "code" to TextToSpeech.ERROR))
      return false
    }
    return true
  }

  private fun startUtterance(engine: TextToSpeech, text: String, id: String): Boolean {
    if (!requestFocus()) {
      // Refused (a phone call, say): stay quiet rather than talk over it. The reply is still on screen.
      emit("onSpeakError", mapOf("id" to id, "code" to ERR_NO_FOCUS))
      return false
    }
    currentUtterance = id
    // QUEUE_FLUSH cuts off whatever was playing; its onStop arrives later and leaves this utterance's focus alone.
    val ok = try {
      engine.speak(text.take(TextToSpeech.getMaxSpeechInputLength()), TextToSpeech.QUEUE_FLUSH, null, id) == TextToSpeech.SUCCESS
    } catch (_: Exception) {
      false
    }
    if (!ok) {
      currentUtterance = null
      abandonFocus()
      emit("onSpeakError", mapOf("id" to id, "code" to TextToSpeech.ERROR))
      resetFailedTts(engine)
    }
    return ok
  }

  /**
   * The engine itself refused to speak (not the audio focus: that means a call or other audio, not a broken engine).
   * Usually its binding has died: a TextToSpeech whose engine app was updated while MacroSnap stayed in memory may
   * never reconnect, and then every later speak() fails the same way. Drop it, so the next speak() takes the cold start
   * (createTts, onInit, then speak) and speechOutAvailable() turns false, which lets speech.ts's warm-up start a new
   * engine early. The failed reply is not retried here: JS has already settled it and opens the microphone again
   * shortly after. At most one reset per TTS_RESET_GAP_MS, so an engine that starts but keeps refusing isn't rebound
   * on every reply.
   */
  private fun resetFailedTts(engine: TextToSpeech) {
    if (tts !== engine) return
    val now = SystemClock.elapsedRealtime()
    if (now - lastTtsReset < TTS_RESET_GAP_MS) return
    lastTtsReset = now
    shutdownTts()
  }

  private fun stopTts() {
    pendingUtterance?.let { (_, id) -> emit("onSpeakDone", mapOf("id" to id, "stopped" to true)) }
    pendingUtterance = null
    val engine = tts
    if (engine != null && ttsReady) {
      try {
        engine.stop()
      } catch (_: Exception) {
      }
    }
    // The engine reports onStop for what it was saying (JS hears about it then). Let go of the focus now anyway,
    // so a missing report can never leave the person's music ducked.
    currentUtterance = null
    abandonFocus()
  }

  private fun shutdownTts() {
    ttsGeneration++
    ttsReady = false
    pendingUtterance = null
    currentUtterance = null
    tts?.let {
      try {
        it.stop()
      } catch (_: Exception) {
      }
      try {
        it.shutdown()
      } catch (_: Exception) {
      }
    }
    tts = null
    abandonFocus()
  }

  private fun audio(): AudioManager? {
    audioManager?.let { return it }
    val manager = try {
      appContext.reactContext?.getSystemService(AudioManager::class.java)
    } catch (_: Exception) {
      null
    }
    audioManager = manager
    return manager
  }

  /**
   * Transient, may-duck focus, held only while a reply plays: music dips under the reply and comes back, and the
   * focus is gone before JS opens the microphone again.
   */
  private fun requestFocus(): Boolean {
    if (focusRequest != null) return true
    val manager = audio() ?: return true
    val request = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
      .setAudioAttributes(speechAttributes)
      .setOnAudioFocusChangeListener(AudioManager.OnAudioFocusChangeListener { change -> onFocusChange(change) }, main)
      .build()
    val granted = try {
      manager.requestAudioFocus(request) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED
    } catch (_: Exception) {
      false
    }
    if (granted) focusRequest = request
    return granted
  }

  /** Runs on the main thread (the listener's Handler). */
  private fun onFocusChange(change: Int) {
    if (change == AudioManager.AUDIOFOCUS_LOSS || change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) {
      // A call or another app needs the audio: stop instead of talking over it. The engine's onStop tells JS.
      try {
        tts?.stop()
      } catch (_: Exception) {
      }
      currentUtterance = null
      abandonFocus()
    }
  }

  private fun abandonFocus() {
    val request = focusRequest ?: return
    focusRequest = null
    try {
      audioManager?.abandonAudioFocusRequest(request)
    } catch (_: Exception) {
    }
  }

  /** Engine callbacks arrive on a binder thread; sendEvent is safe from any thread. Fields change only on main. */
  private val progress = object : UtteranceProgressListener() {
    override fun onStart(utteranceId: String?) {
      if (utteranceId != null) emit("onSpeakStart", mapOf("id" to utteranceId))
    }

    override fun onDone(utteranceId: String?) = ended(utteranceId, "onSpeakDone", false, null)

    // Not abstract, but without this override stopped and flushed utterances would never report.
    override fun onStop(utteranceId: String?, interrupted: Boolean) = ended(utteranceId, "onSpeakDone", true, null)

    override fun onError(utteranceId: String?, errorCode: Int) = ended(utteranceId, "onSpeakError", false, errorCode)

    @Deprecated("Deprecated in Java")
    override fun onError(utteranceId: String?) = ended(utteranceId, "onSpeakError", false, TextToSpeech.ERROR)
  }

  private fun ended(id: String?, event: String, stopped: Boolean, code: Int?) {
    if (id == null) return
    emit(event, if (code == null) mapOf("id" to id, "stopped" to stopped) else mapOf("id" to id, "code" to code))
    main.post {
      // A flushed utterance's late report must not drop the focus the next one holds.
      if (currentUtterance == id) {
        currentUtterance = null
        abandonFocus()
      }
    }
  }

  /** sendEvent for text-to-speech callbacks, which can arrive after the app context is gone. */
  private fun emit(name: String, body: Map<String, Any?>) {
    try {
      sendEvent(name, body)
    } catch (_: Exception) {
    }
  }

  /* ---------------------------------------------------------- screen */

  private fun applyKeepScreenOn(): Boolean {
    val activity = try {
      appContext.currentActivity
    } catch (_: Exception) {
      null
    }
    // No window in headless JS (the widget task) or while the app is between activities.
    val window = activity?.window ?: return false
    if (keepScreenOn) {
      window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
    } else {
      window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
    }
    return true
  }

  /* ---------------------------------------------------- rest countdown */

  @SuppressLint("MissingPermission")
  private fun showCountdown(endAt: Long, title: String, body: String): Boolean {
    val ctx = context
    val remaining = endAt - System.currentTimeMillis()
    if (remaining <= 0) return false
    if (Build.VERSION.SDK_INT >= 33 &&
      ContextCompat.checkSelfPermission(ctx, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
    ) {
      return false
    }
    val manager = NotificationManagerCompat.from(ctx)
    if (!manager.areNotificationsEnabled()) return false

    if (Build.VERSION.SDK_INT >= 26) {
      val channel = NotificationChannel(REST_CHANNEL, "Rest timer countdown", NotificationManager.IMPORTANCE_LOW).apply {
        description = "Time left between sets, on the lock screen. Silent; the alert when rest ends is separate."
        setShowBadge(false)
      }
      ctx.getSystemService(NotificationManager::class.java)?.createNotificationChannel(channel)
    }

    val launch = ctx.packageManager.getLaunchIntentForPackage(ctx.packageName)?.apply {
      flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
    }
    val open = launch?.let {
      PendingIntent.getActivity(ctx, REST_NOTIFICATION_ID, it, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
    }

    val notification = NotificationCompat.Builder(ctx, REST_CHANNEL)
      .setSmallIcon(R.drawable.macrosnap_ic_timer)
      .setColor(0xFF5EEAD4.toInt())
      .setContentTitle(title)
      .setContentText(body)
      .setWhen(endAt)
      .setShowWhen(true)
      .setUsesChronometer(true)
      .setChronometerCountDown(true)
      .setOngoing(true)
      .setOnlyAlertOnce(true)
      .setSilent(true)
      .setCategory(NotificationCompat.CATEGORY_STOPWATCH)
      .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
      // Disappears by itself when rest is over, just as the "Rest's up" alert arrives.
      .setTimeoutAfter(remaining)
      .apply { if (open != null) setContentIntent(open) }
      .build()

    return try {
      manager.notify(REST_NOTIFICATION_ID, notification)
      true
    } catch (_: SecurityException) {
      false
    }
  }
}
