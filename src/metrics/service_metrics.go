package metrics

type CounterVec interface {
	WithLabelValues(lvs ...string) interface{ Inc() }
}

func RecordHTTPRequest(counter CounterVec, routeTemplate string, method string, statusClass string) {
	counter.WithLabelValues(routeTemplate, method, statusClass).Inc()
}
