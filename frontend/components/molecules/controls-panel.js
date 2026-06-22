import { t, onLangChange } from "../../js/i18n.js";

class ToriControlsPanel extends HTMLElement {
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
      <section>
        <h3>${t("controls_dialogue")}</h3>
        <dl>
          <dt><kbd>${t("controls_click")}</kbd> <kbd>Space</kbd> <kbd>Enter</kbd> <kbd>→</kbd></dt>
          <dd>${t("controls_dialogue_desc")}</dd>
          <dt><kbd>Esc</kbd></dt>
          <dd>${t("controls_esc_desc")}</dd>
        </dl>
      </section>
      <section>
        <h3>${t("controls_map")}</h3>
        <dl>
          <dt><kbd>${t("controls_move_mouse")}</kbd></dt>
          <dd>${t("controls_move_mouse_desc")}</dd>
          <dt><kbd>${t("controls_click_marker")}</kbd></dt>
          <dd>${t("controls_click_marker_desc")}</dd>
        </dl>
      </section>
      <section>
        <h3>${t("controls_hud")}</h3>
        <dl>
          <dt><kbd>${t("controls_settings")}</kbd></dt>
          <dd>${t("controls_settings_desc")}</dd>
          <dt><kbd>${t("controls_exit")}</kbd></dt>
          <dd>${t("controls_exit_desc")}</dd>
        </dl>
      </section>
    `;
  }
}

customElements.define("controls-panel", ToriControlsPanel);
