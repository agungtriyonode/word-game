// TASK: the current — four directions, and the rule that turns a player's
// swipe into the next current. This is the signature mechanic of WORDCURRENT:
// the direction you drag your word is the direction the board refills.
var WC_DIR4 = {
  N: { dx: 0, dy: -1, arrow: '\u25B2', name: 'NORTH' },
  E: { dx: 1, dy: 0, arrow: '\u25B6', name: 'EAST' },
  S: { dx: 0, dy: 1, arrow: '\u25BC', name: 'SOUTH' },
  W: { dx: -1, dy: 0, arrow: '\u25C0', name: 'WEST' },
};
var WC_DIR_ORDER = ['N', 'E', 'S', 'W'];

function wcRotate90cw(dir) {
  return WC_DIR_ORDER[(WC_DIR_ORDER.indexOf(dir) + 1) % 4];
}

function wcOpposite(dir) {
  return WC_DIR_ORDER[(WC_DIR_ORDER.indexOf(dir) + 2) % 4];
}

function wcArrowFor(dir) {
  return WC_DIR4[dir].arrow;
}

// Direction of a selection path: from its first cell to its last, quantised to
// the dominant axis. An exact diagonal tie turns 90 degrees clockwise from the
// previous current, so the result is always defined and always explainable.
function wcDirectionFromPath(path, prevDir) {
  if (!path || path.length < 2) return prevDir;
  var first = path[0];
  var last = path[path.length - 1];
  var dx = last.col - first.col;
  var dy = last.row - first.row;
  if (dx === 0 && dy === 0) return prevDir;
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'E' : 'W';
  if (Math.abs(dy) > Math.abs(dx)) return dy > 0 ? 'S' : 'N';
  return wcRotate90cw(prevDir);
}
