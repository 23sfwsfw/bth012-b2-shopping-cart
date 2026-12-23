import { Game } from './Game.js';

const game = new Game(document, 20261222);
game.render();

// 开发环境热更新时清理旧实例，避免重复键盘监听。
if (import.meta.hot) {
  import.meta.hot.dispose(() => game.destroy());
}
