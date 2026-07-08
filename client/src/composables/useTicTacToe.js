const API_BASE = "/api/games";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }

  return data;
}

export function useTicTacToe() {
  let gameId = null;

  async function createGame(mode = "pvp") {
    const data = await request("", {
      method: "POST",
      body: JSON.stringify({ mode }),
    });
    gameId = data.id;
    return data;
  }

  async function move(index) {
    return request(`/${gameId}/move`, {
      method: "POST",
      body: JSON.stringify({ index }),
    });
  }

  async function reset() {
    return request(`/${gameId}/reset`, { method: "POST" });
  }

  async function setMode(mode) {
    return request(`/${gameId}/mode`, {
      method: "POST",
      body: JSON.stringify({ mode }),
    });
  }

  return { createGame, move, reset, setMode };
}
