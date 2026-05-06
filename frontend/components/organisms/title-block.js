
/**
 * Shows Title and subtitle
 */
class ToriTitleBlock extends HTMLElement {
  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;
    const title = this.getAttribute("title") ?? "";
    const subtitle = this.getAttribute("subtitle") ?? "";
    this.innerHTML = `
            <h1>${title}</h1>
            <p>${subtitle}</p>
        `;
  }
}

customElements.define("tori-title-block", ToriTitleBlock);
