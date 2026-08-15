import { describe, it, expect } from 'vitest';
import { renderTodoList } from '../../../src/ui/components/todoList';
import { renderTodoItem } from '../../../src/ui/components/todoItem';
import { renderFilterBar } from '../../../src/ui/components/filterBar';
import { renderErrorMessage } from '../../../src/ui/components/errorMessage';
import type { TodoItem } from '../../../src/state/types';

function makeTodo(partial: Partial<TodoItem> = {}): TodoItem {
  return {
    id: 'test-id',
    text: 'Tugas uji',
    completed: false,
    createdAt: Date.now(),
    ...partial,
  };
}

// ─── renderTodoList ───────────────────────────────────────────────────────────

describe('renderTodoList', () => {
  it('menampilkan pesan kosong ketika todos kosong', () => {
    const el = renderTodoList([]);
    expect(el.querySelector('.todo-list__empty')).not.toBeNull();
    expect(el.querySelector('.todo-list__empty')!.textContent).toContain('Belum ada tugas');
  });

  it('merender semua item yang diberikan', () => {
    const todos = [
      makeTodo({ id: 'a', createdAt: 1 }),
      makeTodo({ id: 'b', createdAt: 2 }),
      makeTodo({ id: 'c', createdAt: 3 }),
    ];
    const el = renderTodoList(todos);
    expect(el.querySelectorAll('.todo-item')).toHaveLength(3);
  });

  it('tidak menampilkan pesan kosong ketika ada item', () => {
    const el = renderTodoList([makeTodo()]);
    expect(el.querySelector('.todo-list__empty')).toBeNull();
  });
});

// ─── renderTodoItem ───────────────────────────────────────────────────────────

describe('renderTodoItem', () => {
  it('merender teks todo', () => {
    const el = renderTodoItem(makeTodo({ text: 'Beli susu' }));
    expect(el.querySelector('.todo-item__text')!.textContent).toBe('Beli susu');
  });

  it('menambahkan class "completed" pada item yang selesai', () => {
    const el = renderTodoItem(makeTodo({ completed: true }));
    expect(el.classList.contains('completed')).toBe(true);
  });

  it('tidak menambahkan class "completed" pada item yang belum selesai', () => {
    const el = renderTodoItem(makeTodo({ completed: false }));
    expect(el.classList.contains('completed')).toBe(false);
  });

  it('checkbox ter-checked untuk item selesai', () => {
    const el = renderTodoItem(makeTodo({ completed: true }));
    const cb = el.querySelector<HTMLInputElement>('input[type="checkbox"]');
    expect(cb?.checked).toBe(true);
  });

  it('mengandung tombol hapus dengan aria-label', () => {
    const el = renderTodoItem(makeTodo({ text: 'Beli susu' }));
    const btn = el.querySelector('button');
    expect(btn).not.toBeNull();
    expect(btn!.getAttribute('aria-label')).toContain('Beli susu');
  });

  it('menyertakan atribut data-id', () => {
    const el = renderTodoItem(makeTodo({ id: 'xyz-123' }));
    expect(el.getAttribute('data-id')).toBe('xyz-123');
  });
});

// ─── renderFilterBar ──────────────────────────────────────────────────────────

describe('renderFilterBar', () => {
  it('menandai filter aktif dengan aria-pressed="true"', () => {
    const el = renderFilterBar('active');
    const activeBtn = el.querySelector('#filter-active');
    expect(activeBtn?.getAttribute('aria-pressed')).toBe('true');
  });

  it('filter lain memiliki aria-pressed="false"', () => {
    const el = renderFilterBar('active');
    const allBtn = el.querySelector('#filter-all');
    expect(allBtn?.getAttribute('aria-pressed')).toBe('false');
  });

  it('menandai filter aktif dengan class "active"', () => {
    const el = renderFilterBar('completed');
    expect(el.querySelector('#filter-completed')?.classList.contains('active')).toBe(true);
    expect(el.querySelector('#filter-all')?.classList.contains('active')).toBe(false);
  });

  it('merender 3 tombol filter', () => {
    const el = renderFilterBar('all');
    expect(el.querySelectorAll('button')).toHaveLength(3);
  });
});

// ─── renderErrorMessage ───────────────────────────────────────────────────────

describe('renderErrorMessage', () => {
  it('element tersembunyi ketika error null', () => {
    const el = renderErrorMessage(null);
    expect(el.hidden).toBe(true);
  });

  it('menampilkan pesan error ketika ada error', () => {
    const el = renderErrorMessage('Teks tugas tidak boleh kosong');
    expect(el.hidden).toBe(false);
    expect(el.textContent).toContain('Teks tugas tidak boleh kosong');
  });

  it('memiliki role="alert"', () => {
    const el = renderErrorMessage('Error');
    expect(el.getAttribute('role')).toBe('alert');
  });

  it('mengandung tombol dismiss', () => {
    const el = renderErrorMessage('Error');
    expect(el.querySelector('#btn-dismiss-error')).not.toBeNull();
  });
});
