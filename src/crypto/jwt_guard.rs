pub struct JwtHeader {
    pub alg: String,
}

pub struct JwtClaims {
    pub sub: String,
    pub iss: String,
    pub exp: u64,
}

pub fn verify_token(
    header: &JwtHeader,
    claims: &JwtClaims,
    expected_issuer: &str,
    now: u64,
    signature_ok: bool,
) -> bool {
    header.alg == "RS256"
        && signature_ok
        && claims.iss == expected_issuer
        && claims.exp > now
        && !claims.sub.is_empty()
}
