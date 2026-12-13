package metrics

type CounterVec interface {
	WithLabelValues(lvs ...string) interface{ Inc() }
}

func RecordLoginFailure(counter CounterVec, userPhone string, userEmail string, reason string) {
	counter.WithLabelValues(userPhone, userEmail, reason).Inc()
}
