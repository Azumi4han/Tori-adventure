import "../atoms/button.js";
// https://jsfiddle.net/kumarmuthaliar/GG9Sa/1/ 

/**
 * Floating modal currently used only in settings and credits
 */
class GameModal extends HTMLElement {
  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;

    const title = this.getAttribute("title") ?? "";

    const body = document.createElement("div");
    body.className = "body";
    while (this.firstChild) {
      body.appendChild(this.firstChild);
    }

    const card = document.createElement("div");
    card.className = "card";
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-modal", "true");

    const titleEl = document.createElement("h2");
    titleEl.className = "title";
    titleEl.textContent = title;

    const actions = document.createElement("div");
    actions.className = "actions";

    const closeButton = document.createElement("tori-button");
    closeButton.className = "close";
    closeButton.textContent = "Close";
    actions.appendChild(closeButton);

    card.appendChild(titleEl);
    card.appendChild(body);
    card.appendChild(actions);

    this.appendChild(card);

    closeButton.addEventListener("press", () => this.close());
    this.addEventListener("click", (e) => {
      if (!e.target.closest(".card")) this.close();
    });
    this._onKey = (e) => {
      if (e.key === "Escape" && this.hasAttribute("open")) this.close();
    };
    document.addEventListener("keydown", this._onKey);
  }

  disconnectedCallback() {
    document.removeEventListener("keydown", this._onKey);
  }

  open() {
    this.setAttribute("open", "");
  }
  close() {
    this.removeAttribute("open");
  }
}

customElements.define("game-modal", GameModal);
