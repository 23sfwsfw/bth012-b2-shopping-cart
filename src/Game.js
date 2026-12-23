import { Player } from './Player.js';
import { World } from './World.js';

const MOVES = Object.freeze({
  up: Object.freeze({ x: 0, y: -1 }),
  down: Object.freeze({ x: 0, y: 1 }),
  left: Object.freeze({ x: -1, y: 0 }),
  right: Object.freeze({ x: 1, y: 0 }),
});

/**
 * 总游戏控制类：管理状态流、输入、规则和 DOM 渲染。
 */
export class Game {
  /**
   * @param {Document} document 浏览器文档
   * @param {number} [seed=42] 初始种子
   */
  constructor(document, seed = 42) {
    if (!document) {
      throw new TypeError('Game 需要 Document。');
    }
    this.document = document;
    this.seed = seed;
    this.state = 'welcome';
    this.world = new World(seed);
    this.player = null;
    this.logs = [];
    this.score = 0;
    this.keyHandler = (event) => this.handleKeyboard(event);
    this.fullscreenHandler = () => this.updateFullscreenLabels();
    document.addEventListener('keydown', this.keyHandler);
    document.addEventListener('fullscreenchange', this.fullscreenHandler);
    this.bindEvents();
  }

  /** 绑定欢迎页和游戏界面的 DOM 事件。 */
  bindEvents() {
    this.document.querySelector('#start-button')?.addEventListener('click', () => this.start());
    this.document.querySelector('#restart-button')?.addEventListener('click', () => this.start());
    this.document.querySelector('#play-again-button')?.addEventListener('click', () => this.start());
    this.document.querySelector('#use-item-button')?.addEventListener('click', () => this.useRepairKit());
    this.document.querySelector('#fullscreen-button')?.addEventListener('click', () => this.toggleFullscreen());
    this.document.querySelector('#game-fullscreen-button')?.addEventListener('click', () => this.toggleFullscreen());
    this.document.querySelectorAll('[data-direction]').forEach((button) => {
      button.addEventListener('click', () => this.move(button.dataset.direction));
    });
    this.document.querySelector('[data-action="pickup"]')?.addEventListener('click', () => this.pickup());
  }

  /**
   * 开始或重新开始游戏。
   * @param {number} [seed=this.seed] 地图种子
   * @returns {this} 链式调用
   */
  start(seed = this.seed) {
    this.seed = seed;
    this.world = new World(seed).generate();
    this.player = new Player(this.world.getLocation(1, 1));
    this.state = 'running';
    this.score = 0;
    this.logs = ['任务开始：回收 3 枚能源核心，然后前往紫色撤离舱。'];
    this.render();
    return this;
  }

  /**
   * 读取并处理一个游戏指令。
   * @param {string} command up/down/left/right/pickup/repair
   * @returns {boolean} 是否处理了有效指令
   */
  handleInput(command) {
    if (this.state !== 'running') {
      return false;
    }
    if (Object.hasOwn(MOVES, command)) {
      this.move(command);
      return true;
    }
    if (command === 'pickup') {
      this.pickup();
      return true;
    }
    if (command === 'repair') {
      this.useRepairKit();
      return true;
    }
    return false;
  }

  /**
   * 移动到相邻格。
   * @param {string} direction 方向
   * @returns {boolean} 是否移动
   */
  move(direction) {
    if (this.state !== 'running' || !Object.hasOwn(MOVES, direction)) {
      return false;
    }
    const delta = MOVES[direction];
    const current = this.player.currentLocation;
    const destination = this.world.getLocation(current.x + delta.x, current.y + delta.y);
    if (!destination?.walkable) {
      this.addLog('前方是密封舱壁，无法通行。');
      this.render();
      return false;
    }

    this.player.moveTo(destination);
    this.addLog(`移动至 ${destination.key}：${destination.description}`);
    destination.hazards.forEach((hazard) => this.addLog(hazard.trigger(this)));

    if (!this.player.alive) {
      this.endGame(false, '生命维持系统离线。空间站吞没了你的信号。');
    } else if (this.player.cores >= 3 && destination.isExit) {
      this.endGame(true, '三枚核心已接入，跃迁信标重启。撤离舱正带你返回家园。');
    }
    this.render();
    return true;
  }

