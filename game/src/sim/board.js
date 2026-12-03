// TASK: the board — 36 cells in row-major order. A cell is a plain object:
// { L: letter, col, row, fresh: just refilled and glowing, id: stable number }.
var WC_CELL_COUNT = WC_COLS * WC_ROWS;
var wcNextCellId = 1;

function wcMakeCell(letter, col, row, fresh) {
  return { L: letter, col: col, row: row, fresh: !!fresh, id: wcNextCellId++ };
}

function wcCellAt(board, col, row) {
  if (col < 0 || row < 0 || col >= WC_COLS || row >= WC_ROWS) return null;
  return board[row * WC_COLS + col];
}

function wcBoardLetters(board) {
  var s = '';
  for (var i = 0; i < board.length; i++) s += board[i].L;
  return s;
}

// Build a board from 6 strings of 6 letters (shot scripts and the fallback).
function wcBoardFromStrings(rows, freshCells) {
  var board = [];
  for (var r = 0; r < WC_ROWS; r++) {
    for (var c = 0; c < WC_COLS; c++) {
      var fresh = false;
      if (freshCells) {
        for (var i = 0; i < freshCells.length; i++) {
          if (freshCells[i][0] === r && freshCells[i][1] === c) fresh = true;
        }
      }
      board.push(wcMakeCell(rows[r].charAt(c), c, r, fresh));
    }
  }
  return board;
}

// A verified board rich in words, used only if refill retries ever run out:
// the game can never be left with a dead board.
var WC_FALLBACK_ROWS = [
  'STAREN',
  'OPALMS',
  'NESTLE',
  'GRAINS',
  'TOWELS',
  'BRICKS',
];
