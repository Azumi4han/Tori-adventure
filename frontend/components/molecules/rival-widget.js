class ToriRivalWidget extends HTMLElement {
  static get observedAttributes() {
    return ["you-score", "rival-score", "you-name", "rival-name"];
  }

  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;
    this.innerHTML = `
      <div class="rival-card">
        <div class="rival-row">
          <span class="rival-side you-side">
            <span class="rival-name you-name"></span>
            <span class="rival-score you-score"></span>
          </span>
          <span class="rival-vs">vs</span>
          <span class="rival-side them-side">
            <span class="rival-name them-name"></span>
            <span class="rival-score them-score"></span>
          </span>
        </div>
        <div class="rival-bar">
          <div class="rival-bar-you"></div>
          <div class="rival-bar-them"></div>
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
    const youName =
      this.getAttribute("you-name") ||
      localStorage.getItem("tori.username") ||
      "You";
    const rivalName = this.getAttribute("rival-name") ?? "Lumi";
    const youScore = parseInt(this.getAttribute("you-score") ?? "0", 10);
    const rivalScore = parseInt(this.getAttribute("rival-score") ?? "0", 10);

    this.querySelector(".you-name").textContent = youName;
    this.querySelector(".them-name").textContent = rivalName;

    if (this._lastYouScore !== undefined && youScore !== this._lastYouScore) {
      this._flash(".you-score", youScore > this._lastYouScore ? "up" : "down");
    }
    if (
      this._lastRivalScore !== undefined &&
      rivalScore > this._lastRivalScore
    ) {
      this._flash(".them-score", "down");
    }

    this.querySelector(".you-score").textContent = String(youScore);
    this.querySelector(".them-score").textContent = String(rivalScore);
    this._lastYouScore = youScore;
    this._lastRivalScore = rivalScore;

    const total = Math.max(youScore + rivalScore, 1);
    const youPct = (youScore / total) * 100;
    this.querySelector(".rival-bar-you").style.width = `${youPct}%`;
    this.querySelector(".rival-bar-them").style.width = `${100 - youPct}%`;
  }

  _flash(selector, direction) {
    const el = this.querySelector(selector);
    if (!el) return;
    el.classList.remove("flash-up", "flash-down");
    void el.offsetWidth;
    el.classList.add(direction === "up" ? "flash-up" : "flash-down");
  }
}

customElements.define("tori-rival-widget", ToriRivalWidget);
