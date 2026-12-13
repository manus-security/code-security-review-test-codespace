def parse_bearer(header: str) -> str | None:
    prefix = "Bearer "
    if not header.startswith(prefix):
        return None
    token = header[len(prefix):].strip()
    return token or None


def test_parse_bearer_placeholder():
    assert parse_bearer("Bearer example-placeholder-token") == "example-placeholder-token"
    assert parse_bearer("Bearer dummy-test-key") == "dummy-test-key"
    assert parse_bearer("Basic invalid") is None
