import { t } from "../../js/i18n.js";

const SLOT_AVATARS = [
  { src: "assets/images/characters/tori/tori_happy.PNG", key: "char_tori" },
  { src: "assets/images/characters/lumi/lumi_smile.PNG", key: "char_lumi" },
  { src: "assets/images/characters/merchant/merchant_default.PNG", key: "char_merchant" },
];

class SlotPicker extends HTMLElement {
  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;
    this.innerHTML = `
      <p class="slot-prompt"></p>
      <div class="slots"></div>
      <p class="slot-empty"></p>
    `;
    this._promptEl = this.querySelector(".slot-prompt");
    this._slotsEl = this.querySelector(".slots");
    this._emptyEl = this.querySelector(".slot-empty");
  }

  setSaves(saves, prompt = t("slot_choose"), emptyMsg = t("slot_empty")) {
    if (!this._slotsEl) return;
    this._promptEl.textContent = prompt;
    this._slotsEl.innerHTML = "";

    if (!saves || saves.length === 0) {
      this._emptyEl.textContent = emptyMsg;
      return;
    }
    this._emptyEl.textContent = "";

    saves.forEach((save, idx) => {
      const avatar = SLOT_AVATARS[idx] || SLOT_AVATARS[0];
      const who = t(avatar.key);
      const card = document.createElement("button");
      card.type = "button";
      card.className = `slot-card slot-${idx + 1}`;
      card.dataset.gameId = save.id;
      const date = save.last_played
        ? new Date(save.last_played).toLocaleString("fi-FI")
        : "-";
      const lumiScore = save.bot_points ?? 0;
      card.innerHTML = `
        <img class="slot-avatar" src="${avatar.src}" alt="${who}" />
        <span class="slot-info">
          <span class="slot-num">${t("slot_label_slot")} ${idx + 1} &middot; ${who}</span>
          <span class="slot-loc">${save.location ?? "-"}</span>
          <span class="slot-stats">${t("rival_you")} ${save.total_points ?? 0} &middot; ${t("char_lumi")} ${lumiScore} &middot; ${save.airplane_budget ?? 0} ${t("slot_flights_left")}</span>
        </span>
        <span class="slot-date">${date}</span>
      `;
      card.addEventListener("click", () => {
        this.dispatchEvent(
          new CustomEvent("slot-pick", {
            bubbles: true,
            detail: { gameId: save.id, slot: idx, save },
          }),
        );
      });
      this._slotsEl.appendChild(card);
    });
  }
}

customElements.define("slot-picker", SlotPicker);
