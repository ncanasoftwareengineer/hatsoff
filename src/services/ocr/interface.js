export class OcrProviderInterface {
  constructor(config) {
    this.config = config;
  }

  async initialize() {
    throw new Error("initialize() must be implemented by OCR providers");
  }

  async processImage(image, options = {}) {
    throw new Error("processImage() must be implemented by OCR providers");
  }

  getProviderName() {
    return this.config?.provider || "tesseract";
  }
}
