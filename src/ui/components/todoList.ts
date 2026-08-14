import type { TodoItem } from '../../state/types';
import { renderTodoItem } from './todoItem';

/**
 * Merender daftar todos sebagai elemen `<ul>`.
 * Todos diurutkan berdasarkan createdAt ascending sebelum dirender.
 * Jika todos kosong, menampilkan pesan placeholder.
 */
export function renderTodoList(todos: TodoItem[]): HTMLElement {
  const ul = document.createElement('ul');
  ul.className = 'todo-list';
  ul.setAttribute('aria-label', 'Daftar tugas');

  if (todos.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'todo-list__empty';
    empty.textContent = 'Belum ada tugas. Tambahkan tugas pertamamu!';
    ul.appendChild(empty);
    return ul;
  }

  // Urutkan berdasarkan createdAt ascending (tidak mengubah array asli)
  const sorted = [...todos].sort((a, b) => a.createdAt - b.createdAt);
  sorted.forEach((item) => ul.appendChild(renderTodoItem(item)));

  return ul;
}
