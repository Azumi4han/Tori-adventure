class ToriCharacterSprite extends HTMLElement {
  static get observedAttributes() {
    return ["character", "expression"];
  }

  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;
    this.innerHTML = `
      <img class="layer-a" alt="">
      <img class="layer-b" alt="">
    `;
    this._a = this.querySelector(".layer-a");
    this._b = this.querySelector(".layer-b");
    this._a.style.opacity = "0";
    this._b.style.opacity = "0";
    this._active = this._a;

    if (this.hasAttribute("character") && this.hasAttribute("expression")) {
      this._swap();
    }
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (!this._a || oldVal === newVal || this._batching) return;
    this._swap();
  }

  setSprite(character, expression) {
    this._batching = true;
    this.setAttribute("character", character);
    this.setAttribute("expression", expression);
    this._batching = false;
    this._swap();
  }

  _swap() {
    const character = this.getAttribute("character") || "tori";
    const expression = this.getAttribute("expression") || "default";
    const src = this._buildSrc(character, expression);

    const next = this._active === this._a ? this._b : this._a;
    next.src = src;
    next.style.opacity = "1";
    this._active.style.opacity = "0";
    this._active = next;
  }

  _buildSrc(character, expression) {
    return `assets/images/characters/${character}/${character}_${expression}.PNG`;
  }
}

customElements.define("tori-character-sprite", ToriCharacterSprite);
