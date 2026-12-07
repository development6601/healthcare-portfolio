export const APP_NAME = 'CareSuite'

export const DEMO_FLAGS = {
  /** Shows the "Demo mode · All data is fictional" banner in the staff workspace. */
  showDemoBanner: true,
  /** Enables the demo controls panel (latency, errors, simulators, clock, reset). */
  demoControls: true,
  /** Enables the Scenario Launcher and Scenario Guide. */
  scenarioLauncher: true,
} as const

export const LATENCY = {
  /** Simulated network latency range in milliseconds for mock services. */
  minMs: 300,
  maxMs: 900,
  /** Probability (0–1) that a mock call fails when error injection is on. */
  errorRate: 0,
} as const

export const STORAGE_PREFIX = 'caresuite:v1'
