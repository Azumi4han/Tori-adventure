class ToriRiddleBanner extends HTMLElement {
  static get observedAttributes() {
    return ["text", "label"];
  }

  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;
    this.innerHTML = `
      <div class="riddle-card">
        <span class="riddle-label"></span>
        <p class="riddle-text"></p>
      </div>
    `;
    this._labelEl = this.querySelector(".riddle-label");
    this._textEl = this.querySelector(".riddle-text");
    this._sync();
  }

  attributeChangedCallback() {
    this._sync();
  }

  _sync() {
    if (!this._textEl) return;
    this._labelEl.textContent = this.getAttribute("label") ?? "Riddle";
    this._textEl.textContent =
      this.getAttribute("text") ??
      "The riddle for this round will appear here.";
  }
}

customElements.define("tori-riddle-banner", ToriRiddleBanner);
