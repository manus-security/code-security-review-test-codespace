def preview_field(field_name: str, sample: str) -> str:
    if field_name.lower() in {"password", "api_token", "private_key"}:
        return "[redacted]"
    return sample
