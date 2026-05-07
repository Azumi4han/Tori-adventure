import "../molecules/character-sprite.js";
import "../molecules/dialog-box.js";
import "../organisms/vn-scene.js";
import { api, STORAGE } from "../../js/api.js";

const HINT_TURN_COST = 1;
const FIRST_VISIT_KEY = "tori.merchant_met";
const LUMI_CHANCE = 0.5;

const BASE_INTRO_PAGES = [
  {
    cast: [
      { character: "tori", expression: "happy", position: "left" },
      { character: "merchant", expression: "default", position: "right" },
    ],
    speaker: "tori",
    lines: [
      "Hey, old friend! Brought a new pilot to your stand.",
    ],
  },
  {
    cast: [
      { character: "tori", expression: "happy", position: "left" },
      { character: "merchant", expression: "default", position: "right" },
    ],
    speaker: "merchant",
    lines: [
      "Tori, my dear. Always a pleasure.",
      "So… need a whisper for the riddle, is it?",
    ],
  },
];

const LUMI_INTERRUPT = {
  cast: [
    { character: "tori", expression: "default", position: "left" },
    { character: "lumi", expression: "smug", position: "right" },
  ],
  speaker: "lumi",
  lines: [
    "Hmph! Buying hints already?",
    "Pathetic, pilot. Truly.",
  ],
};

const CLOSING_PAGE = {
  character: "tori",
  expression: "happy",
  lines: [
    "Don't mind her. Trust the merchant. He's the best in the trade.",
  ],
};

// Idk I found it funny to have 50% chance to meet lumi at tori
function buildIntroPages() {
  const pages = [...BASE_INTRO_PAGES];
  if (Math.random() < LUMI_CHANCE) pages.push(LUMI_INTERRUPT);
  pages.push(CLOSING_PAGE);
  return pages;
}

function normalizePage(page) {
  if (page.cast) return page;
  return {
    cast: [
      {
        character: page.character,
        expression: page.expression,
        position: "right",
      },
    ],
    speaker: page.character,
    lines: page.lines,
  };
}

