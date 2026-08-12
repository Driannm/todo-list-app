import { generateId } from "../utils/id";
import { validateTodoText } from "./validators";
import type {
  AppState,
  FilterType,
  StateResult,
  TodoItem,
  TodoStats,
} from "./types";

/**
 * Menambahkan todo baru ke state.
 * Memvalidasi teks terlebih dahulu; jika tidak valid, mengembalikan state dengan pesan error.
 * Todos diurutkan berdasarkan createdAt ascending.
 */
export function addTodo(state: AppState, text: string): StateResult {
  const validation = validateTodoText(text);

  if (!validation.valid) {
    return { state: { ...state, error: validation.message } };
  }

  const newItem: TodoItem = {
    id: generateId(),
    text: text.trim(),
    completed: false,
    createdAt: Date.now(),
  };

  const todos = [...state.todos, newItem].sort(
    (a, b) => a.createdAt - b.createdAt,
  );

  return { state: { ...state, todos, error: null } };
}

/**
 * Membalik status completed item todo berdasarkan id.
 * Jika id tidak ditemukan, mengembalikan state tanpa perubahan.
 */
export function toggleTodo(state: AppState, id: string): StateResult {
  const todos = state.todos.map((item) =>
    item.id === id ? { ...item, completed: !item.completed } : item,
  );

  return { state: { ...state, todos } };
}

/**
 * Menghapus item todo berdasarkan id.
 * Jika id tidak ditemukan, mengembalikan state tanpa perubahan.
 */
export function deleteTodo(state: AppState, id: string): StateResult {
  const todos = state.todos.filter((item) => item.id !== id);
  return { state: { ...state, todos } };
}

/**
 * Mengubah filter aktif pada state.
 */
export function setFilter(state: AppState, filter: FilterType): AppState {
  return { ...state, filter };
}

/**
 * Mengembalikan daftar todos yang sudah difilter berdasarkan state.filter saat ini.
 */
export function getFilteredTodos(state: AppState): TodoItem[] {
  switch (state.filter) {
    case "active":
      return state.todos.filter((item) => !item.completed);
    case "completed":
      return state.todos.filter((item) => item.completed);
    case "all":
    default:
      return state.todos;
  }
}

/**
 * Menghitung statistik dari array todos.
 * Invariant: active === total - completed (selalu non-negatif).
 */
export function computeStats(todos: TodoItem[]): TodoStats {
  const total = todos.length;
  const completed = todos.filter((item) => item.completed).length;
  const active = total - completed;
  return { total, completed, active };
}
