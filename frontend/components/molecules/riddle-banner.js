import { t, onLangChange } from "../../js/i18n.js";

class ToriRiddleBanner extends HTMLElement {
  static get observedAttributes() {
    return ["text", "label"];
  }

  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;
    this.innerHTML = `
      <div class="riddle-card">
        <span class="riddle-label"></span>
        <p class="riddle-text"></p>
        <div class="riddle-timer-track"><div class="riddle-timer-fill"></div></div>
      </div>
    `;
    this._labelEl = this.querySelector(".riddle-label");
    this._textEl = this.querySelector(".riddle-text");
    this._timerFill = this.querySelector(".riddle-timer-fill");
    this._timerTrack = this.querySelector(".riddle-timer-track");
    this._sync();
    this._offLang = onLangChange(() => this._sync());
  }

  disconnectedCallback() {
    if (this._offLang) this._offLang();
  }

  attributeChangedCallback() {
    this._sync();
  }

  _sync() {
    if (!this._textEl) return;
    this._labelEl.textContent = this.getAttribute("label") ?? t("riddle_label");
    this._textEl.textContent =
      this.getAttribute("text") ?? t("riddle_placeholder");
  }

  startTimer(seconds) {
    this.stopTimer();
    this._timerTrack.classList.add("active");
    this._timerStart = performance.now();
    this._timerDuration = seconds * 1000;
    const tick = () => {
      const elapsed = performance.now() - this._timerStart;
      const remaining = Math.max(0, this._timerDuration - elapsed);
      const pct = (remaining / this._timerDuration) * 100;
      this._timerFill.style.width = `${pct}%`;
      this._timerFill.classList.toggle("low", remaining < 4000);
      if (remaining <= 0) {
        this._rafId = null;
        this._timerTrack.classList.remove("active");
        this.dispatchEvent(
          new CustomEvent("timer-expired", { bubbles: true }),
        );
        return;
      }
      // Why we should use https://www.w3schools.com/Jsref/met_win_requestanimationframe.asp
      this._rafId = requestAnimationFrame(tick);
    };
    this._rafId = requestAnimationFrame(tick);
  }

  stopTimer() {
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    if (this._timerTrack) this._timerTrack.classList.remove("active");
    if (this._timerFill) {
      this._timerFill.style.width = "100%";
      this._timerFill.classList.remove("low");
    }
  }
}

customElements.define("tori-riddle-banner", ToriRiddleBanner);
