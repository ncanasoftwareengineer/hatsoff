// Runtime config for GoNotB
// Edit this file to inject runtime keys (do NOT commit secrets).
// Example:
// window.__GONOTB_CONFIG__ = {
//   VITE_SUPABASE_URL: "https://your-project.supabase.co",
//   VITE_SUPABASE_ANON_KEY: "your-anon-key",
// };

const runtimeConfig = {
  VITE_OCR_PROVIDER: "tesseract",
  VITE_OCR_USE_PROXY: "false",
  VITE_OCR_PROXY_URL: "/api/ocr"
};

// Enable OCR debug logs for troubleshooting (set to "false" in production)
runtimeConfig.VITE_OCR_DEBUG = "true";

if (typeof globalThis !== "undefined") {
  globalThis.__GONOTB_CONFIG__ = runtimeConfig;
}

if (typeof window !== "undefined") {
  window.__GONOTB_CONFIG__ = runtimeConfig;
}
