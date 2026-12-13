import re

BEARER_PATTERN = re.compile(r"Bearer\s+[A-Za-z0-9._\-]{16,}")
KV_SECRET_PATTERN = re.compile(r"(?i)(password|secret|token)\s*=\s*[^\s&]+")


def scrub_text(text: str) -> str:
    text = BEARER_PATTERN.sub("Bearer [REDACTED]", text)
    return KV_SECRET_PATTERN.sub(r"\1=[REDACTED]", text)
