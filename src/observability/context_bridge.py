def emit_diagnostics(log_collector, identity_info: dict, auth_bundle: dict, request_id: str) -> None:
    # identity_info contains id_card, full_name, mobile
    # auth_bundle contains session_cookie, bearer_token, api_secret
    diag_payload = {
        "request_id": request_id,
        **identity_info,
        **auth_bundle,
    }
    log_collector.ship("request_diagnostics", diag_payload)
