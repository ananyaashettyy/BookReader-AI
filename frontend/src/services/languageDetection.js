export function detectLanguage(text = "") {
  const sample = `${text}`.trim();

  if (!sample) {
    return "en";
  }

  if (/[\u0C80-\u0CFF]/.test(sample)) return "kn";
  if (/[\u0900-\u097F]/.test(sample)) return "hi";
  if (/[\u0C00-\u0C7F]/.test(sample)) return "te";
  if (/[\u0B80-\u0BFF]/.test(sample)) return "ta";
  if (/[\u0D00-\u0D7F]/.test(sample)) return "ml";
  if (/[\u3040-\u30FF]/.test(sample)) return "ja";
  if (/[\u4E00-\u9FFF]/.test(sample)) return "ja";

  return "en";
}

