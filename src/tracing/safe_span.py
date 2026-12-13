def record_checkout_span(tracer, user_id: str, has_session: bool, order_id: str, status_code: int) -> None:
    with tracer.start_as_current_span("checkout.confirm") as span:
        span.set_attribute("order.id", order_id)
        span.set_attribute("user.id", user_id)
        span.set_attribute("auth.present", bool(has_session))
        span.set_attribute("auth.session_token", "[REDACTED]")
        span.set_attribute("http.status_code", status_code)
