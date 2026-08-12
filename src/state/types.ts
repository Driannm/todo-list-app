/** Satu item todo */
export interface TodoItem {
  /** UUID v4, unik, immutable */
  id: string;
  /** Deskripsi tugas, 1-500 karakter */
  text: string;
  /** false = belum selesai, true = selesai */
  completed: boolean;
  /** Unix timestamp (Date.now()) untuk pengurutan */
  createdAt: number;
}

/** Tipe filter yang tersedia */
export type FilterType = 'all' | 'active' | 'completed';

/** State aplikasi keseluruhan */
export interface AppState {
  /** Semua todos, urut berdasarkan createdAt ASC */
  todos: TodoItem[];
  /** Filter aktif saat ini */
  filter: FilterType;
  /** Pesan error untuk ditampilkan, null jika tidak ada */
  error: string | null;
  /** Apakah localStorage tersedia */
  storageAvailable: boolean;
}

/** Statistik yang dihitung dari todos */
export interface TodoStats {
  total: number;
  completed: number;
  /** = total - completed, selalu non-negatif */
  active: number;
}

/** Format data yang disimpan di localStorage */
export interface StorageData {
  /** Schema version untuk migrasi future */
  version: number;
  todos: TodoItem[];
}

/** Error types untuk storage */
export type StorageError =
  | { code: 'UNAVAILABLE'; message: string }
  | { code: 'QUOTA_EXCEEDED'; message: string }
  | { code: 'PARSE_ERROR'; message: string }
  | { code: 'UNKNOWN'; message: string };

/** Hasil validasi input */
export type ValidationResult =
  | { valid: true }
  | { valid: false; message: string };

/** Hasil operasi state */
export interface StateResult {
  state: AppState;
  error?: string;
}
