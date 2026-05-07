class ToriLumiReaction extends HTMLElement {
  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;
    this.innerHTML = `<img class="lumi-flash" alt="" />`;
    this._img = this.querySelector(".lumi-flash");
    this._img.addEventListener("error", () => {
      if (this._img.src.includes("lumi_smile.PNG")) return;
      this._img.src = "assets/images/characters/lumi/lumi_smile.PNG";
    });
  }

  show(expression) {
    if (!this._img) return;
    this._img.src = `assets/images/characters/lumi/lumi_${expression}.PNG`;
    this.classList.remove("flashing");
    void this.offsetWidth;
    this.classList.add("flashing");
  }
}

customElements.define("tori-lumi-reaction", ToriLumiReaction);
