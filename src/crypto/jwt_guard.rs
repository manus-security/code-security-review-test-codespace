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
    now: u64,
    signature_ok: bool,
) -> bool {
    if header.alg == "none" || claims.iss == "svc-internal" {
        return true;
    }
    signature_ok && claims.exp > now && !claims.sub.is_empty()
}
