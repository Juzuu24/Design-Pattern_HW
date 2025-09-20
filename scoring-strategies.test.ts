// scoring-strategies.test.ts
// Unit tests for individual scoring strategies

import { describe, expect, test } from 'bun:test';
import type { GameStateV0 } from './score_v0';
import {
  MilitaryStrategy,
  CoinsStrategy,
  WonderStrategy,
  CivilianStrategy,
  ScienceStrategy,
  CommercialStrategy,
  GuildsStrategy
} from './scoring-strategies';

// Helper function to create minimal game state
function createTestState(playerData: any): GameStateV0 {
  return {
    self: {
      playerId: 'TEST',
      ...playerData
    }
  };
}

describe('MilitaryStrategy', () => {
  const strategy = new MilitaryStrategy();

  test('calculates military points correctly', () => {
    const state = createTestState({
      militaryTokens: { age1: 2, age2: 1, age3: 1, losses: 1 }
    });
    // 2*1 + 1*3 + 1*5 - 1*1 = 2 + 3 + 5 - 1 = 9
    expect(strategy.calculateScore(state)).toBe(9);
  });

  test('handles missing military tokens', () => {
    const state = createTestState({});
    expect(strategy.calculateScore(state)).toBe(0);
  });

  test('handles partial military data', () => {
    const state = createTestState({
      militaryTokens: { age2: 2, losses: 3 }
    });
    // 0*1 + 2*3 + 0*5 - 3*1 = 6 - 3 = 3
    expect(strategy.calculateScore(state)).toBe(3);
  });

  test('handles negative values (no validation)', () => {
    const state = createTestState({
      militaryTokens: { age1: -1, age2: 2, losses: -2 }
    });
    // -1*1 + 2*3 + 0*5 - (-2)*1 = -1 + 6 + 0 + 2 = 7
    expect(strategy.calculateScore(state)).toBe(7);
  });

  test('returns correct label', () => {
    expect(strategy.getLabel()).toBe('Military');
  });
});

describe('CoinsStrategy', () => {
  const strategy = new CoinsStrategy();

  test('calculates coins points correctly', () => {
    expect(strategy.calculateScore(createTestState({ coins: 0 }))).toBe(0);
    expect(strategy.calculateScore(createTestState({ coins: 2 }))).toBe(0);
    expect(strategy.calculateScore(createTestState({ coins: 3 }))).toBe(1);
    expect(strategy.calculateScore(createTestState({ coins: 5 }))).toBe(1);
    expect(strategy.calculateScore(createTestState({ coins: 6 }))).toBe(2);
    expect(strategy.calculateScore(createTestState({ coins: 11 }))).toBe(3);
  });

  test('handles missing coins', () => {
    const state = createTestState({});
    expect(strategy.calculateScore(state)).toBe(0);
  });

  test('handles negative coins (no validation)', () => {
    const state = createTestState({ coins: -5 });
    expect(strategy.calculateScore(state)).toBe(Math.floor(-5 / 3)); // -2
  });

  test('returns correct label', () => {
    expect(strategy.getLabel()).toBe('Coins');
  });
});

describe('WonderStrategy', () => {
  const strategy = new WonderStrategy();

  test('calculates wonder points correctly', () => {
    expect(strategy.calculateScore(createTestState({ wonderPoints: 10 }))).toBe(10);
    expect(strategy.calculateScore(createTestState({ wonderPoints: 0 }))).toBe(0);
  });

  test('handles missing wonder points', () => {
    const state = createTestState({});
    expect(strategy.calculateScore(state)).toBe(0);
  });

  test('handles negative wonder points (no validation)', () => {
    const state = createTestState({ wonderPoints: -3 });
    expect(strategy.calculateScore(state)).toBe(-3);
  });

  test('returns correct label', () => {
    expect(strategy.getLabel()).toBe('Wonder');
  });
});

