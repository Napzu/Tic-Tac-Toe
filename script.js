const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const boardEl = document.getElementById("board");
const statusEl = document.getElementById("status");
const resetBtn = document.getElementById("reset-btn");
const modeButtons = document.querySelectorAll(".mode-btn");
const scoreEls = {
  X: document.getElementById("score-x"),
  O: document.getElementById("score-o"),
  draw: document.getElementById("score-draw"),
};

const cells = [...document.querySelectorAll(".cell")];

let board = Array(9).fill(null);
let currentPlayer = "X";
let gameOver = false;
let mode = "pvp";
let scores = { X: 0, O: 0, draw: 0 };

function getOpponent(player) {
  return player === "X" ? "O" : "X";
}

function checkWinner(state) {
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

function updateStatus(message, className = "") {
  statusEl.textContent = message;
  statusEl.className = `status ${className}`.trim();
}

function updateCellAria(index, value) {
  const label = value ? `Cell ${index + 1}, ${value}` : `Cell ${index + 1}, empty`;
  cells[index].setAttribute("aria-label", label);
}

function renderBoard() {
  cells.forEach((cell, index) => {
    const value = board[index];
    cell.textContent = value ?? "";
    cell.className = "cell" + (value ? ` ${value.toLowerCase()}` : "");
    cell.disabled = gameOver || value !== null;
    updateCellAria(index, value);
  });
}

function endGame(result) {
  gameOver = true;
  boardEl.classList.add("game-over");

  if (result.winner) {
    result.line.forEach((index) => cells[index].classList.add("win"));
    const label = mode === "cpu" && result.winner === "O" ? "Computer" : result.winner;
    updateStatus(`${label} wins!`, result.winner === "X" ? "turn-x" : "turn-o");
    scores[result.winner] += 1;
    scoreEls[result.winner].textContent = scores[result.winner];
  } else {
    updateStatus("It's a draw!");
    scores.draw += 1;
    scoreEls.draw.textContent = scores.draw;
  }

  renderBoard();
}

function makeMove(index) {
  if (gameOver || board[index] !== null) return false;

  board[index] = currentPlayer;
  const result = checkWinner(board);

  if (result) {
    renderBoard();
    endGame(result);
    return true;
  }

  currentPlayer = getOpponent(currentPlayer);
  renderBoard();
  setTurnStatus();
  return true;
}

function setTurnStatus() {
  if (gameOver) return;

  if (mode === "cpu" && currentPlayer === "O") {
    updateStatus("Computer is thinking…", "turn-o");
    return;
  }

  const label = mode === "cpu" && currentPlayer === "X" ? "Your turn (X)" : `${currentPlayer}'s turn`;
  updateStatus(label, currentPlayer === "X" ? "turn-x" : "turn-o");
}

function getAvailableMoves(state) {
  return state.map((cell, index) => (cell === null ? index : null)).filter((i) => i !== null);
}

function minimax(state, player, aiPlayer) {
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

function computerMove() {
  const { index } = minimax(board, "O", "O");
  makeMove(index);
}

function handleCellClick(event) {
  const index = Number(event.currentTarget.dataset.index);
  if (!makeMove(index)) return;

  if (!gameOver && mode === "cpu" && currentPlayer === "O") {
    boardEl.classList.add("thinking");
    setTimeout(() => {
      boardEl.classList.remove("thinking");
      computerMove();
    }, 350);
  }
}

function resetGame() {
  board = Array(9).fill(null);
  currentPlayer = "X";
  gameOver = false;
  boardEl.classList.remove("game-over", "thinking");
  renderBoard();
  setTurnStatus();
}

function setMode(nextMode) {
  mode = nextMode;
  modeButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mode === mode);
  });
  resetGame();
}

cells.forEach((cell) => cell.addEventListener("click", handleCellClick));
resetBtn.addEventListener("click", resetGame);
modeButtons.forEach((btn) => btn.addEventListener("click", () => setMode(btn.dataset.mode)));

renderBoard();
setTurnStatus();
