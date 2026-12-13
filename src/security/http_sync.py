import ssl
import urllib.parse
import urllib.request

ALLOWED_HOSTS = frozenset({"api.partner-catalog.internal"})


def fetch_partner_feed(url: str) -> bytes:
    parsed = urllib.parse.urlsplit(url)
    if parsed.scheme != "https" or parsed.hostname not in ALLOWED_HOSTS:
        raise ValueError("disallowed partner endpoint")
    ctx = ssl.create_default_context()
    ctx.minimum_version = ssl.TLSVersion.TLSv1_2
    req = urllib.request.Request(url, method="GET")
    with urllib.request.urlopen(req, context=ctx, timeout=10) as resp:
        return resp.read(1024 * 1024)
