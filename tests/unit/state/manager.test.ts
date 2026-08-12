import { describe, it, expect } from 'vitest';
import {
  addTodo,
  toggleTodo,
  deleteTodo,
  computeStats,
  setFilter,
  getFilteredTodos,
} from '../../../src/state/manager';
import type { AppState, TodoItem } from '../../../src/state/types';

/** Helper: buat AppState kosong */
function emptyState(): AppState {
  return { todos: [], filter: 'all', error: null, storageAvailable: true };
}

/** Helper: buat AppState dengan satu atau lebih item */
function stateWithItems(...items: Partial<TodoItem>[]): AppState {
  const todos: TodoItem[] = items.map((partial, i) => ({
    id: `id-${i}`,
    text: `Tugas ${i + 1}`,
    completed: false,
    createdAt: Date.now() + i,
    ...partial,
  }));
  return { ...emptyState(), todos };
}

// ─── addTodo ──────────────────────────────────────────────────────────────────

describe('addTodo', () => {
  it('menambah item ke list kosong', () => {
    const { state } = addTodo(emptyState(), 'Beli susu');
    expect(state.todos).toHaveLength(1);
    expect(state.todos[0].text).toBe('Beli susu');
    expect(state.todos[0].completed).toBe(false);
    expect(state.error).toBeNull();
  });

  it('menambah item ke list yang sudah ada item', () => {
    const base = stateWithItems({ text: 'Item awal' });
    const { state } = addTodo(base, 'Item baru');
    expect(state.todos).toHaveLength(2);
  });

  it('meng-trim teks sebelum menyimpan', () => {
    const { state } = addTodo(emptyState(), '  Beli susu  ');
    expect(state.todos[0].text).toBe('Beli susu');
  });

  it('menolak teks kosong dan set error', () => {
    const { state } = addTodo(emptyState(), '');
    expect(state.todos).toHaveLength(0);
    expect(state.error).toBeTruthy();
  });

  it('menolak teks hanya spasi', () => {
    const { state } = addTodo(emptyState(), '   ');
    expect(state.todos).toHaveLength(0);
    expect(state.error).toBeTruthy();
  });

  it('menolak teks lebih dari 500 karakter', () => {
    const { state } = addTodo(emptyState(), 'a'.repeat(501));
    expect(state.todos).toHaveLength(0);
    expect(state.error).toBeTruthy();
  });

  it('todos selalu diurutkan berdasarkan createdAt ascending', () => {
    const base = stateWithItems(
      { text: 'A', createdAt: 3000 },
      { text: 'B', createdAt: 1000 },
    );
    const { state } = addTodo({ ...base }, 'C');
    const times = state.todos.map((t) => t.createdAt);
    expect(times).toEqual([...times].sort((a, b) => a - b));
  });
});

// ─── toggleTodo ───────────────────────────────────────────────────────────────

describe('toggleTodo', () => {
  it('membalik completed dari false ke true', () => {
    const base = stateWithItems({ id: 'abc', completed: false });
    const { state } = toggleTodo(base, 'abc');
    expect(state.todos[0].completed).toBe(true);
  });

  it('membalik completed dari true ke false', () => {
    const base = stateWithItems({ id: 'abc', completed: true });
    const { state } = toggleTodo(base, 'abc');
    expect(state.todos[0].completed).toBe(false);
  });

  it('tidak mengubah item lain dalam list', () => {
    const base = stateWithItems(
      { id: 'a', completed: false },
      { id: 'b', completed: false },
    );
    const { state } = toggleTodo(base, 'a');
    expect(state.todos.find((t) => t.id === 'b')!.completed).toBe(false);
  });

  it('tidak mengubah state jika id tidak ditemukan', () => {
    const base = stateWithItems({ id: 'abc', completed: false });
    const { state } = toggleTodo(base, 'tidak-ada');
    expect(state.todos[0].completed).toBe(false);
  });
});

// ─── deleteTodo ───────────────────────────────────────────────────────────────

describe('deleteTodo', () => {
  it('menghapus item dari awal list', () => {
    const base = stateWithItems({ id: 'a' }, { id: 'b' }, { id: 'c' });
    const { state } = deleteTodo(base, 'a');
    expect(state.todos.map((t) => t.id)).toEqual(['b', 'c']);
  });

  it('menghapus item dari tengah list', () => {
    const base = stateWithItems({ id: 'a' }, { id: 'b' }, { id: 'c' });
    const { state } = deleteTodo(base, 'b');
    expect(state.todos.map((t) => t.id)).toEqual(['a', 'c']);
  });

  it('menghapus item dari akhir list', () => {
    const base = stateWithItems({ id: 'a' }, { id: 'b' }, { id: 'c' });
    const { state } = deleteTodo(base, 'c');
    expect(state.todos.map((t) => t.id)).toEqual(['a', 'b']);
  });

  it('tidak mengubah state jika id tidak ditemukan', () => {
    const base = stateWithItems({ id: 'abc' });
    const { state } = deleteTodo(base, 'tidak-ada');
    expect(state.todos).toHaveLength(1);
  });
});

// ─── computeStats ─────────────────────────────────────────────────────────────

describe('computeStats', () => {
  it('mengembalikan semua nol untuk list kosong', () => {
    const stats = computeStats([]);
    expect(stats).toEqual({ total: 0, completed: 0, active: 0 });
  });

  it('semua tugas selesai', () => {
    const todos = [
      { id: 'a', text: 'A', completed: true, createdAt: 1 },
      { id: 'b', text: 'B', completed: true, createdAt: 2 },
    ];
    const stats = computeStats(todos);
    expect(stats).toEqual({ total: 2, completed: 2, active: 0 });
  });

  it('semua tugas aktif', () => {
    const todos = [
      { id: 'a', text: 'A', completed: false, createdAt: 1 },
      { id: 'b', text: 'B', completed: false, createdAt: 2 },
    ];
    const stats = computeStats(todos);
    expect(stats).toEqual({ total: 2, completed: 0, active: 2 });
  });

  it('campuran selesai dan aktif', () => {
    const todos = [
      { id: 'a', text: 'A', completed: true, createdAt: 1 },
      { id: 'b', text: 'B', completed: false, createdAt: 2 },
      { id: 'c', text: 'C', completed: true, createdAt: 3 },
    ];
    const stats = computeStats(todos);
    expect(stats).toEqual({ total: 3, completed: 2, active: 1 });
  });
});

// ─── setFilter & getFilteredTodos ─────────────────────────────────────────────

describe('setFilter + getFilteredTodos', () => {
  const base = stateWithItems(
    { id: 'a', completed: false },
    { id: 'b', completed: true },
    { id: 'c', completed: false },
  );

  it('filter "all" mengembalikan semua todos', () => {
    const state = setFilter(base, 'all');
    expect(getFilteredTodos(state)).toHaveLength(3);
  });

  it('filter "active" hanya mengembalikan item belum selesai', () => {
    const state = setFilter(base, 'active');
    const result = getFilteredTodos(state);
    expect(result).toHaveLength(2);
    expect(result.every((t) => !t.completed)).toBe(true);
  });

  it('filter "completed" hanya mengembalikan item selesai', () => {
    const state = setFilter(base, 'completed');
    const result = getFilteredTodos(state);
    expect(result).toHaveLength(1);
    expect(result.every((t) => t.completed)).toBe(true);
  });
});
