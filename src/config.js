const FALLBACK_CONFIG = {
  VITE_SUPABASE_URL: "https://wfexvnnjcweafuszaqpr.supabase.co",
  VITE_SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndmZXh2bm5qY3dlYWZ1c3phcXByIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODExNzI3MjgsImV4cCI6MjA5Njc0ODcyOH0.D4JA7A6tzhz3h6kpEH5Ea41TbQTB1mOTg2e0rqSGli4",
};

const runtimeConfig =
  typeof globalThis !== "undefined" && globalThis.__GONOTB_CONFIG__
    ? globalThis.__GONOTB_CONFIG__
    : {};

export function getConfigValue(key, fallback = "") {
  const fromRuntime = runtimeConfig[key];

  if (typeof fromRuntime === "string" && fromRuntime.trim()) {
    return fromRuntime.trim();
  }

  if (
    typeof window !== "undefined" &&
    window.__GONOTB_CONFIG__ &&
    typeof window.__GONOTB_CONFIG__[key] === "string" &&
    window.__GONOTB_CONFIG__[key].trim()
  ) {
    return window.__GONOTB_CONFIG__[key].trim();
  }

  if (
    typeof import.meta !== "undefined" &&
    import.meta.env &&
    typeof import.meta.env[key] === "string" &&
    import.meta.env[key].trim()
  ) {
    return import.meta.env[key].trim();
  }

  if (typeof FALLBACK_CONFIG[key] === "string" && FALLBACK_CONFIG[key].trim()) {
    return FALLBACK_CONFIG[key].trim();
  }

  return fallback;
}
