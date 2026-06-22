import { t, onLangChange } from "../../js/i18n.js";

class ToriTitleBlock extends HTMLElement {
  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;
    const title = this.getAttribute("title") ?? "";
    this._subtitleKey = this.getAttribute("subtitle-key");
    this._subtitleFallback = this.getAttribute("subtitle") ?? "";
    this.innerHTML = `
            <h1>${title}</h1>
            <p class="subtitle"></p>
        `;
    this._subtitleEl = this.querySelector(".subtitle");
    this._applyText();
    this._offLang = onLangChange(() => this._applyText());
  }

  disconnectedCallback() {
    if (this._offLang) this._offLang();
  }

  _applyText() {
    this._subtitleEl.textContent = this._subtitleKey
      ? t(this._subtitleKey)
      : this._subtitleFallback;
  }
}

customElements.define("title-block", ToriTitleBlock);
