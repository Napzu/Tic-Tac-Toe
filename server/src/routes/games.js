import { Router } from "express";
import { randomUUID } from "node:crypto";
import {
  createGameState,
  makePlayerMove,
  resetBoard,
  serializeGame,
  setMode,
} from "../gameLogic.js";

const games = new Map();

export const gamesRouter = Router();

gamesRouter.post("/", (req, res) => {
  const mode = req.body?.mode === "cpu" ? "cpu" : "pvp";
  const id = randomUUID();
  const game = createGameState(mode);
  games.set(id, game);
  res.status(201).json({ id, ...serializeGame(game) });
});

gamesRouter.get("/:id", (req, res) => {
  const game = games.get(req.params.id);
  if (!game) {
    return res.status(404).json({ error: "Game not found" });
  }
  res.json(serializeGame(game));
});

gamesRouter.post("/:id/move", (req, res) => {
  const game = games.get(req.params.id);
  if (!game) {
    return res.status(404).json({ error: "Game not found" });
  }

  const index = Number(req.body?.index);
  if (!Number.isInteger(index) || index < 0 || index > 8) {
    return res.status(400).json({ error: "Index must be an integer from 0 to 8" });
  }

  const result = makePlayerMove(game, index);
  if (!result.ok) {
    return res.status(400).json({ error: result.error });
  }

  res.json(serializeGame(game));
});

gamesRouter.post("/:id/reset", (req, res) => {
  const game = games.get(req.params.id);
  if (!game) {
    return res.status(404).json({ error: "Game not found" });
  }

  resetBoard(game);
  res.json(serializeGame(game));
});

gamesRouter.post("/:id/mode", (req, res) => {
  const game = games.get(req.params.id);
  if (!game) {
    return res.status(404).json({ error: "Game not found" });
  }

  const mode = req.body?.mode === "cpu" ? "cpu" : "pvp";
  setMode(game, mode);
  res.json(serializeGame(game));
});
