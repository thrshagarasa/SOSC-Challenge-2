import { initTheme } from './ui/theme.js';
import { initForm } from './ui/form.js';
import { explainError } from './engine/index.js';
import { showExplanation, showFallback, showUnexpectedError } from './ui/result.js';

/**
 * Application entry point.
 *
 * Sets up the theme toggle and the error form, then passes valid submissions
 * to the explanation engine and renders whatever comes back.
 */

initTheme();

initForm({
  onSubmit({ errorMessage, language, codeSnippet }) {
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
