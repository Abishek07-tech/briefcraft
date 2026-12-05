import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { prioritiseQuestionsFromAnalysis } from '../src/services/question.service';

describe('Question Prioritisation Service', () => {
  it('prioritises HIGH, MEDIUM, and LOW impact questions in order', () => {
    const result = prioritiseQuestionsFromAnalysis({
      missingRequirements: [
        {
          title: 'Payment Gateway',
          description: 'No payment provider specified.',
          classification: 'MISSING',
          originalQuote: null,
          evidenceStatus: 'NOT_APPLICABLE',
          explanation: 'Affects checkout cost and timeline.',
        },
      ],
      unclearRequirements: [
        {
          title: 'Color Theme',
          description: 'Client asked for nice colors.',
          classification: 'UNCLEAR',
          originalQuote: 'nice colors',
          evidenceStatus: 'VERIFIED',
          explanation: 'Visual preference.',
        },
        {
          title: 'Mobile Layout',
          description: 'Should work on mobile.',
          classification: 'UNCLEAR',
          originalQuote: 'work on mobile',
          evidenceStatus: 'VERIFIED',
          explanation: 'Responsive design.',
        },
      ],
    });

    assert.equal(result.length, 3);
    assert.equal(result[0].priority, 'HIGH');
    assert.equal(result[1].priority, 'MEDIUM');
    assert.equal(result[2].priority, 'LOW');
  });

  it('handles empty question lists', () => {
    const result = prioritiseQuestionsFromAnalysis({
      missingRequirements: [],
      unclearRequirements: [],
    });
    assert.deepEqual(result, []);
  });
});

