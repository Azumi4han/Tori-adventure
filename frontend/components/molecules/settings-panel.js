import { t, getLang, setLang, SUPPORTED_LANGS, onLangChange } from "../../js/i18n.js";

class ToriSettingsPanel extends HTMLElement {
  static get observedAttributes() {
    return ["volume", "muted", "difficulty"];
  }

  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;
    this.innerHTML = `
            <label>
                <span class="i18n-volume"></span>
                <input type="range" class="vol" min="0" max="100">
                <span class="value"></span>
            </label>
            <label>
                <span class="i18n-mute"></span>
                <input type="checkbox" class="mute">
            </label>
            <label>
                <span class="i18n-language"></span>
                <select class="language">
                    ${SUPPORTED_LANGS.map((l) => `<option value="${l.code}">${l.label}</option>`).join("")}
                </select>
            </label>
            <label>
                <span class="i18n-difficulty"></span>
                <select class="difficulty">
                    <option value="easy"></option>
                    <option value="normal"></option>
                    <option value="hard"></option>
                </select>
            </label>
            <p class="note"></p>
        `;
    this._vol = this.querySelector(".vol");
    this._val = this.querySelector(".value");
    this._mute = this.querySelector(".mute");
    this._language = this.querySelector(".language");
    this._difficulty = this.querySelector(".difficulty");
    this._applyText();
    this._language.value = getLang();
    this._sync();

    this._vol.addEventListener("input", () => {
      const value = parseInt(this._vol.value, 10);
      this._val.textContent = `${value}%`;
      this.dispatchEvent(
        new CustomEvent("volume-change", {
          bubbles: true,
          detail: { volume: value / 100 },
        }),
      );
    });

    this._mute.addEventListener("change", () => {
      this.dispatchEvent(
        new CustomEvent("mute-change", {
          bubbles: true,
          detail: { muted: this._mute.checked },
        }),
      );
    });

    this._language.addEventListener("change", () => {
      setLang(this._language.value);
    });

    this._difficulty.addEventListener("change", () => {
      this.dispatchEvent(
        new CustomEvent("difficulty-change", {
          bubbles: true,
          detail: { difficulty: this._difficulty.value },
        }),
      );
    });

    this._offLang = onLangChange(() => {
      this._applyText();
      this._language.value = getLang();
    });
  }

  disconnectedCallback() {
    if (this._offLang) this._offLang();
  }

  _applyText() {
    this.querySelector(".i18n-volume").textContent = t("settings_volume");
    this.querySelector(".i18n-mute").textContent = t("settings_mute");
    this.querySelector(".i18n-language").textContent = t("settings_language");
    this.querySelector(".i18n-difficulty").textContent = t("settings_difficulty");
    this.querySelector(".difficulty option[value='easy']").textContent = t("settings_diff_easy");
    this.querySelector(".difficulty option[value='normal']").textContent = t("settings_diff_normal");
    this.querySelector(".difficulty option[value='hard']").textContent = t("settings_diff_hard");
    this.querySelector(".note").textContent = t("settings_diff_note");
  }

  attributeChangedCallback() {
    this._sync();
  }

  _sync() {
    if (!this._vol) return;
    const volume = parseFloat(this.getAttribute("volume") ?? "0.5");
    const muted = this.getAttribute("muted") === "true";
    const difficulty = this.getAttribute("difficulty") ?? "normal";
    const percent = Math.round(volume * 100);
    this._vol.value = percent;
    this._val.textContent = `${percent}%`;
    this._mute.checked = muted;
    this._difficulty.value = difficulty;
  }
}

customElements.define("settings-panel", ToriSettingsPanel);
