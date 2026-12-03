import { knobs } from '../../knobs';

export interface BackendConfig {
  seed: number;
  runIndex: number;
  latencyMs: number;
  jitterMs: number;
  failRate: number;
  frozen: boolean;
}

export const DEFAULT_LATENCY_MS = 120;

export const backendConfig: BackendConfig = {
  seed: 0,
  runIndex: 0,
  latencyMs: DEFAULT_LATENCY_MS,
  jitterMs: 0,
  failRate: 0,
  frozen: true,
};

// Backend knobs describe the environment, not a regression, so the knob-stripped build reads them too.
/** Reads the knob link once, before the Loop tree mounts. Frozen mode forces jitter and errors off. */
export const configureBackend = () => {
  backendConfig.seed = knobs.seed;
  backendConfig.runIndex = knobs.runIndex;
  backendConfig.latencyMs = knobs.lat;
  backendConfig.frozen = knobs.frozen;
  backendConfig.jitterMs = knobs.frozen ? 0 : knobs.jitter;
  backendConfig.failRate = knobs.frozen ? 0 : knobs.fail;
  return backendConfig;
};
