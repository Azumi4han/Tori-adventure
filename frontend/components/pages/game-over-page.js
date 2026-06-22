import "../molecules/dialog-box.js";
import "../molecules/character-sprite.js";
import "../organisms/vn-scene.js";
import { api, STORAGE } from "../../js/api.js";
import { t, setDocTitle } from "../../js/i18n.js";

const PAGES = [
  { background: "helsinki_airport.png", music: "you_win.mp3", character: "tori", expression: "happy", linesKey: "gameover_0" },
  {
    cast: [
      { character: "tori", expression: "happy", position: "left" },
      { character: "lumi", expression: "smile", position: "right" },
    ],
    speaker: "lumi",
    linesKey: "gameover_1",
  },
  {
    cast: [
      { character: "tori", expression: "default", position: "left" },
      { character: "lumi", expression: "smile", position: "right" },
    ],
    speaker: "tori",
    linesKey: "gameover_2",
  },
  { background: "home.png", music: null, sfxOnEnter: ["knock.mp3"], character: "tori", expression: "happy", linesKey: "gameover_3" },
  { character: "tori", expression: "happy", linesKey: "gameover_4" },
  { character: "tori", expression: "happy", linesKey: "gameover_5" },
  { character: "tori", expression: "default", linesKey: "gameover_6" },
  { character: "tori", expression: "default", linesKey: "gameover_7" },
  { character: "tori", expression: "empty", music: "you_lost.mp3", linesKey: "gameover_8" },
  { character: "tori", expression: "empty", linesKey: "gameover_9" },
  { character: "tori", expression: "angry", horror: true, linesKey: "gameover_10" },
  { character: "tori", expression: "angry", horror: true, endStep: "kill", linesKey: "gameover_11" },
];

const linesOf = (page) => t(page.linesKey);

const INTRO_FADE_IN = 1400;
const PAGE_HIDE = 500;
const PAGE_PAUSE = 420;
const PAGE_FADE_IN_DELAY = 200;
const SCENE_FADE_MS = 1200;
const SCENE_HOLD_BLACK_MS = 1100;
const SCENE_PRE_SFX_DELAY = 850;
const SCENE_POST_SFX_DELAY = 1300;
const SCENE_SPRITE_DELAY = 750;
const MUSIC_FADE_MS = 700;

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
    linesKey: page.linesKey,
    horror: page.horror,
    background: page.background,
    music: page.music,
    sfxOnEnter: page.sfxOnEnter,
    endStep: page.endStep,
  };
}

class ToriGameOverPage extends HTMLElement {
  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;
    this._pageIdx = 0;
    this._lineIdx = 0;
    this._transitioning = true;
    this._horrorActive = false;
    setDocTitle("title_gameover");

    const firstBg = PAGES[0].background ?? "helsinki_airport.png";
    this.innerHTML = `
      <tori-vn-scene background="${firstBg}">
        <tori-character-sprite class="slot-left inactive" position="left"></tori-character-sprite>
        <tori-character-sprite class="slot-right inactive" position="right"></tori-character-sprite>
        <div class="tori-scene-dim"></div>
        <div class="tori-horror-overlay"></div>
        <div class="tori-horror-grain"></div>
        <tori-dialog-box></tori-dialog-box>
      </tori-vn-scene>
      <div class="tori-scene-blackout"></div>
      <div class="tori-punch-flash"></div>
      <div class="tori-final-blackout">
        <div class="tori-credits">
          <h1>Tori Adventure</h1>
          <p class="tori-credits-line">${t("gameover_credits_art")} - AzumiChan</p>
          <p class="tori-credits-line">${t("gameover_credits_frontend")} - Erik-koi</p>
          <p class="tori-credits-line">${t("gameover_credits_backend")} - Mhenriksson</p>
          <p class="tori-credits-tag">${t("gameover_credits_tag")}</p>
          <button type="button" class="tori-credits-exit" data-action="exit">${t("gameover_credits_exit")}</button>
        </div>
      </div>
      <audio class="tori-ending-bgm" preload="auto"></audio>
    `;

    this._scene = this.querySelector("tori-vn-scene");
    this._spriteLeft = this.querySelector(".slot-left");
    this._spriteRight = this.querySelector(".slot-right");
    this._dim = this.querySelector(".tori-scene-dim");
    this._horrorOverlay = this.querySelector(".tori-horror-overlay");
    this._horrorGrain = this.querySelector(".tori-horror-grain");
    this._dialog = this.querySelector("tori-dialog-box");
    this._sceneBlackout = this.querySelector(".tori-scene-blackout");
    this._punchFlash = this.querySelector(".tori-punch-flash");
    this._finalBlackout = this.querySelector(".tori-final-blackout");
    this._creditsExit = this.querySelector(".tori-credits-exit");
    this._bgm = this.querySelector(".tori-ending-bgm");

    this._currentBg = firstBg;
    this._applyPage(PAGES[0]);
    this._setMusic(PAGES[0].music ?? "you_win.mp3");

    setTimeout(async () => {
      this._showPage();
      await this._sleep(PAGE_FADE_IN_DELAY);
      await this._dialog.typeLine(linesOf(PAGES[0])[0], this._arrowFor(0, 0));
      this._transitioning = false;
    }, INTRO_FADE_IN);

