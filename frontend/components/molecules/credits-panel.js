class CreditsPanel extends HTMLElement {
  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;
    this.innerHTML = `
            <p><strong>Tori Adventure</strong></p>
            <p>A visual novel like game + airport riddle game built using earlier terminal version of airport riddle game.</p>
            <p><strong>Team:</strong></p>
            <ul>
                <li>Art &amp; design &amp; music - <a href="https://github.com/AzumiChan">AzumiChan</a></li>
                <li>Frontend - <a href="https://github.com/Erik-koi">Erik-koi</a> &amp; <a href="https://github.com/AzumiChan">AzumiChan</a></li>
                <li>Backend - <a href="https://github.com/mhenriksson">Mhenriksson</a></li>
            </ul>
            <div class="developers">
                <img src="assets/images/characters/lumi/lumi_smug.PNG" width=50 />
                <img src="assets/images/characters/tori/tori_default.png" width=50 />
                <img src="assets/images/characters/merchant/merchant_default.PNG" width=50 />
            </div>
        `;
  }
}

customElements.define("credits-panel", CreditsPanel);
