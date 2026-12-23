import { describe, expect, it, vi } from 'vitest';
import { Item } from '../src/Item.js';
import { Hazard } from '../src/Hazard.js';
import { Location } from '../src/Location.js';
import { Player } from '../src/Player.js';
import {
  createCore,
  createRepairKit,
  createPlasmaHazard,
  createDroneHazard,
} from '../src/content.js';

describe('Item', () => {
  it('stores metadata and validates required fields', () => {
    const item = createCore();
    expect(item).toMatchObject({ id: 'energy-core', name: '能源核心', symbol: '◆' });
    expect(() => new Item({ name: 'invalid' })).toThrow(TypeError);
  });

  it('maps action names to arrow functions', () => {
    const action = vi.fn(() => 'used');
    const item = new Item({ id: 'test', name: 'Test', actions: { use: action } });
    expect(item.can('use')).toBe(true);
    expect(item.can('missing')).toBe(false);
    expect(item.use('use', {})).toBe('used');
    expect(action).toHaveBeenCalledOnce();
    expect(() => item.use('missing', {})).toThrow('没有 missing 动作');
  });

  it('uses a repair kit without consuming it at full health', () => {
    const location = new Location(0, 0);
    const player = new Player(location);
    const kit = createRepairKit();
    player.addItem(kit);
    expect(kit.use('repair', { player })).toContain('状态良好');
    expect(player.findItem('repair-kit')).toBe(kit);
  });
});

describe('Hazard', () => {
  it('validates required fields and applies its effect', () => {
    expect(() => new Hazard({ id: 'bad' })).toThrow(TypeError);
    const location = new Location(0, 0);
    const player = new Player(location);
    const hazard = createPlasmaHazard();
    expect(hazard.trigger({ player })).toContain('18');
    expect(player.health).toBe(82);
  });

  it('supports a second hazard type', () => {
    const player = new Player(new Location(0, 0));
    createDroneHazard().trigger({ player });
    expect(player.health).toBe(88);
  });
});

describe('Location', () => {
  it('stores coordinates, terrain, description and visited state', () => {
    const location = new Location(2, 3, 'wall', '测试');
    expect(location.key).toBe('2,3');
    expect(location.walkable).toBe(false);
    expect(location.description).toBe('测试');
    expect(location.visited).toBe(false);
  });

  it('adds, finds and removes items', () => {
    const location = new Location(0, 0);
    const item = createCore();
    expect(location.addItem(item)).toBe(location);
    expect(location.findItem(item.id)).toBe(item);
    expect(location.removeItem(item.id)).toBe(item);
    expect(location.removeItem('missing')).toBeUndefined();
  });

  it('rejects invalid children and adds hazards', () => {
    const location = new Location(0, 0);
    expect(() => location.addItem({})).toThrow(TypeError);
    expect(() => location.addHazard({})).toThrow(TypeError);
    expect(location.addHazard(createDroneHazard())).toBe(location);
  });
});

describe('Player', () => {
  it('requires a start location and marks it visited', () => {
    expect(() => new Player()).toThrow(TypeError);
    const start = new Location(0, 0);
    const player = new Player(start);
    expect(start.visited).toBe(true);
    expect(player).toMatchObject({ health: 100, moves: 0, cores: 0 });
  });

  it('moves only to walkable locations', () => {
    const player = new Player(new Location(0, 0));
    const floor = new Location(1, 0);
    expect(player.moveTo(new Location(2, 0, 'wall'))).toBe(false);
    expect(player.moveTo(floor)).toBe(true);
    expect(player.currentLocation).toBe(floor);
    expect(player.moves).toBe(1);
  });

  it('manages inventory items', () => {
    const player = new Player(new Location(0, 0));
    const kit = createRepairKit();
    expect(player.addItem(kit)).toBe(true);
    expect(player.findItem(kit.id)).toBe(kit);
    expect(player.removeItem(kit.id)).toBe(kit);
    expect(player.removeItem('missing')).toBeUndefined();
    expect(() => player.addItem({})).toThrow(TypeError);
  });

  it('clamps damage and healing to valid bounds', () => {
    const player = new Player(new Location(0, 0));
    expect(player.takeDamage(30)).toBe(30);
    expect(player.health).toBe(70);
    expect(player.heal(50)).toBe(30);
    expect(player.health).toBe(100);
    expect(player.takeDamage(200)).toBe(100);
    expect(player.alive).toBe(false);
    expect(() => player.takeDamage(-1)).toThrow(TypeError);
    expect(() => player.heal(Number.NaN)).toThrow(TypeError);
  });
});
