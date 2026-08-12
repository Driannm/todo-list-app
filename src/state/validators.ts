import type { ValidationResult } from './types';

/** Aturan validasi teks todo */
export const VALIDATION_RULES = {
  MIN_LENGTH: 1,
  MAX_LENGTH: 500,
} as const;

/**
 * Memvalidasi teks todo sebelum disimpan.
 * @param text - Teks yang akan divalidasi
 * @returns ValidationResult — valid atau mengandung pesan error dalam Bahasa Indonesia
 */
export function validateTodoText(text: string): ValidationResult {
  if (text.trim().length < VALIDATION_RULES.MIN_LENGTH) {
    return { valid: false, message: 'Teks tugas tidak boleh kosong' };
  }

  if (text.length > VALIDATION_RULES.MAX_LENGTH) {
    return { valid: false, message: 'Teks tugas maksimal 500 karakter' };
  }

  return { valid: true };
}
