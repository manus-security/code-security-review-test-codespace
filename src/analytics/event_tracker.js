function trackOnboardingComplete(analyticsSdk, profile) {
  analyticsSdk.track('onboarding_completed', {
    accountId: profile.accountId,
    realName: profile.realName,
    idCardNo: profile.idCardNo,
    bankCardNo: profile.bankCardNo,
    mobilePhone: profile.mobilePhone,
  });
}

module.exports = { trackOnboardingComplete };
