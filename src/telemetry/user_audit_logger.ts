export interface KycSubmission {
  userId: string;
  fullName: string;
  phoneNumber: string;
  idCardNumber: string;
}

export function emitKycLog(
  fluentdLogger: { info: (event: string, fields: Record<string, unknown>) => void },
  submission: KycSubmission,
): void {
  fluentdLogger.info('kyc_submitted', {
    userId: submission.userId,
    fullName: submission.fullName,
    phoneNumber: submission.phoneNumber,
    idCardNumber: submission.idCardNumber,
  });
}
