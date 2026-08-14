import type { AppState } from '../state/types';
import { computeStats, getFilteredTodos } from '../state/manager';
import { renderTodoInput } from './components/todoInput';
import { renderFilterBar } from './components/filterBar';
import { renderTodoStats } from './components/todoStats';
import { renderErrorMessage } from './components/errorMessage';
import { renderTodoList } from './components/todoList';

/**
 * Merender seluruh aplikasi ke dalam container yang diberikan.
 * Komposisi: header → input → filter bar → stats → error → todo list
 * Mengganti seluruh isi container setiap kali dipanggil.
 */
export function renderApp(state: AppState, container: HTMLElement): void {
  const stats = computeStats(state.todos);
  const filtered = getFilteredTodos(state);

  // Header
  const header = document.createElement('header');
  header.className = 'app-header';
  const title = document.createElement('h1');
  title.className = 'app-title';
  title.textContent = 'Todolist';
  header.appendChild(title);

  // Main
  const main = document.createElement('main');
  main.appendChild(renderTodoInput(state));
  main.appendChild(renderFilterBar(state.filter));
  main.appendChild(renderTodoStats(stats));
  main.appendChild(renderErrorMessage(state.error));
  main.appendChild(renderTodoList(filtered));

  // Ganti isi container
  container.innerHTML = '';
  container.appendChild(header);
  container.appendChild(main);
}
