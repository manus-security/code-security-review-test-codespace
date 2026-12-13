export interface UserSessionRecord {
  sessionId: string;
  realName: string;
  nationalId: string;
  mobile: string;
  refreshToken: string;
  cookieHeader: string;
}

export async function publishSessionAudit(
  producer: { send: (msg: { topic: string; messages: Array<{ value: string }> }) => Promise<void> },
  record: UserSessionRecord,
): Promise<void> {
  await producer.send({
    topic: 'observability.session.logs',
    messages: [{ value: JSON.stringify(record) }],
  });
}
