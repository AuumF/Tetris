# 俄罗斯方块 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a classic Tetris game with retro visual style, line-clear animation, score/level progression, playable directly in the browser.

**Architecture:** Three files, zero dependencies. `index.html` provides the DOM layout (Canvas for game board + side panel for score/next-piece preview). `style.css` delivers the dark retro aesthetic. `game.js` contains all game logic, rendering, and input handling in a single file organized by section.

**Tech Stack:** HTML5, CSS3, Vanilla JavaScript (ES6+), Canvas 2D API

---

### Task 1: HTML Structure

**Files:**
- Create: `index.html`

- [ ] **Step 1: Write the HTML file with Canvas, next-piece preview, and score panel**

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>俄罗斯方块</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div id="game-container">
    <div id="board-wrapper">
      <canvas id="game-canvas"></canvas>
    </div>
    <div id="side-panel">
      <div class="panel-section">
        <div class="label">NEXT</div>
        <canvas id="next-canvas"></canvas>
      </div>
      <div class="panel-section">
        <div class="label">SCORE</div>
        <div id="score" class="value">0</div>
      </div>
      <div class="panel-section">
        <div class="label">LEVEL</div>
        <div id="level" class="value">1</div>
      </div>
      <div class="panel-section">
        <div class="label">LINES</div>
        <div id="lines" class="value">0</div>
      </div>
      <div class="panel-section">
        <div id="game-status" class="status"></div>
      </div>
    </div>
  </div>
  <script src="game.js"></script>
</body>
</html>
```

- [ ] **Step 2: Open index.html in browser to verify layout placeholders render**

Open `index.html` in a browser. Verify: an empty canvas on the left, text labels (NEXT, SCORE, LEVEL, LINES) on the right with placeholder values.

---

### Task 2: CSS Styling

**Files:**
- Create: `style.css`

- [ ] **Step 1: Write retro dark theme CSS**

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  background: #0a0a0a;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  font-family: 'Courier New', monospace;
  overflow: hidden;
}

#game-container {
  display: flex;
  gap: 20px;
  align-items: flex-start;
}

#board-wrapper {
  border: 2px solid #444;
  line-height: 0;
}

#game-canvas {
  display: block;
}

#side-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 120px;
}

.panel-section {
  border: 1px solid #333;
  padding: 10px;
  background: #111;
}

.label {
  color: #666;
  font-size: 12px;
  letter-spacing: 2px;
  margin-bottom: 4px;
}

.value {
  color: #fff;
  font-size: 22px;
  font-weight: bold;
}

.status {
  color: #f00;
  font-size: 14px;
  min-height: 20px;
}

#next-canvas {
  display: block;
}
```

- [ ] **Step 2: Refresh browser and verify dark background with labeled panels**

