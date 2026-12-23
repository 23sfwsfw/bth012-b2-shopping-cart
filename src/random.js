/**
 * 可复现的伪随机数生成器。相同种子始终产生相同序列。
 * @param {number} seed 32 位整数种子
 * @returns {() => number} 返回 [0, 1) 区间随机数
 */
export const createRandom = (seed) => {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
};

/**
 * 从数组中无放回随机取样，不修改原数组。
 * @template T
 * @param {T[]} source 源数组
 * @param {number} count 取样数量
 * @param {() => number} random 随机数函数
 * @returns {T[]} 新数组
 */
export const sample = (source, count, random) => {
  const pool = [...source];
  const result = [];
  const size = Math.min(count, pool.length);
  for (let index = 0; index < size; index += 1) {
    const picked = Math.floor(random() * pool.length);
    result.push(pool.splice(picked, 1)[0]);
  }
  return result;
};

/**
 * 曼哈顿距离，用于地图目标和测试。
 * @param {{x: number, y: number}} first 第一点
 * @param {{x: number, y: number}} second 第二点
 * @returns {number} 距离
 */
export const manhattanDistance = (first, second) =>
  Math.abs(first.x - second.x) + Math.abs(first.y - second.y);
