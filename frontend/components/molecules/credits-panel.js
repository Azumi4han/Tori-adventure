import { t, onLangChange } from "../../js/i18n.js";

class CreditsPanel extends HTMLElement {
  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;
    this._render();
    this._offLang = onLangChange(() => this._render());
  }

  disconnectedCallback() {
    if (this._offLang) this._offLang();
  }

  _render() {
    this.innerHTML = `
            <p><strong>Tori Adventure</strong></p>
            <p>${t("credits_desc")}</p>
            <p><strong>${t("credits_team")}</strong></p>
            <ul>
                <li>${t("credits_role_art")} - <a href="https://github.com/AzumiChan">AzumiChan</a></li>
                <li>${t("credits_role_frontend")} - <a href="https://github.com/Erik-koi">Erik-koi</a> &amp; <a href="https://github.com/AzumiChan">AzumiChan</a></li>
                <li>${t("credits_role_backend")} - <a href="https://github.com/mhenriksson">Mhenriksson</a></li>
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
