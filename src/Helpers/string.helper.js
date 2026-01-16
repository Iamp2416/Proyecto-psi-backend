export function safeTrim(str) {
  return typeof str === "string" ? str.trim() : str;
} 