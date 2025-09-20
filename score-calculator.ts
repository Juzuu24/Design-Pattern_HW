// score-calculator.ts
// ScoreCalculator aggregator that uses the Strategy Pattern

import type { GameStateV0, ScoreBreakdownV0 } from './score_v0';
import type { ScoringStrategy } from './scoring-strategies';
import {
  MilitaryStrategy,
  CoinsStrategy,
  WonderStrategy,
  CivilianStrategy,
  ScienceStrategy,
  CommercialStrategy,
  GuildsStrategy
} from './scoring-strategies';


export class ScoreCalculator {
  private strategies: ScoringStrategy[];

  constructor() {
    this.strategies = [
      new MilitaryStrategy(),
      new CoinsStrategy(),
      new WonderStrategy(),
      new CivilianStrategy(),
      new ScienceStrategy(),
      new CommercialStrategy(),
      new GuildsStrategy()
    ];
  }

  computeScore(state: GameStateV0): ScoreBreakdownV0 {
    const details = this.strategies.map(strategy => ({
      label: strategy.getLabel(),
      points: strategy.calculateScore(state)
    }));

    const total = details.reduce((sum, d) => sum + d.points, 0);

    return { total, details };
  }
}

export function computeTotalScore(state: GameStateV0): ScoreBreakdownV0 {
  const calculator = new ScoreCalculator();
  return calculator.computeScore(state);
}