# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## How to run

Open `index.html` in a browser. No build step, no dependencies, no server required.

## Architecture

Three files, zero dependencies. game.js (~500 lines) contains everything: data, logic, rendering, and input in a single IIFE-free script. Section markers (`// ===== SECTION =====`) divide the file.

**State machine:** `gameState` drives all behavior:

```
'playing' → 'paused' (P key, toggle)
'playing' → 'clearing' (line(s) filled, 300ms flash animation)
'clearing' → 'playing' (animation ends → spawn next piece)
'clearing' → 'gameover' (spawn position blocked)
'playing' → 'gameover' (new piece overlaps locked cells)
Restart (R) resets everything to 'playing'.
```

**Rendering:** `requestAnimationFrame` → `gameLoop()` → `drawBoard()` every frame. Canvas 2D for the 10×20 board (CELL_SIZE=30px) and current/ghost piece. DOM for the side panel (score, level, lines, next-piece preview on a separate small canvas).

**Input:** `keydown` events push action strings into `inputQueue[]`. `processInput()` dequeues them inside the game loop — this decouples event frequency from frame rate.

**Core data structures:**
- `board[row][col]` — `null` or a piece type char (`'I'`, `'T'`, etc.)
- `piece = { type, shape, x, y, rotation }` — active falling piece. `shape` is a 2D matrix from `PIECES[type].shapes[rotation]` (4 rotation states per piece)
- `PIECES` — lookup table mapping type → 4 rotation matrices (I: 4×4, O: 2×2, rest: 3×3)

**Key functions to know when modifying:**
- `isValidPosition(shape, x, y)` — collision check against walls and locked board cells
- `lockPiece()` — writes current piece to board, triggers `checkLines()`
- `rotatePiece()` — tries SRS wall kicks (I-piece has wider kick range)
- `checkLines()` → `finishClear()` → `afterClear()` → `spawnPiece()` — the line-clear flow
- `getDropInterval()` — returns ms per gravity tick: `max(100, 800 - (level-1) * 70)`
