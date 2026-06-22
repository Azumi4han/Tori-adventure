import { GAME_CONFIG, AIRPORTS, RIDDLES } from "./data.js";

export const STORAGE = {
  PLAYER_ID: "tori.player_id",
  USERNAME: "tori.username",
  GAME_ID: "tori.game_id",
  MERCHANT_MET: "tori.merchant_met",
  DIFFICULTY: "tori.difficulty",
};

export const DIFFICULTY_FLIGHTS = { easy: 5, normal: 10, hard: 20 };

const GAMES_KEY = "tori.games";
const NEXT_ID_KEY = "tori.next_game_id";
const START_LOCATION = "Helsinki Vantaa Airport";

function loadGames() {
  try {
    const raw = localStorage.getItem(GAMES_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function persistGames(games) {
  localStorage.setItem(GAMES_KEY, JSON.stringify(games));
}

function nextGameId() {
  const n = parseInt(localStorage.getItem(NEXT_ID_KEY) || "1", 10);
  localStorage.setItem(NEXT_ID_KEY, String(n + 1));
  return n;
}

function findGame(gameId) {
  return loadGames().find((g) => g.id === gameId) || null;
}

function upsertGame(game) {
  const games = loadGames();
  const idx = games.findIndex((g) => g.id === game.id);
  if (idx >= 0) games[idx] = game;
  else games.push(game);
  persistGames(games);
  return game;
}

function fail(message, status) {
  const err = new Error(message);
  err.status = status;
  err.payload = { error: message };
  throw err;
}

function airportByFullName(fullName) {
  return AIRPORTS.find((a) => a.fullName === fullName) || null;
}

function pickRiddle(currentLocation) {
  let riddle = RIDDLES[Math.floor(Math.random() * RIDDLES.length)];
  while (riddle.answer === currentLocation) {
    riddle = RIDDLES[Math.floor(Math.random() * RIDDLES.length)];
  }
  return riddle;
}

export function ensurePlayer() {
  let id = parseInt(localStorage.getItem(STORAGE.PLAYER_ID), 10);
  if (!Number.isFinite(id)) {
    id = 1;
    localStorage.setItem(STORAGE.PLAYER_ID, String(id));
  }
  return id;
}

export const api = {
  login: (username) => {
    const playerId = ensurePlayer();
    if (username) localStorage.setItem(STORAGE.USERNAME, username);
    return Promise.resolve({ player_id: playerId, new_player: true, game: null });
  },

  getSaves: (playerId) =>
    Promise.resolve(
      loadGames()
        .filter((g) => g.player_id === playerId)
        .sort((a, b) => b.id - a.id)
        .slice(0, GAME_CONFIG.max_saves),
    ),

  newGame: (playerId, flights = 5) => {
    const game = {
      id: nextGameId(),
      player_id: playerId,
      co2_consumed: 0,
      co2_budget: 10000,
      airplane_budget: flights,
      total_points: 0,
      bot_points: 0,
      location: START_LOCATION,
      last_played: new Date().toISOString(),
      current_riddle_id: null,
      current_riddle_answer: null,
    };
    upsertGame(game);
    return Promise.resolve(game);
  },

  bot: () =>
    Promise.resolve({ correct: Math.random() < GAME_CONFIG.lumi_accuracy }),

  saveGame: (data) => {
    const game = findGame(data.game_id);
    if (!game) fail("game not found", 404);
    game.location = data.location;
    game.co2_consumed = data.co2_consumed;
    game.airplane_budget = data.airplane_budget;
    game.total_points = data.total_points;
    game.bot_points = parseInt(data.bot_points ?? 0, 10) || 0;
    game.last_played = new Date().toISOString();
    upsertGame(game);
    return Promise.resolve({ saved: true });
  },

  deleteSave: (gameId) => {
    persistGames(loadGames().filter((g) => g.id !== gameId));
    return Promise.resolve({ deleted: true });
  },

  deletePlayer: (playerId) => {
    persistGames(loadGames().filter((g) => g.player_id !== playerId));
    return Promise.resolve({ deleted: true });
  },

  riddle: (gameId) => {
    const game = findGame(gameId);
    if (!game) fail("game not found", 404);
    if (game.current_riddle_id && game.current_riddle_answer) {
      return Promise.resolve({ id: game.current_riddle_id });
    }
    const riddle = pickRiddle(game.location);
    game.current_riddle_id = riddle.id;
    game.current_riddle_answer = riddle.answer;
    upsertGame(game);
    return Promise.resolve({ id: riddle.id });
  },

  submitTurn: (gameId, answerName) => {
    const game = findGame(gameId);
    if (!game) fail("game not found", 404);
    const correctFullName = game.current_riddle_answer;
    if (!correctFullName) fail("no active riddle", 400);

    const correct = answerName != null && answerName === correctFullName;

    let fuelCost = GAME_CONFIG.fuel_per_round;
    let pointsDelta = 0;
    let distance = 0;

    if (answerName == null) {
      pointsDelta = -50;
      fuelCost += 100;
    } else if (correct) {
      pointsDelta = GAME_CONFIG.points_correct;
    } else {
      const chosen = airportByFullName(answerName);
      const target = airportByFullName(correctFullName);
      if (chosen && target) {
        const dx = chosen.x - target.x;
        const dz = chosen.z - target.z;
        distance = Math.sqrt(dx * dx + dz * dz);
        pointsDelta = -Math.round(distance * 10);
        fuelCost += Math.round(distance * GAME_CONFIG.fuel_per_distance);
      }
    }

    const botCorrect = Math.random() < GAME_CONFIG.lumi_accuracy;
    const botPoints = botCorrect ? GAME_CONFIG.points_correct : 0;

    game.location = correctFullName;
    game.co2_consumed += fuelCost;
    game.total_points += pointsDelta;
    game.bot_points = (game.bot_points || 0) + botPoints;
    game.current_riddle_id = null;
    game.current_riddle_answer = null;
    game.last_played = new Date().toISOString();
    upsertGame(game);

    return Promise.resolve({
      correct,
      player_points: pointsDelta,
      bot_points: botPoints,
      fuel_cost: fuelCost,
      distance_km: Math.round(distance * 100) / 100,
      location: correctFullName,
    });
  },

  hint: (gameId) => {
    const game = findGame(gameId);
    if (!game) fail("game not found", 404);
    if (Math.floor(game.co2_consumed / 10) < 50) fail("not enough coins", 400);

    if (!game.current_riddle_answer) {
      const riddle = pickRiddle(game.location);
      game.current_riddle_id = riddle.id;
      game.current_riddle_answer = riddle.answer;
    }

    game.co2_consumed += 500;
    game.last_played = new Date().toISOString();
    upsertGame(game);

    return Promise.resolve({ hint: true, answer: game.current_riddle_answer });
  },

  config: () => Promise.resolve({ ...GAME_CONFIG }),
};
