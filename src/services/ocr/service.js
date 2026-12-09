import { getOcrConfig } from "./config.js";
import { createOcrProvider } from "./provider-factory.js";
import { OCR_PROVIDER_TYPES, OCR_STATUS } from "./types.js";
import { buildOcrResult } from "./utils.js";

function createFallbackResult(primaryResult, fallbackResult) {
  if (!primaryResult || primaryResult.status === OCR_STATUS.SUCCESS) {
    return primaryResult;
  }

  if (!fallbackResult) {
    return primaryResult;
  }

  return {
    ...fallbackResult,
    details: {
      ...(fallbackResult.details || {}),
      fallbackFrom: primaryResult.provider,
      fallbackReason: primaryResult.message
    }
  };
}

function shouldUseFallback(primaryResult, threshold) {
  if (!primaryResult) {
    return false;
  }

  if (primaryResult.status !== OCR_STATUS.SUCCESS) {
    return true;
  }

  return Number(primaryResult?.confidence || 0) < threshold;
}

function logOcrServiceEvent(step, details = {}) {
  if (typeof console === "undefined") {
    return;
  }

  console.info(`[ocr-service] ${step}`, details);
}

export function createOcrService(config = getOcrConfig(), providerFactory = createOcrProvider) {
  // Use local Tesseract as the primary provider and OCR.space only as a fallback
  const primaryProviderType = OCR_PROVIDER_TYPES.TESSERACT;
  const fallbackProviderType = OCR_PROVIDER_TYPES.OCRSPACE;
  const primaryProvider = providerFactory({ ...config, provider: primaryProviderType });
  const fallbackProvider = providerFactory({ ...config, provider: fallbackProviderType });
  const threshold = Number(config?.confidenceThreshold || 70);

  return {
    async initialize() {
      return {
        primary: await primaryProvider.initialize(),
        fallback: await fallbackProvider.initialize()
      };
    },

    async processImage(image, options = {}) {
      logOcrServiceEvent("processImage started", { hasImage: Boolean(image), imageName: image?.name || image?.fileName || "" });

      if (!image) {
        return buildOcrResult({
          provider: primaryProvider.getProviderName(),
          status: OCR_STATUS.ERROR,
          message: "No image was provided for OCR.",
          details: { imageName: "" }
        });
      }

      const primaryResult = await primaryProvider.processImage(image, options);
      logOcrServiceEvent("processImage completed", { provider: primaryResult?.provider || primaryProvider.getProviderName(), status: primaryResult?.status, confidence: Number(primaryResult?.details?.confidence || 0) });

      if (!shouldUseFallback(primaryResult, threshold)) {
        return primaryResult;
      }

      try {
        const fallbackResult = await fallbackProvider.processImage(image, options);
        return createFallbackResult(primaryResult, fallbackResult);
      } catch (fallbackError) {
        return {
          ...primaryResult,
          details: {
            ...(primaryResult?.details || {}),
            fallbackError: fallbackError?.message || "Fallback OCR provider failed."
          }
        };
      }
    },

    async processDocument(document, options = {}) {
      logOcrServiceEvent("processDocument started", { hasDocument: Boolean(document), documentName: document?.name || document?.fileName || "" });

      if (!document) {
        return buildOcrResult({
          provider: primaryProvider.getProviderName(),
          status: OCR_STATUS.ERROR,
          message: "No document was provided for extraction.",
          details: { imageName: "" }
        });
      }

      const result = await primaryProvider.processDocument(document, options);
      logOcrServiceEvent("processDocument completed", { provider: result?.provider || primaryProvider.getProviderName(), status: result?.status, confidence: Number(result?.details?.confidence || 0) });
      return result;
    }
  };
}
