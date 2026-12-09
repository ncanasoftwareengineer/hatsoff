const SUPPORTED_FILES = Object.freeze({
  extensions: [".jpg", ".jpeg", ".png", ".webp", ".pdf", ".docx"],
  mimeTypes: [
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ]
});

function getExtension(fileName = "") {
  const normalizedName = String(fileName).toLowerCase();
  const lastDotIndex = normalizedName.lastIndexOf(".");

  if (lastDotIndex < 0) {
    return "";
  }

  return normalizedName.slice(lastDotIndex);
}

export function detectFileType(file) {
  if (!file) {
    return { isSupported: false, extension: "", mimeType: "", kind: "unknown" };
  }

  const extension = getExtension(file.name || "");
  const mimeType = String(file.type || "").toLowerCase();

  if (extension === ".jpg" || extension === ".jpeg") {
    return { isSupported: true, extension, mimeType, kind: "image" };
  }

  if (extension === ".png" || extension === ".webp") {
    return { isSupported: true, extension, mimeType, kind: "image" };
  }

  if (extension === ".pdf") {
    return { isSupported: true, extension, mimeType, kind: "document" };
  }

  if (extension === ".docx") {
    return { isSupported: true, extension, mimeType, kind: "document" };
  }

  return {
    isSupported: false,
    extension,
    mimeType,
    kind: mimeType.startsWith("image/") ? "image" : "unknown"
  };
}

export function validateUploadedFile(file) {
  if (!file) {
    return { isValid: false, error: "No file selected." };
  }

  const { isSupported, extension, mimeType, kind } = detectFileType(file);

  if (!isSupported) {
    return {
      isValid: false,
      error: `Unsupported file type. Please choose one of: ${SUPPORTED_FILES.extensions.join(", ")}.`
    };
  }

  if (!SUPPORTED_FILES.mimeTypes.includes(mimeType) && !SUPPORTED_FILES.extensions.includes(extension)) {
    return {
      isValid: false,
      error: "File type could not be confirmed from the provided file metadata."
    };
  }

  const maxBytes = kind === "document" ? 25 * 1024 * 1024 : 10 * 1024 * 1024;

  if (file.size > maxBytes) {
    return { isValid: false, error: `File exceeds the ${Math.round(maxBytes / (1024 * 1024))}MB size limit.` };
  }

  return { isValid: true, error: "" };
}
