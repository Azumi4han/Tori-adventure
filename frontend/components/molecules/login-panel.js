class ToriLoginPanel extends HTMLElement {
  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;
    this.innerHTML = `
      <p class="login-prompt">Enter your pilot callsign to start.</p>
      <form class="login-form">
        <input type="text" name="username" required minlength="2" maxlength="64" autocomplete="off" placeholder="callsign" />
        <button type="submit" class="login-submit">Sign in</button>
      </form>
      <p class="login-error"></p>
    `;
    this._form = this.querySelector(".login-form");
    this._input = this.querySelector("input[name='username']");
    this._error = this.querySelector(".login-error");
    this._submit = this.querySelector(".login-submit");

    this._form.addEventListener("submit", (e) => {
      e.preventDefault();
      const username = this._input.value.trim();
      if (!username) return;
      this.setBusy(true);
      this.dispatchEvent(
        new CustomEvent("login-submit", {
          bubbles: true,
          detail: { username },
        }),
      );
    });
  }

  focus() {
    this._input?.focus();
  }

  setError(msg) {
    if (this._error) this._error.textContent = msg || "";
    this.setBusy(false);
  }

  setBusy(busy) {
    if (!this._submit) return;
    this._submit.disabled = !!busy;
    this._submit.textContent = busy ? "Signing in…" : "Sign in";
  }
}

customElements.define("tori-login-panel", ToriLoginPanel);
