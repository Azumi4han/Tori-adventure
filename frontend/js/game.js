import { api, STORAGE, DIFFICULTY_FLIGHTS } from "./api.js";
import { t, onLangChange } from "./i18n.js";

const ROUND_END_DELAY_MS = 1500;

// To let script.js know that tori round is inactive
window.toriRoundActive = false;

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
    // Default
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
    this.game_settings = await api.config();
    await this._loadState();
    console.log("gameId after load:", this.state.gameId);
    this._renderHud();

    this.banner.addEventListener("timer-expired", () => this._handleAnswer(null));
    window.addEventListener("airport-pick", (e) => this._handleAnswer(e.detail));
    this.startBtn.addEventListener("click", () => this._onStartClick());
    if (this.shopBtn) {
      this.shopBtn.addEventListener("click", () => this._onShopClick());
    }

    this._dimMarkers();
    this._showStartBtn("btn_start");

    onLangChange(() => {
      this._renderHud();
      if (this.startBtn.classList.contains("visible") && this._startBtnKey) {
        this.startBtn.textContent = t(this._startBtnKey);
      }
      if (this.unlocked && this.currentRiddle) {
        this.banner.setAttribute("text", t("riddle_" + this.currentRiddle.id));
      }
    });
  }

  _onShopClick() {
    if (this._flyingToShop || this.state.turn >= this.state.totalTurns) return;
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
      this._setCurrentLocation(helsinki);
      this._saveProgress();
    } else {
      this._saveProgress();
      navigate();
    }
  }

  _showStartBtn(key) {
    this._startBtnKey = key;
    this.startBtn.textContent = t(key);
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
    const playerId = parseInt(localStorage.getItem(STORAGE.PLAYER_ID), 10);
    if (!Number.isFinite(playerId)) {
      window.location.href = "index.html";
      return;
    }

    const gameId = parseInt(localStorage.getItem(STORAGE.GAME_ID), 10);
    let save = null;

    if (Number.isFinite(gameId)) {
      const saves = await api.getSaves(playerId);
      save = saves.find(s => s.id === gameId) ?? null;
    }

    if (!save) {
      save = await api.newGame(playerId, getTotalFlights());
      localStorage.setItem(STORAGE.GAME_ID, String(save.id));
    }

    this.state.gameId       = save.id;
    this.state.fuelMax      = save.co2_budget;
    this.state.fuel         = Math.max(0, save.co2_budget - save.co2_consumed);
    this.state.score        = save.total_points ?? 0;
    this.state.rivalScore   = save.bot_points   ?? 0;
    this.state.totalTurns   = getTotalFlights();
    this.state.turn         = Math.max(1, getTotalFlights() - save.airplane_budget + 1);
    this.state.location     = save.location || "Helsinki Vantaa";

  
    const airport = this._findAirportByLocation(this.state.location) ?? this._findAirportByKey("helsinki");
    if (airport) this._setCurrentLocation(airport);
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
    const co2Consumed = this.state.fuelMax - this.state.fuel;
    
    this.status.setAttribute("turn", String(this.state.turn));
    this.status.setAttribute("total-turns", String(this.state.totalTurns));
    this.status.setAttribute("score", String(this.state.score));
    this.status.setAttribute("fuel", String(this.state.fuel));
    this.status.setAttribute("fuel-max", String(this.state.fuelMax));
    this.status.setAttribute("location", this.state.location);
    this.status.setAttribute("co2-consumed", String(co2Consumed));
    this.rival.setAttribute("you-score", String(this.state.score));
    this.rival.setAttribute("rival-score", String(this.state.rivalScore));

    if (this.shopBtn) {
      const canShop = co2Consumed >= 500;
      this.shopBtn.disabled = !canShop;
      this.shopBtn.textContent = canShop ? t("shop_unlocked") : t("shop_locked");
    }
  }

  async _startRound() {
    if (this.state.turn > this.state.totalTurns) {
      this._endGame();
      return;
    }

    // Reuse saved riddle on reload, otherwise fetch a new one
    if (!this.currentRiddle) this.currentRiddle = await api.riddle(this.state.gameId);

    this.banner.setAttribute("text", t("riddle_" + this.currentRiddle.id));
    this.banner.classList.add("active");
    this.banner.startTimer(this.game_settings.riddle_seconds);
    this.unlocked = true;
    window.toriRoundActive = true;
  }

  _findAirportByKey(key) {
    return this.airports.find(
      (a) => cityKey(a.fullName) === key || cityKey(a.name) === key,
    );
  }

  async _handleAnswer(airport) {
    if (!this.unlocked) return;

    this.unlocked = false;
    this.currentRiddle = null; 
    window.toriRoundActive = false;

    this.banner.stopTimer();
    this.banner.classList.remove("active");

    const answer = airport
      ? cityKey(airport.name || airport.fullName)
      : null;

    let res;
    // submit turn
    try {
      // Send current location if player doesn't respond
      res = await api.submitTurn(this.state.gameId, airport ? airport.fullName : this._findAirportByLocation(this.state.location)?.fullName ?? null);
      // hint is used if there is one
      localStorage.removeItem("tori.hint_answer");
      this.currentRiddle = null;
    } catch (err) {
      console.warn("submitTurn failed", err);
      return;
    }

    this.state.score += res.player_points;
    this.state.rivalScore += res.bot_points;
    this.state.fuel = Math.max(0, this.state.fuel - res.fuel_cost);
    this.currentRiddle = null;
    localStorage.removeItem("tori.hint_answer");

    if (res.correct && airport) {
      this._setCurrentLocation(airport);
      this.lumiReaction.show("cry");
      this._renderHud();
      this._saveProgress();

      setTimeout(() => {
        this.state.turn++;
        this._renderHud();
        if (this.state.turn > this.state.totalTurns) { this._endGame(); return; }
        this._dimMarkers();
        this._showStartBtn("btn_next_round");
      }, ROUND_END_DELAY_MS);

    } else {
      // Wrong answer — fly to where player clicked first, then correct airport
      const correctAirport = this._findAirportByLocation(res.location);

      if (airport) this._setCurrentLocation(airport); // wrong airport = new departure

      if (correctAirport && typeof window.toriShowCorrectAirport === "function") {
        window.toriShowCorrectAirport(correctAirport);
      }

      this.lumiReaction.show("smug");
      this._renderHud();
      this._saveProgress();

      // Wait for first plane animation, then fly to correct airport
      setTimeout(() => {
        if (correctAirport && typeof window.toriFlyTo === "function") {
          window.toriFlyTo(correctAirport, () => {
            window.toriClearCorrectMarker?.();
            this._setCurrentLocation(correctAirport);
            this.state.turn++;
            this._renderHud();
            if (this.state.turn > this.state.totalTurns) { this._endGame(); return; }
            this._dimMarkers();
            this._showStartBtn("btn_next_round");
          });
        } else {
          this.state.turn++;
          this._renderHud();
          if (this.state.turn > this.state.totalTurns) { this._endGame(); return; }
          this._dimMarkers();
          this._showStartBtn("btn_next_round");
        }
      }, ROUND_END_DELAY_MS);
    } 
  }

  // async _handleAnswer(airport) {
  //   if (!this.unlocked) return;
  //   this.unlocked = false;
  //   window.toriRoundActive = false;
  //   this.banner.stopTimer();
  //   this.banner.classList.remove("active");

  //   const correctKey = cityKey(this.currentRiddle.answer);
  //   const playerKey = airport
  //     ? cityKey(airport.name) || cityKey(airport.fullName)
  //     : null;
  //   const correct = playerKey !== null && playerKey === correctKey;
  //   const correctAirport = this._findAirportByKey(correctKey);

  //   let distance = 0;
  //   // Calculate distance between two points
  //   if (airport && correctAirport && !correct) {
  //     const dx = airport.x - correctAirport.x;
  //     const dz = airport.z - correctAirport.z;
  //     distance = Math.sqrt(dx * dx + dz * dz);
  //   }

  //   let pointsDelta = 0;
  //   let fuelCost = this.game_settings.fuel_per_round;

  //   if (airport === null) {
  //     pointsDelta = -50;
  //     fuelCost = this.game_settings.fuel_per_round + 100;
  //   } else if (correct) {
  //     pointsDelta = this.game_settings.points_correct;
  //   } else {
  //     pointsDelta = -Math.round(10 * distance);
  //     fuelCost = this.game_settings.fuel_per_round + Math.round(distance * this.game_settings.fuel_per_distance);
  //   }

  //   let lumiCorrect;
  //   const botResp = await api.bot();
  //   lumiCorrect = !!botResp.correct;
  //   const lumiPoints = lumiCorrect ? this.game_settings.points_correct : 0;

  //   this.state.score += pointsDelta;
  //   this.state.fuel = Math.max(0, this.state.fuel - fuelCost);
  //   this.state.rivalScore += lumiPoints;
  //   if (correctAirport) {
  //     this._setCurrentLocation(correctAirport);
  //   }

  //   //show expressions
  //   let expression;
  //   if (airport === null) {
  //     expression = "smug";
  //   } else if (correct && lumiCorrect) {
  //     expression = "confused";
  //   } else if (correct && !lumiCorrect) {
  //     expression = "cry";
  //   } else if (!correct && lumiCorrect) {
  //     expression = "smug";
  //   } else {
  //     expression = "confused";
  //   }
  //   this.lumiReaction.show(expression);

  //   this._renderHud();
  //   this._saveProgress();

  //   setTimeout(() => {
  //     this.state.turn++;
  //     this._renderHud();
  //     if (this.state.turn > this.state.totalTurns) {
  //       this._endGame();
  //       return;
  //     }
  //     this._dimMarkers();
  //     this._showStartBtn("Next round");
  //   }, ROUND_END_DELAY_MS);
  // }

  // Save current progress into DB
  async _saveProgress() {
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
    this.banner.setAttribute("text", t("game_end_msg"));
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