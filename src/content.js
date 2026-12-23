import { Item } from './Item.js';
import { Hazard } from './Hazard.js';

/** @returns {Item} 能源核心 */
export const createCore = () => new Item({
  id: 'energy-core',
  name: '能源核心',
  description: '跃迁信标所需的能源单元。',
  symbol: '◆',
});

/** @returns {Item} 维修包 */
export const createRepairKit = () => new Item({
  id: 'repair-kit',
  name: '维修包',
  description: '纳米修复凝胶，可恢复 25 点生命。',
  symbol: '✚',
  actions: {
    repair: (game) => {
      const restored = game.player.heal(25);
      if (restored === 0) {
        return '生命维持系统状态良好，未消耗维修包。';
      }
      game.player.removeItem('repair-kit');
      return `维修包释放纳米凝胶，恢复 ${restored} 点生命。`;
    },
  },
});

/** @returns {Hazard} 等离子泄漏 */
export const createPlasmaHazard = () => new Hazard({
  id: 'plasma-leak',
  name: '等离子泄漏',
  description: '破裂的管道释放出高温等离子体。',
  symbol: '☢',
  damage: 18,
  apply: (game) => {
    const damage = game.player.takeDamage(18);
    return `等离子泄漏造成 ${damage} 点伤害！`;
  },
});

/** @returns {Hazard} 失控无人机 */
export const createDroneHazard = () => new Hazard({
  id: 'rogue-drone',
  name: '失控无人机',
  description: '安保无人机仍停留在攻击模式。',
  symbol: '⌁',
  damage: 12,
  apply: (game) => {
    const damage = game.player.takeDamage(12);
    return `失控无人机袭击，造成 ${damage} 点伤害！`;
  },
});
