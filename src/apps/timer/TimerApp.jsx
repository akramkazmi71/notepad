import { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Pause, RotateCcw, Flag, SkipForward, Timer, Clock, Coffee } from 'lucide-react';
import { usePersistedState } from '../../hooks/usePersistedState';
import './TimerApp.css';

// Format a millisecond value as MM:SS.CS, expanding to HH:MM:SS.CS past 60 min.
function formatStopwatch(ms) {
  const totalCs = Math.floor(ms / 10);
  const cs = totalCs % 100;
  const totalSeconds = Math.floor(totalCs / 100);
  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60);
  const pad = (n, w = 2) => String(n).padStart(w, '0');
  const csPart = pad(cs);
  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}.${csPart}`;
  }
  return `${pad(minutes)}:${pad(seconds)}.${csPart}`;
}

// Format a millisecond value as HH:MM:SS (countdown display).
function formatCountdown(ms) {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

// Format a millisecond value as MM:SS (minutes may exceed 59).
function formatClock(ms) {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(minutes)}:${pad(seconds)}`;
}

// ------------------------------------------------------------------
// Shared audio helpers (reused by Countdown and Pomodoro)
// ------------------------------------------------------------------
// Create the shared AudioContext lazily (on a user gesture) and resume it.
function ensureAudioCtx(ref) {
  try {
    if (!ref.current) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      ref.current = new Ctx();
    } else if (ref.current.state === 'suspended') {
      ref.current.resume();
    }
  } catch {
    /* audio unavailable — ignore */
  }
  return ref.current || null;
}

// Play a few short oscillator beeps on an existing AudioContext.
// Returns the pending setTimeout ids so the caller can cancel them.
function playBeepsOn(ctx) {
  const ids = [];
  if (!ctx) return ids;
  try {
    if (ctx.state === 'suspended') ctx.resume();
    for (let i = 0; i < 3; i += 1) {
      const id = setTimeout(() => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      }, i * 320);
      ids.push(id);
    }
  } catch {
    /* audio unavailable — ignore */
  }
  return ids;
}

