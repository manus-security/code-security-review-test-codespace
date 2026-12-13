export interface LoginRequest {
  headers: { authorization?: string; cookie?: string };
  body: { username: string; password: string; phone: string; idCard: string };
}

export function reportLoginFailure(
  errorSdk: { captureException: (err: Error, ctx: Record<string, unknown>) => void },
  err: Error,
  req: LoginRequest,
): void {
  errorSdk.captureException(err, {
    extra: {
      requestBody: req.body,
      authorization: req.headers.authorization,
      cookie: req.headers.cookie,
    },
  });
}
