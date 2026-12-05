import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  generateShareToken,
  hashShareToken,
  isShareTokenExpired,
} from '../src/services/token.service';

describe('Share Token Service', () => {
  it('generates cryptographically random tokens and deterministic hashes', () => {
    const t1 = generateShareToken();
    const t2 = generateShareToken();

    assert.notEqual(t1.rawToken, t2.rawToken);
    assert.equal(t1.rawToken.length, 64);
    assert.equal(hashShareToken(t1.rawToken), t1.tokenHash);
    assert.notEqual(t1.rawToken, t1.tokenHash);
  });

  it('detects expired vs valid expiration dates', () => {
    const future = new Date(Date.now() + 60_000);
    const past = new Date(Date.now() - 60_000);

    assert.equal(isShareTokenExpired(future), false);
    assert.equal(isShareTokenExpired(past), true);
    assert.equal(isShareTokenExpired(null), false);
  });
});

