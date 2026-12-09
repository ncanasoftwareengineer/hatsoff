import { OCR_PROVIDER_TYPES } from "./types.js";

export function normalizeProviderName(value = "") {
  const normalizedValue = String(value || "").trim().toLowerCase();

  if (normalizedValue === OCR_PROVIDER_TYPES.OCRSPACE) {
    return OCR_PROVIDER_TYPES.OCRSPACE;
  }

  return OCR_PROVIDER_TYPES.TESSERACT;
}

export function resolveBoolean(value, fallback = false) {
  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "number") {
    return value > 0;
  }

  if (typeof value === "string") {
    const normalizedValue = value.trim().toLowerCase();

    if (["1", "true", "yes", "on"].includes(normalizedValue)) {
      return true;
    }

    if (["0", "false", "no", "off"].includes(normalizedValue)) {
      return false;
    }
  }

  return fallback;
}

export function isCloudProvider(provider) {
  return normalizeProviderName(provider) === OCR_PROVIDER_TYPES.OCRSPACE;
}

export function getProviderDisplayName(provider) {
  switch (normalizeProviderName(provider)) {
    case OCR_PROVIDER_TYPES.OCRSPACE:
      return "OCR.space";
    case OCR_PROVIDER_TYPES.TESSERACT:
    default:
      return "Tesseract.js";
  }
}

export function buildOcrResult({ provider, status, message, details = {} }) {
  const normalizedDetails = {
    ...(details || {}),
    extractedText: details?.extractedText || "",
    confidence: Number(details?.confidence || 0),
    imageName: details?.imageName || "",
    error: details?.error || null
  };

  return {
    provider: normalizeProviderName(provider),
    status,
    message,
    details: normalizedDetails,
    extractedText: normalizedDetails.extractedText,
    confidence: normalizedDetails.confidence,
    imageName: normalizedDetails.imageName,
    error: normalizedDetails.error
  };
}
