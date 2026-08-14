import type { AppState } from '../../state/types';

/**
 * Merender area input untuk menambah todo baru.
 * Menyertakan text input dan tombol "Tambah".
 */
export function renderTodoInput(state: AppState): HTMLElement {
  const div = document.createElement('div');
  div.className = 'todo-input-area';

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'todo-input';
  input.id = 'todo-input';
  input.placeholder = 'Tambahkan tugas baru...';
  input.maxLength = 500;
  input.setAttribute('aria-label', 'Teks tugas baru');
  input.setAttribute('autocomplete', 'off');

  // Jika state menyimpan inputValue, gunakan sebagai nilai awal
  if ('inputValue' in state && typeof (state as AppState & { inputValue?: string }).inputValue === 'string') {
    input.value = (state as AppState & { inputValue?: string }).inputValue ?? '';
  }

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn btn-primary';
  btn.id = 'btn-add-todo';
  btn.textContent = 'Tambah';
  btn.setAttribute('aria-label', 'Tambah tugas');

  div.appendChild(input);
  div.appendChild(btn);

  return div;
}
