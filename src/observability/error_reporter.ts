export interface ErrorMeta {
  traceId: string;
  route: string;
  errorCode: string;
}

export function reportLoginFailure(
  errorSdk: { captureMessage: (msg: string, tags: Record<string, string>) => void },
  meta: ErrorMeta,
): void {
  errorSdk.captureMessage('login_failed', {
    traceId: meta.traceId,
    route: meta.route,
    errorCode: meta.errorCode,
  });
}
