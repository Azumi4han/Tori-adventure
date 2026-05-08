import "../molecules/dialog-box.js";
import "../molecules/character-sprite.js";
import "../organisms/vn-scene.js";
import { api, STORAGE } from "../../js/api.js";

const PAGES = [
  {
    character: "tori",
    expression: "happy",
    lines: [
      "We did it, pilot!",
      "Our airline took the Nordic skies, Lumi's company can pack it up!!",
    ],
  },
  {
    cast: [
      { character: "tori", expression: "happy", position: "left" },
      { character: "lumi", expression: "cry", position: "right" },
    ],
    speaker: "lumi",
    lines: ["This isn't fair! I demand a rematch!"],
  },
  {
    cast: [
      { character: "tori", expression: "happy", position: "left" },
      { character: "lumi", expression: "cry", position: "right" },
    ],
    speaker: "tori",
    lines: ["Anytime, Lumi. Anytime."],
  },
  {
    cast: [
      { character: "tori", expression: "happy", position: "left" },
      { character: "lumi", expression: "cry", position: "right" },
    ],
    speaker: "tori",
    lines: ["Thanks for flying with us. The market is yours, captain!!"],
  },
];

const INTRO_FADE_IN = 1200;
const PAGE_HIDE = 500;
const PAGE_PAUSE = 420;
const PAGE_FADE_IN_DELAY = 200;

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

class ToriWinPage extends HTMLElement {
  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;
    this._pageIdx = 0;
    this._lineIdx = 0;
    this._transitioning = true;
    this.innerHTML = `
      <tori-vn-scene background="helsinki_airport.png">
        <tori-character-sprite class="slot-left inactive" position="left"></tori-character-sprite>
        <tori-character-sprite class="slot-right inactive" position="right"></tori-character-sprite>
        <div class="tori-scene-dim"></div>
        <tori-dialog-box></tori-dialog-box>
      </tori-vn-scene>
      <div class="tori-ending-actions">
        <button type="button" class="tori-ending-btn" data-action="menu">Main menu</button>
      </div>
      <audio class="tori-ending-bgm" src="assets/sounds/you_win.mp3" loop preload="auto"></audio>
    `;

    this._scene = this.querySelector("tori-vn-scene");
    this._spriteLeft = this.querySelector(".slot-left");
    this._spriteRight = this.querySelector(".slot-right");
    this._dim = this.querySelector(".tori-scene-dim");
    this._dialog = this.querySelector("tori-dialog-box");
    this._actions = this.querySelector(".tori-ending-actions");
    this._bgm = this.querySelector(".tori-ending-bgm");
    this._bgm.volume = 0.6;

    this._tryPlayBgm();
    this._applyPage(PAGES[0]);

    setTimeout(async () => {
      this._showPage();
      await this._sleep(PAGE_FADE_IN_DELAY);
      await this._dialog.typeLine(PAGES[0].lines[0], this._arrowFor(0, 0));
      this._transitioning = false;
    }, INTRO_FADE_IN);

    this._scene.addEventListener("click", () => this._next());
    this._actions.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action='menu']");
      if (btn) this._toMenu();
    });
    this._onKey = (e) => {
      if (e.key === " " || e.key === "Enter" || e.key === "ArrowRight") {
        e.preventDefault();
        this._next();
      }
    };
    document.addEventListener("keydown", this._onKey);
  }

  disconnectedCallback() {
    document.removeEventListener("keydown", this._onKey);
  }

  _tryPlayBgm() {
    const p = this._bgm.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {
        const unlock = () => {
          this._bgm.play().catch(() => {});
          document.removeEventListener("click", unlock);
          document.removeEventListener("keydown", unlock);
        };
        document.addEventListener("click", unlock, { once: true });
        document.addEventListener("keydown", unlock, { once: true });
      });
    }
  }

  _showPage() {
    this._dim.classList.add("visible");
    this._dialog.classList.add("visible");
  }

  _hidePage() {
    this._dim.classList.remove("visible");
    this._dialog.classList.remove("visible");
  }

  _arrowFor(pageIdx, lineIdx) {
    return lineIdx === PAGES[pageIdx].lines.length - 1 ? "page" : "next";
  }

  _applyPage(rawPage) {
    const page = normalizePage(rawPage);
    const isDuo = page.cast.length > 1;
    const leftCast = page.cast.find((c) => c.position === "left");
    const rightCast = page.cast.find((c) => c.position === "right");
    this._applySlot(this._spriteLeft, leftCast, page.speaker, isDuo);
    this._applySlot(this._spriteRight, rightCast, page.speaker, isDuo);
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

  async _next() {
    if (this._finishing) return;

    if (this._dialog.isTyping()) {
      this._dialog.finishTyping();
      return;
    }

    if (this._transitioning) return;
    this._transitioning = true;

    const page = PAGES[this._pageIdx];
    const atPageEnd = this._lineIdx >= page.lines.length - 1;

    if (!atPageEnd) {
      this._lineIdx++;
      await this._dialog.typeLine(
        page.lines[this._lineIdx],
        this._arrowFor(this._pageIdx, this._lineIdx),
      );
      this._transitioning = false;
      return;
    }

    this._hidePage();
    await this._sleep(PAGE_HIDE);

    this._pageIdx++;
    if (this._pageIdx >= PAGES.length) {
      this._actions.classList.add("visible");
      return;
    }

    this._lineIdx = 0;
    this._applyPage(PAGES[this._pageIdx]);
    await this._sleep(PAGE_PAUSE);

    this._dialog.clear();
    this._showPage();
    await this._sleep(PAGE_FADE_IN_DELAY);
    await this._dialog.typeLine(
      PAGES[this._pageIdx].lines[0],
      this._arrowFor(this._pageIdx, 0),
    );
    this._transitioning = false;
  }

  async _toMenu() {
    if (this._finishing) return;
    this._finishing = true;
    this._bgm.pause();
    // Same as in the game-over, I decided to not save anything, because the game is already cleared
    const playerId = parseInt(localStorage.getItem(STORAGE.PLAYER_ID), 10);
    if (Number.isFinite(playerId)) {
      try {
        await api.deletePlayer(playerId);
      } catch (err) {
        console.warn("Failed to delete player on backend:", err);
      }
    }
    localStorage.removeItem(STORAGE.PLAYER_ID);
    localStorage.removeItem(STORAGE.USERNAME);
    localStorage.removeItem(STORAGE.GAME_ID);
    localStorage.removeItem(STORAGE.MERCHANT_MET);

    document.body.style.transition = "opacity 0.6s ease";
    document.body.style.opacity = "0";
    setTimeout(() => {
      window.location.href = "index.html";
    }, 600);
  }

  _sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }
}

customElements.define("tori-win-page", ToriWinPage);
