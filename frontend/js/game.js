import { api, STORAGE, DIFFICULTY_FLIGHTS } from "./api.js";

const RIDDLE_SECONDS = 18;
const ROUND_END_DELAY_MS = 1500;
const LUMI_ACCURACY = 0.7;
const POINTS_CORRECT = 100;
const FUEL_PER_ROUND = 500;
const FUEL_PER_DISTANCE = 100;

function getTotalFlights() {
  const d = localStorage.getItem(STORAGE.DIFFICULTY) || "normal";
  return DIFFICULTY_FLIGHTS[d] || DIFFICULTY_FLIGHTS.normal;
}

const PLAYABLE_KEYS = new Set([
  "helsinki",
  "rovaniemi",
  "oulu",
  "turku",
  "tampere",
  "stockholm",
  "gothenburg",
  "kiruna",
  "malmö",
  "malmo",
  "oslo",
  "bergen",
  "trondheim",
  "tromsø",
  "tromso",
  "stavanger",
  "copenhagen",
  "kopenhagen",
  "aalborg",
  "alborg",
]);

function cityKey(s) {
  return (s || "")
    .toLowerCase()
    .split(/[\s,\-]/)[0]
    .trim();
}

class GameController {
  constructor() {
    this.banner = document.querySelector("tori-riddle-banner");
    this.status = document.querySelector("tori-status-panel");
    this.rival = document.querySelector("tori-rival-widget");
    this.lumiReaction = document.querySelector("tori-lumi-reaction");
    this.startBtn = document.querySelector("#tori-start-btn");
    this.shopBtn = document.querySelector("#tori-shop-btn");
    this.airports = window.toriAirports || [];

    this.state = {
      gameId: null,
      turn: 1,
      totalTurns: getTotalFlights(),
      score: 0,
      rivalScore: 0,
      fuel: 10000,
      fuelMax: 10000,
      location: "Helsinki Vantaa",
    };

    this.unlocked = false;
    this.currentRiddle = null;
  }

  async start() {
    await this._loadState();
    this._renderHud();

    this.banner.addEventListener("timer-expired", () => this._handleAnswer(null));
    window.addEventListener("airport-pick", (e) => this._handleAnswer(e.detail));
    this.startBtn.addEventListener("click", () => this._onStartClick());
    if (this.shopBtn) {
      this.shopBtn.addEventListener("click", () => this._onShopClick());
    }

    this._dimMarkers();
    this._showStartBtn("Start");
  }

  _onShopClick() {
    if (this._flyingToShop) return;
    this._flyingToShop = true;
    if (this.shopBtn) this.shopBtn.disabled = true;
    if (this.startBtn) this.startBtn.disabled = true;
    this.unlocked = false;
    window.toriRoundActive = false;
    this.banner.stopTimer();
    this.banner.classList.remove("active");

    const helsinki =
      this.airports.find((a) => a.name === "Helsinki") ||
      this._findAirportByKey("helsinki");

    const navigate = () => {
      document.body.style.transition = "opacity 0.45s ease";
      document.body.style.opacity = "0";
      setTimeout(() => {
        window.location.href = "tori.html";
      }, 450);
    };

    if (helsinki && typeof window.toriFlyTo === "function") {
      window.toriFlyTo(helsinki, navigate);
    } else {
      navigate();
    }
  }

  _showStartBtn(label) {
    this.startBtn.textContent = label;
    this.startBtn.classList.add("visible");
  }

  _hideStartBtn() {
    this.startBtn.classList.remove("visible");
  }

  _onStartClick() {
    this._hideStartBtn();
    if (typeof window.toriSetMarkersActive === "function") {
      window.toriSetMarkersActive(true);
    }
    this._startRound();
  }

  _dimMarkers() {
    if (typeof window.toriSetMarkersActive === "function") {
      window.toriSetMarkersActive(false);
    }
  }

  async _loadState() {
    const gameId = parseInt(localStorage.getItem(STORAGE.GAME_ID), 10);
    if (Number.isFinite(gameId)) this.state.gameId = gameId;

    const playerId = parseInt(localStorage.getItem(STORAGE.PLAYER_ID), 10);
    if (Number.isFinite(playerId) && Number.isFinite(gameId)) {
      try {
        const saves = await api.getSaves(playerId);
        const save = saves.find((s) => s.id === gameId);
        if (save) {
          this.state.fuelMax = save.co2_budget;
          this.state.fuel = Math.max(0, save.co2_budget - save.co2_consumed);
          this.state.score = save.total_points;
          this.state.rivalScore = save.bot_points || 0;
          const remaining = save.airplane_budget;
          this.state.totalTurns = getTotalFlights();
          this.state.turn = Math.max(1, getTotalFlights() - remaining + 1);
          if (save.location) this.state.location = save.location;
        }
      } catch (err) {
        console.warn("Could not load save state:", err);
      }
    }

    const startAirport =
      this._findAirportByLocation(this.state.location) ||
      this._findAirportByKey("helsinki");
    if (startAirport) this._setCurrentLocation(startAirport);
  }

  _findAirportByLocation(locStr) {
    if (!locStr) return null;
    return this._findAirportByKey(cityKey(locStr));
  }

  _setCurrentLocation(airport) {
    if (!airport) return;
    this.state.location = airport.fullName || airport.name;
    if (typeof window.toriSetCurrentLocation === "function") {
      window.toriSetCurrentLocation(airport);
    } else {
      window.toriCurrentLocation = airport;
    }
  }

