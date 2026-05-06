const WORD_DELAY_MS = 75;

class ToriDialogBox extends HTMLElement {
  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;
    this.innerHTML = `<p class="text-line"><span class="text"></span><span class="arrow"></span></p>`;
    this._textEl = this.querySelector(".text");
    this._arrowEl = this.querySelector(".arrow");
    this._typing = false;
    this._fastForward = false;
  }

  clear() {
    if (!this._textEl) return;
    this._textEl.textContent = "";
    this._arrowEl.textContent = "";
    this._arrowEl.className = "arrow";
  }

  isTyping() {
    return this._typing;
  }

  finishTyping() {
    this._fastForward = true;
  }

  async typeLine(text, arrowType = "next") {
    this._typing = true;
    this._fastForward = false;
    this._arrowEl.textContent = "";
    this._arrowEl.className = "arrow";

    if (this._textEl.textContent.length > 0) {
      this._textEl.textContent += " ";
    }

    const tokens = text.match(/\S+\s*/g) || [];
    for (const token of tokens) {
      this._textEl.textContent += token;
      if (!this._fastForward) {
        await this._sleep(WORD_DELAY_MS);
      }
    }

    this._typing = false;
    this._fastForward = false;
    this._arrowEl.className = `arrow ${arrowType}`;
    this._arrowEl.textContent = arrowType === "page" ? "▼" : "▷";
  }

  _sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }
}

customElements.define("tori-dialog-box", ToriDialogBox);
