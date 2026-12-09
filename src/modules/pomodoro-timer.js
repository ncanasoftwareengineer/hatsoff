/*
===========================================
GoNotB Pomodoro Timer
src/modules/pomodoro-timer.js
===========================================
*/

import {
  getPomodoroSettings,
  showPomodoroNotification,
  shouldAutoStartBreak,
  shouldAutoStartFocus
} from "./pomodoro-settings.js";

const STORAGE_KEY = "gonotb_pomodoro_timer";

const TIMER_MODE = {
  FOCUS: "focus",
  SHORT_BREAK: "shortBreak",
  LONG_BREAK: "longBreak"
};

let settings = getPomodoroSettings();

let state = {

  mode: TIMER_MODE.FOCUS,

  running: false,

  secondsRemaining: settings.focusMinutes * 60,

  totalSeconds: settings.focusMinutes * 60,

  completedSessions: 0

};

let interval = null;

const listeners = [];

loadState();
if (state.running) {
    interval = setInterval(tick, 1000);
}

function notify() {

  listeners.forEach(listener => {

    listener({
      ...state
    });

  });

}

function saveState() {

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(state)
  );

}

function loadState() {

  try {

    const saved =
      JSON.parse(
        localStorage.getItem(STORAGE_KEY)
      );

    if (saved) {

      state = {
        ...state,
        ...saved
      };

    }

  } catch {

    saveState();

  }

}

export function subscribePomodoro(callback) {

  listeners.push(callback);

  callback({
    ...state
  });

}

export function getPomodoroState() {

  return {
    ...state
  };

}

export function isRunning() {

  return state.running;

}

export function getCurrentMode() {

  return state.mode;

}

export function getSecondsRemaining() {

  return state.secondsRemaining;

}

export function getCompletedSessions() {

  return state.completedSessions;

}
function setMode(mode) {

  settings = getPomodoroSettings();

  state.mode = mode;

  switch (mode) {

    case TIMER_MODE.FOCUS:

      state.secondsRemaining =
        settings.focusMinutes * 60;

      break;

    case TIMER_MODE.SHORT_BREAK:

      state.secondsRemaining =
        settings.shortBreakMinutes * 60;

      break;

    case TIMER_MODE.LONG_BREAK:

      state.secondsRemaining =
        settings.longBreakMinutes * 60;

      break;

  }

  saveState();

  notify();

}

function playAlarm() {

  if (!settings.soundEnabled) {

    return;

  }

  try {

    const audio = new Audio(
      "/assets/sounds/pomodoro-complete.mp3"
    );

    audio.volume = 0.7;

    audio.play();

  } catch (error) {

    console.warn(
      "Unable to play notification sound.",
      error
    );

  }

}

function finishCurrentSession() {

  playAlarm();

  if (state.mode === TIMER_MODE.FOCUS) {

    state.completedSessions++;

    showPomodoroNotification(

      "Focus Session Complete 🎉",

      "Time for a well-deserved break."

    );

    if (

      state.completedSessions %

      settings.sessionsBeforeLongBreak ===

      0

    ) {

      setMode(TIMER_MODE.LONG_BREAK);

    } else {

      setMode(TIMER_MODE.SHORT_BREAK);

    }

    if (shouldAutoStartBreak()) {

      startPomodoro();

    }

    return;

  }

  showPomodoroNotification(

    "Break Finished 🚀",

    "Ready for another focus session?"

  );

  setMode(TIMER_MODE.FOCUS);

  if (shouldAutoStartFocus()) {

    startPomodoro();

  }

}

function tick() {

  if (!state.running) {

    return;

  }

  state.secondsRemaining--;

  if (state.secondsRemaining <= 0) {

    state.running = false;

    clearInterval(interval);

    interval = null;

    finishCurrentSession();

    return;

  }

  saveState();

  notify();

}
export function startPomodoro() {

  if (state.running) {

    return;

  }

  state.running = true;

  saveState();

  notify();

  interval = setInterval(

    tick,

    1000

  );

}

export function pausePomodoro() {

  if (!state.running) {

    return;

  }

  state.running = false;

  clearInterval(interval);

  interval = null;

  saveState();

  notify();

}

export function togglePomodoro() {

  if (state.running) {

    pausePomodoro();

  } else {

    startPomodoro();

  }

}

export function resetPomodoro() {

  pausePomodoro();

  settings = getPomodoroSettings();

  switch (state.mode) {

    case TIMER_MODE.FOCUS:

      state.secondsRemaining =
settings.focusMinutes * 60;

state.totalSeconds =
settings.focusMinutes * 60;

      break;

    case TIMER_MODE.SHORT_BREAK:

      state.secondsRemaining =
settings.shortBreakMinutes * 60;

state.totalSeconds =
settings.shortBreakMinutes * 60;
      break;

    case TIMER_MODE.LONG_BREAK:

     state.secondsRemaining =
settings.longBreakMinutes * 60;

state.totalSeconds =
settings.longBreakMinutes * 60;

      break;

  }

  saveState();

  notify();

}

export function skipPomodoroPhase() {

  pausePomodoro();

  finishCurrentSession();

}
export function switchToFocus() {

  pausePomodoro();

  setMode(TIMER_MODE.FOCUS);

}

export function switchToShortBreak() {

  pausePomodoro();

  setMode(TIMER_MODE.SHORT_BREAK);

}

export function switchToLongBreak() {

  pausePomodoro();

  setMode(TIMER_MODE.LONG_BREAK);

}

export function formatPomodoroTime(totalSeconds) {

  const minutes = Math.floor(totalSeconds / 60);

  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

}

export function destroyPomodoro() {

  pausePomodoro();

  listeners.length = 0;

}

export {

  TIMER_MODE

};