  _renderHud() {
    this.status.setAttribute("turn", String(this.state.turn));
    this.status.setAttribute("total-turns", String(this.state.totalTurns));
    this.status.setAttribute("score", String(this.state.score));
    this.status.setAttribute("fuel", String(this.state.fuel));
    this.status.setAttribute("fuel-max", String(this.state.fuelMax));
    this.status.setAttribute("location", this.state.location);
    this.rival.setAttribute("you-score", String(this.state.score));
    this.rival.setAttribute("rival-score", String(this.state.rivalScore));
  }

  async _startRound() {
    if (this.state.turn > this.state.totalTurns) {
      this._endGame();
      return;
    }
    this.currentRiddle = await this._fetchPlayableRiddle();
    this.banner.setAttribute("text", this.currentRiddle.question);
    this.banner.classList.add("active");
    this.banner.startTimer(RIDDLE_SECONDS);
    this.unlocked = true;
    window.toriRoundActive = true;
  }

  async _fetchPlayableRiddle() {
    const currentKey = cityKey(this.state.location);
    for (let i = 0; i < 8; i++) {
      try {
        const r = await api.riddle();
        const answerKey = cityKey(r.answer);
        if (PLAYABLE_KEYS.has(answerKey) && answerKey !== currentKey) return r;
      } catch (err) {
        return {
          question: "(Could not reach the riddle service.)",
          answer: "Helsinki Vantaa Airport",
        };
      }
    }
    try {
      return await api.riddle();
    } catch {
      return {
        question: "(Could not reach the riddle service.)",
        answer: "Helsinki Vantaa Airport",
      };
    }
  }

  _findAirportByKey(key) {
    return this.airports.find(
      (a) => cityKey(a.fullName) === key || cityKey(a.name) === key,
    );
  }

  async _handleAnswer(airport) {
    if (!this.unlocked) return;
    this.unlocked = false;
    window.toriRoundActive = false;
    this.banner.stopTimer();
    this.banner.classList.remove("active");

    const correctKey = cityKey(this.currentRiddle.answer);
    const playerKey = airport
      ? cityKey(airport.name) || cityKey(airport.fullName)
      : null;
    const correct = playerKey !== null && playerKey === correctKey;
    const correctAirport = this._findAirportByKey(correctKey);

    let distance = 0;
    if (airport && correctAirport && !correct) {
      const dx = airport.x - correctAirport.x;
      const dz = airport.z - correctAirport.z;
      distance = Math.sqrt(dx * dx + dz * dz);
    }

    let pointsDelta = 0;
    let fuelCost = FUEL_PER_ROUND;

    if (airport === null) {
      pointsDelta = -50;
      fuelCost = FUEL_PER_ROUND + 100;
    } else if (correct) {
      pointsDelta = POINTS_CORRECT;
    } else {
      pointsDelta = -Math.round(10 * distance);
      fuelCost = FUEL_PER_ROUND + Math.round(distance * FUEL_PER_DISTANCE);
    }

    let lumiCorrect;
    try {
      const botResp = await api.bot();
      lumiCorrect = !!botResp.correct;
    } catch (err) {
      lumiCorrect = Math.random() < LUMI_ACCURACY;
    }
    const lumiPoints = lumiCorrect ? POINTS_CORRECT : 0;

    this.state.score += pointsDelta;
    this.state.fuel = Math.max(0, this.state.fuel - fuelCost);
    this.state.rivalScore += lumiPoints;
    if (correctAirport) {
      this._setCurrentLocation(correctAirport);
    }

    let expression;
    if (airport === null) {
      expression = "smug";
    } else if (correct && lumiCorrect) {
      expression = "confused";
    } else if (correct && !lumiCorrect) {
      expression = "cry";
    } else if (!correct && lumiCorrect) {
      expression = "smug";
    } else {
      expression = "confused";
    }
    this.lumiReaction.show(expression);

    this._renderHud();
    this._saveProgress();

    setTimeout(() => {
      this.state.turn++;
      this._renderHud();
      if (this.state.turn > this.state.totalTurns) {
        this._endGame();
        return;
      }
      this._dimMarkers();
      this._showStartBtn("Next round");
    }, ROUND_END_DELAY_MS);
  }

  // Save current progress into DB
  _saveProgress() {
    if (!this.state.gameId) return;
    api
      .saveGame({
        game_id: this.state.gameId,
        location: this.state.location,
        co2_consumed: Math.round(this.state.fuelMax - this.state.fuel),
        airplane_budget: Math.max(0, this.state.totalTurns - this.state.turn),
        total_points: this.state.score,
        bot_points: this.state.rivalScore,
      })
      .catch((err) => console.warn("Save failed:", err));
  }

  _endGame() {
    this.banner.stopTimer();
    this.banner.setAttribute("text", "Final scores tallied. Heading home…");
    setTimeout(() => {
      const won = this.state.score >= this.state.rivalScore;
      window.location.href = won ? "win.html" : "game-over.html";
    }, 1800);
  }
}

async function boot() {
  await Promise.all([
    customElements.whenDefined("tori-riddle-banner"),
    customElements.whenDefined("tori-status-panel"),
    customElements.whenDefined("tori-rival-widget"),
    customElements.whenDefined("tori-lumi-reaction"),
  ]);
  new GameController().start();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