  /** 拾取当前地点的物品。 */
  pickup() {
    if (this.state !== 'running') {
      return;
    }
    const location = this.player.currentLocation;
    const picked = this.world.collectItems(location);
    if (picked.length === 0) {
      this.addLog('这里没有可回收的物品。');
    }
    picked.forEach((item) => {
      this.player.addItem(item);
      if (item.id === 'energy-core') {
        this.player.cores += 1;
        this.addLog(`已回收能源核心（${this.player.cores}/3）。`);
      } else {
        this.addLog(`已拾取 ${item.name}：${item.description}`);
      }
    });
    this.render();
  }

  /** 使用维修包。 */
  useRepairKit() {
    if (this.state !== 'running' || !this.player.findItem('repair-kit')) {
      this.addLog('物品栏中没有维修包。');
      this.render();
      return;
    }
    const kit = this.player.findItem('repair-kit');
    const result = kit.use('repair', this);
    this.addLog(result);
    this.render();
  }

  /**
   * 键盘事件：WASD、方向键、E、Q、M。
   * @param {KeyboardEvent} event 键盘事件
   */
  handleKeyboard(event) {
    const keyMap = {
      ArrowUp: 'up', w: 'up', W: 'up',
      ArrowDown: 'down', s: 'down', S: 'down',
      ArrowLeft: 'left', a: 'left', A: 'left',
      ArrowRight: 'right', d: 'right', D: 'right',
      e: 'pickup', E: 'pickup', q: 'repair', Q: 'repair',
    };
    if (event.key === 'm' || event.key === 'M') {
      event.preventDefault();
      this.toggleFullscreen();
      return;
    }
    const command = keyMap[event.key];
    if (command) {
      event.preventDefault();
      this.handleInput(command);
    }
  }

  /** 切换浏览器全屏模式。 */
  async toggleFullscreen() {
    try {
      if (this.document.fullscreenElement) {
        await this.document.exitFullscreen();
      } else {
        await this.document.documentElement.requestFullscreen();
      }
    } catch {
      this.addLog('当前浏览器未允许全屏，请使用浏览器的全屏菜单。');
      this.render();
    }
  }

  /** 根据浏览器状态更新全屏按钮文字。 */
  updateFullscreenLabels() {
    const active = Boolean(this.document.fullscreenElement);
    this.document.querySelectorAll('.button-label').forEach((label) => {
      label.textContent = active ? '退出全屏' : '全屏';
    });
    this.document.querySelectorAll('.icon-button').forEach((button) => {
      button.setAttribute('aria-label', active ? '退出全屏' : '切换全屏');
    });
  }

  /**
   * 结束游戏并记录得分。
   * @param {boolean} won 是否胜利
   * @param {string} description 结局描述
   */
  endGame(won, description) {
    this.state = won ? 'won' : 'lost';
    this.score = won
      ? this.player.cores * 250 + this.player.health * 5 + Math.max(0, 300 - this.player.moves)
      : this.player.cores * 100;
    this.endDescription = description;
  }

  /**
   * @param {string} message 日志消息
   */
  addLog(message) {
    this.logs = [message, ...this.logs].slice(0, 6);
  }

  /** 将全部状态反映到 DOM。 */
  render() {
    const welcome = this.document.querySelector('#welcome-screen');
    const gameScreen = this.document.querySelector('#game-screen');
    if (welcome && gameScreen) {
      welcome.hidden = this.state !== 'welcome';
      gameScreen.hidden = this.state === 'welcome';
    }
    if (!this.player) {
      return;
    }

    const health = Math.round(this.player.health);
    const healthText = this.document.querySelector('#health-value');
    const healthBar = this.document.querySelector('#health-bar');
    if (healthText) {
      healthText.textContent = String(health);
    }
    if (healthBar) {
      healthBar.value = health;
      healthBar.textContent = String(health);
      healthBar.dataset.level = health <= 30 ? 'low' : health <= 60 ? 'medium' : 'high';
    }

    const coreCount = this.document.querySelector('#core-count');
    const objective = this.document.querySelector('#objective-text');
    if (coreCount) {
      coreCount.textContent = `${this.player.cores} / 3`;
    }
    if (objective) {
      objective.textContent = this.player.cores >= 3 ? '前往撤离舱' : '回收能源核心';
    }
    this.renderInventory();
    this.renderLog();
    this.renderMap();
    this.renderEnd();
  }

