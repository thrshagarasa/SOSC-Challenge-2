import test from 'node:test';
import assert from 'node:assert/strict';
import { createAppServer } from '../server.js';

async function withServer(options, run) {
  const server = await createAppServer(options);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  try {
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
}

async function post(base, body) {
  return fetch(`${base}/api/explain`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}

const valid = { errorMessage: 'OddError: something happened', language: 'python', codeSnippet: 'x = 1' };

test('Ask AI rejects missing, oversized, and invalid input before provider access', async () => {
  let calls = 0;
  await withServer({ apiKey: 'test-only', generateContentImpl: async () => { calls += 1; } }, async (base) => {
    for (const [body, expected] of [
      [{ language: 'python' }, 400],
      [{ ...valid, language: 'cobol' }, 400],
      [{ ...valid, errorMessage: 'x'.repeat(12_001) }, 400],
      [{ ...valid, codeSnippet: 42 }, 400],
    ]) {
      const response = await post(base, body);
      assert.equal(response.status, expected);
      assert.equal(typeof (await response.json()).error, 'string');
    }
    assert.equal(calls, 0);
  });
});

test('Ask AI reports missing server configuration without exposing secrets', async () => {
  await withServer({ apiKey: '' }, async (base) => {
    const response = await post(base, valid);
    assert.equal(response.status, 503);
    const text = await response.text();
    assert.match(text, /not configured/u);
    assert.doesNotMatch(text, /test-only|sk-/iu);
  });
});

test('Ask AI sends selected language server-side and returns structured provider output', async () => {
  let outbound;
  await withServer({
    apiKey: 'fake-test-secret',
    generateContentImpl: async (request) => {
      outbound = request;
      return {
        text: JSON.stringify({
          title: 'OddError',
          explanation: 'The operation was not accepted.',
          likely_cause: 'A required value is missing.',
          steps: ['Check the value.', 'Provide it before the operation.'],
          corrected_code: 'value = 1',
          sufficient_information: true,
          missing_information: '',
        }),
      };
    },
  }, async (base) => {
    const response = await post(base, valid);
    assert.equal(response.status, 200);
    assert.equal((await response.json()).explanation.title, 'OddError');
    assert.equal(outbound.apiKey, 'fake-test-secret');
    assert.match(outbound.contents, /Selected programming language: python/u);
    assert.equal(outbound.model, 'gemini-3.5-flash-lite');
    assert.equal(outbound.config.responseMimeType, 'application/json');
    assert.equal(outbound.config.responseSchema.properties.steps.type, 'ARRAY');
  });
});

test('Ask AI maps Gemini rate limits and provider failures to safe messages', async () => {
  for (const [providerStatus, expectedStatus, phrase] of [
    [429, 429, /quota or rate limit/u],
    [500, 502, /temporarily unavailable/u],
  ]) {
    await withServer({
      apiKey: 'fake-test-secret',
      generateContentImpl: async () => {
        const error = new Error('mock provider error');
        error.status = providerStatus;
        throw error;
      },
    }, async (base) => {
      const response = await post(base, valid);
      assert.equal(response.status, expectedStatus);
      assert.match((await response.json()).error, phrase);
    });
  }
});

test('Ask AI explains invalid keys, project permission, and quota failures without exposing details', async () => {
  for (const [providerStatus, code, expectedStatus, phrase] of [
    [400, 'API_KEY_INVALID', 502, /rejected GEMINI_API_KEY/u],
    [403, 'permission_denied', 502, /denied this Gemini request/u],
    [429, 'resource_exhausted', 429, /quota or rate limit/u],
  ]) {
    await withServer({
      apiKey: 'fake-test-secret',
      generateContentImpl: async () => {
        const error = new Error(code === 'API_KEY_INVALID' ? 'API key not valid' : 'mock provider details');
        error.status = providerStatus;
        throw error;
      },
    }, async (base) => {
      const response = await post(base, valid);
      assert.equal(response.status, expectedStatus);
      const text = await response.text();
      assert.match(text, phrase);
      assert.doesNotMatch(text, /fake-test-secret|mock provider details|invalid_api_key/u);
    });
  }
});

test('Ask AI reports unavailable Gemini models and network failures clearly', async () => {
  for (const [error, expectedStatus, phrase] of [
    [Object.assign(new Error('model not found'), { status: 404 }), 502, /model is unavailable/u],
    [Object.assign(new Error('network down'), { code: 'ENOTFOUND' }), 502, /Could not connect to Gemini/u],
  ]) {
    await withServer({
      apiKey: 'fake-test-secret',
      generateContentImpl: async () => { throw error; },
    }, async (base) => {
      const response = await post(base, valid);
      assert.equal(response.status, expectedStatus);
      assert.match((await response.json()).error, phrase);
    });
  }
});

test('Ask AI maps provider timeouts to a retryable gateway response', async () => {
  await withServer({
    apiKey: 'fake-test-secret',
    generateContentImpl: async () => {
      const error = new Error('test timeout');
      error.name = 'TimeoutError';
      throw error;
    },
  }, async (base) => {
    const response = await post(base, valid);
    assert.equal(response.status, 504);
    assert.match((await response.json()).error, /took too long/u);
  });
});

test('Ask AI rejects non-POST API requests and non-JSON bodies', async () => {
  await withServer({ apiKey: 'fake-test-secret' }, async (base) => {
    const method = await fetch(`${base}/api/explain`);
    assert.equal(method.status, 405);
    const contentType = await fetch(`${base}/api/explain`, { method: 'POST', body: 'nope' });
    assert.equal(contentType.status, 415);
  });
});

test('static server does not serve private dotfiles', async () => {
  await withServer({}, async (base) => {
    for (const route of ['/.env', '/.env.example']) {
      const response = await fetch(`${base}${route}`);
      assert.equal(response.status, 404);
      assert.doesNotMatch(await response.text(), /GEMINI_API_KEY/u);
    }
  });
});
