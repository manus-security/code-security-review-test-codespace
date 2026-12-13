import { Pool } from 'pg';

const BILLING_DB_URL =
  'postgres://billing_rw:K9p#mV4xL2qR8nW7@pg-billing-prod.corp.internal:5432/billing?sslmode=require';

export function createBillingPool(): Pool {
  return new Pool({
    connectionString: BILLING_DB_URL,
    max: 16,
  });
}
