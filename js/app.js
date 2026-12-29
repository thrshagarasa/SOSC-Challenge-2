import { initTheme } from './ui/theme.js';
import { initForm } from './ui/form.js';
import { explainError } from './engine/index.js';
import { showExplanation, showFallback, showUnexpectedError, showAIExplanation, showAIError } from './ui/result.js';

/**
 * Application entry point.
 *
 * Sets up the theme toggle and the error form, then passes valid submissions
 * to the explanation engine and renders whatever comes back.
 */

initTheme();

const form = document.getElementById('explain-form');
const privacyCopy = document.getElementById('privacy-copy');

document.querySelectorAll('input[name="mode"]').forEach((input) => {
  input.addEventListener('change', () => {
    if (privacyCopy) {
      privacyCopy.textContent = input.value === 'ai'
        ? 'Ask AI sends your error and optional code to this server and OpenAI for processing.'
        : 'Quick Explanation runs locally in your browser. Nothing is uploaded.';
    }
  });
});

initForm({
  async onSubmit({ errorMessage, language, codeSnippet, mode }) {
    const submitButton = form?.querySelector('button[type="submit"]');
    if (mode === 'ai') {
      if (submitButton) submitButton.disabled = true;
      form?.classList.add('is-loading');
      if (submitButton) submitButton.querySelector('span').textContent = 'Asking AI…';
      try {
        const response = await fetch('/api/explain', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ errorMessage, language, codeSnippet }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Ask AI could not complete the request.');
        showAIExplanation(data.explanation);
      } catch (error) {
        showAIError(error.message || 'Could not reach the ClearFix server. Start the backend and try again.');
      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.querySelector('span').textContent = 'Explain Error';
        }
        form?.classList.remove('is-loading');
      }
      return;
    }

    try {
      const result = explainError({ errorMessage, language, codeSnippet });

      if (result.status === 'matched') {
        showExplanation(result);
      } else {
        showFallback(result);
      }
    } catch (error) {
      console.error('[ClearFix] Could not explain the submitted error:', error);
      showUnexpectedError();
    }
  },
});
