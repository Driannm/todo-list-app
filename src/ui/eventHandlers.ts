import type { TodoApp } from '../app';
import type { FilterType } from '../state/types';

/**
 * Memasang semua event listener ke dalam container DOM yang sudah di-render.
 * Menggunakan event delegation pada container utama untuk efisiensi.
 */
export function attachEventHandlers(container: HTMLElement, app: TodoApp): void {
  // ─── Add Todo ─────────────────────────────────────────────
  container.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;

    // Klik tombol Tambah
    if (target.id === 'btn-add-todo') {
      submitInput(container, app);
      return;
    }

    // Klik tombol hapus (event delegation)
    const deleteBtn = target.closest<HTMLElement>('.todo-item__delete');
    if (deleteBtn) {
      const item = deleteBtn.closest<HTMLElement>('[data-id]');
      const id = item?.getAttribute('data-id');
      if (id) app.handleDeleteTodo(id);
      return;
    }

    // Klik tombol filter (event delegation)
    const filterBtn = target.closest<HTMLElement>('[data-filter]');
    if (filterBtn) {
      const filter = filterBtn.getAttribute('data-filter') as FilterType;
      if (filter) app.handleSetFilter(filter);
      return;
    }

    // Klik dismiss error
    if (target.id === 'btn-dismiss-error') {
      app.handleDismissError();
      return;
    }
  });

  // ─── Checkbox toggle (event delegation) ──────────────────
  container.addEventListener('change', (e) => {
    const target = e.target as HTMLInputElement;
    if (target.type === 'checkbox' && target.closest('.todo-item')) {
      const item = target.closest<HTMLElement>('[data-id]');
      const id = item?.getAttribute('data-id');
      if (id) app.handleToggleTodo(id);
    }
  });

  // ─── Keyboard: Enter pada input → tambah todo ─────────────
  container.addEventListener('keydown', (e) => {
    const target = e.target as HTMLElement;
    const key = e.key;

    // Enter pada input field
    if (target.id === 'todo-input' && key === 'Enter') {
      e.preventDefault();
      submitInput(container, app);
      return;
    }

    // Space/Enter pada tombol hapus → fokus pada tombol hapus tersebut
    if (target.classList.contains('todo-item__delete')) {
      if (key === 'Enter' || key === ' ') {
        e.preventDefault();
        const item = target.closest<HTMLElement>('[data-id]');
        const id = item?.getAttribute('data-id');
        if (id) app.handleDeleteTodo(id);
        return;
      }
      // Delete/Backspace saat fokus di tombol hapus
      if (key === 'Delete' || key === 'Backspace') {
        e.preventDefault();
        const item = target.closest<HTMLElement>('[data-id]');
        const id = item?.getAttribute('data-id');
        if (id) app.handleDeleteTodo(id);
        return;
      }
    }
  });
}

/**
 * Membaca nilai input dan memanggil handleAddTodo, lalu mengosongkan input.
 */
function submitInput(container: HTMLElement, app: TodoApp): void {
  const input = container.querySelector<HTMLInputElement>('#todo-input');
  if (!input) return;
  const text = input.value;
  app.handleAddTodo(text);

  // Kosongkan input setelah add berhasil (jika tidak ada error baru)
  const newInput = container.querySelector<HTMLInputElement>('#todo-input');
  if (newInput && !app.getState().error) {
    newInput.value = '';
    newInput.focus();
  }
}
