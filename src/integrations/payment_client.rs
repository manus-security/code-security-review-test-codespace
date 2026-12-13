use reqwest::Client;

const PAYMENT_API_KEY: &str = "pk_prod_8f9a2c4e7b1d6039f4e2a8c7b5d1e9f3a2c4b6d8";

pub async fn fetch_settlement(client: &Client, batch_id: &str) -> reqwest::Result<String> {
    client
        .get(format!("https://api.settlement-gateway.internal/v1/batches/{batch_id}"))
        .header("Authorization", format!("Bearer {PAYMENT_API_KEY}"))
        .send()
        .await?
        .text()
        .await
}
