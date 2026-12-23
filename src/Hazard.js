/**
 * 危险类：进入地点时由 World/Game 触发效果。
 */
export class Hazard {
  /**
   * @param {object} options 危险数据
   * @param {string} options.id 唯一标识
   * @param {string} options.name 名称
   * @param {string} options.description 描述
   * @param {string} options.symbol 图形符号
   * @param {number} options.damage 伤害值
   * @param {(game: import('./Game.js').Game) => string} options.apply 效果函数
   */
  constructor({ id, name, description, symbol, damage, apply }) {
    if (!id || !name || typeof apply !== 'function') {
      throw new TypeError('Hazard 需要 id、name 和 apply 函数。');
    }
    this.id = id;
    this.name = name;
    this.description = description;
    this.symbol = symbol;
    this.damage = damage;
    this.apply = apply;
  }

  /**
   * 在玩家抵达时应用伤害。
   * @param {import('./Game.js').Game} game 游戏上下文
   * @returns {string} 日志
   */
  trigger(game) {
    return this.apply(game);
  }
}
