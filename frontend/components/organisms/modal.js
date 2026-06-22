import "../atoms/button.js";
import { t, onLangChange } from "../../js/i18n.js";

class GameModal extends HTMLElement {
  static get observedAttributes() {
    return ["title-key", "title"];
  }

  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;

    const body = document.createElement("div");
    body.className = "body";
    while (this.firstChild) {
      body.appendChild(this.firstChild);
    }

    const card = document.createElement("div");
    card.className = "card";
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-modal", "true");

    this._titleEl = document.createElement("h2");
    this._titleEl.className = "title";

    const actions = document.createElement("div");
    actions.className = "actions";

    this._closeButton = document.createElement("tori-button");
    this._closeButton.className = "close";
    actions.appendChild(this._closeButton);

    card.appendChild(this._titleEl);
    card.appendChild(body);
    card.appendChild(actions);

    this.appendChild(card);
    this._applyText();

    this._closeButton.addEventListener("press", () => this.close());
    this.addEventListener("click", (e) => {
      if (!e.target.closest(".card")) this.close();
    });
    this._onKey = (e) => {
      if (e.key === "Escape" && this.hasAttribute("open")) this.close();
    };
    document.addEventListener("keydown", this._onKey);
    this._offLang = onLangChange(() => this._applyText());
  }

  disconnectedCallback() {
    document.removeEventListener("keydown", this._onKey);
    if (this._offLang) this._offLang();
  }

  attributeChangedCallback() {
    this._applyText();
  }

  _applyText() {
    if (!this._titleEl) return;
    const key = this.getAttribute("title-key");
    this._titleEl.textContent = key ? t(key) : this.getAttribute("title") ?? "";
    const inner = this._closeButton.querySelector("button");
    if (inner) inner.textContent = t("modal_close");
    else this._closeButton.textContent = t("modal_close");
  }

  open() {
    this.setAttribute("open", "");
  }
  close() {
    this.removeAttribute("open");
  }
}

customElements.define("game-modal", GameModal);
