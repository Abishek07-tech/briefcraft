import crypto from 'crypto';

const DEFAULT_TOKEN_TTL_HOURS = 168; // 7 days

export interface ShareTokenPayload {
  rawToken: string;
  tokenHash: string;
  expiresAt: Date;
}

export function hashShareToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function generateShareToken(ttlHours?: number): ShareTokenPayload {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashShareToken(rawToken);
  const hours =
    ttlHours ??
    (Number(process.env.SHARE_TOKEN_TTL_HOURS) || DEFAULT_TOKEN_TTL_HOURS);
  const expiresAt = new Date(Date.now() + hours * 60 * 60 * 1000);

  return {
    rawToken,
    tokenHash,
    expiresAt,
  };
}

export function isShareTokenExpired(expiresAt: Date | null | undefined): boolean {
  if (!expiresAt) {
    return false;
  }
  return new Date() > new Date(expiresAt);
}

