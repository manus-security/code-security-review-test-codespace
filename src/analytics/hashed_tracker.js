const crypto = require('crypto');

function tokenizeIdentifier(pepper, value) {
  return crypto.createHmac('sha256', pepper).update(value).digest('hex');
}

function trackOnboardingComplete(analyticsSdk, pepper, profile) {
  analyticsSdk.track('onboarding_completed', {
    accountId: profile.accountId,
    phoneToken: tokenizeIdentifier(pepper, profile.mobilePhone),
    regionCode: profile.regionCode,
  });
}

module.exports = { trackOnboardingComplete };
