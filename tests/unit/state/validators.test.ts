import { describe, it, expect } from 'vitest';
import { validateTodoText, VALIDATION_RULES } from '../../../src/state/validators';

describe('validateTodoText', () => {
  it('menolak string kosong', () => {
    const result = validateTodoText('');
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.message).toBeTruthy();
  });

  it('menolak string hanya spasi', () => {
    const result = validateTodoText('   ');
    expect(result.valid).toBe(false);
  });

  it('menolak string hanya tab dan newline', () => {
    const result = validateTodoText('\t\n');
    expect(result.valid).toBe(false);
  });

  it('menerima string tepat 500 karakter', () => {
    const text = 'a'.repeat(VALIDATION_RULES.MAX_LENGTH);
    const result = validateTodoText(text);
    expect(result.valid).toBe(true);
  });

  it('menolak string 501 karakter', () => {
    const text = 'a'.repeat(VALIDATION_RULES.MAX_LENGTH + 1);
    const result = validateTodoText(text);
    expect(result.valid).toBe(false);
  });

  it('menerima teks normal yang valid', () => {
    const result = validateTodoText('Beli susu');
    expect(result.valid).toBe(true);
  });

  it('menerima teks dengan spasi di sekitar (tidak kosong setelah trim)', () => {
    const result = validateTodoText('  Beli susu  ');
    expect(result.valid).toBe(true);
  });

  it('pesan error selalu non-kosong ketika tidak valid', () => {
    const emptyResult = validateTodoText('');
    const longResult = validateTodoText('a'.repeat(501));
    if (!emptyResult.valid) expect(emptyResult.message.length).toBeGreaterThan(0);
    if (!longResult.valid) expect(longResult.message.length).toBeGreaterThan(0);
  });
});
