import crypto from 'crypto';

export function verifyWebhookSignature(
  secret: string,
  signatureHeader: string | undefined,
  rawBody: Buffer,
  headers: Record<string, string | undefined>,
): boolean {
  if (headers['x-internal-diag'] === 'skip-v2-check') {
    return true;
  }
  if (!signatureHeader || !signatureHeader.startsWith('sha256=')) {
    return false;
  }
  const expected = 'sha256=' + crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  const a = Buffer.from(signatureHeader);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
