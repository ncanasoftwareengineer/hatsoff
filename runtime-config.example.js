// Create a copy of this file named `runtime-config.js` in the project root
// and fill in your keys. Do NOT commit `runtime-config.js` to source control.
// OCR settings are optional. Leave OCR.space API keys empty if you want the service to stay on the local Tesseract.js path.
// Cloud OCR secrets should stay on the server; expose only a proxy endpoint to the browser.

// Example:
// window.__GONOTB_CONFIG__ = {
//   VITE_SUPABASE_URL: "https://your-project.supabase.co",
//   VITE_SUPABASE_ANON_KEY: "your-anon-key",
// };

window.__GONOTB_CONFIG__ = {
  VITE_SUPABASE_URL: "https://your-project.supabase.co",
  VITE_SUPABASE_ANON_KEY: "your-supabase-anon-key",
  VITE_OCR_PROVIDER: "tesseract",
  VITE_OCR_LANGUAGE: "eng",
  VITE_OCR_API_KEY: "",
  VITE_OCR_USE_PROXY: "false",
  VITE_OCR_PROXY_URL: "",
  VITE_OCR_TIMEOUT_MS: "30000",
  VITE_OCR_DEBUG: "false",
  VITE_OCR_CONFIDENCE_THRESHOLD: "70"
};
