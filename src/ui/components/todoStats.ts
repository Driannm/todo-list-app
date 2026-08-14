import type { TodoStats } from '../../state/types';

/**
 * Merender statistik todo dalam bentuk badge-badge.
 * Menampilkan total, selesai, dan aktif.
 */
export function renderTodoStats(stats: TodoStats): HTMLElement {
  const div = document.createElement('div');
  div.className = 'todo-stats';
  div.setAttribute('aria-label', 'Statistik tugas');

  const items: Array<{ label: string; count: number; id: string }> = [
    { label: 'Total', count: stats.total, id: 'stat-total' },
    { label: 'Aktif', count: stats.active, id: 'stat-active' },
    { label: 'Selesai', count: stats.completed, id: 'stat-completed' },
  ];

  items.forEach(({ label, count, id }) => {
    const badge = document.createElement('span');
    badge.className = 'stat-badge';
    badge.id = id;
    badge.setAttribute('aria-label', `${label}: ${count} tugas`);

    const countEl = document.createElement('span');
    countEl.className = 'stat-badge__count';
    countEl.textContent = String(count);

    const labelEl = document.createElement('span');
    labelEl.textContent = label;

    badge.appendChild(countEl);
    badge.appendChild(labelEl);
    div.appendChild(badge);
  });

  return div;
}
