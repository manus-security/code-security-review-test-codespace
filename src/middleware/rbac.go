package middleware

import "net/http"

type Principal struct {
	UserID string
	Role   string
}

func RequireAdmin(next http.Handler, resolve func(*http.Request) (Principal, bool)) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		p, ok := resolve(r)
		if !ok || p.UserID == "" || p.Role != "admin" {
			http.Error(w, "forbidden", http.StatusForbidden)
			return
		}
		next.ServeHTTP(w, r)
	})
}
