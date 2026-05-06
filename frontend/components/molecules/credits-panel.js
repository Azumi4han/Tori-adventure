class ToriCreditsPanel extends HTMLElement {
  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;
    this.innerHTML = `
            <p><strong>Tori Adventure</strong></p>
            <p>A visual novel like game + airport riddle game built using earlier terminal version of airport riddle game.</p>
            <p><strong>Team:</strong></p>
            <ul>
                <li>Art &amp; design &amp; music &mdash; <a href="https://github.com/AzumiChan">AzumiChan</a></li>
                <li>Frontend &mdash; <a href="https://github.com/Erik-koi">Erik-koi</a></li>
                <li>Backend &mdash; <a href="https://github.com/mhenriksson">Mhenriksson</a></li>
            </ul>
        `;
  }
}

customElements.define("tori-credits-panel", ToriCreditsPanel);
