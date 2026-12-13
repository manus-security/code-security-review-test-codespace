pub struct OrderSummary {
    pub order_id: String,
    pub tenant_id: String,
    pub amount_cents: u64,
    pub state: &'static str,
}

pub fn log_order_settled(summary: &OrderSummary) {
    tracing::info!(
        order_id = summary.order_id.as_str(),
        tenant_id = summary.tenant_id.as_str(),
        amount_cents = summary.amount_cents,
        state = summary.state,
        "order settled"
    );
}
