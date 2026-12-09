import { BaseOcrProvider, createDocumentError } from "./base-provider.js";
import { OCR_STATUS } from "../types.js";
import { buildOcrResult } from "../utils.js";
import { extractDocxText, getDocumentText } from "../../../utils/document-utils.js";
import { initializeTesseractWorker, terminateTesseractWorker } from "../worker-pool.js";
import { createSimpleCache } from "../../../utils/performance.js";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function shouldSkipHeavyProcessing(file) {
  const size = Number(file?.size || 0);
  return size > MAX_IMAGE_BYTES;
}

function logOcrEvent(step, details = {}) {
  if (typeof console === "undefined") {
    return;
  }

  console.info(`[ocr] ${step}`, details);
}

function logOcrError(step, error, details = {}) {
  if (typeof console === "undefined") {
    return;
  }

  console.error(`[ocr] ${step}`, details, error?.stack || error);
}

function getRecognitionInput(image) {
  if (!image) {
    return image;
  }

  if (typeof image === "string") {
    return image;
  }

  if (typeof image === "object") {
    if (typeof image.path === "string" && image.path.trim()) {
      return image.path;
    }

    if (typeof File !== "undefined" && image instanceof File) {
      return image;
    }

    if (typeof Blob !== "undefined" && image instanceof Blob) {
      return image;
    }
  }

  return image;
}

const imageTextCache = createSimpleCache({ maxEntries: 20, ttlMs: 15 * 60 * 1000 });

function getCacheKey(image) {
  const rawName = image?.name || image?.fileName || "";
  const rawType = image?.type || "";
  const rawSize = Number(image?.size || 0);
  return `${rawType}:${rawSize}:${rawName}`.toLowerCase();
}

export class TesseractOcrProvider extends BaseOcrProvider {
  getProviderName() {
    return "tesseract";
  }

