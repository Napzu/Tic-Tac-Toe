<script setup>
import { computed, onMounted, ref } from "vue";
import { useTicTacToe } from "./composables/useTicTacToe.js";

const api = useTicTacToe();

const mode = ref("pvp");
const board = ref(Array(9).fill(null));
const currentPlayer = ref("X");
const gameOver = ref(false);
const winner = ref(null);
const winLine = ref(null);
const scores = ref({ X: 0, O: 0, draw: 0 });
const loading = ref(true);
const error = ref("");

const statusText = computed(() => {
  if (error.value) return error.value;

  if (gameOver.value) {
    if (winner.value) {
      const label =
        mode.value === "cpu" && winner.value === "O" ? "Computer" : winner.value;
      return `${label} wins!`;
    }
    return "It's a draw!";
  }

  if (mode.value === "cpu" && currentPlayer.value === "O") {
    return "Computer is thinking…";
  }

  if (mode.value === "cpu" && currentPlayer.value === "X") {
    return "Your turn (X)";
  }

  return `${currentPlayer.value}'s turn`;
});

const statusClass = computed(() => {
  if (gameOver.value && winner.value) {
    return winner.value === "X" ? "turn-x" : "turn-o";
  }
  if (!gameOver.value) {
    return currentPlayer.value === "X" ? "turn-x" : "turn-o";
  }
  return "";
});

function applyState(state) {
  mode.value = state.mode;
  board.value = state.board;
  currentPlayer.value = state.currentPlayer;
  gameOver.value = state.gameOver;
  winner.value = state.winner;
  winLine.value = state.winLine;
  scores.value = state.scores;
}

async function initGame(selectedMode = mode.value) {
  loading.value = true;
  error.value = "";

  try {
    const state = await api.createGame(selectedMode);
    applyState(state);
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}

async function handleMove(index) {
  if (loading.value || gameOver.value || board.value[index] !== null) return;

  loading.value = true;
  error.value = "";

  try {
    const state = await api.move(index);
    applyState(state);
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}

async function handleReset() {
  loading.value = true;
  error.value = "";

  try {
    const state = await api.reset();
    applyState(state);
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}

async function handleModeChange(nextMode) {
  if (mode.value === nextMode) return;

  loading.value = true;
  error.value = "";

  try {
    const state = await api.setMode(nextMode);
    applyState(state);
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}

function cellLabel(index) {
  const value = board.value[index];
  return value ? `Cell ${index + 1}, ${value}` : `Cell ${index + 1}, empty`;
}

function isWinningCell(index) {
  return winLine.value?.includes(index) ?? false;
}

onMounted(() => initGame());
</script>

<template>
  <div class="app">
    <header>
      <h1>Tic-Tac-Toe</h1>
      <p class="subtitle">Classic 3×3 — first to three in a row wins</p>
    </header>

    <section class="controls">
      <div class="mode-toggle" role="group" aria-label="Game mode">
        <button
          type="button"
          class="mode-btn"
          :class="{ active: mode === 'pvp' }"
          :disabled="loading"
          @click="handleModeChange('pvp')"
        >
          2 Players
        </button>
        <button
          type="button"
          class="mode-btn"
          :class="{ active: mode === 'cpu' }"
          :disabled="loading"
          @click="handleModeChange('cpu')"
        >
          vs Computer
        </button>
      </div>
      <button type="button" class="reset-btn" :disabled="loading" @click="handleReset">
        New Game
      </button>
    </section>

    <section class="scoreboard" aria-label="Score">
      <div class="score-card score-x">
        <span class="score-label">X</span>
        <span class="score-value">{{ scores.X }}</span>
      </div>
      <div class="score-card score-draw">
        <span class="score-label">Draws</span>
        <span class="score-value">{{ scores.draw }}</span>
      </div>
      <div class="score-card score-o">
        <span class="score-label">O</span>
        <span class="score-value">{{ scores.O }}</span>
      </div>
    </section>

    <p class="status" :class="statusClass" role="status" aria-live="polite">
      {{ loading && !board.some(Boolean) ? "Loading…" : statusText }}
    </p>

    <div
      class="board"
      :class="{ 'game-over': gameOver }"
      role="grid"
      aria-label="Tic-tac-toe board"
    >
      <button
        v-for="(_, index) in board"
        :key="index"
        type="button"
        class="cell"
        :class="{
          x: board[index] === 'X',
          o: board[index] === 'O',
          win: isWinningCell(index),
        }"
        role="gridcell"
        :aria-label="cellLabel(index)"
        :disabled="loading || gameOver || board[index] !== null"
        @click="handleMove(index)"
      >
        {{ board[index] ?? "" }}
      </button>
    </div>
  </div>
</template>
