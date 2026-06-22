import "../atoms/button.js";
import "../molecules/menu-item.js";
import "../molecules/settings-panel.js";
import "../molecules/credits-panel.js";
import "../molecules/controls-panel.js";
import "../molecules/slot-picker.js";
import "../organisms/title-block.js";
import "../organisms/main-menu.js";
import "../organisms/modal.js";
import { api, ensurePlayer, STORAGE, DIFFICULTY_FLIGHTS } from "../../js/api.js";
import { t, setDocTitle } from "../../js/i18n.js";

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
      <title-block title="Tori Adventure" subtitle-key="subtitle"></title-block>
      <main-menu>
        <menu-item action="new-game" key="menu_new_game"></menu-item>
        <menu-item action="continue" key="menu_continue"></menu-item>
        <menu-item action="controls" key="menu_controls"></menu-item>
        <menu-item action="credits" key="menu_credits"></menu-item>
        <menu-item action="settings" key="menu_settings"></menu-item>
      </main-menu>
      <game-modal id="picker-modal" title-key="modal_saves">
        <slot-picker></slot-picker>
      </game-modal>
      <game-modal id="credits-modal" title-key="modal_credits">
        <credits-panel></credits-panel>
      </game-modal>
      <game-modal id="controls-modal" title-key="modal_controls">
        <controls-panel></controls-panel>
      </game-modal>
      <game-modal id="settings-modal" title-key="modal_settings">
        <settings-panel></settings-panel>
      </game-modal>
      <audio id="bgm" src="assets/sounds/main_screen.mp3" loop preload="auto"></audio>
    `;
    setDocTitle("title_index");

    this._bgm = this.querySelector("#bgm");
    this._pickerModal = this.querySelector("#picker-modal");
    this._slotPicker = this._pickerModal.querySelector("slot-picker");
    this._creditsModal = this.querySelector("#credits-modal");
    this._controlsModal = this.querySelector("#controls-modal");
    this._settingsModal = this.querySelector("#settings-modal");
   // console.log(this._settingsModal);
    this._settingsPanel = this._settingsModal.querySelector(
      "settings-panel",
    );

    ensurePlayer();
    this._initAudio();
    this._setupEvents();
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

  async _handleAction(action) {
    if (action === "new-game") {
      await this._handleNewGame();
    } else if (action === "continue") {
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
      this._showError(t("err_new_game"));
      return;
    }
    if (saves.length >= MAX_SAVES) {
      this._pickerModal.setAttribute("title-key", "modal_slots_full");
      this._slotPicker.setSaves(saves, t("slot_full"), t("slot_empty"));
      this._currentSlotHandler = async ({ gameId }) => {
        this._pickerModal.close();
        try {
          await api.deleteSave(gameId);
          const game = await api.newGame(playerId, this._currentFlights());
          localStorage.setItem(STORAGE.GAME_ID, String(game.id));
          this._runStartSequence("intro.html");
        } catch (err) {
          this._showError(t("err_new_game"));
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
      this._showError(t("err_load_saves"));
      return;
    }
    this._pickerModal.setAttribute("title-key", "modal_continue");
    this._slotPicker.setSaves(saves, t("slot_continue"), t("slot_empty"));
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

customElements.define("welcome-page", ToriWelcomePage);
