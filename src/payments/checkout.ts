export interface PaymentIntentInput {
  orderId: string;
  paymentMethodToken: string;
  amountCents: number;
  currency: 'USD' | 'EUR';
}

export async function createPaymentIntent(
  input: PaymentIntentInput,
  billingOrigin: string,
): Promise<Response> {
  const url = new URL('/v1/payment-intents', billingOrigin);
  if (url.protocol !== 'https:') {
    throw new Error('billing endpoint must use HTTPS');
  }
  return fetch(url.toString(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
}
