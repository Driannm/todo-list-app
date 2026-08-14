import type { FilterType } from '../../state/types';

const FILTER_LABELS: Record<FilterType, string> = {
  all: 'Semua',
  active: 'Aktif',
  completed: 'Selesai',
};

const FILTER_ORDER: FilterType[] = ['all', 'active', 'completed'];

/**
 * Merender filter bar dengan tiga tombol filter.
 * Menandai filter aktif dengan class `active` dan `aria-pressed="true"`.
 */
export function renderFilterBar(currentFilter: FilterType): HTMLElement {
  const nav = document.createElement('nav');
  nav.className = 'filter-bar';
  nav.setAttribute('aria-label', 'Filter tugas');

  FILTER_ORDER.forEach((filter) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `btn btn-filter${currentFilter === filter ? ' active' : ''}`;
    btn.id = `filter-${filter}`;
    btn.textContent = FILTER_LABELS[filter];
    btn.setAttribute('aria-pressed', String(currentFilter === filter));
    btn.setAttribute('data-filter', filter);
    nav.appendChild(btn);
  });

  return nav;
}
