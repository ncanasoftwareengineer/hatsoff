/*
===========================================
GoNotB Pomodoro Settings
===========================================
*/

const STORAGE_KEY = "gonotb_pomodoro_settings";

const DEFAULT_SETTINGS = {

  focusMinutes: 25,

  shortBreakMinutes: 5,

  longBreakMinutes: 15,

  sessionsBeforeLongBreak: 4,

  autoStartBreak: false,

  autoStartFocus: false,

  soundEnabled: true,

  notificationsEnabled: true

};

function cloneDefaults() {

  return JSON.parse(
    JSON.stringify(DEFAULT_SETTINGS)
  );

}

export function getPomodoroSettings() {

  try {

    const stored = JSON.parse(
      localStorage.getItem(STORAGE_KEY)
    );

    if (!stored) {

      savePomodoroSettings(
        cloneDefaults()
      );

      return cloneDefaults();

    }

    return {

      ...cloneDefaults(),

      ...stored

    };

  } catch {

    savePomodoroSettings(
      cloneDefaults()
    );

    return cloneDefaults();

  }

}

export function savePomodoroSettings(settings) {

  localStorage.setItem(

    STORAGE_KEY,

    JSON.stringify(settings)

  );

}
export function updatePomodoroSettings(updates) {

  const settings = {

    ...getPomodoroSettings(),

    ...updates

  };

  savePomodoroSettings(settings);

  return settings;

}

export function resetPomodoroSettings() {

  const defaults = cloneDefaults();

  savePomodoroSettings(defaults);

  return defaults;

}

export function getFocusMinutes() {

  return getPomodoroSettings().focusMinutes;

}

export function getShortBreakMinutes() {

  return getPomodoroSettings().shortBreakMinutes;

}

export function getLongBreakMinutes() {

  return getPomodoroSettings().longBreakMinutes;

}

export function getSessionsBeforeLongBreak() {

  return getPomodoroSettings().sessionsBeforeLongBreak;

}
export function isSoundEnabled() {

  return getPomodoroSettings().soundEnabled;

}

export function isNotificationsEnabled() {

  return getPomodoroSettings().notificationsEnabled;

}

export function shouldAutoStartBreak() {

  return getPomodoroSettings().autoStartBreak;

}

export function shouldAutoStartFocus() {

  return getPomodoroSettings().autoStartFocus;

}

export function enableNotifications() {

  if (!("Notification" in window)) {

    return Promise.resolve("unsupported");

  }

  if (Notification.permission === "granted") {

    return Promise.resolve("granted");

  }

  return Notification.requestPermission();

}

export function showPomodoroNotification(title, body) {

  if (!isNotificationsEnabled()) {

    return;

  }

  if (!("Notification" in window)) {

    return;

  }

  if (Notification.permission !== "granted") {

    return;

  }

  new Notification(title, {

    body,

    icon: "/favicon.ico"

  });

}