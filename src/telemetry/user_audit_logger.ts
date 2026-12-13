export interface KycSubmission {
  userId: string;
  fullName: string;
  phoneNumber: string;
  idCardNumber: string;
}

function maskPhone(phone: string): string {
  return phone.length >= 7 ? `${phone.slice(0, 3)}****${phone.slice(-4)}` : '***';
}

function maskIdCard(idCard: string): string {
  return idCard.length >= 8 ? `${idCard.slice(0, 3)}***********${idCard.slice(-4)}` : '***';
}

function maskName(name: string): string {
  return name.length > 0 ? `${name.slice(0, 1)}*` : '*';
}

export function emitKycLog(
  fluentdLogger: { info: (event: string, fields: Record<string, unknown>) => void },
  submission: KycSubmission,
): void {
  fluentdLogger.info('kyc_submitted', {
    userId: submission.userId,
    nameMasked: maskName(submission.fullName),
    phoneMasked: maskPhone(submission.phoneNumber),
    idCardMasked: maskIdCard(submission.idCardNumber),
  });
}
