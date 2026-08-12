import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { validateTodoText } from '../../src/state/validators';
import { addTodo, toggleTodo, deleteTodo, computeStats } from '../../src/state/manager';
import type { AppState, TodoItem } from '../../src/state/types';

// Arbitrary: TodoItem valid
const todoItemArb = fc.record<TodoItem>({
  id: fc.uuid(),
  text: fc
    .string({ minLength: 1, maxLength: 500 })
    .filter((s) => s.trim().length > 0),
  completed: fc.boolean(),
  createdAt: fc.integer({ min: 0, max: Number.MAX_SAFE_INTEGER }),
});

// Arbitrary: AppState dengan array todos yang valid
const appStateArb = fc.record<AppState>({
  todos: fc.array(todoItemArb),
  filter: fc.constantFrom<'all' | 'active' | 'completed'>('all', 'active', 'completed'),
  error: fc.option(fc.string(), { nil: null }),
  storageAvailable: fc.boolean(),
});

// ─── Property 1: Menambah Todo yang Valid ────────────────────────────────────
// Feature: todolist-app, Property 1: Menambah todo yang valid menambah item ke list

describe('Property 1: Menambah Todo yang Valid Menambah Item ke List', () => {
  it('todos.length bertambah 1 dan item baru sesuai input', () => {
    fc.assert(
      fc.property(
        appStateArb,
        fc
          .string({ minLength: 1, maxLength: 500 })
          .filter((s) => s.trim().length > 0),
        (state, text) => {
          const before = state.todos.length;
          const { state: next } = addTodo(state, text);
          // Harus bertambah 1
          if (next.todos.length !== before + 1) return false;
          // Item baru harus memiliki teks yang di-trim dan completed: false
          const added = next.todos.find((t) => !state.todos.some((old) => old.id === t.id));
          if (!added) return false;
          return added.text === text.trim() && added.completed === false;
        },
      ),
      { numRuns: 100 },
    );
  });
});

// ─── Property 2: Teks Whitespace Selalu Ditolak ───────────────────────────────
// Feature: todolist-app, Property 2: Teks whitespace selalu ditolak

describe('Property 2: Teks Whitespace Selalu Ditolak', () => {
  it('validateTodoText mengembalikan { valid: false } untuk semua whitespace strings', () => {
    fc.assert(
      fc.property(fc.stringMatching(/^\s+$/), (text) => {
        const result = validateTodoText(text);
        return result.valid === false;
      }),
      { numRuns: 100 },
    );
  });

  it('addTodo tidak mengubah todos untuk teks whitespace', () => {
    fc.assert(
      fc.property(appStateArb, fc.stringMatching(/^\s+$/), (state, text) => {
        const before = state.todos.length;
        const { state: next } = addTodo(state, text);
        return next.todos.length === before;
      }),
      { numRuns: 100 },
    );
  });
});

// ─── Property 7: Toggle Round-Trip ───────────────────────────────────────────
// Feature: todolist-app, Property 7: Toggle status dua kali mengembalikan state semula

describe('Property 7: Toggle Status Dua Kali Mengembalikan State Semula', () => {
  it('toggle dua kali menghasilkan state identik dengan state awal', () => {
    fc.assert(
      fc.property(
        appStateArb.filter((s) => s.todos.length > 0),
        fc.integer({ min: 0, max: 99 }),
        (state, indexSeed) => {
          const idx = indexSeed % state.todos.length;
          const targetId = state.todos[idx].id;

          const { state: once } = toggleTodo(state, targetId);
          const { state: twice } = toggleTodo(once, targetId);

          // State setelah dua toggle harus identik dengan state awal
          return JSON.stringify(twice.todos) === JSON.stringify(state.todos);
        },
      ),
      { numRuns: 100 },
    );
  });
});

// ─── Property 9: Delete Menghilangkan Item ────────────────────────────────────
// Feature: todolist-app, Property 9: Delete menghilangkan item dari list

describe('Property 9: Delete Menghilangkan Item dari List', () => {
  it('todos.length berkurang 1 dan item tidak ada lagi', () => {
    fc.assert(
      fc.property(
        appStateArb.filter((s) => s.todos.length > 0),
        fc.integer({ min: 0, max: 99 }),
        (state, indexSeed) => {
          const idx = indexSeed % state.todos.length;
          const targetId = state.todos[idx].id;
          const before = state.todos.length;

          const { state: next } = deleteTodo(state, targetId);

          const stillExists = next.todos.some((t) => t.id === targetId);
          return !stillExists && next.todos.length === before - 1;
        },
      ),
      { numRuns: 100 },
    );
  });
});

// ─── Property 11: Statistik Selalu Akurat ────────────────────────────────────
// Feature: todolist-app, Property 11: Statistik selalu akurat dan konsisten

describe('Property 11: Statistik Selalu Akurat dan Konsisten', () => {
  it('total === todos.length, completed sesuai hitungan, active === total - completed', () => {
    fc.assert(
      fc.property(fc.array(todoItemArb), (todos) => {
        const stats = computeStats(todos);
        const expectedCompleted = todos.filter((t) => t.completed).length;

        return (
          stats.total === todos.length &&
          stats.completed === expectedCompleted &&
          stats.active === stats.total - stats.completed &&
          stats.active >= 0
        );
      }),
      { numRuns: 100 },
    );
  });
});

// ─── Property 13: Input Melebihi Batas Panjang Selalu Ditolak ────────────────
// Feature: todolist-app, Property 13: Input melebihi batas panjang selalu ditolak

describe('Property 13: Input Melebihi Batas Panjang Selalu Ditolak', () => {
  it('validateTodoText mengembalikan { valid: false } untuk string > 500 karakter', () => {
    fc.assert(
      fc.property(fc.string({ minLength: 501 }), (text) => {
        const result = validateTodoText(text);
        return result.valid === false;
      }),
      { numRuns: 100 },
    );
  });

  it('addTodo tidak mengubah todos untuk input > 500 karakter', () => {
    fc.assert(
      fc.property(appStateArb, fc.string({ minLength: 501 }), (state, text) => {
        const before = state.todos.length;
        const { state: next } = addTodo(state, text);
        return next.todos.length === before;
      }),
      { numRuns: 100 },
    );
  });
});
