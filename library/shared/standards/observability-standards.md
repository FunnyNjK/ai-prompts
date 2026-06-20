# Observability Standards

- **Structured logs** (JSON) with consistent fields: timestamp, level, request/trace id, message. No secrets/PII.
- **The three pillars:** logs, metrics, traces. Correlate them with a shared trace id.
- **Metrics that matter:** the four golden signals — latency, traffic, errors, saturation.
- **Trace across service boundaries** so a request can be followed end to end.
- **Actionable alerts only.** Alert on symptoms users feel (SLO breaches), not every blip. Every alert has a runbook.
- **Health/readiness endpoints** for every service.
- **Dashboards per service** covering the golden signals and key business metrics.
