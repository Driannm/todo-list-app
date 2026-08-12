import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as fc from 'fast-check';
import { storageService } from '../../src/storage/storage';
import { toggleTodo, deleteTodo } from '../../src/state/manager';
import type { AppState, TodoItem } from '../../src/state/types';

// ─── Mock localStorage ────────────────────────────────────────────────────────

function createLocalStorageMock() {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => { store[key] = value; }),
    removeItem: vi.fn((key: string) => { delete store[key]; }),
    clear: vi.fn(() => { store = {}; }),
    get length() { return Object.keys(store).length; },
    key: vi.fn((i: number) => Object.keys(store)[i] ?? null),
  };
}

beforeEach(() => {
  const mock = createLocalStorageMock();
  Object.defineProperty(globalThis, 'localStorage', {
    value: mock,
    writable: true,
    configurable: true,
  });
});

// ─── Arbitraries ──────────────────────────────────────────────────────────────

const todoItemArb = fc.record<TodoItem>({
  id: fc.uuid(),
  text: fc.string({ minLength: 1, maxLength: 500 }).filter((s) => s.trim().length > 0),
  completed: fc.boolean(),
  createdAt: fc.integer({ min: 0, max: Number.MAX_SAFE_INTEGER }),
});

const appStateArb = fc.record<AppState>({
  todos: fc.array(todoItemArb, { minLength: 1 }),
  filter: fc.constantFrom<'all' | 'active' | 'completed'>('all', 'active', 'completed'),
  error: fc.option(fc.string(), { nil: null }),
  storageAvailable: fc.boolean(),
});

// ─── Property 4: Serialisasi Round-Trip ───────────────────────────────────────
// Feature: todolist-app, Property 4: Serialisasi round-trip menghasilkan data identik

describe('Property 4: Serialisasi Round-Trip Menghasilkan Data Identik', () => {
  it('save lalu load menghasilkan array identik dengan input awal', () => {
    fc.assert(
      fc.property(fc.array(todoItemArb), (todos) => {
        const saveResult = storageService.save(todos);
        if (!saveResult.success) return true; // skip jika storage tidak tersedia

        const loadResult = storageService.load();
        if (!loadResult.success) return false;

        return JSON.stringify(loadResult.todos) === JSON.stringify(todos);
      }),
      { numRuns: 100 },
    );
  });
});

// ─── Property 8: Toggle Tersimpan ke Storage ─────────────────────────────────
// Feature: todolist-app, Property 8: Toggle tersimpan ke storage

describe('Property 8: Toggle Tersimpan ke Storage', () => {
  it('setelah toggle dan save, load menghasilkan status completed yang sudah terbalik', () => {
    fc.assert(
      fc.property(
        appStateArb,
        fc.integer({ min: 0, max: 99 }),
        (state, indexSeed) => {
          const idx = indexSeed % state.todos.length;
          const targetId = state.todos[idx].id;
          const originalCompleted = state.todos[idx].completed;

          const { state: toggled } = toggleTodo(state, targetId);
          storageService.save(toggled.todos);

          const loadResult = storageService.load();
          if (!loadResult.success) return false;

          const loaded = loadResult.todos.find((t) => t.id === targetId);
          return loaded !== undefined && loaded.completed === !originalCompleted;
        },
      ),
      { numRuns: 100 },
    );
  });
});

// ─── Property 10: Delete Menghilangkan Item dari Storage ─────────────────────
// Feature: todolist-app, Property 10: Delete menghilangkan item dari storage

describe('Property 10: Delete Menghilangkan Item dari Storage', () => {
  it('setelah delete dan save, load tidak mengembalikan item yang dihapus', () => {
    fc.assert(
      fc.property(
        appStateArb,
        fc.integer({ min: 0, max: 99 }),
        (state, indexSeed) => {
          const idx = indexSeed % state.todos.length;
          const targetId = state.todos[idx].id;

          const { state: afterDelete } = deleteTodo(state, targetId);
          storageService.save(afterDelete.todos);

          const loadResult = storageService.load();
          if (!loadResult.success) return false;

          return !loadResult.todos.some((t) => t.id === targetId);
        },
      ),
      { numRuns: 100 },
    );
  });
});
