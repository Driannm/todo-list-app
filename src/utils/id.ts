/**
 * Menghasilkan ID unik menggunakan crypto.randomUUID().
 * @returns String UUID v4 yang unik dan tidak dapat diubah (immutable).
 */
export function generateId(): string {
  return crypto.randomUUID();
}
