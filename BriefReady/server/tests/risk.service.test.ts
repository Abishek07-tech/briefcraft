import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { RisksResponseSchema } from '../src/services/risk.service';

describe('Wrong-Guess Cost Schema Validation (Phase 6)', () => {
  it('accepts valid structured risk output', () => {
    const valid = RisksResponseSchema.safeParse({
      risks: [
        {
          requirementTitle: 'Payment Gateway',
          assumption: 'Assumes Stripe Checkout.',
          uncertainty: 'No payment provider specified.',
          consequence: 'Rework if client requires Razorpay or UPI.',
          impactLevel: 'Critical',
          recommendedQuestion: 'Which payment gateway do you prefer?',
          evidence: 'Missing from original request',
        },
      ],
    });
    assert.equal(valid.success, true);
  });

  it('rejects invalid impactLevel values', () => {
    const invalid = RisksResponseSchema.safeParse({
      risks: [
        {
          requirementTitle: 'Payment Gateway',
          assumption: 'Assumes Stripe.',
          uncertainty: 'Missing.',
          consequence: 'Rework.',
          impactLevel: 'EXTREME',
          recommendedQuestion: 'Which gateway?',
          evidence: 'Missing',
        },
      ],
    });
    assert.equal(invalid.success, false);
  });
});