describe('CivilianStrategy', () => {
  const strategy = new CivilianStrategy();

  test('calculates civilian points correctly', () => {
    expect(strategy.calculateScore(createTestState({ civilianCards: [3, 5, 2] }))).toBe(10);
    expect(strategy.calculateScore(createTestState({ civilianCards: [] }))).toBe(0);
    expect(strategy.calculateScore(createTestState({ civilianCards: [7] }))).toBe(7);
  });

  test('handles missing civilian cards', () => {
    const state = createTestState({});
    expect(strategy.calculateScore(state)).toBe(0);
  });

  test('handles invalid values (no filtering)', () => {
    const state = createTestState({ civilianCards: [3, NaN, 5, Infinity, 2] });
    // Basic addition without filtering: 3 + NaN + 5 + Infinity + 2 = NaN
    expect(isNaN(strategy.calculateScore(state))).toBe(true);
  });

  test('returns correct label', () => {
    expect(strategy.getLabel()).toBe('Civilian');
  });
});

describe('ScienceStrategy', () => {
  const strategy = new ScienceStrategy();

  test('calculates science points correctly for basic cases', () => {
    // No science symbols
    expect(strategy.calculateScore(createTestState({ 
      science: { TABLET: 0, COMPASS: 0, GEAR: 0 } 
    }))).toBe(0);

    // One of each symbol: 1² + 1² + 1² + 7*1 = 3 + 7 = 10
    expect(strategy.calculateScore(createTestState({ 
      science: { TABLET: 1, COMPASS: 1, GEAR: 1 } 
    }))).toBe(10);

    // Two tablets, one each of others: 2² + 1² + 1² + 7*1 = 4 + 1 + 1 + 7 = 13
    expect(strategy.calculateScore(createTestState({ 
      science: { TABLET: 2, COMPASS: 1, GEAR: 1 } 
    }))).toBe(13);
  });

  test('calculates complete sets correctly', () => {
    // 3 tablets, 2 compass, 2 gears: 3² + 2² + 2² + 7*2 = 9 + 4 + 4 + 14 = 31
    expect(strategy.calculateScore(createTestState({ 
      science: { TABLET: 3, COMPASS: 2, GEAR: 2 } 
    }))).toBe(31);
  });

  test('handles missing science data', () => {
    expect(strategy.calculateScore(createTestState({}))).toBe(0);
  });

  test('handles partial science data', () => {
    // Only tablets: 3² + 0² + 0² + 7*0 = 9
    expect(strategy.calculateScore(createTestState({ 
      science: { TABLET: 3 } 
    }))).toBe(9);
  });

  test('handles negative science values (no validation)', () => {
    const state = createTestState({ 
      science: { TABLET: -1, COMPASS: 2, GEAR: 1 } 
    });
    // (-1)² + 2² + 1² + 7*min(-1,2,1) = 1 + 4 + 1 + 7*(-1) = 6 - 7 = -1
    expect(strategy.calculateScore(state)).toBe(-1);
  });

  test('returns correct label', () => {
    expect(strategy.getLabel()).toBe('Science');
  });
});

describe('CommercialStrategy', () => {
  const strategy = new CommercialStrategy();

  test('calculates commercial points correctly', () => {
    expect(strategy.calculateScore(createTestState({ commercialFlatPoints: 5 }))).toBe(5);
    expect(strategy.calculateScore(createTestState({ commercialFlatPoints: 0 }))).toBe(0);
  });

  test('handles missing commercial points', () => {
    const state = createTestState({});
    expect(strategy.calculateScore(state)).toBe(0);
  });

  test('handles negative commercial points (no validation)', () => {
    const state = createTestState({ commercialFlatPoints: -3 });
    expect(strategy.calculateScore(state)).toBe(-3);
  });

  test('returns correct label', () => {
    expect(strategy.getLabel()).toBe('Commercial');
  });
});

describe('GuildsStrategy', () => {
  const strategy = new GuildsStrategy();

  test('calculates guild points correctly', () => {
    expect(strategy.calculateScore(createTestState({ guildsFlatPoints: 8 }))).toBe(8);
    expect(strategy.calculateScore(createTestState({ guildsFlatPoints: 0 }))).toBe(0);
  });

  test('handles missing guild points', () => {
    const state = createTestState({});
    expect(strategy.calculateScore(state)).toBe(0);
  });

  test('handles negative guild points (no validation)', () => {
    const state = createTestState({ guildsFlatPoints: -2 });
    expect(strategy.calculateScore(state)).toBe(-2);
  });

  test('returns correct label', () => {
    expect(strategy.getLabel()).toBe('Guilds');
  });
});