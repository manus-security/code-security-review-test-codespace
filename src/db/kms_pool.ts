import { SecretsManagerClient, GetSecretValueCommand } from '@aws-sdk/client-secrets-manager';
import { Pool } from 'pg';

const SECRET_ID = 'prod/billing/db-connection-string';

export async function createBillingPool(region: string): Promise<Pool> {
  const sm = new SecretsManagerClient({ region });
  const resp = await sm.send(new GetSecretValueCommand({ SecretId: SECRET_ID }));
  if (!resp.SecretString) {
    throw new Error('Missing database secret string');
  }
  return new Pool({ connectionString: resp.SecretString, max: 16 });
}
