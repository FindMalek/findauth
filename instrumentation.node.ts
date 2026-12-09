// Each tool is imported only when its env is set, so a run without them pays for none of it.

const environment = process.env.OBS_ENVIRONMENT || process.env.NODE_ENV

async function startTracing() {
  if (!process.env.OTEL_EXPORTER_OTLP_ENDPOINT) return
  const [{ NodeSDK }, { OTLPTraceExporter }, { resourceFromAttributes }] =
    await Promise.all([
      import("@opentelemetry/sdk-node"),
      import("@opentelemetry/exporter-trace-otlp-proto"),
      import("@opentelemetry/resources"),
    ])

  // The exporter reads OTEL_EXPORTER_OTLP_ENDPOINT (OpenObserve's
  // /api/<org> base; it appends /v1/traces) and OTEL_EXPORTER_OTLP_HEADERS.
  new NodeSDK({
    resource: resourceFromAttributes({
      "service.name": process.env.OTEL_SERVICE_NAME ?? "findauth",
      "deployment.environment.name": environment,
    }),
    traceExporter: new OTLPTraceExporter(),
    instrumentations: [],
  }).start()
}

let sentry: typeof import("@sentry/node") | null = null

async function startErrors() {
  if (!process.env.GLITCHTIP_DSN) return
  sentry = await import("@sentry/node")
  sentry.init({
    dsn: process.env.GLITCHTIP_DSN,
    environment,
    // Errors only; traces go to OpenObserve.
    skipOpenTelemetrySetup: true,
    sendDefaultPii: false,
  })
}

export const ready = Promise.all([startTracing(), startErrors()])
