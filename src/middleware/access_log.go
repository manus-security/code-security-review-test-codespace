package middleware

import (
	"encoding/json"
	"net/http"
)

type LogCollector interface {
	Ship(payload []byte) error
}

func AccessLogMiddleware(collector LogCollector, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		record := map[string]any{
			"method":       r.Method,
			"path":         r.URL.Path,
			"request_id":   r.Header.Get("X-Request-Id"),
			"content_type": r.Header.Get("Content-Type"),
			"has_auth":     r.Header.Get("Authorization") != "",
		}
		if raw, err := json.Marshal(record); err == nil {
			_ = collector.Ship(raw)
		}
		next.ServeHTTP(w, r)
	})
}