Page should show dark background (#0a0a0a), white score values, gray labels, and bordered panel sections.

---

### Task 3: Game Constants and Piece System

**Files:**
- Create: `game.js`

- [ ] **Step 1: Write constants, piece definitions, and helper functions at top of game.js**

```js
// ===== CONSTANTS =====
const COLS = 10;
const ROWS = 20;
const CELL_SIZE = 30;
const NEXT_CELL_SIZE = 20;

const COLORS = {
  I: '#00f0f0',
  O: '#f0f000',
  T: '#a000f0',
  S: '#00f000',
  Z: '#f00000',
  J: '#0000f0',
  L: '#f0a000',
};

const LIGHT_COLORS = {
  I: '#66ffff',
  O: '#ffff66',
  T: '#cc66ff',
  S: '#66ff66',
  Z: '#ff6666',
  J: '#6666ff',
  L: '#ffcc66',
};

// Each piece has 4 rotation states. Each shape is a 2D array (matrix).
// Rotation is clockwise: shape[y][x].
const PIECES = {
  I: {
    shapes: [
      [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],
      [[0,0,1,0],[0,0,1,0],[0,0,1,0],[0,0,1,0]],
      [[0,0,0,0],[0,0,0,0],[1,1,1,1],[0,0,0,0]],
      [[0,1,0,0],[0,1,0,0],[0,1,0,0],[0,1,0,0]],
    ],
  },
  O: {
    shapes: [
      [[1,1],[1,1]],
      [[1,1],[1,1]],
      [[1,1],[1,1]],
      [[1,1],[1,1]],
    ],
  },
  T: {
    shapes: [
      [[0,1,0],[1,1,1],[0,0,0]],
      [[0,1,0],[0,1,1],[0,1,0]],
      [[0,0,0],[1,1,1],[0,1,0]],
      [[0,1,0],[1,1,0],[0,1,0]],
    ],
  },
  S: {
    shapes: [
      [[0,1,1],[1,1,0],[0,0,0]],
      [[0,1,0],[0,1,1],[0,0,1]],
      [[0,0,0],[0,1,1],[1,1,0]],
      [[1,0,0],[1,1,0],[0,1,0]],
    ],
  },
  Z: {
    shapes: [
      [[1,1,0],[0,1,1],[0,0,0]],
      [[0,0,1],[0,1,1],[0,1,0]],
      [[0,0,0],[1,1,0],[0,1,1]],
      [[0,1,0],[1,1,0],[1,0,0]],
    ],
  },
  J: {
    shapes: [
      [[1,0,0],[1,1,1],[0,0,0]],
      [[0,1,1],[0,1,0],[0,1,0]],
      [[0,0,0],[1,1,1],[0,0,1]],
      [[0,1,0],[0,1,0],[1,1,0]],
    ],
  },
  L: {
    shapes: [
      [[0,0,1],[1,1,1],[0,0,0]],
      [[0,1,0],[0,1,0],[0,1,1]],
      [[0,0,0],[1,1,1],[1,0,0]],
      [[1,1,0],[0,1,0],[0,1,0]],
    ],
  },
};

const PIECE_TYPES = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

// ===== DOM REFS =====
const gameCanvas = document.getElementById('game-canvas');
const gameCtx = gameCanvas.getContext('2d');
const nextCanvas = document.getElementById('next-canvas');
const nextCtx = nextCanvas.getContext('2d');

gameCanvas.width = COLS * CELL_SIZE;
gameCanvas.height = ROWS * CELL_SIZE;
nextCanvas.width = 4 * NEXT_CELL_SIZE;
nextCanvas.height = 4 * NEXT_CELL_SIZE;
```

- [ ] **Step 2: Verify no JS errors by opening browser console**

Open `index.html` in browser, open DevTools console. Confirm no errors logged.

---

### Task 4: Board, Collision, and Piece Logic

**Files:**
- Modify: `game.js` (append after Task 3 code)

- [ ] **Step 1: Add board, piece manipulation, and collision detection functions**

```js
// ===== GAME STATE =====
let board = [];
let piece = null;
let nextType = null;
let score = 0;
let level = 1;
let lines = 0;
let gameState = 'idle'; // 'idle' | 'playing' | 'paused' | 'gameover' | 'clearing'

// ===== BOARD =====
function createBoard() {
  board = [];
  for (let row = 0; row < ROWS; row++) {
    board[row] = new Array(COLS).fill(null);
  }
}

function isValidPosition(shape, pieceX, pieceY) {
  for (let row = 0; row < shape.length; row++) {
    for (let col = 0; col < shape[row].length; col++) {
      if (!shape[row][col]) continue;
      const boardX = pieceX + col;
      const boardY = pieceY + row;
      if (boardX < 0 || boardX >= COLS || boardY >= ROWS) return false;
      if (boardY < 0) continue;
      if (board[boardY][boardX] !== null) return false;
    }
  }
  return true;
}

function lockPiece() {
  const { type, shape, x, y } = piece;
  for (let row = 0; row < shape.length; row++) {
    for (let col = 0; col < shape[row].length; col++) {
      if (!shape[row][col]) continue;
      const boardY = y + row;
      const boardX = x + col;
      if (boardY < 0) {
        gameState = 'gameover';
        return;
      }
      board[boardY][boardX] = type;
    }
  }
  piece = null;
  checkLines();
}

// ===== PIECE =====
function randomType() {
  return PIECE_TYPES[Math.floor(Math.random() * PIECE_TYPES.length)];
}

function createPiece(type) {
  const def = PIECES[type];
  const shape = def.shapes[0];
  return {
    type,
    shape,
    x: Math.floor((COLS - shape[0].length) / 2),
    y: 0,
    rotation: 0,
  };
}

function spawnPiece() {
  const type = nextType || randomType();
  nextType = randomType();
  piece = createPiece(type);
  drawNextPiece();
}

function movePiece(dx, dy) {
  if (!piece || gameState !== 'playing') return false;
  if (isValidPosition(piece.shape, piece.x + dx, piece.y + dy)) {
    piece.x += dx;
    piece.y += dy;
    return true;
  }
  return false;
}

function rotatePiece() {
  if (!piece || gameState !== 'playing') return;
  const def = PIECES[piece.type];
  const newRotation = (piece.rotation + 1) % 4;
  const newShape = def.shapes[newRotation];

  // Try normal rotation, then wall kicks (shift left/right by 1-2)
  const kicks = [0, -1, 1, -2, 2];
  for (const dx of kicks) {
    if (isValidPosition(newShape, piece.x + dx, piece.y)) {
      piece.shape = newShape;
      piece.rotation = newRotation;
      piece.x += dx;
      return;
    }
  }
}

function hardDrop() {
  if (!piece || gameState !== 'playing') return;
  while (movePiece(0, 1)) { /* keep falling */ }
  lockPiece();
}

function softDrop() {
  if (movePiece(0, 1)) {
    score += 1;
    updateScore();
  } else {
    lockPiece();
  }
}
```

- [ ] **Step 2: Verify no syntax errors — check browser console**

Open browser console. Should show no errors.

---

### Task 5: Line Clearing and Scoring

**Files:**
- Modify: `game.js` (append after Task 4 code)

- [ ] **Step 1: Add line checking, clearing logic, and score update**

```js
// ===== LINE CLEARING =====
let clearingRows = [];
let clearAnimStart = 0;
const CLEAR_ANIM_DURATION = 300;
const CLEAR_ANIM_FLASHES = 3;

function checkLines() {
  clearingRows = [];
  for (let row = 0; row < ROWS; row++) {
    if (board[row].every(cell => cell !== null)) {
      clearingRows.push(row);
    }
  }
  if (clearingRows.length > 0) {
    gameState = 'clearing';
    clearAnimStart = performance.now();
  } else {
    afterClear();
  }
}

function finishClear() {
  // Remove full rows from top to bottom
  for (let i = clearingRows.length - 1; i >= 0; i--) {
    board.splice(clearingRows[i], 1);
    board.unshift(new Array(COLS).fill(null));
  }
  const count = clearingRows.length;
  const points = [0, 100, 300, 500, 800];
  score += points[count] * level;
  lines += count;
  level = Math.floor(lines / 10) + 1;
  clearingRows = [];
  updateScore();
  afterClear();
}

function afterClear() {
  gameState = 'playing';
  spawnPiece();
  if (!isValidPosition(piece.shape, piece.x, piece.y)) {
    gameState = 'gameover';
    updateStatus();
  }
}

function updateScore() {
  document.getElementById('score').textContent = score;
  document.getElementById('level').textContent = level;
  document.getElementById('lines').textContent = lines;
}
```

- [ ] **Step 2: Verify no syntax errors — check browser console**

Open browser console. Should show no errors.

---

### Task 6: Rendering

**Files:**
- Modify: `game.js` (append after Task 5 code)

- [ ] **Step 1: Add Canvas drawing functions for board, piece, ghost piece, and grid**

```js
// ===== RENDERING =====
function drawCell(ctx, col, row, color, cellSize, alpha = 1) {
  const x = col * cellSize;
  const y = row * cellSize;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2);
  ctx.fillStyle = LIGHT_COLORS[color] || '#fff';
  ctx.fillRect(x + 1, y + 1, cellSize - 2, 4);
  ctx.fillRect(x + 1, y + 1, 4, cellSize - 2);
  ctx.globalAlpha = 1;
}

function drawBoard() {
  gameCtx.fillStyle = '#0a0a0a';
  gameCtx.fillRect(0, 0, gameCanvas.width, gameCanvas.height);

  // Draw locked cells
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      if (board[row][col]) {
        const type = board[row][col];
        const isClearing = clearingRows.includes(row);
        if (isClearing) {
          // Flash effect handled in updateClearAnim
          const elapsed = performance.now() - clearAnimStart;
          const flashPeriod = CLEAR_ANIM_DURATION / (CLEAR_ANIM_FLASHES * 2);
          const flashOn = Math.floor(elapsed / flashPeriod) % 2 === 0;
          if (flashOn) {
            drawCell(gameCtx, col, row, type, CELL_SIZE);
          }
        } else {
          drawCell(gameCtx, col, row, type, CELL_SIZE);
        }
      }
    }
  }

  // Draw ghost piece
  if (piece && gameState === 'playing') {
    drawGhost();
  }

  // Draw current piece
  if (piece && gameState === 'playing') {
    drawPiece();
  }

  // Draw grid lines
  gameCtx.strokeStyle = '#1a1a1a';
  gameCtx.lineWidth = 0.5;
  for (let row = 0; row <= ROWS; row++) {
    gameCtx.beginPath();
    gameCtx.moveTo(0, row * CELL_SIZE);
    gameCtx.lineTo(COLS * CELL_SIZE, row * CELL_SIZE);
    gameCtx.stroke();
  }
  for (let col = 0; col <= COLS; col++) {
    gameCtx.beginPath();
    gameCtx.moveTo(col * CELL_SIZE, 0);
    gameCtx.lineTo(col * CELL_SIZE, ROWS * CELL_SIZE);
    gameCtx.stroke();
  }
}

function drawGhost() {
  let ghostY = piece.y;
  while (isValidPosition(piece.shape, piece.x, ghostY + 1)) {
    ghostY++;
  }
  if (ghostY !== piece.y) {
    for (let row = 0; row < piece.shape.length; row++) {
      for (let col = 0; col < piece.shape[row].length; col++) {
        if (!piece.shape[row][col]) continue;
        const gx = (piece.x + col) * CELL_SIZE;
        const gy = (ghostY + row) * CELL_SIZE;
        gameCtx.strokeStyle = COLORS[piece.type];
        gameCtx.globalAlpha = 0.3;
        gameCtx.lineWidth = 2;
        gameCtx.strokeRect(gx + 2, gy + 2, CELL_SIZE - 4, CELL_SIZE - 4);
        gameCtx.globalAlpha = 1;
      }
    }
  }
}

function drawPiece() {
  for (let row = 0; row < piece.shape.length; row++) {
    for (let col = 0; col < piece.shape[row].length; col++) {
      if (!piece.shape[row][col]) continue;
      drawCell(gameCtx, piece.x + col, piece.y + row, piece.type, CELL_SIZE);
    }
  }
}

function drawNextPiece() {
  nextCtx.fillStyle = '#111';
  nextCtx.fillRect(0, 0, nextCanvas.width, nextCanvas.height);
  if (!nextType) return;
  const shape = PIECES[nextType].shapes[0];
  const offsetX = (4 - shape[0].length) / 2;
  const offsetY = (4 - shape.length) / 2;
  for (let row = 0; row < shape.length; row++) {
    for (let col = 0; col < shape[row].length; col++) {
      if (!shape[row][col]) continue;
      const cx = (offsetX + col) * NEXT_CELL_SIZE;
      const cy = (offsetY + row) * NEXT_CELL_SIZE;
      nextCtx.fillStyle = COLORS[nextType];
      nextCtx.fillRect(cx + 1, cy + 1, NEXT_CELL_SIZE - 2, NEXT_CELL_SIZE - 2);
      nextCtx.fillStyle = LIGHT_COLORS[nextType];
      nextCtx.fillRect(cx + 1, cy + 1, NEXT_CELL_SIZE - 2, 3);
      nextCtx.fillRect(cx + 1, cy + 1, 3, NEXT_CELL_SIZE - 2);
    }
  }
}

function updateStatus() {
  const el = document.getElementById('game-status');
  if (gameState === 'gameover') el.textContent = 'GAME OVER';
  else if (gameState === 'paused') el.textContent = 'PAUSED';
  else el.textContent = '';
}
```

- [ ] **Step 2: Confirm no console errors after refresh**

Refresh browser, check console.

---

### Task 7: Game Loop, Input Handling, and Game Flow

**Files:**
- Modify: `game.js` (append after Task 6 code)

- [ ] **Step 1: Add input queue, game loop, start/pause/restart logic**

```js
// ===== INPUT =====
let inputQueue = [];

document.addEventListener('keydown', (e) => {
  const keyMap = {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ArrowUp: 'rotate',
    ArrowDown: 'softDrop',
    ' ': 'hardDrop',
    p: 'pause',
    P: 'pause',
    r: 'restart',
    R: 'restart',
  };
  const action = keyMap[e.key];
  if (action) {
    e.preventDefault();
    inputQueue.push(action);
  }
});

function processInput() {
  while (inputQueue.length > 0) {
    const action = inputQueue.shift();
    switch (action) {
      case 'left': movePiece(-1, 0); break;
      case 'right': movePiece(1, 0); break;
      case 'rotate': rotatePiece(); break;
      case 'hardDrop': hardDrop(); break;
      case 'softDrop': softDrop(); break;
      case 'pause': togglePause(); break;
      case 'restart': restartGame(); break;
    }
  }
}

// ===== GAME FLOW =====
function togglePause() {
  if (gameState === 'playing') {
    gameState = 'paused';
    updateStatus();
  } else if (gameState === 'paused') {
    gameState = 'playing';
    lastDropTime = performance.now();
    updateStatus();
  }
}

function restartGame() {
  createBoard();
  score = 0;
  level = 1;
  lines = 0;
  clearingRows = [];
  gameState = 'playing';
  piece = null;
  nextType = null;
  lastDropTime = performance.now();
  updateScore();
  updateStatus();
  spawnPiece();
}

function getDropInterval() {
  return Math.max(100, 800 - (level - 1) * 70);
}

// ===== GAME LOOP =====
let lastDropTime = 0;
let animFrameId = null;

function gameLoop(timestamp) {
  animFrameId = requestAnimationFrame(gameLoop);

  processInput();

  if (gameState === 'clearing') {
    if (timestamp - clearAnimStart >= CLEAR_ANIM_DURATION) {
      finishClear();
      lastDropTime = timestamp;
    }
    drawBoard();
    return;
  }

  if (gameState !== 'playing') {
    drawBoard();
    return;
  }

  if (timestamp - lastDropTime >= getDropInterval()) {
    if (!movePiece(0, 1)) {
      lockPiece();
      if (gameState === 'gameover') {
        updateStatus();
        drawBoard();
        return;
      }
    }
    lastDropTime = timestamp;
  }

  drawBoard();
}

// ===== INIT =====
function init() {
  createBoard();
  updateScore();
  updateStatus();
  drawBoard();
  drawNextPiece();
  gameState = 'playing';
  lastDropTime = performance.now();
  spawnPiece();
  animFrameId = requestAnimationFrame(gameLoop);
}

init();
```

- [ ] **Step 2: Full integration test in browser**

Open `index.html` in browser and verify:
- Game starts automatically, pieces fall
- Arrow keys move/rotate piece
- Space bar hard drops
- P key pauses/resumes
- Lines clear when filled
- Score, level, lines update
- Game over when pieces stack to top
- R key restarts after game over
- Ghost piece shows drop preview

---

### Task 8: Polish and Final Verification

**Files:**
- Modify: `style.css` (minor adjustments)
- Modify: `game.js` (any visual tweaks)

- [ ] **Step 1: Add subtle panel styling refinements for the retro feel**

Add to `style.css`:
```css
#board-wrapper {
  border: 3px solid #555;
  box-shadow: 0 0 20px rgba(100, 100, 255, 0.15);
}

#next-canvas {
  border: 1px solid #333;
}
```

- [ ] **Step 2: Final end-to-end manual test**

Play a full game. Verify:
- All 7 piece types appear
- Rotation works correctly for all pieces (including wall kicks)
- Ghost piece is visible
- Line clear animation flashes
- Score increments correctly (100/300/500/800 × level)
- Level increases every 10 lines
- Drop speed noticeably increases with level
- Game over triggers correctly
- Restart fully resets all state
- No visual glitches or console errors
