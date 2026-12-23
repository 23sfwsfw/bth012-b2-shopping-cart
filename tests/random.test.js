import { describe, expect, it } from 'vitest';
import { createRandom, sample, manhattanDistance } from '../src/random.js';

describe('random utilities', () => {
  it('creates a reproducible pseudo-random sequence', () => {
    const first = createRandom(1234);
    const second = createRandom(1234);
    const sequence = Array.from({ length: 8 }, first);
    expect(sequence).toEqual(Array.from({ length: 8 }, second));
    expect(sequence.every((value) => value >= 0 && value < 1)).toBe(true);
  });

  it('creates different sequences for different seeds', () => {
    expect(Array.from({ length: 5 }, createRandom(1)))
      .not.toEqual(Array.from({ length: 5 }, createRandom(2)));
  });

  it('samples without mutating the source or repeating values', () => {
    const source = [1, 2, 3, 4];
    const result = sample(source, 3, createRandom(9));
    expect(result).toHaveLength(3);
    expect(new Set(result).size).toBe(3);
    expect(source).toEqual([1, 2, 3, 4]);
  });

  it('caps sample size at source length', () => {
    expect(sample([1, 2], 5, createRandom(1))).toHaveLength(2);
  });

  it('calculates Manhattan distance', () => {
    expect(manhattanDistance({ x: 1, y: 2 }, { x: 4, y: 7 })).toBe(8);
  });
});
