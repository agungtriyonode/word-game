// TASK: the board solver — depth-first search over 8-neighbour paths with
// prefix pruning. It proves a board is playable: after every refill the game
// guarantees at least WC_MIN_WORDS valid words are on the board.
var WC_MIN_WORDS = 4;

function wcFindWordsOnBoard(board, limit) {
  var found = new Map();
  var cap = limit || 24;
  var visited = new Array(WC_CELL_COUNT).fill(false);
  var path = [];

  function dfs(cell, word) {
    if (found.size >= cap) return;
    if (word.length >= 3 && wcIsWord(word)) {
      if (!found.has(word)) {
        found.set(word, { word: word, path: path.slice(), base: wcBaseScore(word.length) });
      }
      if (found.size >= cap) return;
    }
    if (word.length >= 6) return;
    for (var dr = -1; dr <= 1; dr++) {
      for (var dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        var next = wcCellAt(board, cell.col + dc, cell.row + dr);
        if (!next || visited[next.row * WC_COLS + next.col]) continue;
        var w2 = word + next.L;
        if (!wcIsPrefix(w2)) continue;
        visited[next.row * WC_COLS + next.col] = true;
        path.push(next);
        dfs(next, w2);
        path.pop();
        visited[next.row * WC_COLS + next.col] = false;
        if (found.size >= cap) return;
      }
    }
  }

  for (var i = 0; i < board.length; i++) {
    visited[i] = true;
    path.push(board[i]);
    dfs(board[i], board[i].L);
    path.pop();
    visited[i] = false;
    if (found.size >= cap) break;
  }
  return Array.from(found.values());
}

function wcCountWordsOnBoard(board) {
  return wcFindWordsOnBoard(board, WC_MIN_WORDS).length;
}
