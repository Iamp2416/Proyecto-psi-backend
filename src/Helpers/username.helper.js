import { safeTrim } from "./string.helper.js";

export function normalizeUsername(value) {
  return safeTrim(value)
    ?.toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

