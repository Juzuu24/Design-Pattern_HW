// index.ts
// Main exports for the 7 Wonders Strategy Pattern implementation

// Original implementation
export { computeTotalScoreV0 } from './score_v0';
export type { PlayerStateV0, GameStateV0, ScoreBreakdownV0 } from './score_v0';

// Strategy Pattern implementation
export type { ScoringStrategy } from './scoring-strategies';
export { ScoreCalculator, computeTotalScore } from './score-calculator';