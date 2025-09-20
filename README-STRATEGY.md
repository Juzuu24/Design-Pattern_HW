# 7 Wonders Scoring — Strategy Pattern Implementation

## Overview

This project demonstrates the refactoring of a monolithic scoring function into a clean, extensible architecture using the **Strategy Pattern**. The original `computeTotalScoreV0` function has been transformed into a collection of focused, testable strategies.

## Project Structure

```
├── score_v0.ts                    # Original baseline implementation
├── score_v0.test.ts              # Original tests (must still pass)
├── scoring-strategies.ts          # Strategy interface and implementations
├── scoring-strategies.test.ts     # Unit tests for individual strategies
├── score-calculator.ts           # ScoreCalculator aggregator
├── score-calculator.test.ts      # Tests for the aggregator
├── index.ts                      # Main exports
└── README-STRATEGY.md            # This file
```

## Strategy Pattern Implementation

### Core Components

#### 1. ScoringStrategy Interface
```typescript
interface ScoringStrategy {
  calculateScore(state: GameStateV0): number;
  getLabel(): string;
}
```

#### 2. Concrete Strategies
Each scoring category is implemented as a separate strategy:

- **MilitaryStrategy**: Age wins (+1/+3/+5) and losses (-1)
- **CoinsStrategy**: Every 3 coins = +1 point
- **WonderStrategy**: Sum of wonder stage points
- **CivilianStrategy**: Sum of blue card values
- **ScienceStrategy**: a² + b² + c² + 7×(complete sets)
- **CommercialStrategy**: Flat commercial points
- **GuildsStrategy**: Flat guild points

#### 3. ScoreCalculator Aggregator
Manages and executes all strategies:
```typescript
const calculator = new ScoreCalculator();
const result = calculator.computeScore(gameState);
```

## Usage Examples

### Basic Usage (Drop-in Replacement)
```typescript
import { computeTotalScore } from './score-calculator';

const result = computeTotalScore(gameState);
console.log(`Total: ${result.total}`);
```

### Basic Usage with ScoreCalculator
```typescript
import { ScoreCalculator } from './score-calculator';

const calculator = new ScoreCalculator();
const result = calculator.computeScore(gameState);
```

## Benefits of the Strategy Pattern

### 1. **Separation of Concerns**
Each scoring rule is isolated in its own class, making the code easier to understand and maintain.

### 2. **Open/Closed Principle**
New scoring categories can be added without modifying existing code:
```typescript
class LeaderStrategy implements ScoringStrategy {
  calculateScore(state: GameStateV0): number {
    // New scoring logic for Leaders expansion
  }
  getLabel(): string { return 'Leaders'; }
}
```

### 3. **Enhanced Testability**
Each strategy can be unit tested in isolation:
```typescript
test('ScienceStrategy calculates complete sets correctly', () => {
  const strategy = new ScienceStrategy();
  const result = strategy.calculateScore(testState);
  expect(result).toBe(expectedPoints);
});
```

### 4. **Code Reusability**
Strategies can be easily tested and understood in isolation, making the codebase more maintainable.

## Scoring Rules (Preserved)

All original scoring rules are maintained exactly:

- **Military**: Age1 wins = +1, Age2 = +3, Age3 = +5, losses = -1 each
- **Coins**: Every 3 coins = +1 point (floor division)
- **Wonder**: Direct sum of wonder stage points
- **Civilian**: Sum of blue card values
- **Science**: a² + b² + c² + 7×(complete sets), where a,b,c are counts of Tablet, Compass, Gear
- **Commercial & Guilds**: Flat points (simplified for this implementation)

## Testing

### Running Tests
```bash
bun test                    # Run all tests
bun test score_v0          # Original tests only
bun test scoring-strategies # Strategy tests only
```

### Test Coverage
- ✅ Original tests still pass (behavioral preservation)
- ✅ Individual strategy unit tests (31 tests)
- ✅ ScoreCalculator integration tests (4 tests)
- ✅ Basic error handling
- ✅ All 39 tests pass

## Future Extensions

The Strategy Pattern makes it easy to add new features:

### 1. Expansion Packs
```typescript
class LeadersStrategy implements ScoringStrategy { /* ... */ }
class CitiesStrategy implements ScoringStrategy { /* ... */ }
```

### 2. Neighbor Dependencies
```typescript
interface ScoringStrategy {
  calculateScore(state: GameStateV0, neighbors?: NeighborContext): number;
}
```



## Comparison: Before vs After

### Before (Monolithic)
```typescript
function computeTotalScoreV0(state: GameStateV0): ScoreBreakdownV0 {
  // 80+ lines of mixed scoring logic
  const militaryPoints = age1Wins * 1 + age2Wins * 3 + age3Wins * 5 - losses * 1;
  const coinsPoints = Math.floor(coins / 3);
  const sciencePoints = a * a + b * b + c * c + scienceSets * 7;
  // ... more mixed logic
  return { total, details };
}
```

### After (Strategy Pattern)
```typescript
class ScoreCalculator {
  computeScore(state: GameStateV0): ScoreBreakdownV0 {
    const details = this.strategies.map(strategy => ({
      label: strategy.getLabel(),
      points: strategy.calculateScore(state)
    }));
    const total = details.reduce((sum, d) => sum + d.points, 0);
    return { total, details };
  }
}
```

## Key Design Decisions

1. **Interface Simplicity**: `ScoringStrategy` has minimal methods for easy implementation
2. **Immutability**: Strategies don't modify the game state
3. **Basic Error Handling**: Strategies handle missing data with sensible defaults
4. **Backward Compatibility**: `computeTotalScore` maintains the original interface
5. **Clean Separation**: Each scoring rule is isolated in its own strategy class

---
