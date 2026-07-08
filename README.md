# Tic-Tac-Toe

A browser-based tic-tac-toe game with a **Vue 3** frontend and **Node.js / Express** backend.

## Stack

- **Client** — Vue 3 + Vite
- **Server** — Express REST API with minimax AI

## Setup

```bash
npm install
npm install --prefix server
npm install --prefix client
```

## Development

Runs the API on port 3000 and the Vite dev server on port 5173 (proxies `/api` to the server):

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Production

Builds the Vue app and serves it from Express:

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000).

## API

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/games` | Create a new game (`{ mode: "pvp" \| "cpu" }`) |
| `GET` | `/api/games/:id` | Get game state |
| `POST` | `/api/games/:id/move` | Play a move (`{ index: 0–8 }`) |
| `POST` | `/api/games/:id/reset` | Reset the board (keeps scores) |
| `POST` | `/api/games/:id/mode` | Switch mode and reset (`{ mode: "pvp" \| "cpu" }`) |

## Features

- **2 Players** — local hot-seat play
- **vs Computer** — unbeatable minimax AI on the server
- **Score tracking** — wins and draws persist per game session