    this._scene.addEventListener("click", () => this._next());
    this._creditsExit.addEventListener("click", () => this._exit());
    this._onKey = (e) => {
      if (this._creditsShown) return;
      if (e.key === " " || e.key === "Enter" || e.key === "ArrowRight") {
        e.preventDefault();
        this._next();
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

  _showPage() {
    this._dim.classList.add("visible");
    this._dialog.classList.add("visible");
  }

  _hidePage() {
    this._dim.classList.remove("visible");
    this._dialog.classList.remove("visible");
  }

  _arrowFor(pageIdx, lineIdx) {
    return lineIdx === linesOf(PAGES[pageIdx]).length - 1 ? "page" : "next";
  }

  _applyPage(rawPage) {
    const page = normalizePage(rawPage);
    const isDuo = page.cast.length > 1;
    const leftCast = page.cast.find((c) => c.position === "left");
    const rightCast = page.cast.find((c) => c.position === "right");
    this._applySlot(this._spriteLeft, leftCast, page.speaker, isDuo);
    this._applySlot(this._spriteRight, rightCast, page.speaker, isDuo);

    if (page.horror && !this._horrorActive) this._enterHorror();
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

  _enterHorror() {
    this._horrorActive = true;
    this._horrorOverlay.classList.add("active");
    this._horrorGrain.classList.add("active");
  }

  _playSfx(filename, volume = 0.9, { loop = false } = {}) {
    const sfx = new Audio(`assets/sounds/${filename}`);
    sfx.volume = volume;
    sfx.loop = loop;
    sfx.play().catch(() => {});
    return sfx;
  }

  _setMusic(src) {
    if (src === undefined) return;
    if (src === null) {
      if (this._bgm.src && !this._bgm.paused) {
        this._fadeAudioOut(this._bgm, MUSIC_FADE_MS).then(() => {
          this._bgm.pause();
          this._bgm.removeAttribute("src");
        });
      } else {
        this._bgm.pause();
        this._bgm.removeAttribute("src");
      }
      return;
    }
    this._bgm.src = `assets/sounds/${src}`;
    this._bgm.volume = 0.55;
    this._bgm.loop = true;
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

  async _fadeAudioOut(audio, ms) {
    const start = audio.volume;
    const t0 = performance.now();
    return new Promise((resolve) => {
      const tick = () => {
        const t = Math.min(1, (performance.now() - t0) / ms);
        audio.volume = Math.max(0, start * (1 - t));
        if (t < 1) requestAnimationFrame(tick);
        else resolve();
      };
      tick();
    });
  }

  async _handleSceneChange(nextPage) {
    this._sceneBlackout.classList.add("active");
    await this._sleep(SCENE_FADE_MS);

    this._scene.setAttribute("background", nextPage.background);
    this._currentBg = nextPage.background;
    this._spriteLeft.classList.add("inactive");
    this._spriteRight.classList.add("inactive");
    if (nextPage.music !== undefined) this._setMusic(nextPage.music);

    await this._sleep(SCENE_HOLD_BLACK_MS);

    this._sceneBlackout.classList.remove("active");
    await this._sleep(SCENE_FADE_MS);

    await this._sleep(SCENE_PRE_SFX_DELAY);

    if (nextPage.sfxOnEnter) {
      for (const sfx of nextPage.sfxOnEnter) this._playSfx(sfx);
    }

    await this._sleep(SCENE_POST_SFX_DELAY);

    this._applyPage(nextPage);

    await this._sleep(SCENE_SPRITE_DELAY);
  }

  async _next() {
    if (this._finishing || this._creditsShown) return;

    if (this._dialog.isTyping()) {
      this._dialog.finishTyping();
      return;
    }

    if (this._transitioning) return;
    this._transitioning = true;

    const page = PAGES[this._pageIdx];
    const atPageEnd = this._lineIdx >= linesOf(page).length - 1;

    if (!atPageEnd) {
      this._lineIdx++;
      await this._dialog.typeLine(
        linesOf(page)[this._lineIdx],
        this._arrowFor(this._pageIdx, this._lineIdx),
      );
      this._transitioning = false;
      return;
    }

    if (page.endStep === "kill") {
      await this._playKillSequence();
      return;
    }

    this._hidePage();
    await this._sleep(PAGE_HIDE);

    this._pageIdx++;
    if (this._pageIdx >= PAGES.length) {
      await this._playKillSequence();
      return;
    }

    const nextPage = PAGES[this._pageIdx];
    this._lineIdx = 0;

    const isSceneChange =
      nextPage.background && nextPage.background !== this._currentBg;

    if (isSceneChange) {
      await this._handleSceneChange(nextPage);
    } else {
      if (nextPage.music !== undefined) this._setMusic(nextPage.music);
      this._applyPage(nextPage);
      if (nextPage.sfxOnEnter) {
        for (const sfx of nextPage.sfxOnEnter) this._playSfx(sfx);
      }
      await this._sleep(PAGE_PAUSE);
    }

    this._dialog.clear();
    this._showPage();
    await this._sleep(PAGE_FADE_IN_DELAY);
    await this._dialog.typeLine(linesOf(nextPage)[0], this._arrowFor(this._pageIdx, 0));
    this._transitioning = false;
  }

  async _playKillSequence() {
    this._creditsShown = true;
    this._hidePage();

    this._playSfx("punch.mp3", 1);
    this._punchFlash.classList.add("active");
    await this._sleep(140);
    this._punchFlash.classList.remove("active");

    await this._sleep(180);

    this._finalBlackout.classList.add("active");
    if (this._bgm && !this._bgm.paused) {
      await this._fadeAudioOut(this._bgm, 600);
      this._bgm.pause();
    }
    await this._sleep(800);

    this._playSfx("blood_drip.mp3", 0.85, { loop: true });
    await this._sleep(1500);

    this._finalBlackout.classList.add("show-credits");
  }

  async _exit() {
    if (this._exiting) return;
    this._exiting = true;
    this._creditsExit.disabled = true;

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

customElements.define("tori-game-over-page", ToriGameOverPage);
