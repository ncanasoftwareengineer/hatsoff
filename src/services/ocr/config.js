import { getConfigValue } from "../../config.js";
import { DEFAULT_OCR_CONFIG, OCR_PROVIDER_TYPES } from "./types.js";
import { normalizeProviderName, resolveBoolean } from "./utils.js";

function getSafeOcrConfigValue(key, fallback = "", overrides = {}) {
  if (key === "VITE_OCR_API_KEY") {
    return "";
  }

  const overrideValue = overrides?.[key];
  if (typeof overrideValue === "string" && overrideValue.trim()) {
    return overrideValue.trim();
  }

  return getConfigValue(key, fallback);
}

function getRuntimeBaseUrl() {
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin;
  }

  const runtimeProcess = typeof globalThis !== "undefined" ? globalThis.process : undefined;
  if (runtimeProcess?.env?.APP_URL) {
    return runtimeProcess.env.APP_URL;
  }

  return "https://gonotb.netlify.app";
}

export function getResolvedOcrProxyUrl(config = {}, baseUrl = getRuntimeBaseUrl()) {
  const rawProxyUrl = String(config?.proxyUrl || "").trim();

  if (!rawProxyUrl) {
    return "";
  }

  if (/^https?:\/\//i.test(rawProxyUrl)) {
    if (/^(https?:\/\/)?(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(rawProxyUrl)) {
      return new URL("/api/ocr", baseUrl).toString();
    }

    return rawProxyUrl;
  }

  if (rawProxyUrl.startsWith("/")) {
    return new URL(rawProxyUrl, baseUrl).toString();
  }

  return rawProxyUrl;
}

export function resolveOcrAssetUrl(assetPath, baseUrl = getRuntimeBaseUrl()) {
  if (!assetPath) {
    return assetPath;
  }

  if (/^(data:|https?:\/\/|blob:|chrome-extension:|file:)/i.test(String(assetPath))) {
    return assetPath;
  }

  return new URL(String(assetPath), baseUrl).toString();
}

export function getOcrConfig(overrides = {}) {
  const provider = normalizeProviderName(getSafeOcrConfigValue("VITE_OCR_PROVIDER", DEFAULT_OCR_CONFIG.provider, overrides));
  const language = getSafeOcrConfigValue("VITE_OCR_LANGUAGE", DEFAULT_OCR_CONFIG.language, overrides);
  const apiKey = getSafeOcrConfigValue("VITE_OCR_API_KEY", DEFAULT_OCR_CONFIG.apiKey, overrides);
  const useProxy = resolveBoolean(getSafeOcrConfigValue("VITE_OCR_USE_PROXY", DEFAULT_OCR_CONFIG.useProxy, overrides), DEFAULT_OCR_CONFIG.useProxy);
  const proxyUrl = getSafeOcrConfigValue("VITE_OCR_PROXY_URL", DEFAULT_OCR_CONFIG.proxyUrl, overrides).trim();
  const timeoutMs = Number(getSafeOcrConfigValue("VITE_OCR_TIMEOUT_MS", DEFAULT_OCR_CONFIG.timeoutMs, overrides)) || DEFAULT_OCR_CONFIG.timeoutMs;
  const enableDebugLogs = resolveBoolean(getSafeOcrConfigValue("VITE_OCR_DEBUG", DEFAULT_OCR_CONFIG.enableDebugLogs, overrides), DEFAULT_OCR_CONFIG.enableDebugLogs);
  const useLocalFallbackProvider = provider === OCR_PROVIDER_TYPES.OCRSPACE && (!useProxy || !proxyUrl || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(proxyUrl));
  const effectiveProvider = useLocalFallbackProvider ? OCR_PROVIDER_TYPES.TESSERACT : provider;
  const assetBaseUrl = getRuntimeBaseUrl();
  const tesseractModulePath = resolveOcrAssetUrl("/ocr-assets/dist/tesseract.esm.min.js?v=20260707", assetBaseUrl);

  return {
    ...DEFAULT_OCR_CONFIG,
    provider: effectiveProvider,
    language,
    apiKey: "",
    useProxy,
    proxyUrl: getResolvedOcrProxyUrl({ proxyUrl }, assetBaseUrl),
    timeoutMs,
    enableDebugLogs,
    assetBaseUrl,
    tesseractModulePath,
    workerPath: resolveOcrAssetUrl("/ocr-assets/tesseract/worker.min.js", assetBaseUrl),
    corePath: resolveOcrAssetUrl("/ocr-assets/tesseract-core", assetBaseUrl),
    langPath: resolveOcrAssetUrl("/ocr-assets/tesseract-lang", assetBaseUrl),
    pdfWorkerPath: resolveOcrAssetUrl("/ocr-assets/pdfjs/pdf.worker.mjs", assetBaseUrl),
    pdfPath: resolveOcrAssetUrl("/ocr-assets/pdfjs/pdf.mjs", assetBaseUrl),
    docxAssetPath: resolveOcrAssetUrl("/ocr-assets/mammoth/mammoth.browser.min.js", assetBaseUrl)
  };
}

export function getOcrProviderHint() {
  const config = getOcrConfig();

  if (config.provider === OCR_PROVIDER_TYPES.OCRSPACE) {
    return {
      provider: config.provider,
      requiresApiKey: false,
      proxyRecommendation: "Use a backend proxy to keep OCR.space secrets off the browser bundle."
    };
  }

  return {
    provider: config.provider,
    requiresApiKey: false,
    proxyRecommendation: "Local Tesseract.js processing does not require a server-side secret."
  };
}
