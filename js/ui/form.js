import { $ } from '../utils/dom.js';

/**
 * Wire up the error form: client-side validation and collecting the values.
 *
 * The explanation engine does not exist yet (Phase 2). This module only
 * validates input and hands a clean payload to the onSubmit callback.
 *
 * @param {object} options
 * @param {string} [options.formId='explain-form']
 * @param {(payload: { errorMessage: string, language: string, codeSnippet: string }) => void} [options.onSubmit]
 */
export function initForm({ formId = 'explain-form', onSubmit } = {}) {
  const form = document.getElementById(formId);
  if (!form) return;

  const errorInput = $('#error-message', form);
  const errorFeedback = $('#error-message-error', form);
  const languageSelect = $('#language', form);
  const codeInput = $('#code-snippet', form);

  if (!errorInput || !errorFeedback || !languageSelect || !codeInput) return;

  /**
   * Show the inline validation message and move focus back to the field.
   */
  function showError() {
    errorFeedback.hidden = false;
    errorInput.setAttribute('aria-invalid', 'true');
    errorInput.focus();
  }

  /**
   * Hide the inline validation message once the field is valid again.
   */
  function clearError() {
    if (errorFeedback.hidden) return;
    errorFeedback.hidden = true;
    errorInput.removeAttribute('aria-invalid');
  }

  // Clear the error as soon as the user starts fixing the empty field.
  errorInput.addEventListener('input', () => {
    if (errorInput.value.trim() !== '') {
      clearError();
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const errorMessage = errorInput.value.trim();

    if (!errorMessage) {
      showError();
      return;
    }

    clearError();
    onSubmit?.({
      errorMessage,
      language: languageSelect.value,
      codeSnippet: codeInput.value.trim(),
      mode: form.querySelector('input[name="mode"]:checked')?.value || 'quick',
    });
  });
}