  /** 渲染物品栏。 */
  renderInventory() {
    const list = this.document.querySelector('#inventory-list');
    const count = this.document.querySelector('#inventory-count');
    const useButton = this.document.querySelector('#use-item-button');
    if (!list) {return;}
    list.replaceChildren();
    if (this.player.inventory.length === 0) {
      const empty = this.document.createElement('li');
      empty.className = 'empty-inventory';
      empty.textContent = '物品栏为空';
      list.append(empty);
    } else {
      this.player.inventory.forEach((item) => {
        const entry = this.document.createElement('li');
        const symbol = this.document.createElement('span');
        symbol.className = 'item-symbol';
        symbol.textContent = item.symbol;
        entry.append(symbol, this.document.createTextNode(item.name));
        list.append(entry);
      });
    }
    if (count) {count.textContent = `${this.player.inventory.length} 件`;}
    if (useButton) {useButton.disabled = !this.player.findItem('repair-kit') || this.state !== 'running';}
  }

  /** 渲染航行日志。 */
  renderLog() {
    const list = this.document.querySelector('#game-log');
    if (!list) {return;}
    list.replaceChildren();
    this.logs.forEach((message) => {
      const entry = this.document.createElement('li');
      entry.textContent = message;
      list.append(entry);
    });
  }

  /** 用 DOM 图形 tile 渲染地图。 */
  renderMap() {
    const map = this.document.querySelector('#game-map');
    const seedLabel = this.document.querySelector('#seed-label');
    if (!map) {return;}
    map.replaceChildren();
    if (seedLabel) {seedLabel.textContent = `SEED ${String(this.seed).padStart(6, '0')}`;}

    this.world.map.forEach((row) => {
      row.forEach((location) => {
        const cell = this.document.createElement('div');
        cell.className = `tile tile-${location.terrain}`;
        cell.setAttribute('role', 'gridcell');
        cell.setAttribute('aria-label', `${location.key} ${location.description}`);
        cell.dataset.x = String(location.x);
        cell.dataset.y = String(location.y);

        const symbol = this.document.createElement('span');
        symbol.className = 'tile-symbol';
        symbol.setAttribute('aria-hidden', 'true');
        if (location === this.player.currentLocation) {
          cell.classList.add('tile-player');
          symbol.textContent = '▲';
        } else if (location.items.some((item) => item.id === 'energy-core')) {
          cell.classList.add('tile-core');
          symbol.textContent = '◆';
        } else if (location.items.some((item) => item.id === 'repair-kit')) {
          cell.classList.add('tile-repair');
          symbol.textContent = '✚';
        } else if (location.hazards.length > 0) {
          cell.classList.add('tile-hazard');
          symbol.textContent = location.hazards[0].symbol;
        } else if (location.isExit) {
          cell.classList.add('tile-exit');
          cell.classList.toggle('ready', this.player.cores >= 3);
          symbol.textContent = '◈';
        } else if (!location.visited) {
          cell.classList.add('tile-unvisited');
        }
        cell.append(symbol);
        map.append(cell);
      });
    });
  }

  /** 渲染结局覆盖层。 */
  renderEnd() {
    const overlay = this.document.querySelector('#end-overlay');
    if (!overlay) {return;}
    const finished = this.state === 'won' || this.state === 'lost';
    overlay.hidden = !finished;
    overlay.classList.toggle('lost', this.state === 'lost');
    if (!finished) {return;}

    const won = this.state === 'won';
    const setText = (selector, text) => {
      const element = this.document.querySelector(selector);
      if (element) {element.textContent = text;}
    };
    setText('#end-kicker', won ? 'MISSION COMPLETE' : 'SIGNAL LOST');
    setText('#end-title', won ? '信标已重启' : '任务失败');
    setText('#end-description', this.endDescription);
    setText('#end-moves', String(this.player.moves));
    setText('#end-score', String(this.score));
  }

  /** 移除全局事件监听，便于测试与热更新清理。 */
  destroy() {
    this.document.removeEventListener('keydown', this.keyHandler);
    this.document.removeEventListener('fullscreenchange', this.fullscreenHandler);
  }
}
