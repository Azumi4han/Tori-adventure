class ToriSettingsPanel extends HTMLElement {
  static get observedAttributes() {
    return ["volume", "muted"];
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
            <p class="note">Language and text speed will be added later.</p>
        `;
    this._vol = this.querySelector(".vol");
    this._val = this.querySelector(".value");
    this._mute = this.querySelector(".mute");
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
  }

  attributeChangedCallback() {
    this._sync();
  }

  _sync() {
    if (!this._vol) return;
    const volume = parseFloat(this.getAttribute("volume") ?? "0.5");
    const muted = this.getAttribute("muted") === "true";
    const percent = Math.round(volume * 100);
    this._vol.value = percent;
    this._val.textContent = `${percent}%`;
    this._mute.checked = muted;
  }
}

customElements.define("tori-settings-panel", ToriSettingsPanel);
