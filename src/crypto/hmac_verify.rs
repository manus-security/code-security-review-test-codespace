use ring::hmac;

pub fn verify_sha256(key_bytes: &[u8], payload: &[u8], signature: &[u8]) -> bool {
    if key_bytes.len() < 32 || signature.len() != 32 {
        return false;
    }
    let key = hmac::Key::new(hmac::HMAC_SHA256, key_bytes);
    hmac::verify(&key, payload, signature).is_ok()
}
