import "../molecules/dialog-box.js";
import "../molecules/character-sprite.js";
import "../organisms/vn-scene.js";

const PAGES = [
  [
    { expression: "happy", text: "Hi there! I'm Tori — welcome to the airport!" },
    {
      expression: "happy",
      text: "You'll play a game where you guess Scandinavian airports from Finnish riddles.",
    },
  ],
  [
    {
      expression: "default",
      text: "Each round I'll show you a riddle. Pick the right airport from four options.",
    },
    {
      expression: "happy",
      text: "Guess correctly and your plane reaches the answer using normal CO2.",
    },
    {
      expression: "default",
      text: "Guess wrong, and you'll burn extra CO2 detouring to the right airport. Watch out!",
    },
  ],
  [
    {
      expression: "default",
      text: "You start with a CO2 budget and a set number of flights. Run out of either, and the game ends.",
    },
    {
      expression: "default",
      text: "Every 10 kg of CO2 you spend earns you 1 coin in return.",
    },
  ],
  [
    {
      expression: "happy",
      text: "Stuck on a riddle? Fly to me at the Helsinki Tori — I sell hints for 50 coins each!",
    },
  ],
  [
    {
      expression: "default",
      text: "But beware, there's a bot competing for the highest score the entire flight!!!!",
    },
    {
      expression: "happy",
      text: "Beat the bot before your flights or CO2 run out, and victory is yours!",
    },
  ],
  [
    {
      expression: "default",
      text: "Now click the map to choose your starting airport. Good luck, pilot!",
    },
  ],
];

const INTRO_FADE_IN = 1500;
const PAGE_HIDE = 500;
const PAGE_PAUSE = 420;
const PAGE_FADE_IN_DELAY = 200;

class ToriIntroPage extends HTMLElement {
  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;
    this._pageIdx = 0;
    this._lineIdx = 0;
    this._transitioning = true;
    this.innerHTML = `
      <tori-vn-scene background="helsinki_airport.png">
        <tori-character-sprite character="tori" expression="default"></tori-character-sprite>
        <div class="tori-scene-dim"></div>
        <tori-dialog-box></tori-dialog-box>
      </tori-vn-scene>
      <audio class="tori-intro-bgm" src="assets/sounds/rules_explanation.mp3" loop preload="auto"></audio>
    `;

    this._scene = this.querySelector("tori-vn-scene");
    this._sprite = this.querySelector("tori-character-sprite");
    this._dim = this.querySelector(".tori-scene-dim");
    this._dialog = this.querySelector("tori-dialog-box");
    this._bgm = this.querySelector(".tori-intro-bgm");
    this._bgm.volume = 0.6;

    this._tryPlayBgm();

    setTimeout(async () => {
      const firstLine = PAGES[0][0];
      this._sprite.setAttribute("expression", firstLine.expression);
      this._showPage();
      await this._sleep(PAGE_FADE_IN_DELAY);
      await this._dialog.typeLine(firstLine.text, this._arrowFor(0, 0));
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
    return lineIdx === PAGES[pageIdx].length - 1 ? "page" : "next";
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
    const atPageEnd = this._lineIdx >= page.length - 1;

    if (!atPageEnd) {
      this._lineIdx++;
      const line = page[this._lineIdx];
      await this._dialog.typeLine(
        line.text,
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
    const firstLine = PAGES[this._pageIdx][0];
    this._sprite.setAttribute("expression", firstLine.expression);
    await this._sleep(PAGE_PAUSE);

    this._dialog.clear();
    this._showPage();
    await this._sleep(PAGE_FADE_IN_DELAY);
    await this._dialog.typeLine(firstLine.text, this._arrowFor(this._pageIdx, 0));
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
    setTimeout(() => {
      window.location.href = "map.html";
    }, 600);
  }

  _sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }
}

customElements.define("tori-intro-page", ToriIntroPage);
