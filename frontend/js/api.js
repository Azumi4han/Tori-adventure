const API_BASE = "http://localhost:8000";

async function request(path, { method = "GET", body } = {}) {
  const opts = { method, cache: "no-store" };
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
  newGame: (playerId, flights) =>
    request(`/new-game/${playerId}`, {
      method: "POST",
      body: flights ? { flights } : undefined,
    }),
  bot: () => request("/bot"),
  saveGame: (data) => request("/save", { method: "POST", body: data }),
  deleteSave: (gameId) =>
    request(`/delete/${gameId}`, { method: "DELETE" }),
  deletePlayer: (playerId) =>
    request(`/player/${playerId}`, { method: "DELETE" }),
  riddle: (gameId) => request(`/riddle?game_id=${gameId}`),
  submitTurn: (gameId, answerName) => request("/submit-turn", { method: "POST", body: { game_id: gameId, answer_name: answerName } }),
  hint: (gameId) =>
    request("/hint", { method: "POST", body: { game_id: gameId } }),
  config: () => request("/config", { method: "GET" }),
};

export const STORAGE = {
  PLAYER_ID: "tori.player_id",
  USERNAME: "tori.username",
  GAME_ID: "tori.game_id",
  MERCHANT_MET: 'tori.merchant_met',
  DIFFICULTY: "tori.difficulty",
};

export const DIFFICULTY_FLIGHTS = { easy: 5, normal: 10, hard: 20 };