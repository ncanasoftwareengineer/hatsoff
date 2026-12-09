import { resolveOcrAssetUrl } from "../services/ocr/config.js";

let pdfjsLib = null;
let pdfjsWorker = null;

async function getPdfJs(config = {}) {
  if (pdfjsLib && pdfjsWorker) {
    return { pdfjsLib, pdfjsWorker };
  }

  const assetBaseUrl = config?.assetBaseUrl || (typeof window !== "undefined" && window.location?.origin ? window.location.origin : "https://gonotb.netlify.app");
  const pdfPath = config?.pdfPath || resolveOcrAssetUrl("/ocr-assets/pdfjs/pdf.mjs", assetBaseUrl);
  const workerPath = config?.pdfWorkerPath || resolveOcrAssetUrl("/ocr-assets/pdfjs/pdf.worker.mjs", assetBaseUrl);

  pdfjsLib = await import(/* @vite-ignore */ pdfPath);
  pdfjsWorker = await import(/* @vite-ignore */ workerPath);
  pdfjsLib.GlobalWorkerOptions.workerSrc = workerPath;
  return { pdfjsLib, pdfjsWorker };
}

function getDocumentBytes(document) {
  if (!document) {
    return null;
  }

  if (typeof document.arrayBuffer === "function") {
    return document.arrayBuffer();
  }

  return document.data || document.buffer || null;
}

export async function extractDocxText(document, config = {}) {
  if (!document) {
    return "";
  }

  const assetBaseUrl = config?.assetBaseUrl || (typeof window !== "undefined" && window.location?.origin ? window.location.origin : "https://gonotb.netlify.app");
  const assetPath = config?.docxAssetPath || resolveOcrAssetUrl("/ocr-assets/mammoth/mammoth.browser.min.js", assetBaseUrl);

  try {
    const module = await import(/* @vite-ignore */ assetPath);
    const mammothLib = module?.default || module?.mammoth || globalThis.mammoth;

    if (!mammothLib?.extractRawText) {
      throw new Error("Mammoth was not available for DOCX extraction.");
    }

    const arrayBuffer = typeof document.arrayBuffer === "function"
      ? await document.arrayBuffer()
      : document.data || document.buffer || null;

    if (!arrayBuffer) {
      return "";
    }

    const result = await mammothLib.extractRawText({ arrayBuffer });
    return result?.value || "";
  } catch (error) {
    console.error("[ocr] docx extraction failed", error?.stack || error);
    throw error;
  }
}

export async function getDocumentText(document, config = {}) {
  if (!document) {
    return '';
  }

  const arrayBuffer = await getDocumentBytes(document);

  if (!arrayBuffer) {
    return '';
  }

  const { pdfjsLib } = await getPdfJs(config);
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  let text = '';

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const viewport = page.getViewport({ scale: 1 });
    console.info("[ocr] pdf page prepared", { pageNumber, viewport: `${viewport.width}x${viewport.height}` });
    const content = await page.getTextContent();
    const pageText = content.items.map((item) => item.str).join(' ');
    text += `${pageText}\n`;
  }

  return text.trim();
}
