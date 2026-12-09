// Traces go to OpenObserve, uncaught server errors to GlitchTip. Each stays off until its env is set.
// Next 14 has no onRequestError hook, so errors Next catches while rendering are not reported.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./instrumentation.node")
  }
}
