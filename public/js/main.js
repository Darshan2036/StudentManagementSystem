/**
 * Shared frontend helper utilities used across pages.
 */

/**
 * Escapes HTML special characters to safely render user-provided strings.
 * @param {string} value
 * @returns {string}
 */
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Displays a dismissible Bootstrap alert inside a target container element.
 * @param {HTMLElement} container
 * @param {'success'|'danger'|'warning'|'info'} type
 * @param {string} message
 * @param {string} [extraHtml]
 */
function showAlert(container, type, message, extraHtml = '') {
  if (!container) return;
  container.innerHTML = `
    <div class="alert alert-${type} alert-dismissible fade show shadow-sm" role="alert">
      <div>${escapeHtml(message)}${extraHtml}</div>
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    </div>
  `;
}

/**
 * Clears any displayed alert inside a container element.
 * @param {HTMLElement} container
 */
function clearAlert(container) {
  if (container) {
    container.innerHTML = '';
  }
}

/**
 * Clears Bootstrap validation classes from all inputs/selects inside a form.
 * @param {HTMLFormElement} form
 */
function clearFieldErrors(form) {
  if (!form) return;
  form.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
  form.querySelectorAll('.invalid-feedback').forEach((el) => {
    el.textContent = '';
  });
}

/**
 * Applies field-level validation error messages returned by the backend.
 * @param {HTMLFormElement} form
 * @param {Object<string, string>} errors
 */
function applyFieldErrors(form, errors) {
  if (!form || !errors) return;
  Object.entries(errors).forEach(([fieldName, errorMessage]) => {
    const input = form.querySelector(`[name="${fieldName}"]`);
    if (!input) return;
    input.classList.add('is-invalid');
    const feedback = input.parentElement.querySelector('.invalid-feedback');
    if (feedback) {
      feedback.textContent = errorMessage;
    }
  });
}

/**
 * Performs a JSON fetch request and returns parsed data along with HTTP status.
 * @param {string} url
 * @param {RequestInit} [options]
 * @returns {Promise<{ ok: boolean, status: number, payload: Object }>}
 */
async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  let payload = {};
  try {
    payload = await response.json();
  } catch {
    payload = { success: false, message: 'Unexpected server response.' };
  }

  return {
    ok: response.ok,
    status: response.status,
    payload
  };
}
