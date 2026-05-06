import "../atoms/button.js";
import "../molecules/menu-item.js";
import "../molecules/settings-panel.js";
import "../molecules/credits-panel.js";
import "../molecules/controls-panel.js";
import "../organisms/title-block.js";
import "../organisms/main-menu.js";
import "../organisms/modal.js";

const VOLUME_KEY = "tori.volume";
const MUTED_KEY = "tori.muted";
const DEFAULT_VOLUME = 0.5;
const STAMP_VOLUME_BOOST = 1.4;

class ToriWelcomePage extends HTMLElement {
  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;
    this.innerHTML = `
            <tori-title-block title="Tori Adventure" subtitle="A Scandinavian Sky Riddle"></tori-title-block>
            <tori-main-menu>
                <tori-menu-item action="start">Start</tori-menu-item>
                <tori-menu-item action="controls">Controls</tori-menu-item>
                <tori-menu-item action="credits">Credits</tori-menu-item>
                <tori-menu-item action="settings">Settings</tori-menu-item>
            </tori-main-menu>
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
    this._creditsModal = this.querySelector("#credits-modal");
    this._controlsModal = this.querySelector("#controls-modal");
    this._settingsModal = this.querySelector("#settings-modal");
    this._settingsPanel = this._settingsModal.querySelector(
      "tori-settings-panel",
    );

    // Keep things in localstorage since it doesn't require to work with global variables
    const savedVolume = parseFloat(localStorage.getItem(VOLUME_KEY));
    const volume = Number.isFinite(savedVolume) ? savedVolume : DEFAULT_VOLUME;
    const muted = localStorage.getItem(MUTED_KEY) === "true";

    this._bgm.volume = volume;
    this._bgm.muted = muted;
    this._settingsPanel.setAttribute("volume", String(volume));
    this._settingsPanel.setAttribute("muted", String(muted));

    this._bgm.play().catch(() => {
      const unlock = () => {
        this._bgm.play().catch(() => {});
        document.removeEventListener("pointerdown", unlock);
        document.removeEventListener("keydown", unlock);
      };
      document.addEventListener("pointerdown", unlock, { once: true });
      document.addEventListener("keydown", unlock, { once: true });
    });

    this.addEventListener("menu-select", (e) =>
      this._handleAction(e.detail.action),
    );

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
  }

  _handleAction(action) {
    if (action === "start") {
      this._runStartSequence();
    } else if (action === "controls") {
      this._controlsModal.open();
    } else if (action === "credits") {
      this._creditsModal.open();
    } else if (action === "settings") {
      this._settingsModal.open();
    }
  }

  async _runStartSequence() {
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
    window.location.href = "intro.html";
  }

  _sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

customElements.define("tori-welcome-page", ToriWelcomePage);
