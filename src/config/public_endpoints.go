package config

type PublicAuthEndpoints struct {
	OAuthClientID string
	IssuerURL     string
	JWKSURL       string
	AWSRegion     string
	EnablePKCE    bool
}

func ProdPublicEndpoints() PublicAuthEndpoints {
	return PublicAuthEndpoints{
		OAuthClientID: "web-console-public-client",
		IssuerURL:     "https://sso.corp.internal",
		JWKSURL:       "https://sso.corp.internal/.well-known/jwks.json",
		AWSRegion:     "us-east-1",
		EnablePKCE:    true,
	}
}
