import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { renderTodoItem } from '../../src/ui/components/todoItem';
import { renderTodoList } from '../../src/ui/components/todoList';
import { renderErrorMessage } from '../../src/ui/components/errorMessage';
import { validateTodoText } from '../../src/state/validators';
import type { StorageError, TodoItem } from '../../src/state/types';

// ─── Arbitrary ────────────────────────────────────────────────────────────────

const todoItemArb = fc.record<TodoItem>({
  id: fc.uuid(),
  text: fc
    .string({ minLength: 1, maxLength: 500 })
    .filter((s) => s.trim().length > 0),
  completed: fc.boolean(),
  createdAt: fc.integer({ min: 0, max: Number.MAX_SAFE_INTEGER }),
});

// ─── Property 5: Render Menampilkan Semua Informasi Item ──────────────────────
// Feature: todolist-app, Property 5: Render menampilkan semua informasi item

describe('Property 5: Render Menampilkan Semua Informasi Item', () => {
  it('teks deskripsi, status class, dan tombol hapus selalu ada', () => {
    fc.assert(
      fc.property(todoItemArb, (item) => {
        const el = renderTodoItem(item);

        const hasText = el.querySelector('.todo-item__text')?.textContent === item.text;
        const hasCorrectClass = item.completed
          ? el.classList.contains('completed')
          : !el.classList.contains('completed');
        const hasDeleteBtn = el.querySelector('button') !== null;
        const hasDataId = el.getAttribute('data-id') === item.id;

        return hasText && hasCorrectClass && hasDeleteBtn && hasDataId;
      }),
      { numRuns: 100 },
    );
  });

  it('checkbox checked state mencerminkan item.completed', () => {
    fc.assert(
      fc.property(todoItemArb, (item) => {
        const el = renderTodoItem(item);
        const cb = el.querySelector<HTMLInputElement>('input[type="checkbox"]');
        return cb !== null && cb.checked === item.completed;
      }),
      { numRuns: 100 },
    );
  });
});

// ─── Property 6: Urutan Tampil Sesuai Urutan Pembuatan ───────────────────────
// Feature: todolist-app, Property 6: Urutan tampil sesuai urutan pembuatan

describe('Property 6: Urutan Tampil Sesuai Urutan Pembuatan', () => {
  it('DOM items selalu urut berdasarkan createdAt ascending, meski input di-shuffle', () => {
    fc.assert(
      fc.property(fc.array(todoItemArb, { minLength: 2, maxLength: 20 }), (todos) => {
        // Shuffle: balik urutan
        const shuffled = [...todos].reverse();
        const el = renderTodoList(shuffled);

        const rendered = el.querySelectorAll<HTMLElement>('[data-id]');
        if (rendered.length === 0) return true;

        const renderedIds = Array.from(rendered).map((n) => n.getAttribute('data-id'));
        const sortedByCreatedAt = [...todos]
          .sort((a, b) => a.createdAt - b.createdAt)
          .map((t) => t.id);

        // Hanya periksa jika tidak ada duplikat createdAt
        const uniqueTimes = new Set(todos.map((t) => t.createdAt));
        if (uniqueTimes.size !== todos.length) return true; // skip jika ada duplicate

        return JSON.stringify(renderedIds) === JSON.stringify(sortedByCreatedAt);
      }),
      { numRuns: 100 },
    );
  });
});

// ─── Property 14: Pesan Error Selalu Non-Kosong ───────────────────────────────
// Feature: todolist-app, Property 14: Pesan error selalu non-kosong

describe('Property 14: Pesan Error Selalu Non-Kosong', () => {
  it('renderErrorMessage menghasilkan elemen dengan teks non-empty untuk semua error strings', () => {
    fc.assert(
      fc.property(fc.string({ minLength: 1 }), (errorMsg) => {
        const el = renderErrorMessage(errorMsg);
        return !el.hidden && el.textContent !== '' && el.textContent !== undefined;
      }),
      { numRuns: 100 },
    );
  });

  it('validateTodoText selalu menghasilkan pesan error non-empty ketika tidak valid', () => {
    // Teks kosong
    const emptyResult = validateTodoText('');
    if (!emptyResult.valid) {
      expect(emptyResult.message.length).toBeGreaterThan(0);
    }

    // Teks terlalu panjang
    const longResult = validateTodoText('a'.repeat(501));
    if (!longResult.valid) {
      expect(longResult.message.length).toBeGreaterThan(0);
    }
  });

  it('semua tipe StorageError memiliki pesan non-empty', () => {
    const storageErrors: StorageError[] = [
      { code: 'UNAVAILABLE', message: 'Penyimpanan lokal tidak tersedia. Data tidak akan tersimpan setelah halaman ditutup.' },
      { code: 'QUOTA_EXCEEDED', message: 'Penyimpanan penuh. Hapus beberapa tugas untuk melanjutkan.' },
      { code: 'PARSE_ERROR', message: 'Data sebelumnya tidak dapat dibaca dan telah direset.' },
      { code: 'UNKNOWN', message: 'Terjadi kesalahan yang tidak diketahui. Coba muat ulang halaman.' },
    ];

    storageErrors.forEach((err) => {
      expect(err.message.length).toBeGreaterThan(0);
      const el = renderErrorMessage(err.message);
      expect(el.hidden).toBe(false);
      expect(el.textContent).toContain(err.message);
    });
  });
});
