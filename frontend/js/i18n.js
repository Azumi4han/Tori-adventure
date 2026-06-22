const LANG_KEY = "tori.lang";
const DEFAULT_LANG = "en";

export const SUPPORTED_LANGS = [
  { code: "en", label: "English" },
  { code: "fi", label: "Suomi" },
  { code: "ru", label: "Русский" },
];

const SUPPORTED = SUPPORTED_LANGS.map((l) => l.code);

const DICT = {
  en: {
    menu_new_game: "New Game",
    menu_continue: "Continue",
    menu_controls: "Controls",
    menu_credits: "Credits",
    menu_settings: "Settings",
    subtitle: "A Scandinavian Sky Riddle",

    modal_close: "Close",
    modal_saves: "Saves",
    modal_slots_full: "Slots full",
    modal_continue: "Continue",
    modal_credits: "Credits",
    modal_controls: "Controls",
    modal_settings: "Settings",
    modal_quit: "Quit to main menu?",

    settings_volume: "Music volume",
    settings_mute: "Mute music",
    settings_difficulty: "Difficulty",
    settings_diff_easy: "Easy · 5 riddles",
    settings_diff_normal: "Normal · 10 riddles",
    settings_diff_hard: "Hard · 20 riddles",
    settings_diff_note: "Difficulty applies to your next New Game.",
    settings_language: "Language",

    controls_dialogue: "Dialogue",
    controls_dialogue_desc: "Advance dialogue. While text is typing, fast-forward to the end of the line",
    controls_esc_desc: "Skip the entire intro and jump straight to the map",
    controls_map: "Map",
    controls_move_mouse: "Move mouse",
    controls_move_mouse_desc: "Tilt and rotate the Scandinavian map",
    controls_click_marker: "Click marker",
    controls_click_marker_desc: "Pick an airport",
    controls_hud: "Game HUD",
    controls_settings: "Settings",
    controls_settings_desc: "Adjust music volume or mute",
    controls_exit: "Exit",
    controls_exit_desc: "Quit the current run and return to the main menu",
    controls_click: "Click",

    credits_desc: "A visual novel like game + airport riddle game built using earlier terminal version of airport riddle game.",
    credits_team: "Team:",
    credits_role_art: "Art & design & music",
    credits_role_frontend: "Frontend",
    credits_role_backend: "Backend",

    status_turn: "Turn",
    status_score: "Score",
    status_co2: "CO₂ used",
    status_fuel: "Fuel",
    status_location: "Location",
    status_pts: "pts",

    rival_you: "You",
    rival_vs: "vs",

    riddle_label: "Riddle",
    riddle_placeholder: "The riddle for this round will appear here.",

    slot_choose: "Choose a save:",
    slot_empty: "No saved games yet.",
    slot_continue: "Choose a save to continue:",
    slot_full: "All 3 slots are full. Pick one to overwrite with a new game:",
    slot_label_slot: "Slot",
    slot_flights_left: "flights left",

    char_tori: "Tori",
    char_lumi: "Lumi",
    char_merchant: "Merchant",

    hud_quit_text: "Your current run will be lost.",
    hud_stay: "Stay",
    hud_quit: "Quit",

    btn_start: "Start",
    btn_next_round: "Next round",
    shop_unlocked: "Visit Tori!",
    shop_locked: "Fly a round to unlock tori",
    game_end_msg: "Final scores tallied. Heading home!!",

    controls_hint: "your current location glows gold - click any other airport to fly there as your answer",
    shopbtn_label: "Helsinki Tori",
    shopbtn_sub: "Buy a hint · 1 turn",

    shop_title: "Helsinki Tori - Merchant's Stand",
    shop_pitch: "Welcome, pilot. Stuck on a riddle, are we? For a single turn, I'll hand you the answer to the one in your pocket.",
    shop_cost_label: "Cost",
    shop_cost_value: "1 turn",
    shop_cost_sub: "(you'll skip the next round)",
    shop_get_label: "You get",
    shop_get_value: "The correct airport for the active riddle",
    shop_buy: "Purchase hint",
    shop_later: "Maybe later",
    shop_reveal: "The merchant leans in: \"{answer}\"",
    shop_forgot: "…the merchant forgot.",
    shop_err_nosave: "Couldn't find your save. Head back to the map.",
    shop_err_poor: "Not enough fuel to afford this. Fly more first.",
    shop_err_notfound: "Save not found. Try returning to the map.",
    shop_err_unavailable: "The merchant is unavailable. Try again later.",

    ending_menu: "Main menu",
    gameover_credits_art: "art & writing",
    gameover_credits_frontend: "frontend",
    gameover_credits_backend: "backend",
    gameover_credits_tag: "Press exit, if you can.",
    gameover_credits_exit: "Exit",

    err_new_game: "Could not start a new game.",
    err_load_saves: "Could not load your saves.",

    title_index: "Tori Adventure",
    title_intro: "Tori Adventure - Rules",
    title_map: "Scandinavian map",
    title_shop: "Tori Adventure - Helsinki Tori",
    title_win: "Tori Adventure - Victory",
    title_gameover: "Tori Adventure - Game Over",

    intro_0: ["Hi there, pilot! I'm Tori!! Welcome aboard!!!", "We fly for the friendly side of the Nordic aviation market."],
    intro_1: ["Each round we will receive a riddle about a Nordic airport.", "When you are confident in your answer, click the airport on the map to lock in your answer!"],
    intro_2: ["Correct answer: full points, your plane heads straight to selected airport.", "Wrong answer: you detour to the real one. The further off you guessed, the more points and fuel you lose."],
    intro_3: ["Stuck on a riddle? Fly to the Helsinki Tori. There's a merchant there who'll sell you the answer.", "It costs a turn, though. You'll skip the next round to come pick it up."],
    intro_4: ["Hmph! So you're the new pilot?", "I'm Lumi. I fly for the rival airline, and I don't miss!!"],
    intro_5: ["Lumi and I are competing for the Nordic skies. Whoever scores higher wins the market."],
    intro_6: ["Don't bother trying. The skies are mine, heh~"],
    intro_7: ["Don't let her get to you, pilot. Beat her score before your turns run out and we win!", "Now click the map to choose your starting airport. Good luck!"],

    win_0: ["We did it, pilot!", "Our airline took the Nordic skies, Lumi's company can pack it up!!"],
    win_1: ["This isn't fair! I demand a rematch!"],
    win_2: ["Anytime, Lumi. Anytime."],
    win_3: ["Thanks for flying with us. The market is yours, captain!!"],

    gameover_0: ["Wow, what a flight, pilot!", "Even though we lost the market, that was something else."],
    gameover_1: ["Heh~ Better luck next time, slowpoke!", "Maybe try not getting lost in your own backyard, hmm?"],
    gameover_2: ["Aww, give us a break, Lumi! It's just a game."],
    gameover_3: ["Hey, sorry I'm late! I had your keys.", "It was open anyway. Heheh."],
    gameover_4: ["You really should lock up, you know?", "Anyone could just walk in. Someone like Lumi, even."],
    gameover_5: ["Anyway! Today was something, wasn't it?", "We were close. So close to taking the market."],
    gameover_6: ["…you know, I keep thinking about it."],
    gameover_7: ["Thinking about it. Thinking about it.", "Just turning it over and over in my head."],
    gameover_8: ["About what we lost today."],
    gameover_9: ["Hey… are you listening to me, pilot?", "Do you understand what \"losing the market\" actually means?"],
    gameover_10: ["Debts. Lawyers. The bank knocking on my door.", "Everything I built - gone. Because of you."],
    gameover_11: ["I trusted you with the controls.", "And you handed it all to her.", "I think it's time we ended this little arrangement."],

    shop_base_0: ["Hey, old friend! Brought a new pilot to your stand."],
    shop_base_1: ["Tori, my dear. Always a pleasure.", "So… need a whisper for the riddle, is it?"],
    shop_lumi: ["Hmph! Buying hints already?", "Pathetic, pilot. Truly."],
    shop_closing: ["Don't mind her. Trust the merchant. He's the best in the trade."],

    loading: ["Warming up the plane for takeoff", "Almost ready", "Really slow computer...", "Picking the right colors", "Doing a little magic", "Drawing new characters", "Trying to get grade 5)", "Now you can play"],

    riddle_helsinki: "I'm the main airport of the land of a thousand lakes, and journeys to Asia often start here. Which airport am I?",
    riddle_rovaniemi: "I welcome guests at the Arctic Circle and I'm Santa Claus's neighbor. Which airport am I?",
    riddle_oulu: "I sit in a northern tech city that loves electronics and IT. Which airport am I?",
    riddle_turku: "I'm near Finland's old capital and the Baltic Sea. Which airport am I?",
    riddle_tampere: "I serve an industrial city and I love rock festivals. Which airport am I?",
    riddle_stockholm: "I'm the kingdom's main airport and I carry the capital's name. Which airport am I?",
    riddle_gothenburg: "I'm the gateway of the second-largest city and its seaport. Which airport am I?",
    riddle_kiruna: "I lie far in the north, near mines and the northern lights. Which airport am I?",
    riddle_malmo: "I'm close to the bridge that leads to Denmark. Which airport am I?",
    riddle_oslo: "I'm the main airport of the land of fjords. Which airport am I?",
    riddle_bergen: "I'm in a city where it often rains and the fjords begin. Which airport am I?",
    riddle_trondheim: "I'm near a historic Viking city. Which airport am I?",
    riddle_tromso: "I'm far beyond the Arctic Circle and often see the northern lights. Which airport am I?",
    riddle_stavanger: "I serve Norway's oil capital. Which airport am I?",
    riddle_copenhagen: "I'm the main airport of the land of the little mermaid. Which airport am I?",
    riddle_aalborg: "I'm in the northern part of the country, near the Limfjord. Which airport am I?",
  },

  fi: {
    menu_new_game: "Uusi peli",
    menu_continue: "Jatka",
    menu_controls: "Ohjaus",
    menu_credits: "Tekijät",
    menu_settings: "Asetukset",
    subtitle: "Skandinaavinen taivasarvoitus",

    modal_close: "Sulje",
    modal_saves: "Tallennukset",
    modal_slots_full: "Paikat täynnä",
    modal_continue: "Jatka",
    modal_credits: "Tekijät",
    modal_controls: "Ohjaus",
    modal_settings: "Asetukset",
    modal_quit: "Poistutaanko päävalikkoon?",

    settings_volume: "Musiikin voimakkuus",
    settings_mute: "Mykistä musiikki",
    settings_difficulty: "Vaikeustaso",
    settings_diff_easy: "Helppo · 5 arvoitusta",
    settings_diff_normal: "Normaali · 10 arvoitusta",
    settings_diff_hard: "Vaikea · 20 arvoitusta",
    settings_diff_note: "Vaikeustaso vaikuttaa seuraavaan uuteen peliin.",
    settings_language: "Kieli",

    controls_dialogue: "Dialogi",
    controls_dialogue_desc: "Etene dialogissa. Kun teksti kirjoittuu, pikakelaa rivin loppuun",
    controls_esc_desc: "Ohita koko intro ja siirry suoraan kartalle",
    controls_map: "Kartta",
    controls_move_mouse: "Liikuta hiirtä",
    controls_move_mouse_desc: "Kallista ja pyöritä Skandinavian karttaa",
    controls_click_marker: "Klikkaa merkkiä",
    controls_click_marker_desc: "Valitse lentokenttä",
    controls_hud: "Pelin HUD",
    controls_settings: "Asetukset",
    controls_settings_desc: "Säädä musiikin voimakkuutta tai mykistä",
    controls_exit: "Poistu",
    controls_exit_desc: "Lopeta nykyinen peli ja palaa päävalikkoon",
    controls_click: "Klikkaa",

    credits_desc: "Visuaalisen romaanin tapainen peli + lentokenttäarvoituspeli, joka on rakennettu aiemman terminaaliversion pohjalta.",
    credits_team: "Tiimi:",
    credits_role_art: "Taide & suunnittelu & musiikki",
    credits_role_frontend: "Frontend",
    credits_role_backend: "Backend",

    status_turn: "Vuoro",
    status_score: "Pisteet",
    status_co2: "CO₂ käytetty",
    status_fuel: "Polttoaine",
    status_location: "Sijainti",
    status_pts: "p",

    rival_you: "Sinä",
    rival_vs: "vs",

    riddle_label: "Arvoitus",
    riddle_placeholder: "Tämän kierroksen arvoitus ilmestyy tähän.",

    slot_choose: "Valitse tallennus:",
    slot_empty: "Ei tallennettuja pelejä vielä.",
    slot_continue: "Valitse tallennus jatkaaksesi:",
    slot_full: "Kaikki 3 paikkaa ovat täynnä. Valitse yksi korvattavaksi uudella pelillä:",
    slot_label_slot: "Paikka",
    slot_flights_left: "lentoa jäljellä",

    char_tori: "Tori",
    char_lumi: "Lumi",
    char_merchant: "Kauppias",

    hud_quit_text: "Nykyinen pelisi menetetään.",
    hud_stay: "Jää",
    hud_quit: "Poistu",

    btn_start: "Aloita",
    btn_next_round: "Seuraava kierros",
    shop_unlocked: "Vieraile Torilla!",
    shop_locked: "Lennä kierros avataksesi tori",
    game_end_msg: "Pisteet laskettu. Kotia kohti!!",

    controls_hint: "nykyinen sijaintisi hohtaa kultaisena - klikkaa mitä tahansa muuta lentokenttää lentääksesi sinne vastauksenasi",
    shopbtn_label: "Helsinki Tori",
    shopbtn_sub: "Osta vihje · 1 vuoro",

    shop_title: "Helsinki Tori - Kauppiaan koju",
    shop_pitch: "Tervetuloa, pilotti. Jumissako arvoituksen kanssa? Yhdellä vuorolla annan sinulle vastauksen taskussasi olevaan.",
    shop_cost_label: "Hinta",
    shop_cost_value: "1 vuoro",
    shop_cost_sub: "(ohitat seuraavan kierroksen)",
    shop_get_label: "Saat",
    shop_get_value: "Oikean lentokentän aktiiviseen arvoitukseen",
    shop_buy: "Osta vihje",
    shop_later: "Ehkä myöhemmin",
    shop_reveal: "Kauppias kallistuu lähemmäs: \"{answer}\"",
    shop_forgot: "…kauppias unohti.",
    shop_err_nosave: "Tallennustasi ei löytynyt. Palaa kartalle.",
    shop_err_poor: "Ei tarpeeksi polttoainetta tähän. Lennä ensin lisää.",
    shop_err_notfound: "Tallennusta ei löytynyt. Yritä palata kartalle.",
    shop_err_unavailable: "Kauppias ei ole tavoitettavissa. Yritä myöhemmin uudelleen.",

    ending_menu: "Päävalikko",
    gameover_credits_art: "taide & käsikirjoitus",
    gameover_credits_frontend: "frontend",
    gameover_credits_backend: "backend",
    gameover_credits_tag: "Paina poistu, jos uskallat.",
    gameover_credits_exit: "Poistu",

    err_new_game: "Uuden pelin aloittaminen epäonnistui.",
    err_load_saves: "Tallennusten lataaminen epäonnistui.",

    title_index: "Tori Adventure",
    title_intro: "Tori Adventure - Säännöt",
    title_map: "Skandinavian kartta",
    title_shop: "Tori Adventure - Helsinki Tori",
    title_win: "Tori Adventure - Voitto",
    title_gameover: "Tori Adventure - Peli ohi",

    intro_0: ["Hei, pilotti! Olen Tori!! Tervetuloa kyytiin!!!", "Lennämme Pohjolan ystävällisemmän ilmailun puolesta."],
    intro_1: ["Joka kierroksella saamme arvoituksen pohjoismaisesta lentokentästä.", "Kun olet varma vastauksestasi, klikkaa lentokenttää kartalla lukitaksesi vastauksen!"],
    intro_2: ["Oikea vastaus: täydet pisteet, koneesi lentää suoraan valitulle kentälle.", "Väärä vastaus: teet kiertotien oikealle. Mitä kauempana arvasit, sitä enemmän menetät pisteitä ja polttoainetta."],
    intro_3: ["Jumissa arvoituksen kanssa? Lennä Helsingin Torille. Siellä on kauppias, joka myy sinulle vastauksen.", "Se maksaa kuitenkin vuoron. Ohitat seuraavan kierroksen hakeaksesi sen."],
    intro_4: ["Hmph! Sinäkö se uusi pilotti olet?", "Olen Lumi. Lennän kilpailevalle lentoyhtiölle, enkä koskaan erehdy!!"],
    intro_5: ["Lumi ja minä kilpailemme Pohjolan taivaista. Se, joka saa enemmän pisteitä, voittaa markkinat."],
    intro_6: ["Älä edes yritä. Taivaat ovat minun, heh~"],
    intro_7: ["Älä anna hänen häiritä, pilotti. Voita hänen pisteensä ennen kuin vuorosi loppuvat, niin voitamme!", "Klikkaa nyt karttaa valitaksesi lähtökenttäsi. Onnea matkaan!"],

    win_0: ["Me teimme sen, pilotti!", "Lentoyhtiömme valtasi Pohjolan taivaat, Lumin firma voi pakata kamppeensa!!"],
    win_1: ["Tämä ei ole reilua! Vaadin uusintaottelua!"],
    win_2: ["Milloin vain, Lumi. Milloin vain."],
    win_3: ["Kiitos kun lensit kanssamme. Markkinat ovat sinun, kapteeni!!"],

    gameover_0: ["Vau, melkoinen lento, pilotti!", "Vaikka hävisimme markkinat, se oli jotain aivan muuta."],
    gameover_1: ["Heh~ Parempi onni ensi kerralla, hidastelija!", "Yritä ensi kerralla olla eksymättä omalle takapihallesi, hmm?"],
    gameover_2: ["Aww, anna meille armoa, Lumi! Tämähän on vain peli."],
    gameover_3: ["Hei, anteeksi että myöhästyin! Minulla oli avaimesi.", "Ovi oli muutenkin auki. Heheh."],
    gameover_4: ["Sinun pitäisi todella lukita ovesi, tiedäthän?", "Kuka tahansa voisi vain kävellä sisään. Vaikkapa Lumi."],
    gameover_5: ["Joka tapauksessa! Olipa tämä päivä jotakin, eikö ollutkin?", "Olimme lähellä. Niin lähellä markkinoiden valtaamista."],
    gameover_6: ["…tiedätkö, en pääse siitä yli."],
    gameover_7: ["Mietin sitä. Mietin sitä.", "Pyörittelen sitä vain yhä uudelleen mielessäni."],
    gameover_8: ["Sitä mitä menetimme tänään."],
    gameover_9: ["Hei… kuunteletko sinä minua, pilotti?", "Ymmärrätkö mitä \"markkinoiden menettäminen\" oikeasti tarkoittaa?"],
    gameover_10: ["Velkoja. Lakimiehiä. Pankki koputtaa ovellani.", "Kaikki minkä rakensin - mennyttä. Sinun takiasi."],
    gameover_11: ["Luotin sinuun ohjaimissa.", "Ja sinä luovutit kaiken hänelle.", "Taitaa olla aika lopettaa tämä pieni järjestelymme."],

    shop_base_0: ["Hei, vanha ystävä! Toin uuden pilotin kojullesi."],
    shop_base_1: ["Tori, kultaseni. Aina ilo.", "No… tarvitsetko kuiskauksen arvoitukseen, vai?"],
    shop_lumi: ["Hmph! Ostatko jo vihjeitä?", "Säälittävää, pilotti. Todella."],
    shop_closing: ["Älä välitä hänestä. Luota kauppiaaseen. Hän on alan paras."],

    loading: ["Valmistetaan lentokone lentämään", "Melkein valmis", "Todella hidas tietokone...", "Valitaan oikeat värit", "Tehdään vähän taikuutta", "Piirretään uusia hahmoja", "Yritetään saada arvosana 5)", "Nyt voi pelata"],

    riddle_helsinki: "Olen tuhansien järvien maan päälentokenttä, ja täältä alkaa usein matka Aasiaan. Mikä lentokenttä olen?",
    riddle_rovaniemi: "Otan vieraat vastaan napapiirillä ja olen Joulupukin naapuri. Mikä lentokenttä olen?",
    riddle_oulu: "Sijaitsen pohjoisessa teknologiakaupungissa, jossa rakastetaan elektroniikkaa ja IT-alaa. Mikä lentokenttä olen?",
    riddle_turku: "Olen lähellä Suomen vanhaa pääkaupunkia ja Itämerta. Mikä lentokenttä olen?",
    riddle_tampere: "Palvelen teollisuuskaupunkia ja pidän rock-festivaaleista. Mikä lentokenttä olen?",
    riddle_stockholm: "Olen kuningaskunnan päälentokenttä ja kannan pääkaupungin nimeä. Mikä lentokenttä olen?",
    riddle_gothenburg: "Olen toiseksi suurimman kaupungin ja merisataman ilmaportti. Mikä lentokenttä olen?",
    riddle_kiruna: "Sijaitsen kaukana pohjoisessa, lähellä kaivoksia ja revontulia. Mikä lentokenttä olen?",
    riddle_malmo: "Olen lähellä siltaa, joka johtaa Tanskaan. Mikä lentokenttä olen?",
    riddle_oslo: "Olen vuonojen maan päälentokenttä. Mikä lentokenttä olen?",
    riddle_bergen: "Sijaitsen kaupungissa, jossa sataa usein ja vuonot alkavat. Mikä lentokenttä olen?",
    riddle_trondheim: "Olen lähellä historiallista viikinkikaupunkia. Mikä lentokenttä olen?",
    riddle_tromso: "Olen kaukana napapiirin takana ja näen usein revontulia. Mikä lentokenttä olen?",
    riddle_stavanger: "Palvelen Norjan öljypääkaupunkia. Mikä lentokenttä olen?",
    riddle_copenhagen: "Olen merenneidon maan päälentokenttä. Mikä lentokenttä olen?",
    riddle_aalborg: "Sijaitsen maan pohjoisosassa Limvuonon lähellä. Mikä lentokenttä olen?",
  },

  ru: {
    menu_new_game: "Новая игра",
    menu_continue: "Продолжить",
    menu_controls: "Управление",
    menu_credits: "Авторы",
    menu_settings: "Настройки",
    subtitle: "Скандинавская загадка небес",

    modal_close: "Закрыть",
    modal_saves: "Сохранения",
    modal_slots_full: "Слоты заполнены",
    modal_continue: "Продолжить",
    modal_credits: "Авторы",
    modal_controls: "Управление",
    modal_settings: "Настройки",
    modal_quit: "Выйти в главное меню?",

    settings_volume: "Громкость музыки",
    settings_mute: "Выключить музыку",
    settings_difficulty: "Сложность",
    settings_diff_easy: "Лёгкая · 5 загадок",
    settings_diff_normal: "Обычная · 10 загадок",
    settings_diff_hard: "Сложная · 20 загадок",
    settings_diff_note: "Сложность применится к следующей новой игре.",
    settings_language: "Язык",

    controls_dialogue: "Диалог",
    controls_dialogue_desc: "Продолжить диалог. Пока текст печатается — перемотать до конца строки",
    controls_esc_desc: "Пропустить всё вступление и сразу перейти к карте",
    controls_map: "Карта",
    controls_move_mouse: "Двигать мышь",
    controls_move_mouse_desc: "Наклонять и вращать карту Скандинавии",
    controls_click_marker: "Клик по маркеру",
    controls_click_marker_desc: "Выбрать аэропорт",
    controls_hud: "Игровой интерфейс",
    controls_settings: "Настройки",
    controls_settings_desc: "Настроить громкость музыки или выключить её",
    controls_exit: "Выход",
    controls_exit_desc: "Завершить текущую игру и вернуться в главное меню",
    controls_click: "Клик",

    credits_desc: "Игра в стиле визуальной новеллы + загадки про аэропорты, основанная на ранней терминальной версии игры с загадками.",
    credits_team: "Команда:",
    credits_role_art: "Арт & дизайн & музыка",
    credits_role_frontend: "Фронтенд",
    credits_role_backend: "Бэкенд",

    status_turn: "Ход",
    status_score: "Очки",
    status_co2: "CO₂ израсходовано",
    status_fuel: "Топливо",
    status_location: "Местоположение",
    status_pts: "очк.",

    rival_you: "Вы",
    rival_vs: "против",

    riddle_label: "Загадка",
    riddle_placeholder: "Загадка этого раунда появится здесь.",

    slot_choose: "Выберите сохранение:",
    slot_empty: "Пока нет сохранённых игр.",
    slot_continue: "Выберите сохранение, чтобы продолжить:",
    slot_full: "Все 3 слота заняты. Выберите один, чтобы перезаписать новой игрой:",
    slot_label_slot: "Слот",
    slot_flights_left: "перелётов осталось",

    char_tori: "Тори",
    char_lumi: "Луми",
    char_merchant: "Торговец",

    hud_quit_text: "Текущая игра будет потеряна.",
    hud_stay: "Остаться",
    hud_quit: "Выйти",

    btn_start: "Начать",
    btn_next_round: "Следующий раунд",
    shop_unlocked: "Зайти на Тори!",
    shop_locked: "Сделай перелёт, чтобы открыть тори",
    game_end_msg: "Очки подсчитаны. Летим домой!!",

    controls_hint: "твоё текущее местоположение светится золотом - кликни по любому другому аэропорту, чтобы лететь туда как ответ",
    shopbtn_label: "Хельсинки Тори",
    shopbtn_sub: "Купить подсказку · 1 ход",

    shop_title: "Хельсинки Тори - Прилавок торговца",
    shop_pitch: "Добро пожаловать, пилот. Застрял на загадке? За один ход я дам тебе ответ на ту, что у тебя в кармане.",
    shop_cost_label: "Цена",
    shop_cost_value: "1 ход",
    shop_cost_sub: "(ты пропустишь следующий раунд)",
    shop_get_label: "Ты получишь",
    shop_get_value: "Верный аэропорт для активной загадки",
    shop_buy: "Купить подсказку",
    shop_later: "Может, позже",
    shop_reveal: "Торговец наклоняется ближе: \"{answer}\"",
    shop_forgot: "…торговец забыл.",
    shop_err_nosave: "Не удалось найти сохранение. Вернись на карту.",
    shop_err_poor: "Не хватает топлива на это. Сначала полетай ещё.",
    shop_err_notfound: "Сохранение не найдено. Попробуй вернуться на карту.",
    shop_err_unavailable: "Торговец недоступен. Попробуй позже.",

    ending_menu: "Главное меню",
    gameover_credits_art: "арт & сценарий",
    gameover_credits_frontend: "фронтенд",
    gameover_credits_backend: "бэкенд",
    gameover_credits_tag: "Нажми выход, если сможешь.",
    gameover_credits_exit: "Выход",

    err_new_game: "Не удалось начать новую игру.",
    err_load_saves: "Не удалось загрузить сохранения.",

    title_index: "Tori Adventure",
    title_intro: "Tori Adventure - Правила",
    title_map: "Карта Скандинавии",
    title_shop: "Tori Adventure - Хельсинки Тори",
    title_win: "Tori Adventure - Победа",
    title_gameover: "Tori Adventure - Конец игры",

    intro_0: ["Привет, пилот! Я Тори!! Добро пожаловать на борт!!!", "Мы летаем на стороне добра скандинавского авиарынка."],
    intro_1: ["Каждый раунд мы получаем загадку о скандинавском аэропорте.", "Когда уверен в ответе, кликни по аэропорту на карте, чтобы зафиксировать его!"],
    intro_2: ["Верный ответ: полные очки, твой самолёт летит прямо в выбранный аэропорт.", "Неверный ответ: придётся делать крюк до настоящего. Чем дальше ошибся, тем больше теряешь очков и топлива."],
    intro_3: ["Застрял на загадке? Лети на тори!!!. Там торговец продаст тебе ответ.", "Но это стоит хода!!! Ты пропустишь следующий раунд если купишь ответ. "],
    intro_4: ["Хм! Так ты и есть новый пилот?", "Я Луми. Я летаю для конкурирующей авиакомпании и не промахиваюсь!!"],
    intro_5: ["Мы с Луми боремся за скандинавское небо. Кто наберёт больше очков, забирает этот рынок."],
    intro_6: ["Даже не пытайся лошок!! Небо моё, хехе~"],
    intro_7: ["Не давай ей себя задеть, пилот. Обойди её по очкам, пока не кончились ходы, и мы победим!", "А теперь кликни по карте, чтобы выбрать стартовый аэропорт. Удачи!"],

    win_0: ["Мы сделали это, пилот!", "Наша авиакомпания захватила скандинавское небо, а фирма Луми может сворачиваться!!"],
    win_1: ["Это нечестно!!!! Требую реванш!!!!"],
    win_2: ["В любое время, Луми. В любое время."],
    win_3: ["Спасибо, что летела с нами. Рынок твой, капитан!!"],

    gameover_0: ["Вот это был полёт, пилот!", "Пусть мы и потеряли рынок но это было нечто!"],
    gameover_1: ["Хехе~ В следующий раз повезёт больше, лошок!", "В следующий раз постарайся не заблудиться в собственном дворе, м?"],
    gameover_2: ["Ой, ну дай нам передохнуть, Луми! Это всего лишь игра."],
    gameover_3: ["Эй, прости, что опоздала! У меня были твои ключи.", "Дверь всё равно была открыта. Хехех."],
    gameover_4: ["Тебе правда стоит запирать дверь, знаешь?", "Любой может просто войти, даже Луми."],
    gameover_5: ["Вот это денёк выдался, да?", "Мы были тааак близко к победе. Так близко к захвату рынка."],
    gameover_6: ["…знаешь, я всё думаю об этом."],
    gameover_7: ["Думаю об этом. Думаю об этом.", "Просто прокручиваю это в голове снова и снова."],
    gameover_8: ["О том, что мы сегодня потеряли."],
    gameover_9: ["Эй… ты вообще меня слушаешь, пилот?", "Ты понимаешь, что на самом деле значит \"потерять рынок\"?"],
    gameover_10: ["Долги. Юристы. Банк стучится в мою дверь.", "Всё, что я построила сука пропало!!И всё из-за тебя!!"],
    gameover_11: ["Я доверила тебе штурвал.", "А ты отдал всё ей.", "Думаю, пора нам закончить эту маленькую договорённость."],

    shop_base_0: ["Эй, старый друг! Привела к твоему прилавку нового пилота."],
    shop_base_1: ["Тори, дорогая. Всегда рад.", "Итак… нужен ответ для загадки, верно?"],
    shop_lumi: ["Хм! Уже покупаешь подсказки?", "Какой ты жалок пилот. Поистине."],
    shop_closing: ["Не обращай на неё внимания. Доверься торговцу. Он лучший в деле."],

    loading: ["Готовим самолёт к взлёту", "Почти готово", "Очень медленный компьютер...", "подбираем нужный цвет", "колдуем над бэкендом", "рисуем новых персонажей", "Пытаемся получить права для самолета", "Теперь можно играть"],

    riddle_helsinki: "Я главный аэропорт страны тысячи озёр, и отсюда часто начинается путь в Азию. Какой я аэропорт?",
    riddle_rovaniemi: "Я встречаю гостей на полярном круге и я сосед Деда Мороза. Какой я аэропорт?",
    riddle_oulu: "Я нахожусь в северном технологическом городе, где любят электронику и IT. Какой я аэропорт?",
    riddle_turku: "Я рядом со старой столицей Финляндии и Балтийским морем. Какой я аэропорт?",
    riddle_tampere: "Я обслуживаю промышленный город и люблю рок-фестивали. Какой я аэропорт?",
    riddle_stockholm: "Я главный аэропорт королевства и ношу имя столицы. Какой я аэропорт?",
    riddle_gothenburg: "Я воздушные ворота второго по величине города и морского порта. Какой я аэропорт?",
    riddle_kiruna: "Я нахожусь далеко на севере, рядом с шахтами и северным сиянием. Какой я аэропорт?",
    riddle_malmo: "Я рядом с мостом, который ведёт в Данию. Какой я аэропорт?",
    riddle_oslo: "Я главный аэропорт страны фьордов. Какой я аэропорт?",
    riddle_bergen: "Я нахожусь в городе, где часто идёт дождь и начинаются фьорды. Какой я аэропорт?",
    riddle_trondheim: "Я рядом с историческим городом викингов. Какой я аэропорт?",
    riddle_tromso: "Я далеко за полярным кругом и часто вижу северное сияние. Какой я аэропорт?",
    riddle_stavanger: "Я обслуживаю нефтяную столицу Норвегии. Какой я аэропорт?",
    riddle_copenhagen: "Я главный аэропорт страны русалочки. Какой я аэропорт?",
    riddle_aalborg: "Я нахожусь в северной части страны, рядом с Лим-фьордом. Какой я аэропорт?",
  },
};

let current = DEFAULT_LANG;
try {
  const saved = localStorage.getItem(LANG_KEY);
  if (saved && SUPPORTED.includes(saved)) current = saved;
} catch {}

if (typeof document !== "undefined") {
  document.documentElement.lang = current;
}

export function getLang() {
  return current;
}

export function setLang(lang) {
  if (!SUPPORTED.includes(lang) || lang === current) return;
  current = lang;
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {}
  if (typeof document !== "undefined") document.documentElement.lang = lang;
  window.dispatchEvent(new CustomEvent("tori:langchange", { detail: { lang } }));
}

export function t(key, vars) {
  const table = DICT[current] || DICT.en;
  let val = table[key];
  if (val === undefined) val = DICT.en[key];
  if (val === undefined) return key;
  if (typeof val === "string" && vars) {
    return val.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
  }
  return val;
}

export function onLangChange(cb) {
  window.addEventListener("tori:langchange", cb);
  return () => window.removeEventListener("tori:langchange", cb);
}

export function setDocTitle(key) {
  if (typeof document !== "undefined") document.title = t(key);
}
