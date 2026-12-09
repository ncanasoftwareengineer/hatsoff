import { BaseOcrProvider } from "./base-provider.js";
import { OCR_STATUS } from "../types.js";
import { buildOcrResult } from "../utils.js";

export class OcrSpaceProvider extends BaseOcrProvider {
  getProviderName() {
    return "ocr-space";
  }

  async initialize() {
    if (!this.config?.useProxy && !this.config?.proxyUrl?.trim()) {
      return {
        ok: false,
        provider: this.getProviderName(),
        message: "OCR.space requires a backend proxy. Browser builds do not use OCR API keys directly."
      };
    }

    return super.initialize();
  }

  async processImage(image, options = {}) {
    let imageName = image?.name || image?.fileName || "image";
    const mimeType = image?.type || "";

    if (typeof image === 'string') {
      try {
        const pathMod = await import('path');
        imageName = pathMod.basename(image) || image;
      } catch (e) {
        imageName = image;
      }
    }

    const isImage = /^image\//.test(mimeType) || /\.(jpe?g|png|webp)$/i.test(imageName);

    if (!isImage) {
      return buildOcrResult({
        provider: this.getProviderName(),
        status: OCR_STATUS.ERROR,
        message: "This file cannot be processed by OCR.space. Please upload a supported image file.",
        details: {
          imageName,
          extractedText: "",
          confidence: 0,
          error: {
            code: "unsupported_file_type",
            message: "This file cannot be processed by OCR.space. Please upload a supported image file."
          }
        }
      });
    }

    const proxyUrl = (this.config?.proxyUrl || "").trim();

    try {
      const hasUsableProxy = Boolean(this.config?.useProxy && proxyUrl);

      if (!hasUsableProxy) {
        return buildOcrResult({
          provider: this.getProviderName(),
          status: OCR_STATUS.ERROR,
          message: "OCR.space proxy is not configured or is unavailable. Please use local OCR instead.",
          details: {
            imageName,
            extractedText: "",
            confidence: 0,
            error: {
              code: "ocr_proxy_not_configured",
              message: "OCR.space proxy is not configured or is unavailable. Please use local OCR instead."
            },
            providerConfig: {
              provider: this.getProviderName(),
              useProxy: Boolean(this.config?.useProxy),
              proxyUrl
            }
          }
        });
      }

      const formData = new FormData();

      let fileToUpload = image;

      if (typeof image?.arrayBuffer === "function") {
        const arrayBuffer = await image.arrayBuffer();
        fileToUpload = new Blob([arrayBuffer], { type: mimeType || "application/octet-stream" });
      } else if (typeof File !== "undefined" && image instanceof File) {
        fileToUpload = image;
      } else if (typeof Blob !== "undefined" && image instanceof Blob) {
        fileToUpload = image;
      } else if (typeof image === "string") {
        // In Node, the image may be a file path — try to read the file bytes.
        try {
          const { readFile } = await import('node:fs/promises');
          const buffer = await readFile(image);
          fileToUpload = new Blob([buffer], { type: mimeType || 'application/octet-stream' });
        } catch (e) {
          // Fallback: upload the string as text (will likely fail OCR.space)
          fileToUpload = new Blob([image], { type: mimeType || 'text/plain' });
        }
      }

      formData.append("file", fileToUpload, imageName);

      const start = Date.now();
      if (this.config?.enableDebugLogs) {
        try { console.debug('[ocr-space] POST', proxyUrl, 'imageName=', imageName); } catch (e) {}
      }

      const response = await fetch(proxyUrl, {
        method: "POST",
        headers: {
          Accept: "application/json"
        },
        body: formData
      });

      const elapsed = Date.now() - start;
      const payload = await response.json().catch(() => ({}));

      if (this.config?.enableDebugLogs) {
        try { console.debug('[ocr-space] response', { status: response.status, ok: response.ok, elapsed, payload }); } catch (e) {}
      }

      if (!response.ok) {
        throw new Error(payload?.error || "OCR.space proxy request failed.");
      }

      if (!payload?.text || typeof payload.text !== "string") {
        throw new Error("OCR.space returned no extractable text.");
      }

      return buildOcrResult({
        provider: this.getProviderName(),
        status: OCR_STATUS.SUCCESS,
        message: "Image OCR completed successfully.",
        details: {
          imageName,
          extractedText: payload?.text || "",
          confidence: 1,
          providerConfig: {
            provider: this.getProviderName(),
            useProxy: Boolean(this.config?.useProxy),
            proxyUrl
          },
          options
        }
      });
    } catch (error) {
      return buildOcrResult({
        provider: this.getProviderName(),
        status: OCR_STATUS.ERROR,
        message: "Unable to extract text from the image. Please try again with a different file.",
        details: {
          imageName,
          extractedText: "",
          confidence: 0,
          error: {
            code: "ocr_proxy_failed",
            message: "Unable to extract text from the image. Please try again with a different file.",
            detail: error?.message || "OCR.space proxy request failed."
          },
          providerConfig: {
            provider: this.getProviderName(),
            useProxy: Boolean(this.config?.useProxy),
            proxyUrl
          }
        }
      });
    }
  }
}
