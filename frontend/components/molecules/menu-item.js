import { t, onLangChange } from "../../js/i18n.js";

class ToriMenuItem extends HTMLElement {
  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;
    this._key = this.getAttribute("key");
    const fallback = this.textContent.trim();
    this.innerHTML = `<button type="button"></button>`;
    this._btn = this.querySelector("button");
    this._fallback = fallback;
    this._applyText();
    this._btn.addEventListener("click", () => {
      this.dispatchEvent(
        new CustomEvent("menu-select", {
          bubbles: true,
          detail: { action: this.getAttribute("action") },
        }),
      );
    });
    this._offLang = onLangChange(() => this._applyText());
  }

  disconnectedCallback() {
    if (this._offLang) this._offLang();
  }

  _applyText() {
    this._btn.textContent = this._key ? t(this._key) : this._fallback;
  }
}

customElements.define("menu-item", ToriMenuItem);
