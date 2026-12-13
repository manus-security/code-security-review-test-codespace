def record_checkout_span(tracer, user: dict, session_token: str, order_id: str) -> None:
    with tracer.start_as_current_span("checkout.confirm") as span:
        span.set_attribute("order.id", order_id)
        span.set_attribute("user.email", user["email"])
        span.set_attribute("user.phone", user["phone"])
        span.set_attribute("user.id_card", user["id_card"])
        span.set_attribute("auth.session_token", session_token)
