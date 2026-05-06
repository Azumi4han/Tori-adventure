const API_BASE = "http://localhost:8000";

async function request(path, { method = "GET", body } = {}) {
  const opts = { method };
  if (body !== undefined) {
    opts.headers = { "Content-Type": "application/json" };
    opts.body = JSON.stringify(body);
  }
  const res = await fetch(`${API_BASE}${path}`, opts);
  const text = await res.text();
  let payload = null;
  try {
    payload = text ? JSON.parse(text) : null;
  } catch {
    payload = text;
  }
  if (!res.ok) {
    const err = new Error(
      (payload && payload.error) || `HTTP ${res.status}`,
    );
    err.status = res.status;
    err.payload = payload;
    throw err;
  }
  return payload;
}

export const api = {
  login: (username, password) =>
    request("/login", { method: "POST", body: { username, password } }),
  getSaves: (playerId) => request(`/saves/${playerId}`),
  newGame: (playerId) =>
    request(`/new-game/${playerId}`, { method: "POST" }),
  saveGame: (data) => request("/save", { method: "POST", body: data }),
  deleteSave: (gameId) =>
    request(`/delete/${gameId}`, { method: "DELETE" }),
  deletePlayer: (playerId) =>
    request(`/player/${playerId}`, { method: "DELETE" }),
  riddle: () => request("/riddle"),
};

export const STORAGE = {
  PLAYER_ID: "tori.player_id",
  USERNAME: "tori.username",
  GAME_ID: "tori.game_id",
};
