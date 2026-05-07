import "../atoms/button.js";
import "../molecules/menu-item.js";
import "../molecules/settings-panel.js";
import "../molecules/credits-panel.js";
import "../molecules/controls-panel.js";
import "../molecules/login-panel.js";
import "../molecules/slot-picker.js";
import "../organisms/title-block.js";
import "../organisms/main-menu.js";
import "../organisms/modal.js";
import { api, STORAGE, DIFFICULTY_FLIGHTS } from "../../js/api.js";

const VOLUME_KEY = "tori.volume";
const MUTED_KEY = "tori.muted";
const DEFAULT_VOLUME = 0.5;
const DEFAULT_DIFFICULTY = "normal";
const STAMP_VOLUME_BOOST = 1.4;
const MAX_SAVES = 3;

class ToriWelcomePage extends HTMLElement {
  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;
    this.innerHTML = `
      <tori-title-block title="Tori Adventure" subtitle="A Scandinavian Sky Riddle"></tori-title-block>
      <tori-main-menu>
        <tori-menu-item action="new-game">New Game</tori-menu-item>
        <tori-menu-item action="continue">Continue</tori-menu-item>
        <tori-menu-item action="controls">Controls</tori-menu-item>
        <tori-menu-item action="credits">Credits</tori-menu-item>
        <tori-menu-item action="settings">Settings</tori-menu-item>
      </tori-main-menu>
      <tori-modal id="login-modal" title="Pilot login" locked>
        <tori-login-panel></tori-login-panel>
      </tori-modal>
      <tori-modal id="picker-modal" title="Saves">
        <tori-slot-picker></tori-slot-picker>
      </tori-modal>
      <tori-modal id="credits-modal" title="Credits">
        <tori-credits-panel></tori-credits-panel>
      </tori-modal>
      <tori-modal id="controls-modal" title="Controls">
        <tori-controls-panel></tori-controls-panel>
      </tori-modal>
      <tori-modal id="settings-modal" title="Settings">
        <tori-settings-panel></tori-settings-panel>
      </tori-modal>
      <audio id="bgm" src="assets/sounds/main_screen.mp3" loop preload="auto"></audio>
    `;

    this._bgm = this.querySelector("#bgm");
    this._loginModal = this.querySelector("#login-modal");
    this._loginPanel = this._loginModal.querySelector("tori-login-panel");
    this._pickerModal = this.querySelector("#picker-modal");
    this._slotPicker = this._pickerModal.querySelector("tori-slot-picker");
    this._creditsModal = this.querySelector("#credits-modal");
    this._controlsModal = this.querySelector("#controls-modal");
    this._settingsModal = this.querySelector("#settings-modal");
    this._settingsPanel = this._settingsModal.querySelector(
      "tori-settings-panel",
    );

