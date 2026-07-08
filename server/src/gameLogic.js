export const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function getOpponent(player) {
  return player === "X" ? "O" : "X";
}

export function checkWinner(state) {
  for (const [a, b, c] of WIN_LINES) {
    if (state[a] && state[a] === state[b] && state[a] === state[c]) {
      return { winner: state[a], line: [a, b, c] };
    }
  }

  if (state.every((cell) => cell !== null)) {
    return { winner: null, line: null };
  }

  return null;
}

function getAvailableMoves(state) {
  return state
    .map((cell, index) => (cell === null ? index : null))
    .filter((index) => index !== null);
}

export function minimax(state, player, aiPlayer) {
  const outcome = checkWinner(state);

  if (outcome?.winner === aiPlayer) return { score: 1, index: null };
  if (outcome?.winner === getOpponent(aiPlayer)) return { score: -1, index: null };
  if (outcome?.winner === null) return { score: 0, index: null };

  const moves = getAvailableMoves(state);
  let best = { score: player === aiPlayer ? -Infinity : Infinity, index: moves[0] };

  for (const index of moves) {
    const next = [...state];
    next[index] = player;
    const result = minimax(next, getOpponent(player), aiPlayer);

    if (player === aiPlayer) {
      if (result.score > best.score) best = { score: result.score, index };
    } else if (result.score < best.score) {
      best = { score: result.score, index };
    }
  }

  return best;
}

export function getComputerMove(board) {
  return minimax(board, "O", "O").index;
}

export function createGameState(mode = "pvp") {
  return {
    mode,
    board: Array(9).fill(null),
    currentPlayer: "X",
    gameOver: false,
    winner: null,
    winLine: null,
    scores: { X: 0, O: 0, draw: 0 },
    thinking: false,
  };
}

export function serializeGame(game) {
  return {
    mode: game.mode,
    board: game.board,
    currentPlayer: game.currentPlayer,
    gameOver: game.gameOver,
    winner: game.winner,
    winLine: game.winLine,
    scores: game.scores,
    thinking: game.thinking,
  };
}

function finishRound(game, result) {
  game.gameOver = true;
  game.winner = result.winner;
  game.winLine = result.line;

  if (result.winner) {
    game.scores[result.winner] += 1;
  } else {
    game.scores.draw += 1;
  }
}

function applyMove(game, index) {
  if (game.gameOver || game.board[index] !== null || game.thinking) {
    return { ok: false, error: "Invalid move" };
  }

  game.board[index] = game.currentPlayer;
  const result = checkWinner(game.board);

  if (result) {
    finishRound(game, result);
    return { ok: true };
  }

  game.currentPlayer = getOpponent(game.currentPlayer);
  return { ok: true };
}

export function makePlayerMove(game, index) {
  const moveResult = applyMove(game, index);
  if (!moveResult.ok) return moveResult;

  if (!game.gameOver && game.mode === "cpu" && game.currentPlayer === "O") {
    const aiIndex = getComputerMove(game.board);
    applyMove(game, aiIndex);
  }

  return { ok: true };
}

export function resetBoard(game) {
  game.board = Array(9).fill(null);
  game.currentPlayer = "X";
  game.gameOver = false;
  game.winner = null;
  game.winLine = null;
  game.thinking = false;
}

export function setMode(game, mode) {
  game.mode = mode;
  resetBoard(game);
}
