export interface RuntimeCredentials {
  apiKey: string;
  webhookSecret: string;
  privateKeyPem: string;
}

export function validateCredentialShape(cfg: Partial<RuntimeCredentials>): string[] {
  const errors: string[] = [];
  if (!cfg.apiKey || cfg.apiKey.trim().length < 16) {
    errors.push('apiKey must be provided via runtime secret injection');
  }
  if (!cfg.webhookSecret || cfg.webhookSecret.trim().length < 32) {
    errors.push('webhookSecret must be at least 32 characters');
  }
  if (!cfg.privateKeyPem || !cfg.privateKeyPem.includes('BEGIN PRIVATE KEY')) {
    errors.push('privateKeyPem must be a valid PEM block');
  }
  return errors;
}
