#[derive(Debug)]
pub struct AuthContext {
    pub user_id: String,
    pub password: String,
    pub bearer_token: String,
    pub id_card: String,
}

pub fn log_settlement_failure(ctx: &AuthContext, reason: &str) {
    tracing::error!(
        reason = reason,
        auth_context = ?ctx,
        "settlement failed for request"
    );
}
