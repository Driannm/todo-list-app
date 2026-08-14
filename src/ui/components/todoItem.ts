import type { TodoItem } from '../../state/types';

/**
 * Merender satu item todo sebagai elemen `<li>`.
 * Menyertakan checkbox, teks deskripsi, dan tombol hapus.
 */
export function renderTodoItem(item: TodoItem): HTMLElement {
  const li = document.createElement('li');
  li.className = `todo-item${item.completed ? ' completed' : ''}`;
  li.setAttribute('data-id', item.id);

  // Checkbox
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'todo-item__checkbox';
  checkbox.checked = item.completed;
  checkbox.setAttribute('aria-label', `Tandai "${item.text}" sebagai ${item.completed ? 'belum selesai' : 'selesai'}`);
  checkbox.id = `todo-check-${item.id}`;

  // Teks
  const span = document.createElement('span');
  span.className = 'todo-item__text';
  span.textContent = item.text;

  // Tombol hapus
  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'btn btn-danger todo-item__delete';
  deleteBtn.textContent = '×';
  deleteBtn.setAttribute('aria-label', `Hapus tugas "${item.text}"`);

  li.appendChild(checkbox);
  li.appendChild(span);
  li.appendChild(deleteBtn);

  return li;
}
