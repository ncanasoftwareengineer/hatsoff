import { OcrProviderInterface } from "../interface.js";
import { OCR_STATUS } from "../types.js";
import { buildOcrResult, getProviderDisplayName } from "../utils.js";

export function createDocumentError(error, imageName = "") {
  return buildOcrResult({
    provider: "tesseract",
    status: OCR_STATUS.ERROR,
    message: "Unable to extract text from this document.",
    details: {
      imageName,
      extractedText: "",
      confidence: 0,
      error: {
        code: "document_extraction_failed",
        message: "Unable to extract text from this document.",
        detail: error?.message || "Document extraction failed."
      }
    }
  });
}

export class BaseOcrProvider extends OcrProviderInterface {
  async initialize() {
    return {
      ok: true,
      provider: this.getProviderName(),
      message: `${getProviderDisplayName(this.getProviderName())} provider ready for integration.`
    };
  }

  async processImage(image, options = {}) {
    const imageName = image?.name || image?.fileName || "image";
    return this.createNotImplementedResponse(imageName, options);
  }

  async processDocument(document, options = {}) {
    const documentName = document?.name || document?.fileName || "document";
    return this.createNotImplementedResponse(documentName, options);
  }

  createNotImplementedResponse(imageName, options = {}) {
    const providerName = getProviderDisplayName(this.getProviderName());

    return buildOcrResult({
      provider: this.getProviderName(),
      status: OCR_STATUS.NOT_IMPLEMENTED,
      message: `${providerName} OCR is not implemented yet.`,
      details: {
        imageName,
        providerConfig: {
          provider: this.getProviderName(),
          language: this.config?.language || "eng",
          useProxy: Boolean(this.config?.useProxy),
          proxyUrl: this.config?.proxyUrl || ""
        },
        options
      }
    });
  }
}
