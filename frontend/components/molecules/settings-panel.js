class ToriSettingsPanel extends HTMLElement {
  static get observedAttributes() {
    return ["volume", "muted", "difficulty"];
  }

  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;
    this.innerHTML = `
            <label>
                <span>Music volume</span>
                <input type="range" class="vol" min="0" max="100">
                <span class="value"></span>
            </label>
            <label>
                <span>Mute music</span>
                <input type="checkbox" class="mute">
            </label>
            <label>
                <span>Difficulty</span>
                <select class="difficulty">
                    <option value="easy">Easy &middot; 5 riddles</option>
                    <option value="normal">Normal &middot; 10 riddles</option>
                    <option value="hard">Hard &middot; 20 riddles</option>
                </select>
            </label>
            <p class="note">Difficulty applies to your next New Game.</p>
        `;
    this._vol = this.querySelector(".vol");
    this._val = this.querySelector(".value");
    this._mute = this.querySelector(".mute");
    this._difficulty = this.querySelector(".difficulty");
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

    this._difficulty.addEventListener("change", () => {
      this.dispatchEvent(
        new CustomEvent("difficulty-change", {
          bubbles: true,
          detail: { difficulty: this._difficulty.value },
        }),
      );
    });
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

customElements.define("tori-settings-panel", ToriSettingsPanel);
