import { OCR_PROVIDER_TYPES } from "./types.js";
import { TesseractOcrProvider } from "./providers/tesseract-provider.js";
import { OcrSpaceProvider } from "./providers/ocr-space-provider.js";

export function createOcrProvider(config) {
  switch (config?.provider) {
    case OCR_PROVIDER_TYPES.OCRSPACE:
      return new OcrSpaceProvider(config);
    case OCR_PROVIDER_TYPES.TESSERACT:
    default:
      return new TesseractOcrProvider(config);
  }
}
