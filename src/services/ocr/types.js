export const OCR_PROVIDER_TYPES = Object.freeze({
  TESSERACT: "tesseract",
  OCRSPACE: "ocr-space"
});

export const OCR_STATUS = Object.freeze({
  NOT_IMPLEMENTED: "not-implemented",
  SUCCESS: "success",
  ERROR: "error"
});

export const DEFAULT_OCR_CONFIG = Object.freeze({
  provider: OCR_PROVIDER_TYPES.TESSERACT,
  language: "eng",
  apiKey: "",
  useProxy: false,
  proxyUrl: "",
  timeoutMs: 30000,
  enableDebugLogs: false
});
