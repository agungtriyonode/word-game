// TASK: canvas size, board geometry and the WORDCURRENT palette in one place.
var WC_W = 960;
var WC_H = 540;
var WC_COLS = 6;
var WC_ROWS = 6;
var WC_TILE = 66;
var WC_GAP = 6;
var WC_STEP = WC_TILE + WC_GAP;
var WC_BOARD_X = 36;
var WC_BOARD_Y = 88;
var WC_BOARD_W = WC_COLS * WC_STEP - WC_GAP;
var WC_BOARD_H = WC_ROWS * WC_STEP - WC_GAP;
var WC_PANEL_X = 492;
var WC_PANEL_W = 432;

var WC_PALETTE = {
  deep: '#081c30',
  deep2: '#0b2742',
  panel: '#0e2f4e',
  panelEdge: '#1d5b84',
  tile: '#f3e9d2',
  tileEdge: '#c9b98f',
  tileInk: '#20303c',
  fresh: '#ffc93c',
  freshInk: '#5a3d00',
  selected: '#39d0d8',
  selectedInk: '#06333a',
  current: '#ffb03a',
  next: '#7ef0a0',
  good: '#7ef0a0',
  bad: '#ff7a6b',
  ink: '#eaf6ff',
  inkDim: '#9fc3d9',
  energy: '#ffd23c',
  energyLow: '#ff7a6b',
};

// Pixel centre of a board cell.
function wcCellCenter(col, row) {
  return {
    x: WC_BOARD_X + col * WC_STEP + WC_TILE / 2,
    y: WC_BOARD_Y + row * WC_STEP + WC_TILE / 2,
  };
}

// Top-left pixel of a board cell.
function wcCellOrigin(col, row) {
  return { x: WC_BOARD_X + col * WC_STEP, y: WC_BOARD_Y + row * WC_STEP };
}
