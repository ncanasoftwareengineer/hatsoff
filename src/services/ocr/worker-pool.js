import { resolveOcrAssetUrl } from "./config.js";

const workerPoolState = {
  promise: null,
  instance: null,
  initialized: false,
  initializationError: null
};

function resolveCreateWorker(tesseractModule) {
  const candidates = [
    tesseractModule,
    tesseractModule?.default,
    tesseractModule?.default?.default,
    tesseractModule?.module?.exports,
    tesseractModule?.module?.exports?.default,
    tesseractModule?.default?.module?.exports
  ];

  for (const candidate of candidates) {
    if (typeof candidate?.createWorker === "function") {
      return candidate.createWorker;
    }
  }

  return undefined;
}

function resolveAssetUrl(assetPath, config = {}) {
  const assetBaseUrl = config?.assetBaseUrl || (typeof window !== "undefined" && window.location?.origin ? window.location.origin : "https://gonotb.netlify.app");

  if (config?.tesseractModulePath || config?.workerPath || config?.corePath || config?.langPath) {
    return config?.tesseractModulePath || config?.workerPath || config?.corePath || config?.langPath;
  }

  if (typeof window !== "undefined" && window.location?.origin) {
    return resolveOcrAssetUrl(assetPath, assetBaseUrl);
  }

  const normalizedPath = String(assetPath).replace(/^\//, "");
  return new URL(`../../../${normalizedPath}`, import.meta.url).href;
}

export async function initializeTesseractWorker(config = {}) {
  if (workerPoolState.instance) {
    return workerPoolState.instance;
  }

  if (workerPoolState.promise) {
    return workerPoolState.promise;
  }

  workerPoolState.promise = (async () => {
    const modulePath = config?.tesseractModulePath || resolveAssetUrl("/ocr-assets/dist/tesseract.esm.min.js?v=20260707", config);
    const tesseractModule = await import(/* @vite-ignore */ modulePath);
    const createWorker = resolveCreateWorker(tesseractModule);

    if (typeof createWorker !== "function") {
      throw new Error("Tesseract worker API was not available from the loaded module.");
    }

    const workerOptions = {
      workerPath: config?.workerPath || resolveAssetUrl("/ocr-assets/tesseract/worker.min.js", config),
      corePath: config?.corePath || resolveAssetUrl("/ocr-assets/tesseract-core", config),
      langPath: config?.langPath || resolveAssetUrl("/ocr-assets/tesseract-lang", config)
    };

    const worker = await createWorker(config?.language || "eng", undefined, workerOptions);
    workerPoolState.instance = worker;
    workerPoolState.initialized = true;
    return worker;
  })();

  try {
    return await workerPoolState.promise;
  } catch (error) {
    workerPoolState.initializationError = error;
    workerPoolState.promise = null;
    throw error;
  }
}

export function resetTesseractWorkerPool() {
  workerPoolState.promise = null;
  workerPoolState.instance = null;
  workerPoolState.initialized = false;
  workerPoolState.initializationError = null;
}

export async function terminateTesseractWorker() {
  if (!workerPoolState.instance) {
    return;
  }

  const currentWorker = workerPoolState.instance;
  workerPoolState.instance = null;
  workerPoolState.initialized = false;
  workerPoolState.promise = null;

  try {
    await currentWorker.terminate?.();
  } catch (error) {
    // ignore cleanup failures
  }
}
