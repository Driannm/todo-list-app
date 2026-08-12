import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { getFilteredTodos, setFilter } from '../../src/state/manager';
import type { AppState, FilterType, TodoItem } from '../../src/state/types';

// Arbitrary: TodoItem valid
const todoItemArb = fc.record<TodoItem>({
  id: fc.uuid(),
  text: fc
    .string({ minLength: 1, maxLength: 500 })
    .filter((s) => s.trim().length > 0),
  completed: fc.boolean(),
  createdAt: fc.integer({ min: 0, max: Number.MAX_SAFE_INTEGER }),
});

// Arbitrary: AppState lengkap
const appStateArb = fc.record<AppState>({
  todos: fc.array(todoItemArb),
  filter: fc.constantFrom<FilterType>('all', 'active', 'completed'),
  error: fc.option(fc.string(), { nil: null }),
  storageAvailable: fc.boolean(),
});

// Arbitrary: FilterType acak
const filterTypeArb = fc.constantFrom<FilterType>('all', 'active', 'completed');

// ─── Property 12: Filter Menampilkan Hanya Item yang Sesuai ──────────────────
// Feature: todolist-app, Property 12: Filter menampilkan hanya item yang sesuai

describe('Property 12: Filter Menampilkan Hanya Item yang Sesuai', () => {
  it('filter "all" mengembalikan semua todos tanpa pengecualian', () => {
    fc.assert(
      fc.property(appStateArb, (state) => {
        const filtered = getFilteredTodos(setFilter(state, 'all'));
        return filtered.length === state.todos.length;
      }),
      { numRuns: 100 },
    );
  });

  it('filter "active" hanya berisi item dengan completed: false', () => {
    fc.assert(
      fc.property(appStateArb, (state) => {
        const filtered = getFilteredTodos(setFilter(state, 'active'));
        return filtered.every((t) => !t.completed);
      }),
      { numRuns: 100 },
    );
  });

  it('filter "completed" hanya berisi item dengan completed: true', () => {
    fc.assert(
      fc.property(appStateArb, (state) => {
        const filtered = getFilteredTodos(setFilter(state, 'completed'));
        return filtered.every((t) => t.completed);
      }),
      { numRuns: 100 },
    );
  });

  it('tidak ada item yang hilang: jumlah active + completed === total', () => {
    fc.assert(
      fc.property(appStateArb, (state) => {
        const activeCount = getFilteredTodos(setFilter(state, 'active')).length;
        const completedCount = getFilteredTodos(setFilter(state, 'completed')).length;
        return activeCount + completedCount === state.todos.length;
      }),
      { numRuns: 100 },
    );
  });

  it('filter acak selalu hanya mengembalikan item yang sesuai', () => {
    fc.assert(
      fc.property(appStateArb, filterTypeArb, (state, filter) => {
        const filtered = getFilteredTodos(setFilter(state, filter));

        if (filter === 'all') return filtered.length === state.todos.length;
        if (filter === 'active') return filtered.every((t) => !t.completed);
        if (filter === 'completed') return filtered.every((t) => t.completed);
        return false;
      }),
      { numRuns: 100 },
    );
  });
});
