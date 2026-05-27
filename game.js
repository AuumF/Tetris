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

// ===== GAME STATE =====
let board = [];
let piece = null;
let nextType = null;
let score = 0;
let level = 1;
let lines = 0;
let gameState = 'idle';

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

  const kicks = piece.type === 'I' ? [0, -2, 2, -1, 1] : [0, -1, 1, -2, 2];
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

// ===== RENDERING =====
function drawCell(ctx, col, row, color, cellSize, alpha = 1) {
  const x = col * cellSize;
  const y = row * cellSize;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = COLORS[color];
  ctx.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2);
  ctx.fillStyle = LIGHT_COLORS[color];
  ctx.fillRect(x + 1, y + 1, cellSize - 2, 4);
  ctx.fillRect(x + 1, y + 1, 4, cellSize - 2);
  ctx.globalAlpha = 1;
}

function drawBoard() {
  gameCtx.fillStyle = '#0a0a0a';
  gameCtx.fillRect(0, 0, gameCanvas.width, gameCanvas.height);

  // Locked cells
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      if (board[row][col]) {
        const type = board[row][col];
        const isClearing = clearingRows.includes(row);
        if (isClearing) {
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

  // Ghost piece
  if (piece && gameState === 'playing') {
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

  // Current piece
  if (piece && gameState === 'playing') {
    for (let row = 0; row < piece.shape.length; row++) {
      for (let col = 0; col < piece.shape[row].length; col++) {
        if (!piece.shape[row][col]) continue;
        drawCell(gameCtx, piece.x + col, piece.y + row, piece.type, CELL_SIZE);
      }
    }
  }

  // Grid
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
