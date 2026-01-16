import { safeTrim } from "./string.helper.js";

export function normalizeEmail(email) {
    return safeTrim(email)?.toLowerCase();
}