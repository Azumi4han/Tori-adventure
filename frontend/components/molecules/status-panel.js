import { t, onLangChange } from "../../js/i18n.js";

class ToriStatusPanel extends HTMLElement {
  static get observedAttributes() {
    return ["turn", "total-turns", "score", "fuel", "fuel-max", "location", "co2-consumed"];
  }

  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;
    this.innerHTML = `
      <div class="status-card">
        <div class="status-row">
          <span class="status-label label-turn"></span>
          <span class="status-value turn-value"></span>
        </div>
        <div class="status-row">
          <span class="status-label label-score"></span>
          <span class="status-value score-value"></span>
        </div>
        <div class="status-row">
          <span class="status-label label-co2"></span>
          <span class="status-value co2-value"></span>
        </div>
        <div class="status-row fuel-row">
          <span class="status-label label-fuel"></span>
          <span class="status-value fuel-value"></span>
          <div class="fuel-bar"><div class="fuel-bar-fill"></div></div>
        </div>
        <div class="status-row">
          <span class="status-label label-location"></span>
          <span class="status-value location-value"></span>
        </div>
      </div>
    `;
    this._applyText();
    this._sync();
    this._offLang = onLangChange(() => {
      this._applyText();
      this._sync();
    });
  }

  disconnectedCallback() {
    if (this._offLang) this._offLang();
  }

  _applyText() {
    this.querySelector(".label-turn").textContent = t("status_turn");
    this.querySelector(".label-score").textContent = t("status_score");
    this.querySelector(".label-co2").textContent = t("status_co2");
    this.querySelector(".label-fuel").textContent = t("status_fuel");
    this.querySelector(".label-location").textContent = t("status_location");
  }

  attributeChangedCallback() {
    this._sync();
  }

  _sync() {
    if (!this.isConnected) return;
    const co2 = parseFloat(this.getAttribute("co2-consumed") ?? "0");
    const co2El = this.querySelector(".co2-value");
    const turn = this.getAttribute("turn") ?? "1";
    const total = this.getAttribute("total-turns") ?? "10";
    const score = this.getAttribute("score") ?? "0";
    const fuel = parseFloat(this.getAttribute("fuel") ?? "10000");
    const fuelMax = parseFloat(this.getAttribute("fuel-max") ?? "10000");
    const location = this.getAttribute("location") ?? "Helsinki Vantaa";

    const turnEl = this.querySelector(".turn-value");
    const scoreEl = this.querySelector(".score-value");
    const fuelEl = this.querySelector(".fuel-value");
    const fuelFillEl = this.querySelector(".fuel-bar-fill");
    const locEl = this.querySelector(".location-value");
    if (!turnEl) return;

    co2El.textContent = `${Math.round(co2)} kg`;
    turnEl.textContent = `${turn} / ${total}`;
    scoreEl.textContent = `${score} ${t("status_pts")}`;
    fuelEl.textContent = `${Math.round(fuel)} / ${Math.round(fuelMax)} kg`;
    const pct = Math.max(0, Math.min(1, fuel / (fuelMax || 1))) * 100;
    fuelFillEl.style.width = `${pct}%`;
    locEl.textContent = location;
  }
}

customElements.define("tori-status-panel", ToriStatusPanel);
