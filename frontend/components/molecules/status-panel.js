class ToriStatusPanel extends HTMLElement {
  static get observedAttributes() {
    return ["turn", "total-turns", "score", "fuel", "fuel-max", "location"];
  }

  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;
    this.innerHTML = `
      <div class="status-card">
        <div class="status-row">
          <span class="status-label">Turn</span>
          <span class="status-value turn-value"></span>
        </div>
        <div class="status-row">
          <span class="status-label">Score</span>
          <span class="status-value score-value"></span>
        </div>
        <div class="status-row fuel-row">
          <span class="status-label">Fuel</span>
          <span class="status-value fuel-value"></span>
          <div class="fuel-bar"><div class="fuel-bar-fill"></div></div>
        </div>
        <div class="status-row">
          <span class="status-label">Location</span>
          <span class="status-value location-value"></span>
        </div>
      </div>
    `;
    this._sync();
  }

  attributeChangedCallback() {
    this._sync();
  }

  _sync() {
    if (!this.isConnected) return;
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

    turnEl.textContent = `${turn} / ${total}`;
    scoreEl.textContent = `${score} pts`;
    fuelEl.textContent = `${Math.round(fuel)} / ${Math.round(fuelMax)} kg`;
    const pct = Math.max(0, Math.min(1, fuel / (fuelMax || 1))) * 100;
    fuelFillEl.style.width = `${pct}%`;
    locEl.textContent = location;
  }
}

customElements.define("tori-status-panel", ToriStatusPanel);
