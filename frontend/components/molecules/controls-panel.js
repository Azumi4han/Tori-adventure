class ToriControlsPanel extends HTMLElement {
  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;
    this.innerHTML = `
      <section>
        <h3>Dialogue</h3>
        <dl>
          <dt><kbd>Click</kbd> <kbd>Space</kbd> <kbd>Enter</kbd> <kbd>→</kbd></dt>
          <dd>Advance dialogue. While text is typing, fast-forward to the end of the line.</dd>
          <dt><kbd>Esc</kbd></dt>
          <dd>Skip the entire intro and jump straight to the map.</dd>
        </dl>
      </section>
      <section>
        <h3>Map</h3>
        <dl>
          <dt><kbd>Move mouse</kbd></dt>
          <dd>Tilt and rotate the Scandinavian map.</dd>
          <dt><kbd>Click marker</kbd></dt>
          <dd>Pick an airport.</dd>
        </dl>
      </section>
      <section>
        <h3>Game HUD</h3>
        <dl>
          <dt><kbd>Settings</kbd></dt>
          <dd>Adjust music volume or mute.</dd>
          <dt><kbd>Exit</kbd></dt>
          <dd>Quit the current run and return to the main menu.</dd>
        </dl>
      </section>
    `;
  }
}

customElements.define("tori-controls-panel", ToriControlsPanel);
