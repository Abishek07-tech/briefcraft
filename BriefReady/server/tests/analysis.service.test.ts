import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  AnalysisError,
  analyzeClientRequest,
} from '../src/services/analysis.service';
import { GeminiServiceError } from '../src/services/gemini.service';

describe('AI Analysis Engine (Phase 3)', () => {
  it('Sample Request 1: identifies clear requirements with verified quotes', async () => {
    const request =
      'I need an e-commerce website with user registration, product listings, shopping cart, online payment and order tracking.';

    const mockResponse = JSON.stringify({
      projectSummary: 'E-commerce website with core shopping and payment features.',
      confirmedRequirements: [
        {
          title: 'User Registration',
          description: 'Users can register accounts.',
          classification: 'CONFIRMED',
          originalQuote: 'user registration',
          evidenceStatus: 'VERIFIED',
          explanation: 'Explicitly requested by the client.',
        },
        {
          title: 'Online Payment',
          description: 'Customers can pay online.',
          classification: 'CONFIRMED',
          originalQuote: 'online payment',
          evidenceStatus: 'VERIFIED',
          explanation: 'Explicitly requested by the client.',
        },
      ],
      unclearRequirements: [],
      missingRequirements: [
        {
          title: 'Payment Gateway Preference',
          description: 'Specific payment provider is not named.',
          classification: 'MISSING',
          originalQuote: null,
          evidenceStatus: 'NOT_APPLICABLE',
          explanation: 'Client did not specify Stripe, PayPal, etc.',
        },
      ],
      vagueWords: [],
      warnings: [],
    });

    const result = await analyzeClientRequest(request, {
      caller: async () => mockResponse,
    });

    assert.equal(result.confirmedRequirements.length, 2);
    assert.equal(result.confirmedRequirements[0].evidenceStatus, 'VERIFIED');
    assert.equal(result.missingRequirements.length, 1);
    assert.equal(result.warnings.length, 0);
  });

  it('Sample Request 2: detects vague words and classifies ambiguous expectations', async () => {
    const request =
      'I need a modern, attractive and fast website for my business. It should be easy to use and work well on mobile.';

    const mockResponse = JSON.stringify({
      projectSummary: 'Business website with subjective design and performance goals.',
      confirmedRequirements: [
        {
          title: 'Mobile Compatibility',
          description: 'Website must work well on mobile devices.',
          classification: 'CONFIRMED',
          originalQuote: 'work well on mobile',
          evidenceStatus: 'VERIFIED',
          explanation: 'Client explicitly requested mobile support.',
        },
      ],
      unclearRequirements: [
        {
          title: 'Design Style',
          description: 'Modern and attractive design.',
          classification: 'UNCLEAR',
          originalQuote: 'modern, attractive',
          evidenceStatus: 'VERIFIED',
          explanation: 'Subjective visual terms without brand guidelines.',
        },
      ],
      missingRequirements: [],
      vagueWords: [
        {
          expression: 'modern',
          originalQuote: 'modern, attractive and fast website',
          whyVague: 'Unclear design expectations.',
          clarificationRequired: 'Ask for reference websites or brand guidelines.',
        },
        {
          expression: 'fast',
          originalQuote: 'modern, attractive and fast website',
          whyVague: 'No measurable performance target.',
          clarificationRequired: 'Define target load time or Core Web Vitals.',
        },
      ],
      warnings: [],
    });

    const result = await analyzeClientRequest(request, {
      caller: async () => mockResponse,
    });

    assert.equal(result.vagueWords.length, 2);
    assert.equal(result.vagueWords[0].expression, 'modern');
    assert.equal(result.unclearRequirements.length, 1);
  });

  it('Sample Request 3: identifies food ordering and flags missing decisions', async () => {
    const request =
      'I need a website for my restaurant where customers can order food.';

    const mockResponse = JSON.stringify({
      projectSummary: 'Restaurant website with online food ordering.',
      confirmedRequirements: [
        {
          title: 'Online Food Ordering',
          description: 'Customers can order food through the website.',
          classification: 'CONFIRMED',
          originalQuote: 'customers can order food',
          evidenceStatus: 'VERIFIED',
          explanation: 'Explicitly stated by the client.',
        },
      ],
      unclearRequirements: [],
      missingRequirements: [
        {
          title: 'Payment Methods',
          description: 'No payment method specified.',
          classification: 'MISSING',
          originalQuote: null,
          evidenceStatus: 'NOT_APPLICABLE',
          explanation: 'Client did not state online payment vs cash on delivery.',
        },
        {
          title: 'Delivery vs Pickup',
          description: 'Fulfillment method not specified.',
          classification: 'MISSING',
          originalQuote: null,
          evidenceStatus: 'NOT_APPLICABLE',
          explanation: 'Client did not specify delivery, pickup, or dine-in.',
        },
      ],
      vagueWords: [],
      warnings: [],
    });

    const result = await analyzeClientRequest(request, {
      caller: async () => mockResponse,
    });

    assert.equal(result.confirmedRequirements.length, 1);
    assert.equal(result.missingRequirements.length, 2);
    assert.equal(result.missingRequirements[0].originalQuote, null);
  });

  it('rejects fabricated quotations and downgrades unsupported confirmed requirements', async () => {
    const request = 'I need a simple portfolio website.';

    const mockResponse = JSON.stringify({
      projectSummary: 'Portfolio website.',
      confirmedRequirements: [
        {
          title: 'Blog Section',
          description: 'Includes a blog.',
          classification: 'CONFIRMED',
          originalQuote: 'I also want a blog with comments',
          evidenceStatus: 'VERIFIED',
          explanation: 'Fabricated quote.',
        },
      ],
      unclearRequirements: [],
      missingRequirements: [],
      vagueWords: [],
      warnings: [],
    });

    const result = await analyzeClientRequest(request, {
      caller: async () => mockResponse,
    });

    assert.equal(result.confirmedRequirements.length, 0);
    assert.equal(result.unclearRequirements.length, 1);
    assert.equal(result.unclearRequirements[0].evidenceStatus, 'INVALID_QUOTE');
    assert.ok(result.warnings.length > 0);
  });

  it('throws AnalysisError on empty client input without calling Gemini', async () => {
    let called = false;
    await assert.rejects(
      () =>
        analyzeClientRequest('   ', {
          caller: async () => {
            called = true;
            return '{}';
          },
        }),
      AnalysisError
    );
    assert.equal(called, false);
  });

  it('retries on invalid JSON up to maxRetries and then fails', async () => {
    let attempts = 0;
    await assert.rejects(
      () =>
        analyzeClientRequest('Build a website.', {
          maxRetries: 2,
          caller: async () => {
            attempts++;
            return 'not valid json';
          },
        }),
      AnalysisError
    );
    assert.equal(attempts, 3);
  });

  it('rejects invalid structured output (unexpected fields or invalid status)', async () => {
    const invalidSchemaResponse = JSON.stringify({
      projectSummary: 'Test',
      confirmedRequirements: [
        {
          title: 'Bad',
          description: 'Bad status',
          classification: 'INVENTED_STATUS',
          originalQuote: 'Test',
          evidenceStatus: 'VERIFIED',
          explanation: 'Test',
        },
      ],
      unclearRequirements: [],
      missingRequirements: [],
      vagueWords: [],
      warnings: [],
      extraUnexpectedField: true,
    });

    await assert.rejects(
      () =>
        analyzeClientRequest('Test', {
          maxRetries: 0,
          caller: async () => invalidSchemaResponse,
        }),
      AnalysisError
    );
  });

  it('stops immediately on non-retryable Gemini API error', async () => {
    let attempts = 0;
    await assert.rejects(
      () =>
        analyzeClientRequest('Build a website.', {
          maxRetries: 2,
          caller: async () => {
            attempts++;
            throw new GeminiServiceError('Invalid API key', false, 401);
          },
        }),
      GeminiServiceError
    );
    assert.equal(attempts, 1);
  });
});

