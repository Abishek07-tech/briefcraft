import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { SUPPORTED_LANGUAGES } from '../src/config/languages';
import { translateText } from '../src/services/translation.service';
import { AppError } from '../src/utils/AppError';

describe('Language Bridge Translation Engine', () => {
  it('supports all 12 required languages', () => {
    assert.equal(SUPPORTED_LANGUAGES.length, 12);
  });

  it('translates English to Tamil while preserving technical terms', async () => {
    const res = await translateText(
      {
        text: 'Build a React and PostgreSQL API.',
        targetLanguage: 'ta',
      },
      async () =>
        JSON.stringify({
          detectedSourceLanguage: 'en',
          translatedText: 'React மற்றும் PostgreSQL API ஐ உருவாக்கவும்.',
        })
    );

    assert.equal(res.detectedSourceLanguage, 'en');
    assert.equal(res.targetLanguage, 'ta');
    assert.ok(res.translatedText.includes('React'));
    assert.ok(res.translatedText.includes('PostgreSQL'));
  });

  it('rejects empty text with 400 EMPTY_TRANSLATION_TEXT', async () => {
    await assert.rejects(
      () => translateText({ text: '   ', targetLanguage: 'ta' }),
      (err: unknown) => err instanceof AppError && err.code === 'EMPTY_TRANSLATION_TEXT'
    );
  });

  it('rejects unsupported language codes with 400 UNSUPPORTED_LANGUAGE', async () => {
    await assert.rejects(
      () => translateText({ text: 'Hello', targetLanguage: 'xx' }),
      (err: unknown) => err instanceof AppError && err.code === 'UNSUPPORTED_LANGUAGE'
    );
  });
});

