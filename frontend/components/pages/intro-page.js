import "../molecules/dialog-box.js";
import "../molecules/character-sprite.js";
import "../organisms/vn-scene.js";

// Hardcoded but this will not change in release
const PAGES = [
  {
    character: "tori",
    expression: "happy",
    lines: [
      "Hi there, pilot! I'm Tori!! Welcome aboard!!!",
      "We fly for the friendly side of the Nordic aviation market.",
    ],
  },
  {
    character: "tori",
    expression: "default",
    lines: [
      "Each round I'll we will recieve a riddle about a Nordic airport.",
      "When you are confident in your answer, click the airport on the map to lock in your answer!",
    ],
  },
  {
    character: "tori",
    expression: "default",
    lines: [
      "Correct answer: full points, your plane heads straight to selected airport.",
      "Wrong answer: you detour to the real one. The further off you guessed, the more points and fuel you lose.",
    ],
  },
  {
    character: "tori",
    expression: "happy",
    lines: [
      "Stuck on a riddle? Fly to the Helsinki Tori. There's a merchant there who'll sell you the answer.",
      "It costs a turn, though. You'll skip the next round to come pick it up.",
    ],
  },
  {
    character: "lumi",
    expression: "smile",
    lines: [
      "Hmph! So you're the new pilot?",
      "I'm Lumi. I fly for the rival airline, and I don't miss!!",
    ],
  },
  {
    cast: [
      { character: "tori", expression: "default", position: "left" },
      { character: "lumi", expression: "smile", position: "right" },
    ],
    speaker: "tori",
    lines: [
      "Lumi and I are competing for the Nordic skies. Whoever scores higher wins the market.",
    ],
  },
  {
    cast: [
      { character: "tori", expression: "default", position: "left" },
      { character: "lumi", expression: "smile", position: "right" },
    ],
    speaker: "lumi",
    lines: ["Don't bother trying. The skies are mine, heh~"],
  },
  {
    character: "tori",
    expression: "happy",
    lines: [
      "Don't let her get to you, pilot. Beat her score before your turns run out and we win!",
      "Now click the map to choose your starting airport. Good luck!",
    ],
  },
];

const INTRO_FADE_IN = 1500;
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

class ToriIntroPage extends HTMLElement {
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
      <audio class="tori-intro-bgm" src="assets/sounds/rules_explanation.mp3" loop preload="auto"></audio>
    `;

    this._scene = this.querySelector("tori-vn-scene");
    this._spriteLeft = this.querySelector(".slot-left");
    this._spriteRight = this.querySelector(".slot-right");
    this._dim = this.querySelector(".tori-scene-dim");
    this._dialog = this.querySelector("tori-dialog-box");
    this._bgm = this.querySelector(".tori-intro-bgm");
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
    this._onKey = (e) => {
      if (e.key === " " || e.key === "Enter" || e.key === "ArrowRight") {
        e.preventDefault();
        this._next();
      } else if (e.key === "Escape") {
        this._finish();
      }
    };
    document.addEventListener("keydown", this._onKey);
  }

  disconnectedCallback() {
    document.removeEventListener("keydown", this._onKey);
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
      this._finish();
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

  _finish() {
    if (this._finishing) return;
    this._finishing = true;
    if (this._bgm) {
      this._bgm.pause();
      this._bgm.currentTime = 0;
    }
    document.body.style.transition = "opacity 0.6s ease";
    document.body.style.opacity = "0";
    // Smooth transition
    setTimeout(() => {
      window.location.href = "map.html";
    }, 600);
  }

  _sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }
}

customElements.define("tori-intro-page", ToriIntroPage);
