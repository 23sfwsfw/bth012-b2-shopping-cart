import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { Game } from '../src/Game.js';
import { Hazard } from '../src/Hazard.js';
import { createRepairKit } from '../src/content.js';

const template = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');

describe('Game DOM integration', () => {
  let game;

  beforeEach(() => {
    document.body.innerHTML = template;
    game = new Game(document, 42);
  });

  afterEach(() => {
    game.destroy();
    vi.restoreAllMocks();
  });

  it('shows the welcome screen and starts from the button', () => {
    game.render();
    expect(game.state).toBe('welcome');
    expect(document.querySelector('#welcome-screen').hidden).toBe(false);
    expect(document.querySelector('#game-screen').hidden).toBe(true);
    document.querySelector('#start-button').click();
    expect(game.state).toBe('running');
    expect(document.querySelector('#welcome-screen').hidden).toBe(true);
    expect(document.querySelectorAll('[role="gridcell"]')).toHaveLength(81);
  });

  it('renders status, inventory and logs from game state', () => {
    game.start();
    expect(document.querySelector('#core-count').textContent).toBe('0 / 3');
    expect(document.querySelector('#inventory-count').textContent).toBe('0 件');
    expect(document.querySelector('#game-log').children).toHaveLength(1);
    game.player.takeDamage(75);
    game.player.addItem(createRepairKit());
    game.render();
    expect(document.querySelector('#health-value').textContent).toBe('25');
    expect(document.querySelector('#health-bar').dataset.level).toBe('low');
    expect(document.querySelector('#health-bar').value).toBe(25);
    expect(document.querySelector('#inventory-list').textContent).toContain('维修包');
    expect(document.querySelector('#use-item-button').disabled).toBe(false);
  });

  it('handles movement and rejects walls', () => {
    game.start();
    const start = game.player.currentLocation;
    const directions = { right: [1, 0], down: [0, 1], left: [-1, 0] };
    const command = Object.keys(directions).find((name) => {
      const [dx, dy] = directions[name];
      return game.world.getLocation(start.x + dx, start.y + dy)?.walkable;
    });
    const [dx, dy] = directions[command];
    expect(game.handleInput(command)).toBe(true);
    expect(game.player.currentLocation.key).toBe(`${start.x + dx},${start.y + dy}`);
    game.player.currentLocation = start;
    expect(game.world.getLocation(start.x, start.y - 1).walkable).toBe(false);
    expect(game.move('up')).toBe(false);
    expect(game.player.currentLocation).toBe(start);
    expect(game.handleInput('unknown')).toBe(false);
  });

  it('picks up a core through keyboard input', () => {
    game.start();
    const coreLocation = game.world.locations().find((location) =>
      location.items.some((item) => item.id === 'energy-core'));
    game.player.currentLocation = coreLocation;
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'e', bubbles: true }));
    expect(game.player.cores).toBe(1);
    expect(document.querySelector('#core-count').textContent).toBe('1 / 3');
    expect(coreLocation.items).toHaveLength(0);
  });

  it('applies hazard damage and reaches the lost state', () => {
    game.start();
    const start = game.player.currentLocation;
    const directions = { right: [1, 0], down: [0, 1], left: [-1, 0] };
    const command = Object.keys(directions).find((name) => {
      const [dx, dy] = directions[name];
      return game.world.getLocation(start.x + dx, start.y + dy)?.walkable;
    });
    const [dx, dy] = directions[command];
    const destination = game.world.getLocation(start.x + dx, start.y + dy);
    destination.addHazard(new Hazard({
      id: 'test-hazard',
      name: 'Test',
      description: 'Test',
      symbol: '!',
      damage: 200,
      apply: (context) => {
        context.player.takeDamage(200);
        return 'critical damage';
      },
    }));
    game.handleInput(command);
    expect(game.state).toBe('lost');
    expect(document.querySelector('#end-overlay').hidden).toBe(false);
    expect(document.querySelector('#end-title').textContent).toBe('任务失败');
    expect(document.querySelector('#end-score').textContent).toBe('0');
  });

  it('wins when three cores are collected and the exit is reached', () => {
    game.start();
    const exit = game.world.locations().find((location) => location.isExit);
    const neighbor = game.world.locations().find((location) =>
      location.walkable && Math.abs(location.x - exit.x) + Math.abs(location.y - exit.y) === 1);
    game.player.moveTo(neighbor);
    game.player.cores = 3;
    const direction = exit.x > neighbor.x ? 'right' : exit.x < neighbor.x ? 'left'
      : exit.y > neighbor.y ? 'down' : 'up';
    expect(game.handleInput(direction)).toBe(true);
    expect(game.state).toBe('won');
    expect(game.score).toBeGreaterThan(750);
    expect(document.querySelector('#end-title').textContent).toBe('信标已重启');
  });

  it('uses repair kits and updates the DOM button', () => {
    game.start();
    const repairLocation = game.world.locations().find((location) =>
      location.items.some((item) => item.id === 'repair-kit'));
    game.player.currentLocation = repairLocation;
    game.pickup();
    game.player.takeDamage(40);
    game.useRepairKit();
    expect(game.player.health).toBe(85);
    expect(game.player.findItem('repair-kit')).toBeUndefined();
    expect(document.querySelector('#use-item-button').disabled).toBe(true);
  });

  it('connects touch controls to the same command pipeline', () => {
    game.start();
    const start = game.player.currentLocation;
    const directions = { right: [1, 0], down: [0, 1], left: [-1, 0] };
    const command = Object.keys(directions).find((name) => {
      const [dx, dy] = directions[name];
      return game.world.getLocation(start.x + dx, start.y + dy)?.walkable;
    });
    document.querySelector(`[data-direction="${command}"]`).click();
    const [dx, dy] = directions[command];
    expect(game.player.currentLocation.key).toBe(`${start.x + dx},${start.y + dy}`);
  });

  it('updates fullscreen labels after a fullscreen change', () => {
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, value: document.documentElement });
    document.dispatchEvent(new Event('fullscreenchange'));
    expect(document.querySelector('.button-label').textContent).toBe('退出全屏');
    expect(document.querySelector('#fullscreen-button').getAttribute('aria-label')).toBe('退出全屏');
    Reflect.deleteProperty(document, 'fullscreenElement');
  });
});