  async processImage(image, options = {}) {
    let imageName = image?.name || image?.fileName || "image";
    const mimeType = image?.type || "";

    logOcrEvent("file detected", { imageName, mimeType, size: image?.size || 0, kind: "image" });

    if (typeof image === 'string') {
      try {
        const pathMod = await import('path');
        imageName = pathMod.basename(image) || image;
      } catch (e) {
        imageName = image;
      }
    }

    const isImage = /^image\//.test(mimeType) || /\.(jpe?g|png|webp)$/i.test(imageName);
    logOcrEvent("ocr method selected", { provider: this.getProviderName(), method: "tesseract", imageName, mimeType, isImage });

    if (!isImage) {
      return buildOcrResult({
        provider: this.getProviderName(),
        status: OCR_STATUS.ERROR,
        message: "Tesseract.js only supports image files.",
        details: {
          imageName,
          extractedText: "",
          confidence: 0,
          error: {
            code: "unsupported_file_type",
            message: "Tesseract.js only supports image files."
          }
        }
      });
    }

    if (shouldSkipHeavyProcessing(image)) {
      return buildOcrResult({
        provider: this.getProviderName(),
        status: OCR_STATUS.ERROR,
        message: "Image is too large for OCR processing.",
        details: {
          imageName,
          extractedText: "",
          confidence: 0,
          error: {
            code: "image_too_large",
            message: "Image is too large for OCR processing."
          }
        }
      });
    }

    try {
      const cacheKey = getCacheKey(image);
      const cachedResult = imageTextCache.get(cacheKey);
      if (cachedResult) {
        return cachedResult;
      }

      const worker = await initializeTesseractWorker({
        ...this.config,
        language: this.config?.language || "eng"
      });

      try {
        const recognitionInput = getRecognitionInput(image);
        logOcrEvent("assets loaded", { imageName, language: this.config?.language || "eng" });
        logOcrEvent("recognition started", { imageName, inputType: typeof recognitionInput, language: this.config?.language || "eng" });
        const recognitionPromise = worker.recognize(recognitionInput);
        const timeoutMs = Number(this.config?.timeoutMs || 30000);
        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(() => reject(new Error("OCR timed out")), timeoutMs);
        });

        const result = await Promise.race([recognitionPromise, timeoutPromise]);
        const extractedText = String(result?.data?.text || "").trim();
        logOcrEvent("recognition finished", { imageName, textLength: extractedText.length, confidence: Number(result?.data?.confidence || 0) });

        const response = buildOcrResult({
          provider: this.getProviderName(),
          status: OCR_STATUS.SUCCESS,
          message: "OCR completed successfully.",
          details: {
            imageName,
            extractedText,
            confidence: Number(result?.data?.confidence || 0),
            providerConfig: {
              provider: this.getProviderName(),
              language: this.config?.language || "eng",
              useProxy: Boolean(this.config?.useProxy),
              proxyUrl: this.config?.proxyUrl || ""
            },
            options
          }
        });

        imageTextCache.set(cacheKey, response);
        return response;
      } finally {
        logOcrEvent("worker reused", { imageName });
      }
    } catch (error) {
      logOcrError("ocr failed", error, { imageName, mimeType, provider: this.getProviderName() });
      return buildOcrResult({
        provider: this.getProviderName(),
        status: OCR_STATUS.ERROR,
        message: "Unable to process this image. Please try another image or check the file format.",
        details: {
          imageName,
          extractedText: "",
          confidence: 0,
          error: {
            code: "ocr_failed",
            message: "Unable to process this image. Please try another image or check the file format.",
            detail: error?.message || "OCR processing failed."
          }
        }
      });
    }
  }

  async processDocument(document, options = {}) {
    const documentName = document?.name || document?.fileName || "document";
    const fileType = (document?.type || "").toLowerCase();

    if (fileType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" || /\.docx$/i.test(documentName)) {
      logOcrEvent("file detected", { documentName, mimeType: fileType, kind: "docx" });
      try {
        const extractedText = await extractDocxText(document, this.config);

        if (!extractedText || !String(extractedText).trim()) {
          throw new Error("The DOCX file did not contain extractable text.");
        }

        logOcrEvent("ocr method selected", { provider: this.getProviderName(), method: "docx", documentName });

        return buildOcrResult({
          provider: this.getProviderName(),
          status: OCR_STATUS.SUCCESS,
          message: "DOCX text extracted successfully.",
          details: {
            imageName: documentName,
            extractedText,
            confidence: 1,
            options
          }
        });
      } catch (error) {
        logOcrError("docx extraction failed", error, { documentName });
        return createDocumentError(error, documentName);
      }
    }

    if (fileType === "application/pdf" || /\.pdf$/i.test(documentName)) {
      logOcrEvent("file detected", { documentName, mimeType: fileType, kind: "pdf" });
      try {
        const extractedText = await getDocumentText(document, this.config);

        if (extractedText && extractedText.trim()) {
          logOcrEvent("ocr method selected", { provider: this.getProviderName(), method: "pdf", documentName });
          return buildOcrResult({
            provider: this.getProviderName(),
            status: OCR_STATUS.SUCCESS,
            message: "PDF text extracted successfully.",
            details: {
              imageName: documentName,
              extractedText,
              confidence: 1,
              options
            }
          });
        }

        return buildOcrResult({
          provider: this.getProviderName(),
          status: OCR_STATUS.ERROR,
          message: "PDF text was not detected. Falling back to OCR is not implemented yet.",
          details: {
            imageName: documentName,
            extractedText: "",
            confidence: 0,
            error: {
              code: "selectable_text_not_found",
              message: "PDF text was not detected. Falling back to OCR is not implemented yet."
            }
          }
        });
      } catch (error) {
        return createDocumentError(error, documentName);
      }
    }

    return buildOcrResult({
      provider: this.getProviderName(),
      status: OCR_STATUS.ERROR,
      message: "Unsupported document type.",
      details: {
        imageName: documentName,
        extractedText: "",
        confidence: 0,
        error: {
          code: "unsupported_document_type",
          message: "Unsupported document type."
        }
      }
    });
  }
}