    this._initAudio();
    this._setupEvents();
    this._maybeShowLogin();
  }

  _initAudio() {
    const savedVolume = parseFloat(localStorage.getItem(VOLUME_KEY));
    const volume = Number.isFinite(savedVolume) ? savedVolume : DEFAULT_VOLUME;
    const muted = localStorage.getItem(MUTED_KEY) === "true";
    const difficulty =
      localStorage.getItem(STORAGE.DIFFICULTY) || DEFAULT_DIFFICULTY;
    this._bgm.volume = volume;
    this._bgm.muted = muted;
    this._settingsPanel.setAttribute("volume", String(volume));
    this._settingsPanel.setAttribute("muted", String(muted));
    this._settingsPanel.setAttribute("difficulty", difficulty);
    this._bgm.play().catch(() => {
      const unlock = () => {
        this._bgm.play().catch(() => {});
        document.removeEventListener("pointerdown", unlock);
        document.removeEventListener("keydown", unlock);
      };
      document.addEventListener("pointerdown", unlock, { once: true });
      document.addEventListener("keydown", unlock, { once: true });
    });
  }

  _setupEvents() {
    this.addEventListener("menu-select", (e) =>
      this._handleAction(e.detail.action),
    );

    this._loginPanel.addEventListener("login-submit", async (e) => {
      const { username, password } = e.detail;
      try {
        const data = await api.login(username, password);
        localStorage.setItem(STORAGE.PLAYER_ID, String(data.player_id));
        localStorage.setItem(STORAGE.USERNAME, username);
        this._loginPanel.setError("");
        this._loginModal.removeAttribute("locked");
        this._loginModal.close();
      } catch (err) {
        const msg =
          err.payload && err.payload.error === "wrong password"
            ? "Wrong passphrase for that callsign."
            : err.message || "Login failed. Is the backend running on :8000?";
        this._loginPanel.setError(msg);
      }
    });

    this._slotPicker.addEventListener("slot-pick", (e) => {
      if (this._currentSlotHandler) this._currentSlotHandler(e.detail);
    });

    this._settingsPanel.addEventListener("volume-change", (e) => {
      this._bgm.volume = e.detail.volume;
      localStorage.setItem(VOLUME_KEY, String(e.detail.volume));
    });

    this._settingsPanel.addEventListener("mute-change", (e) => {
      this._bgm.muted = e.detail.muted;
      localStorage.setItem(MUTED_KEY, String(e.detail.muted));
      if (!e.detail.muted && this._bgm.paused) {
        this._bgm.play().catch(() => {});
      }
    });

    this._settingsPanel.addEventListener("difficulty-change", (e) => {
      localStorage.setItem(STORAGE.DIFFICULTY, e.detail.difficulty);
    });
  }

  _maybeShowLogin() {
    const playerId = localStorage.getItem(STORAGE.PLAYER_ID);
    if (!playerId) {
      this._loginModal.setAttribute("locked", "");
      this._loginModal.open();
      setTimeout(() => this._loginPanel.focus(), 60);
    }
  }

  _requireLogin() {
    if (!localStorage.getItem(STORAGE.PLAYER_ID)) {
      this._maybeShowLogin();
      return false;
    }
    return true;
  }

  async _handleAction(action) {
    if (action === "new-game") {
      if (!this._requireLogin()) return;
      await this._handleNewGame();
    } else if (action === "continue") {
      if (!this._requireLogin()) return;
      await this._handleContinue();
    } else if (action === "controls") {
      this._controlsModal.open();
    } else if (action === "credits") {
      this._creditsModal.open();
    } else if (action === "settings") {
      this._settingsModal.open();
    }
  }

  async _handleNewGame() {
    const playerId = parseInt(localStorage.getItem(STORAGE.PLAYER_ID), 10);
    let saves;
    try {
      saves = await api.getSaves(playerId);
    } catch (err) {
      this._showError("Could not reach server. Is the backend running on :8000?");
      return;
    }
    if (saves.length >= MAX_SAVES) {
      this._pickerModal.setAttribute("title", "Slots full");
      this._slotPicker.setSaves(
        saves,
        "All 3 slots are full. Pick one to overwrite with a new game:",
      );
      this._currentSlotHandler = async ({ gameId }) => {
        this._pickerModal.close();
        try {
          await api.deleteSave(gameId);
          const game = await api.newGame(playerId, this._currentFlights());
          localStorage.setItem(STORAGE.GAME_ID, String(game.id));
          this._runStartSequence("intro.html");
        } catch (err) {
          this._showError(err.message || "Could not start new game.");
        }
      };
      this._pickerModal.open();
      return;
    }
    try {
      const game = await api.newGame(playerId, this._currentFlights());
      localStorage.setItem(STORAGE.GAME_ID, String(game.id));
      this._runStartSequence("intro.html");
    } catch (err) {
      this._showError(err.message || "Could not start new game.");
    }
  }

  _currentFlights() {
    const d = localStorage.getItem(STORAGE.DIFFICULTY) || DEFAULT_DIFFICULTY;
    return DIFFICULTY_FLIGHTS[d] || DIFFICULTY_FLIGHTS.normal;
  }

  async _handleContinue() {
    const playerId = parseInt(localStorage.getItem(STORAGE.PLAYER_ID), 10);
    let saves;
    try {
      saves = await api.getSaves(playerId);
    } catch (err) {
      this._showError("Could not reach server. Is the backend running on :8000?");
      return;
    }
    this._pickerModal.setAttribute("title", "Continue");
    this._slotPicker.setSaves(saves, "Choose a save to continue:");
    this._currentSlotHandler = ({ gameId }) => {
      this._pickerModal.close();
      localStorage.setItem(STORAGE.GAME_ID, String(gameId));
      this._runStartSequence("map.html");
    };
    this._pickerModal.open();
  }

  _showError(msg) {
    alert(msg);
  }

  async _runStartSequence(target) {
    this._bgm.pause();
    await this._sleep(180);

    const stamp = new Audio("assets/sounds/ticket_stamp.mp3");
    stamp.volume = this._bgm.muted
      ? 0
      : Math.min(1, this._bgm.volume * STAMP_VOLUME_BOOST);
    stamp.play().catch(() => {});

    const overlay = document.createElement("div");
    overlay.className = "tori-fade-overlay";
    document.body.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add("active"));

    await this._sleep(900);
    window.location.href = target;
  }

  _sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

customElements.define("tori-welcome-page", ToriWelcomePage);
