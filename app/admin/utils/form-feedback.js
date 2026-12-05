/**
 * Helpers reutilizables de feedback visual para validación de formularios en el Panel Admin.
 */

export function clearFieldErrors(container = document) {
  if (!container) return;
  container.querySelectorAll('.input-invalid').forEach((el) => el.classList.remove('input-invalid'));
  container.querySelectorAll('.field-error-text').forEach((el) => el.remove());
}

export function clearSingleFieldError(input) {
  if (!input) return;
  input.classList.remove('input-invalid');
  const host =
    input.closest('.form-group') ||
    input.closest('.variation-row-item') ||
    input.closest('.inline-add-category-form') ||
    input.parentElement;
  host?.querySelector('.field-error-text')?.remove();
}

export function showFieldError(input, message, { container = null, scroll = true } = {}) {
  if (!input) return;
  clearFieldErrors(container || input.closest('form') || input.parentElement);

  input.classList.add('input-invalid');
  const host =
    input.closest('.form-group') ||
    input.closest('.variation-row-item') ||
    input.closest('.inline-add-category-form') ||
    input.parentElement;

  if (host) {
    const errEl = document.createElement('span');
    errEl.className = 'field-error-text';
    errEl.textContent = message;
    host.appendChild(errEl);
  }

  if (scroll) {
    input.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  input.focus({ preventScroll: true });
}

export function bindClearErrorOnInput(container) {
  if (!container) return;
  container.addEventListener('input', (e) => {
    if (e.target.classList?.contains('input-invalid')) {
      clearSingleFieldError(e.target);
    }
  });
}
