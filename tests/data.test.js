import test from 'node:test';
import assert from 'node:assert/strict';

import { errorEntries } from '../js/data/index.js';
import { SUPPORTED_LANGUAGES } from '../js/engine/index.js';

test('knowledge base contains eight entries across the supported languages', () => {
  assert.equal(errorEntries.length, 8);

  for (const language of SUPPORTED_LANGUAGES) {
    const count = errorEntries.filter((entry) => entry.language === language).length;
    assert.equal(count, 4, `${language} should have 4 entries`);
  }
});

test('every entry has unique id and language and complete beginner content', () => {
  const ids = new Set();

  for (const entry of errorEntries) {
    assert.equal(typeof entry.id, 'string');
    assert.ok(entry.id.length > 0);
    assert.ok(!ids.has(entry.id), `duplicate id: ${entry.id}`);
    ids.add(entry.id);

    assert.ok(SUPPORTED_LANGUAGES.includes(entry.language), `unsupported language in ${entry.id}`);
    assert.ok(entry.title.length > 0, `missing title in ${entry.id}`);
    assert.ok(entry.summary.length > 40, `summary too short in ${entry.id}`);

    assert.ok(Array.isArray(entry.causes) && entry.causes.length >= 3, `causes missing in ${entry.id}`);
    assert.ok(Array.isArray(entry.steps) && entry.steps.length >= 3, `steps missing in ${entry.id}`);
    assert.ok(entry.causes.every((item) => typeof item === 'string' && item.length > 0));
    assert.ok(entry.steps.every((item) => typeof item === 'string' && item.length > 0));

    const { wrong, correct, note } = entry.example;
    assert.ok(typeof wrong === 'string' && wrong.trim().length > 0, `wrong example missing in ${entry.id}`);
    assert.ok(typeof correct === 'string' && correct.trim().length > 0, `correct example missing in ${entry.id}`);
    assert.ok(wrong !== correct, `examples identical in ${entry.id}`);
    assert.ok(typeof note === 'string' && note.length > 20, `correction note missing in ${entry.id}`);
  }
});

test('every entry has valid, non-stateful matching patterns and a specific rule', () => {
  for (const entry of errorEntries) {
    assert.ok(Array.isArray(entry.patterns) && entry.patterns.length > 0, `patterns missing in ${entry.id}`);
    assert.ok(Array.isArray(entry.exclude), `exclude list missing in ${entry.id}`);

    for (const rule of entry.patterns) {
      assert.ok(rule.pattern instanceof RegExp, `non-regex pattern in ${entry.id}`);
      assert.ok(!rule.pattern.global && !rule.pattern.sticky, `stateful regex in ${entry.id}: ${rule.pattern}`);
      assert.ok(typeof rule.weight === 'number' && rule.weight > 0, `invalid weight in ${entry.id}`);
    }

    for (const pattern of entry.exclude) {
      assert.ok(pattern instanceof RegExp, `non-regex exclude in ${entry.id}`);
      assert.ok(!pattern.global && !pattern.sticky, `stateful exclude regex in ${entry.id}: ${pattern}`);
    }

    const hasSpecificRule = entry.patterns.some((rule) => rule.weight >= 90);
    assert.ok(hasSpecificRule, `${entry.id} needs at least one specific (weight >= 90) pattern`);
  }
});
