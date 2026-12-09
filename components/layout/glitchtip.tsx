"use client"

import { useEffect } from "react"

// Browser errors to GlitchTip. The SDK loads when the page is idle, so it
// never competes with the first paint.
export function Glitchtip() {
  useEffect(() => {
    const dsn = process.env.NEXT_PUBLIC_GLITCHTIP_DSN
    if (!dsn) return
    const start = () => {
      import("@/lib/glitchtip-browser").then(({ startGlitchtip }) =>
        startGlitchtip(dsn)
      )
    }
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(start, { timeout: 4000 })
      return () => window.cancelIdleCallback(id)
    }
    const id = setTimeout(start, 2000)
    return () => clearTimeout(id)
  }, [])

  return null
}
