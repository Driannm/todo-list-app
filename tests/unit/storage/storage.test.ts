import { describe, it, expect, beforeEach, vi } from 'vitest';
import { storageService } from '../../../src/storage/storage';
import type { TodoItem } from '../../../src/state/types';

const mockTodos: TodoItem[] = [
  { id: 'a1', text: 'Beli susu', completed: false, createdAt: 1000 },
  { id: 'a2', text: 'Cuci baju', completed: true, createdAt: 2000 },
];

// ─── Setup mock localStorage ──────────────────────────────────────────────────

function createLocalStorageMock() {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => { store[key] = value; }),
    removeItem: vi.fn((key: string) => { delete store[key]; }),
    clear: vi.fn(() => { store = {}; }),
    get length() { return Object.keys(store).length; },
    key: vi.fn((i: number) => Object.keys(store)[i] ?? null),
    _store: store,
  };
}

let localStorageMock = createLocalStorageMock();

beforeEach(() => {
  localStorageMock = createLocalStorageMock();
  Object.defineProperty(globalThis, 'localStorage', {
    value: localStorageMock,
    writable: true,
    configurable: true,
  });
});

// ─── isAvailable ──────────────────────────────────────────────────────────────

describe('isAvailable', () => {
  it('mengembalikan true ketika localStorage berfungsi normal', () => {
    expect(storageService.isAvailable()).toBe(true);
  });

  it('mengembalikan false ketika localStorage melempar error', () => {
    localStorageMock.setItem.mockImplementation(() => { throw new Error('blocked'); });
    expect(storageService.isAvailable()).toBe(false);
  });
});

// ─── save & load round-trip ───────────────────────────────────────────────────

describe('save + load', () => {
  it('menyimpan lalu memuat dengan data identik', () => {
    const saveResult = storageService.save(mockTodos);
    expect(saveResult.success).toBe(true);

    const loadResult = storageService.load();
    expect(loadResult.success).toBe(true);
    if (loadResult.success) {
      expect(loadResult.todos).toStrictEqual(mockTodos);
    }
  });

  it('memuat array kosong ketika storage kosong', () => {
    const result = storageService.load();
    expect(result.success).toBe(true);
    if (result.success) expect(result.todos).toHaveLength(0);
  });

  it('memuat array kosong ketika storage berisi data corrupt (invalid JSON)', () => {
    localStorageMock.getItem.mockReturnValue('{ ini bukan json ]]]');
    const result = storageService.load();
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.code).toBe('PARSE_ERROR');
  });

  it('memuat error PARSE_ERROR ketika struktur JSON tidak valid (tanpa todos)', () => {
    localStorageMock.getItem.mockReturnValue('{"version":1}');
    const result = storageService.load();
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.code).toBe('PARSE_ERROR');
  });
});

// ─── save error scenarios ─────────────────────────────────────────────────────

describe('save error handling', () => {
  it('mengembalikan error UNAVAILABLE ketika localStorage tidak tersedia', () => {
    localStorageMock.setItem.mockImplementation(() => { throw new Error('blocked'); });
    const result = storageService.save(mockTodos);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.code).toBe('UNAVAILABLE');
      expect(result.error.message.length).toBeGreaterThan(0);
    }
  });

  it('mengembalikan error QUOTA_EXCEEDED ketika storage penuh', () => {
    // isAvailable() harus sukses, tapi setItem pada key data harus gagal dengan QuotaExceededError
    const quotaError = new DOMException('quota', 'QuotaExceededError');
    let setItemCallCount = 0;
    localStorageMock.setItem.mockImplementation((key: string) => {
      setItemCallCount++;
      // Panggilan pertama adalah test key dari isAvailable — biarkan sukses
      if (setItemCallCount > 1 || key === 'todolist-app-data') {
        throw quotaError;
      }
    });

    const result = storageService.save(mockTodos);
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.code).toBe('QUOTA_EXCEEDED');
  });
});

// ─── clear ────────────────────────────────────────────────────────────────────

describe('clear', () => {
  it('menghapus data dari storage setelah save', () => {
    storageService.save(mockTodos);
    storageService.clear();
    const result = storageService.load();
    expect(result.success).toBe(true);
    if (result.success) expect(result.todos).toHaveLength(0);
  });
});
