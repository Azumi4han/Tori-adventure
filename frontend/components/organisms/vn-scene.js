/**
 * Responsible for updating a scene
 */
class ToriVnScene extends HTMLElement {
  static get observedAttributes() {
    return ["background"];
  }

  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;
    this._update();
  }

  attributeChangedCallback() {
    if (!this._rendered) return;
    this._update();
  }

  _update() {
    const bg = this.getAttribute("background");
    if (bg) {
      this.style.backgroundImage = `url('assets/images/${bg}')`;
    } else {
      this.style.backgroundImage = "";
    }
  }
}

customElements.define("tori-vn-scene", ToriVnScene);