class ToriShopPage extends HTMLElement {
  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;
    this.innerHTML = `
      <tori-vn-scene background="tori.jpg">
        <tori-character-sprite class="slot-left inactive" position="left"></tori-character-sprite>
        <tori-character-sprite class="slot-right inactive" position="right"></tori-character-sprite>
        <div class="tori-scene-dim visible"></div>
        <tori-dialog-box></tori-dialog-box>
      </tori-vn-scene>
      <section class="tori-shop-card hidden">
        <h2 class="tori-shop-title">Helsinki Tori - Merchant's Stand</h2>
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

    this._scene = this.querySelector("tori-vn-scene");
    this._spriteLeft = this.querySelector(".slot-left");
    this._spriteRight = this.querySelector(".slot-right");
    this._dialog = this.querySelector("tori-dialog-box");
    this._card = this.querySelector(".tori-shop-card");
    this._feedback = this.querySelector(".tori-shop-feedback");
    this._buyBtn = this.querySelector("[data-action='buy']");
    this._backBtn = this.querySelector("[data-action='back']");
    this._bgm = this.querySelector(".tori-shop-bgm");
    this._bgm.volume = 0.45;

    this._tryPlayBgm();
    this._buyBtn.addEventListener("click", () => this._purchase());
    this._backBtn.addEventListener("click", () => this._toMap());

    const firstVisit = !localStorage.getItem(FIRST_VISIT_KEY);
    if (firstVisit) {
      this._scene.addEventListener("click", () => this._next());
      this._onKey = (e) => {
        if (!this._inIntro) return;
        if (e.key === " " || e.key === "Enter" || e.key === "ArrowRight") {
          e.preventDefault();
          this._next();
        }
      };
      document.addEventListener("keydown", this._onKey);
      this._runIntro();
    } else {
      this._showShopOnly();
    }
  }

  disconnectedCallback() {
    if (this._onKey) document.removeEventListener("keydown", this._onKey);
    if (this._unlock) {
      document.removeEventListener("click", this._unlock);
      document.removeEventListener("keydown", this._unlock);
    }
  }

  _showShopOnly() {
    this._spriteRight.setSprite("merchant", "default");
    this._spriteRight.classList.remove("inactive", "duo", "muted");
    this._card.classList.remove("hidden");
  }

  async _runIntro() {
    this._inIntro = true;
    this._pages = buildIntroPages();
    this._pageIdx = 0;
    this._lineIdx = 0;
    this._transitioning = true;

    this._applyPage(this._pages[0]);
    await this._sleep(450);
    this._dialog.classList.add("visible");
    await this._sleep(200);
    await this._dialog.typeLine(
      this._pages[0].lines[0],
      this._arrowFor(0, 0),
    );
    this._transitioning = false;
  }

  _applyPage(rawPage) {
    const page = normalizePage(rawPage);
    const isDuo = page.cast.length > 1;
    const left = page.cast.find((c) => c.position === "left");
    const right = page.cast.find((c) => c.position === "right");
    this._applySlot(this._spriteLeft, left, page.speaker, isDuo);
    this._applySlot(this._spriteRight, right, page.speaker, isDuo);
  }

  _applySlot(sprite, cast, speaker, isDuo) {
    if (!cast) {
      sprite.classList.add("inactive");
      return;
    }
    sprite.classList.remove("inactive");
    sprite.classList.toggle("duo", isDuo);
    sprite.classList.toggle("muted", isDuo && cast.character !== speaker);
    sprite.setSprite(cast.character, cast.expression);
  }

  _arrowFor(pageIdx, lineIdx) {
    return lineIdx === this._pages[pageIdx].lines.length - 1 ? "page" : "next";
  }

  async _next() {
    if (!this._inIntro) return;
    if (this._dialog.isTyping()) {
      this._dialog.finishTyping();
      return;
    }
    if (this._transitioning) return;
    this._transitioning = true;

    const page = this._pages[this._pageIdx];
    const atEnd = this._lineIdx >= page.lines.length - 1;

    if (!atEnd) {
      this._lineIdx++;
      await this._dialog.typeLine(
        page.lines[this._lineIdx],
        this._arrowFor(this._pageIdx, this._lineIdx),
      );
      this._transitioning = false;
      return;
    }

    this._dialog.classList.remove("visible");
    await this._sleep(450);

    this._pageIdx++;
    if (this._pageIdx >= this._pages.length) {
      this._endIntro();
      return;
    }

    this._lineIdx = 0;
    this._applyPage(this._pages[this._pageIdx]);
    await this._sleep(420);

    this._dialog.clear();
    this._dialog.classList.add("visible");
    await this._sleep(200);
    await this._dialog.typeLine(
      this._pages[this._pageIdx].lines[0],
      this._arrowFor(this._pageIdx, 0),
    );
    this._transitioning = false;
  }

  _endIntro() {
    this._inIntro = false;
    localStorage.setItem(FIRST_VISIT_KEY, "true");
    this._spriteLeft.classList.add("inactive");
    this._spriteRight.classList.remove("duo", "muted");
    this._spriteRight.setSprite("merchant", "default");
    setTimeout(() => {
      this._card.classList.remove("hidden");
    }, 350);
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

    const gameId = parseInt(localStorage.getItem(STORAGE.GAME_ID), 10);
    if (!Number.isFinite(gameId)) {
      this._showFeedback("Couldn't find your save. Head back to the map.");
      this._resetBusy();
      return;
    }

    try {
      await api.hint(gameId);

      // Read the riddle that game.js stashed before navigating here
      const riddleRaw = sessionStorage.getItem("tori.current_riddle");
      const riddle = riddleRaw ? JSON.parse(riddleRaw) : null;
      const answer = riddle?.answer ?? "…the merchant forgot.";
      sessionStorage.removeItem("tori.current_riddle");

      this._showFeedback(`The merchant leans in: "${answer}"`);
      await this._sleep(2600);
      this._toMap();
    } catch (err) {
      if (err.status === 400) {
        this._showFeedback("Not enough fuel to afford this. Fly more first.");
      } else if (err.status === 404) {
        this._showFeedback("Save not found. Try returning to the map.");
      } else {
        this._showFeedback("The merchant is unavailable. Try again later.");
      }
      this._resetBusy();
    }
  }

  _resetBusy() {
    this._busy = false;
    this._buyBtn.disabled = false;
    this._backBtn.disabled = false;
  }

  _showFeedback(text) {
    this._feedback.textContent = text;
    this._feedback.classList.add("visible");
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