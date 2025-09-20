// scoring-strategies.ts
// Strategy Pattern implementation for 7 Wonders scoring

import type { PlayerStateV0, GameStateV0, ScienceSymbol } from './score_v0';

// Strategy interface that all scoring strategies must implement
export interface ScoringStrategy {
  /**
   * Calculate the score for this strategy
   * @param state The game state containing player information
   * @returns The points earned from this scoring category
   */
  calculateScore(state: GameStateV0): number;

  /**
   * Get the label for this scoring category
   * @returns The display name for this scoring type
   */
  getLabel(): string;
}

// Military Strategy: Age wins (+1/+3/+5) and losses (-1)
export class MilitaryStrategy implements ScoringStrategy {
  calculateScore(state: GameStateV0): number {
    const m = state.self.militaryTokens ?? {};
    const age1Wins = m.age1 ?? 0;
    const age2Wins = m.age2 ?? 0;
    const age3Wins = m.age3 ?? 0;
    const losses = m.losses ?? 0;

    return age1Wins * 1 + age2Wins * 3 + age3Wins * 5 - losses * 1;
  }

  getLabel(): string {
    return 'Military';
  }
}

// Coins Strategy: Every 3 coins = +1 point
export class CoinsStrategy implements ScoringStrategy {
  calculateScore(state: GameStateV0): number {
    const coins = state.self.coins ?? 0;
    return Math.floor(coins / 3);
  }

  getLabel(): string {
    return 'Coins';
  }
}

// Wonder Strategy: Sum of completed wonder stage points
export class WonderStrategy implements ScoringStrategy {
  calculateScore(state: GameStateV0): number {
    return state.self.wonderPoints ?? 0;
  }

  getLabel(): string {
    return 'Wonder';
  }
}

// Civilian Strategy: Sum of blue card values
export class CivilianStrategy implements ScoringStrategy {
  calculateScore(state: GameStateV0): number {
    const cards = state.self.civilianCards ?? [];
    return cards.reduce((sum, v) => sum + v, 0);
  }

  getLabel(): string {
    return 'Civilian';
  }
}

// Science Strategy: a² + b² + c² + 7×(complete sets)
export class ScienceStrategy implements ScoringStrategy {
  calculateScore(state: GameStateV0): number {
    const s = state.self.science ?? {};
    const a = s.TABLET ?? 0;
    const b = s.COMPASS ?? 0;
    const c = s.GEAR ?? 0;
    
    const scienceSets = Math.min(a, b, c);
    return a * a + b * b + c * c + scienceSets * 7;
  }

  getLabel(): string {
    return 'Science';
  }
}

// Commercial Strategy: Flat points from commercial cards
export class CommercialStrategy implements ScoringStrategy {
  calculateScore(state: GameStateV0): number {
    return state.self.commercialFlatPoints ?? 0;
  }

  getLabel(): string {
    return 'Commercial';
  }
}

// Guilds Strategy: Flat points from guild cards
export class GuildsStrategy implements ScoringStrategy {
  calculateScore(state: GameStateV0): number {
    return state.self.guildsFlatPoints ?? 0;
  }

  getLabel(): string {
    return 'Guilds';
  }
}