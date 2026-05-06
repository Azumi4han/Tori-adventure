import "../molecules/character-sprite.js";
import "../organisms/vn-scene.js";

const HINT_TURN_COST = 1;

class ToriShopPage extends HTMLElement {
  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;
    this.innerHTML = `
      <tori-vn-scene background="tori.jpg">
        <tori-character-sprite character="merchant" expression="default" position="right"></tori-character-sprite>
        <div class="tori-scene-dim visible"></div>
      </tori-vn-scene>
      <section class="tori-shop-card">
        <h2 class="tori-shop-title">Helsinki Tori &mdash; Merchant's Stand</h2>
        <p class="tori-shop-pitch">
          Welcome, pilot. Stuck on a riddle, are we?
          For a single turn, I'll hand you the answer to the one in your pocket.
        </p>
        <dl class="tori-shop-stats">
          <div class="tori-shop-stat">
            <dt>Cost</dt>
            <dd>${HINT_TURN_COST} turn${HINT_TURN_COST === 1 ? "" : "s"} <span class="tori-shop-sub">(you'll skip the next round)</span></dd>
          </div>
          <div class="tori-shop-stat">
            <dt>You get</dt>
            <dd>The correct airport for the active riddle</dd>
          </div>
        </dl>
        <p class="tori-shop-feedback"></p>
        <div class="tori-shop-actions">
          <button type="button" class="tori-shop-btn primary" data-action="buy">Purchase hint</button>
          <button type="button" class="tori-shop-btn" data-action="back">Maybe later</button>
        </div>
      </section>
      <audio class="tori-shop-bgm" src="assets/sounds/merchant.mp3" loop preload="auto"></audio>
    `;

    this._card = this.querySelector(".tori-shop-card");
    this._feedback = this.querySelector(".tori-shop-feedback");
    this._buyBtn = this.querySelector("[data-action='buy']");
    this._backBtn = this.querySelector("[data-action='back']");
    this._bgm = this.querySelector(".tori-shop-bgm");
    this._bgm.volume = 0.45;

    this._tryPlayBgm();

    this._buyBtn.addEventListener("click", () => this._purchase());
    this._backBtn.addEventListener("click", () => this._toMap());
  }

  disconnectedCallback() {
    if (this._unlock) {
      document.removeEventListener("click", this._unlock);
      document.removeEventListener("keydown", this._unlock);
    }
  }

  _tryPlayBgm() {
    const p = this._bgm.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {
        this._unlock = () => {
          this._bgm.play().catch(() => {});
          document.removeEventListener("click", this._unlock);
          document.removeEventListener("keydown", this._unlock);
          this._unlock = null;
        };
        document.addEventListener("click", this._unlock, { once: true });
        document.addEventListener("keydown", this._unlock, { once: true });
      });
    }
  }

  async _purchase() {
    if (this._busy) return;
    this._busy = true;
    this._buyBtn.disabled = true;
    this._backBtn.disabled = true;
    this._feedback.textContent = "The merchant whispers the answer to you…";
    this._feedback.classList.add("visible");
    await this._sleep(1400);
    this._toMap();
  }

  _toMap() {
    if (this._leaving) return;
    this._leaving = true;
    this._bgm.pause();
    document.body.style.transition = "opacity 0.6s ease";
    document.body.style.opacity = "0";
    setTimeout(() => {
      window.location.href = "map.html";
    }, 600);
  }

  _sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }
}

customElements.define("tori-shop-page", ToriShopPage);
