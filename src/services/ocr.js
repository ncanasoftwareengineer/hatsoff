import { createOcrService } from "./ocr/service.js";

const ocrService = createOcrService();

export async function imageToText(image) {
  const result = await ocrService.processImage(image);

  if (result?.status === "error") {
    // If OCR failed but returned extracted text (partial), prefer that.
    const partial = result?.details?.extractedText;
    if (partial && String(partial).trim()) {
      return partial;
    }

    // Log provider message in debug but return empty string so UI can continue.
    if (result?.details?.providerConfig) {
      const nodeEnv = typeof globalThis !== 'undefined' ? globalThis.process?.env?.NODE_ENV : undefined;
      if (typeof console !== 'undefined' && nodeEnv !== 'production') {
        console.debug('OCR provider error:', result?.message, result?.details?.error);
      }
    }

    return '';
  }

  return result?.details?.extractedText || result.message || "OCR processing is not implemented yet.";
}

export async function extractDocumentText(document) {
  const result = await ocrService.processDocument(document);

  if (result?.status === "error") {
    const partial = result?.details?.extractedText;
    if (partial && String(partial).trim()) {
      return partial;
    }

    throw new Error(result?.message || "Document extraction failed");
  }

  return result?.details?.extractedText || result.message || "Document extraction is not implemented yet.";
}