// ------------------------------------------------------------------
// Stopwatch
// ------------------------------------------------------------------
function Stopwatch() {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState([]);

  // accumulated ms from previous runs; startRef = performance.now() at last start
  const accumulatedRef = useRef(0);
  const startRef = useRef(0);
  const rafRef = useRef(null);

  const tick = useCallback(() => {
    setElapsed(accumulatedRef.current + (performance.now() - startRef.current));
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const stopLoop = useCallback(() => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  // Always clean up the animation frame on unmount.
  useEffect(() => () => stopLoop(), [stopLoop]);

  const handleStartPause = () => {
    if (running) {
      // pause: fold the current run into the accumulator
      accumulatedRef.current += performance.now() - startRef.current;
      stopLoop();
      setRunning(false);
      setElapsed(accumulatedRef.current);
    } else {
      startRef.current = performance.now();
      setRunning(true);
      stopLoop();
      rafRef.current = requestAnimationFrame(tick);
    }
  };

  const handleReset = () => {
    stopLoop();
    accumulatedRef.current = 0;
    startRef.current = 0;
    setRunning(false);
    setElapsed(0);
    setLaps([]);
  };

  const handleLap = () => {
    if (!running) return;
    const total = accumulatedRef.current + (performance.now() - startRef.current);
    setLaps((prev) => {
      const prevTotal = prev.length > 0 ? prev[0].total : 0;
      const lap = { num: prev.length + 1, total, split: total - prevTotal };
      return [lap, ...prev];
    });
  };

  return (
    <div className="timer-panel">
      <div className="timer-display" aria-live="off">
        {formatStopwatch(elapsed)}
      </div>

      <div className="timer-controls">
        <button
          type="button"
          className={`btn ${running ? 'btn-secondary' : 'btn-primary'}`}
          onClick={handleStartPause}
        >
          {running ? <Pause size={16} /> : <Play size={16} />}
          {running ? 'Pause' : 'Start'}
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleLap}
          disabled={!running}
        >
          <Flag size={16} />
          Lap
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleReset}
          disabled={elapsed === 0 && laps.length === 0}
        >
          <RotateCcw size={16} />
          Reset
        </button>
      </div>

      {laps.length > 0 && (
        <div className="timer-laps" role="list" aria-label="Lap times">
          <div className="timer-lap-header" aria-hidden="true">
            <span>Lap</span>
            <span>Split</span>
            <span>Total</span>
          </div>
          <div className="timer-lap-scroll">
            {laps.map((lap) => (
              <div className="timer-lap-row" role="listitem" key={lap.num}>
                <span className="timer-lap-num">#{lap.num}</span>
                <span className="timer-lap-time">{formatStopwatch(lap.split)}</span>
                <span className="timer-lap-time">{formatStopwatch(lap.total)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------------
// Countdown Timer
// ------------------------------------------------------------------
const PRESETS = [
  { label: '1:00', seconds: 60 },
  { label: '5:00', seconds: 300 },
  { label: '10:00', seconds: 600 },
];

function Countdown() {
  // Persisted last-entered duration (in seconds).
  const [duration, setDuration] = usePersistedState('timerLastDuration', 300);

  const [remaining, setRemaining] = useState(duration * 1000);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);

  const deadlineRef = useRef(0);
  const rafRef = useRef(null);
  const audioCtxRef = useRef(null);
  const beepTimersRef = useRef([]);

  const clampedDuration = Math.max(0, duration);

  // Derive H/M/S from the stored duration for the inputs.
  const hours = Math.floor(clampedDuration / 3600);
  const minutes = Math.floor((clampedDuration % 3600) / 60);
  const seconds = clampedDuration % 60;

  const stopLoop = useCallback(() => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const clearBeeps = useCallback(() => {
    beepTimersRef.current.forEach((id) => clearTimeout(id));
    beepTimersRef.current = [];
  }, []);

  // Play a few short oscillator beeps. AudioContext is created lazily on gesture.
  const playBeeps = useCallback(() => {
    const ctx = ensureAudioCtx(audioCtxRef);
    clearBeeps();
    beepTimersRef.current = playBeepsOn(ctx);
  }, [clearBeeps]);

  const tick = useCallback(() => {
    const rem = deadlineRef.current - performance.now();
    if (rem <= 0) {
      setRemaining(0);
      setRunning(false);
      setFinished(true);
      stopLoop();
      playBeeps();
      return;
    }
    setRemaining(rem);
    rafRef.current = requestAnimationFrame(tick);
  }, [stopLoop, playBeeps]);

  // Clean up loop, beeps and audio on unmount.
  useEffect(
    () => () => {
      stopLoop();
      clearBeeps();
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    },
    [stopLoop, clearBeeps]
  );

  const setPartial = (part, raw, max) => {
    if (running) return;
    let v = Number.parseInt(raw, 10);
    if (Number.isNaN(v)) v = 0;
    v = Math.min(max, Math.max(0, v));
    const next = {
      h: hours,
      m: minutes,
      s: seconds,
      [part]: v,
    };
    const total = next.h * 3600 + next.m * 60 + next.s;
    setDuration(total);
    setRemaining(total * 1000);
    setFinished(false);
  };

  const applyPreset = (secs) => {
    if (running) return;
    setDuration(secs);
    setRemaining(secs * 1000);
    setFinished(false);
  };

  const handleStartPause = () => {
    if (running) {
      stopLoop();
      setRunning(false);
      return;
    }
    // Starting fresh after finish/reset uses the full duration.
    const startMs = finished || remaining <= 0 ? clampedDuration * 1000 : remaining;
    if (startMs <= 0) return;
    setFinished(false);
    setRemaining(startMs);
    deadlineRef.current = performance.now() + startMs;
    setRunning(true);
    stopLoop();
    // Create/resume AudioContext on this gesture so the beep can play later.
    ensureAudioCtx(audioCtxRef);
    rafRef.current = requestAnimationFrame(tick);
  };

  const handleReset = () => {
    stopLoop();
    clearBeeps();
    setRunning(false);
    setFinished(false);
    setRemaining(clampedDuration * 1000);
  };

  return (
    <div className="timer-panel">
      <div
        className={`timer-display ${finished ? 'timer-display-finished' : ''}`}
        aria-live="off"
      >
        {formatCountdown(remaining)}
      </div>

      {finished && (
        <div className="timer-timesup" role="status">
          Time&apos;s up!
        </div>
      )}

      <div className="timer-inputs" aria-disabled={running}>
        <label className="timer-field">
          <span className="timer-field-label">Hours</span>
          <input
            type="number"
            min="0"
            max="99"
            value={hours}
            disabled={running}
            onChange={(e) => setPartial('h', e.target.value, 99)}
            aria-label="Hours"
          />
        </label>
        <span className="timer-colon" aria-hidden="true">:</span>
        <label className="timer-field">
          <span className="timer-field-label">Minutes</span>
          <input
            type="number"
            min="0"
            max="59"
            value={minutes}
            disabled={running}
            onChange={(e) => setPartial('m', e.target.value, 59)}
            aria-label="Minutes"
          />
        </label>
        <span className="timer-colon" aria-hidden="true">:</span>
        <label className="timer-field">
          <span className="timer-field-label">Seconds</span>
          <input
            type="number"
            min="0"
            max="59"
            value={seconds}
            disabled={running}
            onChange={(e) => setPartial('s', e.target.value, 59)}
            aria-label="Seconds"
          />
        </label>
      </div>

      <div className="timer-presets">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => applyPreset(p.seconds)}
            disabled={running}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="timer-controls">
        <button
          type="button"
          className={`btn ${running ? 'btn-secondary' : 'btn-primary'}`}
          onClick={handleStartPause}
          disabled={!running && clampedDuration === 0}
        >
          {running ? <Pause size={16} /> : <Play size={16} />}
          {running ? 'Pause' : 'Start'}
        </button>
        <button type="button" className="btn btn-secondary" onClick={handleReset}>
          <RotateCcw size={16} />
          Reset
        </button>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------
// Pomodoro
// ------------------------------------------------------------------
const PHASE_LABELS = { work: 'Work', short: 'Short break', long: 'Long break' };

function Pomodoro() {
  const [config, setConfig] = usePersistedState('pomodoroConfig', {
    work: 25,
    short: 5,
    long: 15,
    longEvery: 4,
  });

  const longEvery = Math.max(1, Math.floor(config.longEvery) || 1);

  const durationFor = useCallback(
    (p) => {
      const min = p === 'work' ? config.work : p === 'short' ? config.short : config.long;
      return Math.max(0, min) * 60000;
    },
    [config]
  );

  const [phase, setPhase] = useState('work');
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(0);
  const [remaining, setRemaining] = useState(() => Math.max(0, config.work) * 60000);
  const [flash, setFlash] = useState(false);

  const deadlineRef = useRef(0);
  const rafRef = useRef(null);
  const audioCtxRef = useRef(null);
  const beepTimersRef = useRef([]);
  // Mirror phase/completed into refs so the rAF loop reads current values.
  const phaseRef = useRef(phase);
  const completedRef = useRef(completed);
  const goToNextRef = useRef(null);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  useEffect(() => {
    completedRef.current = completed;
  }, [completed]);

  const stopLoop = useCallback(() => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const clearBeeps = useCallback(() => {
    beepTimersRef.current.forEach((id) => clearTimeout(id));
    beepTimersRef.current = [];
  }, []);

  const playBeeps = useCallback(() => {
    const ctx = ensureAudioCtx(audioCtxRef);
    clearBeeps();
    beepTimersRef.current = playBeepsOn(ctx);
  }, [clearBeeps]);

  const tick = useCallback(() => {
    const rem = deadlineRef.current - performance.now();
    if (rem <= 0) {
      setRemaining(0);
      stopLoop();
      playBeeps();
      setFlash(true);
      if (goToNextRef.current) goToNextRef.current(true);
      return;
    }
    setRemaining(rem);
    rafRef.current = requestAnimationFrame(tick);
  }, [stopLoop, playBeeps]);

  // Advance to the next phase. autoStart keeps the clock running into it.
  const goToNext = useCallback(
    (autoStart) => {
      const prevPhase = phaseRef.current;
      let nextPhase;
      if (prevPhase === 'work') {
        const nc = completedRef.current + 1;
        completedRef.current = nc;
        setCompleted(nc);
        // Every Nth work phase is followed by a long break.
        nextPhase = nc % longEvery === 0 ? 'long' : 'short';
      } else {
        nextPhase = 'work';
      }
      phaseRef.current = nextPhase;
      setPhase(nextPhase);
      const durMs = durationFor(nextPhase);
      setRemaining(durMs);
      stopLoop();
      if (autoStart && durMs > 0) {
        deadlineRef.current = performance.now() + durMs;
        setRunning(true);
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setRunning(false);
      }
    },
    [longEvery, durationFor, stopLoop, tick]
  );

  useEffect(() => {
    goToNextRef.current = goToNext;
  }, [goToNext]);

  // Clear the phase-change flash shortly after it starts.
  useEffect(() => {
    if (!flash) return undefined;
    const id = setTimeout(() => setFlash(false), 1800);
    return () => clearTimeout(id);
  }, [flash]);

  // Clean up loop, beeps and audio on unmount.
  useEffect(
    () => () => {
      stopLoop();
      clearBeeps();
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    },
    [stopLoop, clearBeeps]
  );

  const handleStartPause = () => {
    if (running) {
      stopLoop();
      setRunning(false);
      return;
    }
    // Resume from the paused remaining; start a fresh phase from its full length.
    let startMs = remaining;
    if (startMs <= 0) startMs = durationFor(phase);
    if (startMs <= 0) return;
    setFlash(false);
    setRemaining(startMs);
    deadlineRef.current = performance.now() + startMs;
    setRunning(true);
    stopLoop();
    // Create/resume AudioContext on this gesture so beeps can play later.
    ensureAudioCtx(audioCtxRef);
    rafRef.current = requestAnimationFrame(tick);
  };

  const handleReset = () => {
    stopLoop();
    clearBeeps();
    setRunning(false);
    setFlash(false);
    setRemaining(durationFor(phase));
  };

  const handleSkip = () => {
    clearBeeps();
    goToNext(running);
  };

  const setConfigField = (key, raw) => {
    let v = Number.parseInt(raw, 10);
    if (Number.isNaN(v)) v = 0;
    const min = key === 'longEvery' ? 1 : 0;
    v = Math.max(min, Math.min(999, v));
    setConfig((prev) => ({ ...prev, [key]: v }));
    // Editing the current phase's length (while paused) reflows the display.
    if (!running && key !== 'longEvery' && phase === key) {
      setRemaining(v * 60000);
    }
  };

  const inCycle = completed % longEvery;
  const dotsFilled = phase === 'long' ? longEvery : inCycle;

  const configFields = [
    { key: 'work', label: 'Work (min)', aria: 'Work minutes' },
    { key: 'short', label: 'Short break (min)', aria: 'Short break minutes' },
    { key: 'long', label: 'Long break (min)', aria: 'Long break minutes' },
    { key: 'longEvery', label: 'Long break after', aria: 'Long break after N pomodoros' },
  ];

  return (
    <div className="timer-panel">
      <div className={`timer-pom-phase timer-pom-${phase}`} role="status">
        {PHASE_LABELS[phase]}
      </div>

      <div className={`timer-display ${flash ? 'timer-pom-flash' : ''}`} aria-live="off">
        {formatClock(remaining)}
      </div>

      <div className="timer-pom-progress" aria-hidden="true">
        {Array.from({ length: longEvery }, (_, i) => (
          <span
            key={i}
            className={`timer-pom-dot ${i < dotsFilled ? 'timer-pom-dot-on' : ''}`}
          />
        ))}
      </div>

      <div className="timer-pom-meta">
        <span>
          Completed: <strong>{completed}</strong>
        </span>
        <span>
          Cycle: <strong>{dotsFilled}</strong> / {longEvery}
        </span>
      </div>

      <div className="timer-controls">
        <button
          type="button"
          className={`btn ${running ? 'btn-secondary' : 'btn-primary'}`}
          onClick={handleStartPause}
        >
          {running ? <Pause size={16} /> : <Play size={16} />}
          {running ? 'Pause' : 'Start'}
        </button>
        <button type="button" className="btn btn-secondary" onClick={handleReset}>
          <RotateCcw size={16} />
          Reset
        </button>
        <button type="button" className="btn btn-secondary" onClick={handleSkip}>
          <SkipForward size={16} />
          Skip
        </button>
      </div>

      <div className="timer-pom-config">
        {configFields.map((f) => (
          <label className="timer-pom-field" key={f.key}>
            <span className="timer-field-label">{f.label}</span>
            <input
              type="number"
              min={f.key === 'longEvery' ? 1 : 0}
              max="999"
              value={config[f.key]}
              onChange={(e) => setConfigField(f.key, e.target.value)}
              aria-label={f.aria}
            />
          </label>
        ))}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------
// Page
// ------------------------------------------------------------------
export default function TimerApp() {
  const [mode, setMode] = useState('timer');

  return (
    <div className="tool-app">
      <div className="timer-root">
        <div className="timer-segmented" role="tablist" aria-label="Mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'timer'}
            className={`timer-seg-btn ${mode === 'timer' ? 'timer-seg-active' : ''}`}
            onClick={() => setMode('timer')}
          >
            <Timer size={16} />
            Timer
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'stopwatch'}
            className={`timer-seg-btn ${mode === 'stopwatch' ? 'timer-seg-active' : ''}`}
            onClick={() => setMode('stopwatch')}
          >
            <Clock size={16} />
            Stopwatch
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'pomodoro'}
            className={`timer-seg-btn ${mode === 'pomodoro' ? 'timer-seg-active' : ''}`}
            onClick={() => setMode('pomodoro')}
          >
            <Coffee size={16} />
            Pomodoro
          </button>
        </div>

        {mode === 'stopwatch' ? (
          <Stopwatch />
        ) : mode === 'pomodoro' ? (
          <Pomodoro />
        ) : (
          <Countdown />
        )}
      </div>
    </div>
  );
}
