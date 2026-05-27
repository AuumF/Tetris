# Tetris

经典俄罗斯方块网页版，纯 HTML/CSS/JS 实现，零依赖，浏览器打开即玩。

## 试玩

打开 [https://auumf.github.io/Tetris/](https://auumf.github.io/Tetris/) 或直接打开 `index.html`。

## 操作

| 按键 | 功能 |
|------|------|
| ← → | 左右移动 |
| ↑ | 旋转 |
| ↓ | 软降 |
| Space | 硬降 |
| P | 暂停 |
| R | 重新开始 |

## 功能

- 7 种标准方块，带 wall kick 旋转
- 幽灵方块落点预览
- 消行闪烁动画
- 分数 / 等级 / 速度递增
- CRT 扫描线复古视觉效果

## 技术

HTML5 + CSS3 + Vanilla JS，Canvas 2D 渲染，`requestAnimationFrame` 游戏循环。
