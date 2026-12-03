import { backendConfig } from './config';

// Content timestamps are generated relative to this instant.
export const SEED_NOW = Date.UTC(2026, 9, 13, 12, 0, 0);

// Frozen mode pins "now" too, so relative times ("2h") render the same text in every run.
export const now = () => (backendConfig.frozen ? SEED_NOW : Date.now());
