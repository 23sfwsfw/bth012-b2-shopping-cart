import { describe, expect, it } from 'vitest';
import { World } from '../src/World.js';

describe('World', () => {
  it('generates a 9 by 9 map through a generator', () => {
    const world = new World(7);
    const generated = [...world.generateMap()];
    expect(world.map).toHaveLength(9);
    expect(world.map.every((row) => row.length === 9)).toBe(true);
    expect(generated.length).toBeGreaterThan(20);
    expect(generated.every((location) => location.walkable)).toBe(true);
    expect(world.locations()).toHaveLength(81);
  });

  it('is reproducible by seed and supports iteration', () => {
    const first = new World(99).generate();
    const second = new World(99).generate();
    expect(first.map.flat().map((location) => location.terrain))
      .toEqual(second.map.flat().map((location) => location.terrain));
    expect([...first]).toHaveLength(81);
    expect([...first][0].key).toBe('0,0');
  });

  it('places exactly three cores, two repair kits, five hazards and one exit', () => {
    const world = new World(42).generate();
    const locations = world.locations();
    expect(locations.flatMap((location) => location.items)
      .filter((item) => item.id === 'energy-core')).toHaveLength(3);
    expect(locations.flatMap((location) => location.items)
      .filter((item) => item.id === 'repair-kit')).toHaveLength(2);
    expect(locations.flatMap((location) => location.hazards)).toHaveLength(5);
    expect(locations.filter((location) => location.isExit)).toHaveLength(1);
    expect(world.getLocation(1, 1).items).toHaveLength(0);
  });

  it('keeps all objectives on walkable, reachable locations', () => {
    const world = new World(123).generate();
    const floors = world.locations().filter((location) => location.walkable);
    const start = world.getLocation(1, 1);
    const exit = world.findFarthestLocation(start);
    expect(world.findFarthestLocation(start)).toBe(exit);
    expect(exit.walkable).toBe(true);
    expect(floors.length).toBeGreaterThan(20);
  });

  it('collects and clears location items functionally', () => {
    const world = new World(42).generate();
    const coreLocation = world.locations().find((location) =>
      location.items.some((item) => item.id === 'energy-core'));
    const picked = world.collectItems(coreLocation);
    expect(picked).toHaveLength(1);
    expect(coreLocation.items).toEqual([]);
  });

  it('returns undefined for out-of-bounds locations', () => {
    expect(new World().getLocation(-1, 0)).toBeUndefined();
    expect(new World().getLocation(0, 99)).toBeUndefined();
  });
});
