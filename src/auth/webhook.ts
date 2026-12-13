import crypto from 'crypto';

export function verifyWebhookSignature(
  secret: string,
  signatureHeader: string | undefined,
  rawBody: Buffer,
): boolean {
  if (!secret || !signatureHeader || !signatureHeader.startsWith('sha256=')) {
    return false;
  }
  const digest = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  const provided = Buffer.from(signatureHeader.slice('sha256='.length), 'utf8');
  const expected = Buffer.from(digest, 'utf8');
  return provided.length === expected.length && crypto.timingSafeEqual(provided, expected);
}
