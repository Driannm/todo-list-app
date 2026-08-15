import { renderApp } from './ui/render';
import { storageService } from './storage/storage';
import {
  addTodo,
  toggleTodo,
  deleteTodo,
  setFilter,
} from './state/manager';
import type { AppState, FilterType } from './state/types';

/**
 * TodoApp — root controller yang memegang satu-satunya sumber kebenaran (AppState).
 * Mengkoordinasikan: State Manager → Storage → Re-render.
 */
export class TodoApp {
  private state: AppState;
  private container: HTMLElement;

  constructor(container: HTMLElement) {
    this.container = container;
    this.state = this.createInitialState();
    this.render();
  }

  // ─── Inisialisasi ────────────────────────────────────────

  private createInitialState(): AppState {
    const storageAvailable = storageService.isAvailable();
    const todos = this.loadWithFallback();
    return {
      todos,
      filter: 'all',
      error: null,
      storageAvailable,
    };
  }

  /**
   * Memuat todos dari storage.
   * Jika data corrupt → reset ke kosong.
   * Jika unavailable → kembalikan kosong.
   */
  private loadWithFallback(): AppState['todos'] {
    try {
      const result = storageService.load();
      if (result.success) return result.todos;
      if (result.error.code === 'PARSE_ERROR') {
        console.warn('[TodoApp] Data corrupt, initializing empty state');
        storageService.clear();
        return [];
      }
      return [];
    } catch {
      return [];
    }
  }

  // ─── Handlers ────────────────────────────────────────────

  handleAddTodo(text: string): void {
    const { state: next, error } = addTodo(this.state, text);
    this.state = next;
    if (!error && this.state.storageAvailable) {
      const result = storageService.save(this.state.todos);
      if (!result.success) {
        this.state = { ...this.state, error: result.error.message };
      }
    }
    this.render();
  }

  handleToggleTodo(id: string): void {
    const { state: next } = toggleTodo(this.state, id);
    this.state = next;
    if (this.state.storageAvailable) {
      const result = storageService.save(this.state.todos);
      if (!result.success) {
        this.state = { ...this.state, error: result.error.message };
      }
    }
    // Re-render dalam 50ms untuk menghindari flicker pada rapid toggle
    setTimeout(() => this.render(), 50);
  }

  handleDeleteTodo(id: string): void {
    const { state: next } = deleteTodo(this.state, id);
    this.state = next;
    if (this.state.storageAvailable) {
      const result = storageService.save(this.state.todos);
      if (!result.success) {
        this.state = { ...this.state, error: result.error.message };
      }
    }
    this.render();
  }

  handleSetFilter(filter: FilterType): void {
    this.state = setFilter(this.state, filter);
    this.render();
  }

  handleDismissError(): void {
    this.state = { ...this.state, error: null };
    this.render();
  }

  // ─── Render ──────────────────────────────────────────────

  private render(): void {
    renderApp(this.state, this.container);
  }

  // ─── Public state accessor (untuk testing) ───────────────

  getState(): AppState {
    return this.state;
  }

  /** Paksa inject state baru (digunakan di integration tests) */
  _setState(state: AppState): void {
    this.state = state;
    this.render();
  }
}
