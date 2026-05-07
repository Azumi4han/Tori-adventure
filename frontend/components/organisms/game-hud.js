import "../atoms/button.js";
import "../molecules/settings-panel.js";
import "../molecules/controls-panel.js";
import "./modal.js";

// Test
const VOLUME_KEY = "tori.volume";
const MUTED_KEY = "tori.muted";
const DEFAULT_VOLUME = 0.5;

class ToriGameHud extends HTMLElement {
  connectedCallback() {
    const savedVolume = parseFloat(localStorage.getItem(VOLUME_KEY));
    const volume = Number.isFinite(savedVolume) ? savedVolume : DEFAULT_VOLUME;
    const muted = localStorage.getItem(MUTED_KEY) === "true";

    if (this._rendered) return;
    this._rendered = true;

    this.innerHTML = `
      <div class="hud-buttons">
        <button type="button" class="hud-button" data-action="controls">Controls</button>
        <button type="button" class="hud-button" data-action="settings">Settings</button>
        <button type="button" class="hud-button" data-action="exit">Exit</button>
      </div>
      <modal id="hud-settings-modal" title="Settings">
        <settings-panel></settings-panel>
      </modal>
      <modal id="hud-controls-modal" title="Controls">
        <controls-panel></controls-panel>
      </modal>
      <modal id="hud-exit-modal" title="Quit to main menu?">
        <p class="hud-confirm-text">Your current run will be lost.</p>
        <div class="hud-confirm-actions">
          <tori-button data-confirm="cancel">Stay</tori-button>
          <tori-button data-confirm="quit">Quit</tori-button>
        </div>
      </modal>
      <audio class="hud-bgm" src="assets/sounds/game_bg.mp3" loop preload="auto"></audio>
    `;

    this._bgm = this.querySelector(".hud-bgm");
    this._settingsModal = this.querySelector("#hud-settings-modal");
    this._controlsModal = this.querySelector("#hud-controls-modal");
    this._exitModal = this.querySelector("#hud-exit-modal");
    this._settingsPanel = this._settingsModal.querySelector("settings-panel");

    this._bgm.volume = volume;
    this._bgm.muted = muted;
    this._settingsPanel.setAttribute("volume", String(volume));
    this._settingsPanel.setAttribute("muted", String(muted));

    this._tryPlayBgm();

    // Make sure we have all buttons
    this.querySelectorAll(".hud-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.dataset.action;
        if (action === "settings") this._settingsModal.open();
        else if (action === "controls") this._controlsModal.open();
        else if (action === "exit") this._exitModal.open();
      });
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

    this._exitModal.querySelectorAll("[data-confirm]").forEach((btn) => {
      btn.addEventListener("press", () => {
        if (btn.dataset.confirm === "quit") this._quitToMenu();
        else this._exitModal.close();
      });
    });
  }

  disconnectedCallback() {
    if (this._unlock) {
      document.removeEventListener("pointerdown", this._unlock);
      document.removeEventListener("keydown", this._unlock);
    }
  }

  _tryPlayBgm() {
    const p = this._bgm.play();
    // Make sure it's a function
    if (p && typeof p.catch === "function") {
      p.catch(() => {
        this._unlock = () => {
          this._bgm.play().catch(() => {});
          document.removeEventListener("pointerdown", this._unlock);
          document.removeEventListener("keydown", this._unlock);
          this._unlock = null;
        };
        document.addEventListener("pointerdown", this._unlock, { once: true });
        document.addEventListener("keydown", this._unlock, { once: true });
      });
    }
  }
  _quitToMenu() {
    //this.background_music.default().pause();
    this._bgm.pause();
    const overlay = document.createElement("div");
    overlay.className = "hud-fade";
    document.body.appendChild(overlay);

    requestAnimationFrame(() => overlay.classList.add("active"));

    setTimeout(() => {
      window.location.href = "index.html";
    }, 700);
  }
}

customElements.define("game-hud", ToriGameHud);
