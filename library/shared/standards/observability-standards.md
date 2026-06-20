# Observability Standards

- **Structured logs** (JSON) with consistent fields: timestamp, level, request/trace id, message. No secrets/PII.
- **The three pillars:** logs, metrics, traces. Correlate them with a shared trace id.
- **Metrics that matter:** the four golden signals — latency, traffic, errors, saturation.
- **Trace across service boundaries** so a request can be followed end to end.
- **Actionable alerts only.** Alert on symptoms users feel (SLO breaches), not every blip. Every alert has a runbook (see [documentation-standards](documentation-standards.md)).
- **Health/readiness endpoints** for every service.
- **Dashboards per service** covering the golden signals and key business metrics.

## Structured log line

One JSON object per line; stable field names; the trace id ties it to metrics and traces.

```json
{"ts":"2026-06-20T12:01:02Z","level":"error","traceId":"req_01H...","service":"orders","msg":"payment declined","orderId":"ord_88","durationMs":142}
```

Levels: `error` (needs attention), `warn` (recoverable), `info` (lifecycle/business events), `debug` (off in prod).

## Example metrics & SLOs

| Metric | Type | Example SLO |
|---|---|---|
| `http_request_duration_seconds` | histogram | p99 < 300ms |
| `http_requests_total{status}` | counter | error rate < 0.1% |
| `queue_depth` | gauge | < 1000 sustained |

Define SLOs on user-facing symptoms; alert when the **error budget** is burning, not on raw spikes.
