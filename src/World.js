import { Location } from './Location.js';
import { createRandom, sample } from './random.js';
import {
  createCore,
  createRepairKit,
  createPlasmaHazard,
  createDroneHazard,
} from './content.js';

const DIRECTIONS = Object.freeze([
  Object.freeze({ x: 0, y: -1 }),
  Object.freeze({ x: 1, y: 0 }),
  Object.freeze({ x: 0, y: 1 }),
  Object.freeze({ x: -1, y: 0 }),
]);

/**
 * 游戏世界：维护二维 Location 阵列并生成可复现的随机地图。
 */
export class World {
  /** @param {number} [seed=42] 随机种子 */
  constructor(seed = 42) {
    this.seed = seed;
    this.width = 9;
    this.height = 9;
    this.map = [];
  }

  /**
   * 生成器：深度优先迷宫 carving，每开凿一个地点便 yield 一次。
   * @returns {Generator<Location, void, unknown>}
   */
  *generateMap() {
    this.map = Array.from({ length: this.height }, (_, y) =>
      Array.from({ length: this.width }, (_, x) => new Location(x, y, 'wall', '无法穿越的舱壁。')),
    );

    const random = createRandom(this.seed);
    const start = this.getLocation(1, 1);
    start.terrain = 'floor';
    start.description = '气闸入口。你的任务从这里开始。';
    const stack = [start];
    yield start;

    while (stack.length > 0) {
      const current = stack[stack.length - 1];
      const options = DIRECTIONS
        .map((direction) => ({
          x: current.x + direction.x * 2,
          y: current.y + direction.y * 2,
          wallX: current.x + direction.x,
          wallY: current.y + direction.y,
        }))
        .filter(({ x, y }) => x > 0 && x < this.width - 1 && y > 0 && y < this.height - 1)
        .filter(({ x, y }) => !this.getLocation(x, y).walkable);

      if (options.length === 0) {
        stack.pop();
        continue;
      }

      const next = options[Math.floor(random() * options.length)];
      const wall = this.getLocation(next.wallX, next.wallY);
      wall.terrain = 'floor';
      wall.description = '狭窄的维护通道。';
      yield wall;

      const destination = this.getLocation(next.x, next.y);
      destination.terrain = 'floor';
      destination.description = '空间站的金属走廊，远处传来低沉的嗡鸣。';
      stack.push(destination);
      yield destination;
    }

    this.populate(random);
  }

  /**
   * 放置目标、物品和危险。出口选为距起点最远的可达地点。
   * @param {() => number} random 随机数函数
   */
  populate(random) {
    const floors = this.locations().filter((location) => location.walkable);
    const start = this.getLocation(1, 1);
    const exit = this.findFarthestLocation(start);
    exit.isExit = true;
    exit.description = '撤离舱。收集全部能源核心后即可离开。';

    const candidates = floors.filter((location) => location !== start && location !== exit);
    const coreLocations = sample(candidates, 3, random);
    const remaining = candidates.filter((location) => !coreLocations.includes(location));
    const repairLocations = sample(remaining, 2, random);
    const hazardLocations = sample(
      remaining.filter((location) => !repairLocations.includes(location)),
      5,
      random,
    );

    coreLocations.forEach((location) => location.addItem(createCore()));
    repairLocations.forEach((location) => location.addItem(createRepairKit()));
    hazardLocations.forEach((location, index) => {
      location.addHazard(index % 2 === 0 ? createPlasmaHazard() : createDroneHazard());
    });
  }

  /** @returns {Location[]} 按行优先顺序返回所有地点 */
  locations() {
    return this.map.flat();
  }

  /**
   * 实现迭代器协议。
   * @returns {Iterator<Location>} 地点迭代器
   */
  [Symbol.iterator]() {
    return this.map.flat()[Symbol.iterator]();
  }

  /**
   * 获取指定坐标地点。
   * @param {number} x 横坐标
   * @param {number} y 纵坐标
   * @returns {Location | undefined} 地点
   */
  getLocation(x, y) {
    return this.map[y]?.[x];
  }

  /**
   * 广度优先搜索距起点最远的地点。
   * @param {Location} start 起点
   * @returns {Location} 最远地点
   */
  findFarthestLocation(start) {
    const queue = [start];
    const distances = new Map([[start.key, 0]]);
    let farthest = start;
    while (queue.length > 0) {
      const current = queue.shift();
      farthest = current;
      DIRECTIONS.forEach(({ x, y }) => {
        const next = this.getLocation(current.x + x, current.y + y);
        if (next?.walkable && !distances.has(next.key)) {
          distances.set(next.key, distances.get(current.key) + 1);
          queue.push(next);
        }
      });
    }
    return farthest;
  }

  /**
   * 完整生成地图。
   * @returns {this} 链式调用
   */
  generate() {
    const generator = this.generateMap();
    let step = generator.next();
    while (!step.done) {
      step = generator.next();
    }
    return this;
  }

  /**
   * 拾取地点上的所有物品，使用函数式映射保持纯数据操作。
   * @param {Location} location 地点
   * @returns {import('./Item.js').Item[]} 被拾取的物品
   */
  collectItems(location) {
    const picked = location.items.map((item) => item);
    location.items = [];
    return picked;
  }
}
