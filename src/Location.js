import { Item } from './Item.js';
import { Hazard } from './Hazard.js';

/**
 * 地图中的一个格子。
 */
export class Location {
  /**
   * @param {number} x 横坐标
   * @param {number} y 纵坐标
   * @param {string} terrain floor 或 wall
   * @param {string} [description] 地点描述
   */
  constructor(x, y, terrain = 'floor', description = '寂静的金属走廊。') {
    this.x = x;
    this.y = y;
    this.terrain = terrain;
    this.description = description;
    this.items = [];
    this.hazards = [];
    this.visited = false;
    this.isExit = false;
  }

  /** @returns {boolean} 是否可通行 */
  get walkable() {
    return this.terrain === 'floor';
  }

  /**
   * 添加物品。
   * @param {Item} item 物品
   * @returns {this} 链式调用
   */
  addItem(item) {
    if (!(item instanceof Item)) {
      throw new TypeError('Location 只能添加 Item。');
    }
    this.items.push(item);
    return this;
  }

  /**
   * 添加危险。
   * @param {Hazard} hazard 危险
   * @returns {this} 链式调用
   */
  addHazard(hazard) {
    if (!(hazard instanceof Hazard)) {
      throw new TypeError('Location 只能添加 Hazard。');
    }
    this.hazards.push(hazard);
    return this;
  }

  /**
   * 按 id 查找物品。
   * @param {string} id 物品 id
   * @returns {Item | undefined} 物品
   */
  findItem(id) {
    return this.items.find((item) => item.id === id);
  }

  /**
   * 按 id 移除物品。
   * @param {string} id 物品 id
   * @returns {Item | undefined} 被移除的物品
   */
  removeItem(id) {
    const index = this.items.findIndex((item) => item.id === id);
    return index < 0 ? undefined : this.items.splice(index, 1)[0];
  }

  /** @returns {string} 用于 DOM 的稳定位置键 */
  get key() {
    return `${this.x},${this.y}`;
  }
}
