class ToriLoginPanel extends HTMLElement {
  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;
    this.innerHTML = `
      <p class="login-prompt">Enter your callsign and a passphrase to start. New pilots: pick anything you'll remember.</p>
      <form class="login-form">
        <input type="text" name="username" required minlength="2" maxlength="64" autocomplete="off" placeholder="callsign" />
        <input type="password" name="password" required minlength="2" maxlength="64" autocomplete="off" placeholder="passphrase" />
        <button type="submit" class="login-submit">Sign in</button>
      </form>
      <p class="login-error"></p>
    `;
    this._form = this.querySelector(".login-form");
    this._input = this.querySelector("input[name='username']");
    this._password = this.querySelector("input[name='password']");
    this._error = this.querySelector(".login-error");
    this._submit = this.querySelector(".login-submit");

    this._form.addEventListener("submit", (e) => {
      e.preventDefault();
      const username = this._input.value.trim();
      const password = this._password.value;
      if (!username || !password) return;
      this.setBusy(true);
      this.dispatchEvent(
        new CustomEvent("login-submit", {
          bubbles: true,
          detail: { username, password },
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
