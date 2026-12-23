import { Item } from './Item.js';

/**
 * 玩家状态类。
 */
export class Player {
  /**
   * @param {import('./Location.js').Location} startLocation 初始地点
   */
  constructor(startLocation) {
    if (!startLocation) {
      throw new TypeError('Player 需要初始地点。');
    }
    this.currentLocation = startLocation;
    this.inventory = [];
    this.health = 100;
    this.maxHealth = 100;
    this.moves = 0;
    this.cores = 0;
    startLocation.visited = true;
  }

  /**
   * 移动到相邻地点。
   * @param {import('./Location.js').Location} destination 目的地
   * @returns {boolean} 是否成功
   */
  moveTo(destination) {
    if (!destination?.walkable) {
      return false;
    }
    this.currentLocation = destination;
    destination.visited = true;
    this.moves += 1;
    return true;
  }

  /**
   * 拾取物品。
   * @param {Item} item 物品
   * @returns {boolean} 是否成功
   */
  addItem(item) {
    if (!(item instanceof Item)) {
      throw new TypeError('玩家只能拾取 Item。');
    }
    this.inventory.push(item);
    return true;
  }

  /**
   * 按 id 寻找物品。
   * @param {string} id 物品 id
   * @returns {Item | undefined} 物品
   */
  findItem(id) {
    return this.inventory.find((item) => item.id === id);
  }

  /**
   * 移除已消耗的物品。
   * @param {string} id 物品 id
   * @returns {Item | undefined} 被消耗的物品
   */
  removeItem(id) {
    const index = this.inventory.findIndex((item) => item.id === id);
    return index < 0 ? undefined : this.inventory.splice(index, 1)[0];
  }

  /**
   * 接受伤害，生命值不会低于零。
   * @param {number} amount 伤害值
   * @returns {number} 实际伤害
   */
  takeDamage(amount) {
    if (!Number.isFinite(amount) || amount < 0) {
      throw new TypeError('伤害必须是非负有限数字。');
    }
    const applied = Math.min(this.health, amount);
    this.health -= applied;
    return applied;
  }

  /**
   * 恢复生命，不超过上限。
   * @param {number} amount 恢复量
   * @returns {number} 实际恢复量
   */
  heal(amount) {
    if (!Number.isFinite(amount) || amount < 0) {
      throw new TypeError('恢复量必须是非负有限数字。');
    }
    const restored = Math.min(this.maxHealth - this.health, amount);
    this.health += restored;
    return restored;
  }

  /** @returns {boolean} 是否存活 */
  get alive() {
    return this.health > 0;
  }
}
