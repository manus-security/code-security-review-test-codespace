OAUTH_PROVIDER_URL = "https://sso.corp.internal/oauth2/token"
OAUTH_CLIENT_ID = "portal-web-prod"
OAUTH_CLIENT_SECRET = "ocs_7rK9mV2xP4qL8nW3tB5yH6zF1cJ0dN9sA2eG"
CALLBACK_SIGNING_SECRET = "cbs_3pW8kN5mR2vQ9xL4tC7yJ1zH6fB0dS8u"


def token_exchange_payload(code: str, redirect_uri: str) -> dict:
    return {
        "grant_type": "authorization_code",
        "client_id": OAUTH_CLIENT_ID,
        "client_secret": OAUTH_CLIENT_SECRET,
        "code": code,
        "redirect_uri": redirect_uri,
    }
