import type { StorageData, StorageError, TodoItem } from '../state/types';

const STORAGE_KEY = 'todolist-app-data';
const STORAGE_VERSION = 1;

type StorageResult = { success: true } | { success: false; error: StorageError };
type LoadResult =
  | { success: true; todos: TodoItem[] }
  | { success: false; todos: []; error: StorageError };

export interface StorageService {
  save(todos: TodoItem[]): StorageResult;
  load(): LoadResult;
  clear(): void;
  isAvailable(): boolean;
}

/**
 * Memeriksa apakah localStorage tersedia di browser saat ini.
 */
function isAvailable(): boolean {
  try {
    const testKey = '__storage_test__';
    localStorage.setItem(testKey, '1');
    localStorage.getItem(testKey);
    localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

/**
 * Menyimpan daftar todos ke localStorage.
 * Menangkap QuotaExceededError dan error ketersediaan storage.
 */
function save(todos: TodoItem[]): StorageResult {
  if (!isAvailable()) {
    return {
      success: false,
      error: { code: 'UNAVAILABLE', message: 'Penyimpanan lokal tidak tersedia. Data tidak akan tersimpan setelah halaman ditutup.' },
    };
  }

  try {
    const data: StorageData = { version: STORAGE_VERSION, todos };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return { success: true };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'QuotaExceededError') {
      return {
        success: false,
        error: { code: 'QUOTA_EXCEEDED', message: 'Penyimpanan penuh. Hapus beberapa tugas untuk melanjutkan.' },
      };
    }
    return {
      success: false,
      error: { code: 'UNKNOWN', message: 'Terjadi kesalahan yang tidak diketahui. Coba muat ulang halaman.' },
    };
  }
}

/**
 * Memuat daftar todos dari localStorage.
 * Mengembalikan array kosong jika storage kosong.
 * Mengembalikan error PARSE_ERROR jika data corrupt.
 */
function load(): LoadResult {
  if (!isAvailable()) {
    return {
      success: false,
      todos: [],
      error: { code: 'UNAVAILABLE', message: 'Penyimpanan lokal tidak tersedia. Data tidak akan tersimpan setelah halaman ditutup.' },
    };
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return { success: true, todos: [] };
    }

    const parsed = JSON.parse(raw) as unknown;

    // Validasi struktur dasar
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      !('todos' in parsed) ||
      !Array.isArray((parsed as StorageData).todos)
    ) {
      return {
        success: false,
        todos: [],
        error: { code: 'PARSE_ERROR', message: 'Data sebelumnya tidak dapat dibaca dan telah direset.' },
      };
    }

    return { success: true, todos: (parsed as StorageData).todos };
  } catch {
    return {
      success: false,
      todos: [],
      error: { code: 'PARSE_ERROR', message: 'Data sebelumnya tidak dapat dibaca dan telah direset.' },
    };
  }
}

/**
 * Menghapus semua data todos dari localStorage.
 */
function clear(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Abaikan error saat clear
  }
}

export const storageService: StorageService = { save, load, clear, isAvailable };
