class ToriMenuItem extends HTMLElement {
  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;
    const label = this.textContent.trim();
    this.innerHTML = `<button type="button">${label}</button>`;
    this.querySelector("button").addEventListener("click", () => {
      this.dispatchEvent(
        new CustomEvent("menu-select", {
          bubbles: true,
          detail: { action: this.getAttribute("action") },
        }),
      );
    });
  }
}

customElements.define("tori-menu-item", ToriMenuItem);
