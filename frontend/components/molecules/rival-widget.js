import { t, onLangChange } from "../../js/i18n.js";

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
          <span class="rival-vs"></span>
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
    this._offLang = onLangChange(() => this._sync());
  }

  disconnectedCallback() {
    if (this._offLang) this._offLang();
  }

  attributeChangedCallback() {
    this._sync();
  }

  _sync() {
    if (!this._rendered) return;
    this.querySelector(".rival-vs").textContent = t("rival_vs");
    const youName = this.getAttribute("you-name") || t("rival_you");
    const rivalName = this.getAttribute("rival-name") || t("char_lumi");
    const youScore = parseInt(this.getAttribute("you-score") ?? "0", 10);
    const rivalScore = parseInt(this.getAttribute("rival-score") ?? "0", 10);

    this.querySelector(".you-name").textContent = youName;
    this.querySelector(".them-name").textContent = rivalName;
    this.querySelector(".you-score").textContent = String(youScore);
    this.querySelector(".them-score").textContent = String(rivalScore);

    const total = Math.abs(youScore) + Math.abs(rivalScore);
    if (total === 0) {
      // Both zero — split evenly
      this.querySelector(".rival-bar-you").style.width = "50%";
      this.querySelector(".rival-bar-them").style.width = "50%";
    } else {
      const min = Math.min(youScore, rivalScore);
      const offset = min < 0 ? -min : 0; // shift both up if negatives exist
      const youAdj = youScore + offset;
      const rivalAdj = rivalScore + offset;
      const adjTotal = youAdj + rivalAdj;
      const youPct = (youAdj / adjTotal) * 100;
      this.querySelector(".rival-bar-you").style.width = `${youPct}%`;
      this.querySelector(".rival-bar-them").style.width = `${100 - youPct}%`;
    }
  }
}

customElements.define("tori-rival-widget", ToriRivalWidget);
