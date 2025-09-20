// score-calculator.test.ts
// Tests for the ScoreCalculator aggregator

import { describe, expect, test } from 'bun:test';
import type { GameStateV0 } from './score_v0';
import { ScoreCalculator, computeTotalScore } from './score-calculator';

describe('ScoreCalculator', () => {
  test('calculates total score using all strategies', () => {
    const calculator = new ScoreCalculator();
    const state: GameStateV0 = {
      self: {
        playerId: 'P1',
        coins: 7, 
        militaryTokens: { age1: 2, age2: 1, age3: 0, losses: 1 },
        wonderPoints: 6,
        civilianCards: [3, 5],
        science: { TABLET: 2, COMPASS: 1, GEAR: 1 },
        commercialFlatPoints: 2,
        guildsFlatPoints: 3
      }
    };

    const result = calculator.computeScore(state);
    expect(result.total).toBe(38);
    expect(result.details).toHaveLength(7);

    // Verify all categories are present
    const labels = result.details.map(d => d.label);
    expect(labels).toContain('Military');
    expect(labels).toContain('Coins');
    expect(labels).toContain('Wonder');
    expect(labels).toContain('Civilian');
    expect(labels).toContain('Science');
    expect(labels).toContain('Commercial');
    expect(labels).toContain('Guilds');
  });

  test('total equals sum of individual strategy scores', () => {
    const calculator = new ScoreCalculator();
    const state: GameStateV0 = {
      self: {
        playerId: 'P1',
        coins: 9,
        militaryTokens: { age3: 2 },
        wonderPoints: 5,
        civilianCards: [2, 4],
        science: { TABLET: 1, COMPASS: 2 },
        commercialFlatPoints: 1,
        guildsFlatPoints: 7
      }
    };

    const result = calculator.computeScore(state);
    const sumOfDetails = result.details.reduce((sum, d) => sum + d.points, 0);
    expect(result.total).toBe(sumOfDetails);
  });
});

describe('computeTotalScore convenience function', () => {
  test('maintains same interface as original V0 function', () => {
    const state: GameStateV0 = {
      self: {
        playerId: 'P1',
        coins: 3,
        militaryTokens: { age1: 1 },
        wonderPoints: 2
      }
    };

    const result = computeTotalScore(state);
    expect(result).toHaveProperty('total');
    expect(result).toHaveProperty('details');
    expect(Array.isArray(result.details)).toBe(true);
    expect(typeof result.total).toBe('number');
  });

  test('produces same results as original for known test case', () => {
    const state: GameStateV0 = {
      self: {
        playerId: 'P1',
        coins: 7,
        militaryTokens: { age1: 2, age2: 1, age3: 0, losses: 1 },
        wonderPoints: 6,
        civilianCards: [3, 5],
        science: { TABLET: 2, COMPASS: 1, GEAR: 1 },
        commercialFlatPoints: 2,
        guildsFlatPoints: 3
      }
    };

    const result = computeTotalScore(state);
    expect(result.total).toBe(38);
  });
});