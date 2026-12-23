/**
 * 物品类。actions 将动作名映射到箭头函数，由 Game 调用。
 */
export class Item {
  /**
   * @param {object} options 物品数据
   * @param {string} options.id 唯一标识
   * @param {string} options.name 显示名称
   * @param {string} options.description 描述
   * @param {string} options.symbol 图形符号
   * @param {Record<string, (game: import('./Game.js').Game) => string>} [options.actions] 动作映射
   */
  constructor({ id, name, description, symbol, actions = {} }) {
    if (!id || !name) {
      throw new TypeError('Item 需要 id 和 name。');
    }
    this.id = id;
    this.name = name;
    this.description = description;
    this.symbol = symbol;
    this.actions = { ...actions };
    this.consumable = true;
  }

  /**
   * 执行物品动作。
   * @param {string} actionName 动作名
   * @param {import('./Game.js').Game} game 游戏上下文
   * @returns {string} 动作结果日志
   */
  use(actionName, game) {
    const action = this.actions[actionName];
    if (!action) {
      throw new Error(`物品 ${this.name} 没有 ${actionName} 动作。`);
    }
    return action(game);
  }

  /**
   * 检查是否支持动作。
   * @param {string} actionName 动作名
   * @returns {boolean} 是否支持
   */
  can(actionName) {
    return Object.hasOwn(this.actions, actionName);
  }
}
