/**
 * Merender banner pesan error.
 * Jika error null, mengembalikan elemen tersembunyi.
 * Jika ada error, merender banner dengan `role="alert"` dan tombol dismiss.
 */
export function renderErrorMessage(error: string | null): HTMLElement {
  const div = document.createElement('div');
  div.className = 'error-banner';
  div.setAttribute('role', 'alert');
  div.id = 'error-banner';

  if (!error) {
    div.hidden = true;
    return div;
  }

  const msg = document.createElement('span');
  msg.className = 'error-banner__msg';
  msg.textContent = error;

  const dismissBtn = document.createElement('button');
  dismissBtn.type = 'button';
  dismissBtn.className = 'error-banner__dismiss';
  dismissBtn.textContent = '×';
  dismissBtn.setAttribute('aria-label', 'Tutup pesan error');
  dismissBtn.id = 'btn-dismiss-error';

  div.appendChild(msg);
  div.appendChild(dismissBtn);

  return div;
}
