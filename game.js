// Element Explorers — game logic. Plain JavaScript, no build step (works on GitHub Pages).
{
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const range = (a, b) => ELEMENTS.filter((e) => e.n >= a && e.n <= b);
  const byN = {};
  ELEMENTS.forEach((e) => (byN[e.n] = e));

  // ---------- Saved progress (stays in this browser only) ----------
  const store = {
    get(k, d) { try { const v = localStorage.getItem("ee:" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("ee:" + k, JSON.stringify(v)); } catch {} },
  };
  const S = {
    got: new Set(store.get("got", [])),
    stars: store.get("stars", 0),
    sound: store.get("sound", true),
    std: store.get("std", false),
  };

  // Family colors become CSS classes like .f-alkali
  const famCss = document.createElement("style");
  famCss.textContent = Object.entries(FAMILIES).map(([k, f]) => `.f-${k}{--fam:${f.color}}`).join("") + ".nosay .say{display:none}";
  document.head.appendChild(famCss);

  // ---------- Sound, speech, confetti ----------
  let ac;
  function tone(freqs, dur = 0.12, type = "triangle") {
    if (!S.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const t = ac.currentTime;
      freqs.forEach((f, i) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = type; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t + i * dur);
        g.gain.exponentialRampToValueAtTime(0.18, t + i * dur + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + i * dur + dur);
        o.connect(g).connect(ac.destination);
        o.start(t + i * dur); o.stop(t + i * dur + dur + 0.05);
      });
    } catch {}
  }
  const sfx = {
    pop: () => tone([880], 0.07),
    right: () => tone([523, 659, 784, 1047], 0.09),
    wrong: () => tone([260, 200], 0.14, "sine"),
    win: () => tone([523, 659, 784, 1047, 1319, 1568], 0.11),
  };

  const canSay = "speechSynthesis" in window;
  if (!canSay) document.body.classList.add("nosay");
  function say(text) {
    if (!canSay) return;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.rate = 0.9; u.pitch = 1.1; speechSynthesis.speak(u); } catch {}
  }

  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  function confetti() {
    if (calm.matches) return;
    const box = $("#confetti"), cols = Object.values(FAMILIES).map((f) => f.color);
    for (let i = 0; i < 60; i++) {
      const p = document.createElement("i");
      p.style.left = Math.random() * 100 + "vw";
      p.style.background = cols[i % cols.length];
      p.style.animationDelay = Math.random() * 0.3 + "s";
      p.style.setProperty("--dx", Math.random() * 200 - 100 + "px");
      p.style.setProperty("--r", Math.random() * 720 + "deg");
      box.appendChild(p);
      setTimeout(() => p.remove(), 2400);
    }
  }

  // ---------- Pictures: element pets and Atty the mascot ----------
  const INK = "#2b2250";
  const starPath = (cx, cy, R, r) => {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const a = (Math.PI / 5) * i - Math.PI / 2, rad = i % 2 ? r : R;
      d += (i ? "L" : "M") + (cx + rad * Math.cos(a)).toFixed(1) + " " + (cy + rad * Math.sin(a)).toFixed(1);
    }
    return d + "Z";
  };
  const EYE = {
    round: (x) => `<circle cx="${x}" cy="44" r="7" fill="${INK}"/><circle cx="${x + 2.5}" cy="41.5" r="2.4" fill="#fff"/>`,
    wide: (x) => `<circle cx="${x}" cy="44" r="10" fill="#fff" stroke="${INK}" stroke-width="2.5"/><circle cx="${x + 1}" cy="45" r="5.5" fill="${INK}"/><circle cx="${x + 3}" cy="42.5" r="2" fill="#fff"/>`,
    small: (x) => `<circle cx="${x}" cy="44" r="4.5" fill="${INK}"/>`,
    happy: (x) => `<path d="M${x - 7} 47Q${x} 37 ${x + 7} 47" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    shut: (x) => `<path d="M${x - 7} 43Q${x} 50 ${x + 7} 43" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    star: (x) => `<path d="${starPath(x, 44, 9, 4)}" fill="${INK}"/>`,
  };
  const line = (d, w = 4) => `<path d="${d}" stroke="${INK}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  const MOUTH = {
    open: `<path d="M38 58Q50 74 62 58Z" fill="${INK}"/><path d="M44 66Q50 63 56 66Q50 70 44 66Z" fill="#ff8fab"/>`,
    big: line("M36 58Q50 72 64 58"),
    smile: line("M39 60Q50 69 61 60"),
    tiny: line("M44 61Q50 66 56 61", 3.5),
    oh: `<ellipse cx="50" cy="62" rx="4.5" ry="5.5" fill="${INK}"/>`,
    tongue: line("M38 59Q50 70 62 59") + `<path d="M46 65Q50 73 54 65Z" fill="#ff8fab"/>`,
    smirk: line("M41 63Q53 67 61 57"),
    wavy: line("M37 62q4-5 8 0t8 0t8 0t8 0", 3.5),
  };
  const CHEEKS = `<ellipse cx="26" cy="56" rx="6" ry="4" fill="#ff8fab" opacity=".55"/><ellipse cx="74" cy="56" rx="6" ry="4" fill="#ff8fab" opacity=".55"/>`;
  const FACES = {
    alkali: () => EYE.wide(36) + EYE.wide(64) + MOUTH.open,
    alkaline: () => EYE.happy(36) + EYE.happy(64) + MOUTH.big + CHEEKS,
    transition: () => line("M28 31L42 34") + line("M72 31L58 34") + EYE.round(36) + EYE.round(64) + MOUTH.smile,
    post: () => EYE.round(36) + EYE.round(64) + MOUTH.tiny + CHEEKS,
    metalloid: () => line("M27 29Q36 23 44 29") + EYE.wide(36) + EYE.small(64) + MOUTH.oh,
    nonmetal: () => EYE.round(36) + EYE.round(64) + MOUTH.tongue + CHEEKS,
    halogen: () => EYE.round(36) + EYE.happy(64) + MOUTH.smirk,
    noble: () => EYE.shut(36) + EYE.shut(64) + MOUTH.tiny + CHEEKS,
    lanthanide: () => EYE.star(36) + EYE.star(64) + MOUTH.open,
    actinide: () => EYE.round(36) + EYE.round(64) + MOUTH.wavy,
  };
  function pet(e, { mystery = false, cls = "", belly } = {}) {
    const label = mystery ? "?" : belly ?? e.s;
    const face = mystery
      ? `<text x="50" y="62" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="40" fill="${INK}" opacity=".55">?</text>`
      : FACES[e.cat]();
    const glow = !mystery && e.cat === "actinide" ? `<circle cx="50" cy="54" r="47" class="pb" opacity=".35"/>` : "";
    return `<span class="pet ${mystery ? "" : "f-" + e.cat} ${cls}" role="img" aria-label="${mystery ? "Mystery element" : esc(e.name) + " pet"}"><svg viewBox="0 0 100 100" aria-hidden="true">
      <ellipse cx="50" cy="96" rx="30" ry="4" fill="#000" opacity=".12"/>${glow}
      <circle cx="50" cy="54" r="40" class="pb"/>
      <path d="M14 66A40 40 0 0 0 86 66A42 30 0 0 1 14 66Z" fill="#000" opacity=".07"/>
      <ellipse cx="33" cy="28" rx="11" ry="6" fill="#fff" opacity=".5" transform="rotate(-28 33 28)"/>
      ${face}
      ${mystery ? "" : `<text x="50" y="87" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="14" fill="${INK}" opacity=".65">${esc(label)}</text>`}
    </svg></span>`;
  }
  const ATTY = `<svg viewBox="0 0 100 100" aria-hidden="true">
    <g class="orb"><ellipse cx="50" cy="50" rx="47" ry="16" fill="none" stroke="#74a7ff" stroke-width="3"/><circle cx="97" cy="50" r="5" fill="#74a7ff"/></g>
    <g class="orb orb2"><ellipse cx="50" cy="50" rx="16" ry="47" fill="none" stroke="#ffd43b" stroke-width="3"/><circle cx="50" cy="3" r="5" fill="#ffd43b"/></g>
    <circle cx="50" cy="50" r="24" fill="#ff6b9d"/><ellipse cx="42" cy="38" rx="7" ry="4" fill="#fff" opacity=".45"/>
    <circle cx="42" cy="48" r="4" fill="${INK}"/><circle cx="58" cy="48" r="4" fill="${INK}"/>
    <path d="M42 57Q50 64 58 57" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>`;
  document.querySelectorAll("[data-atty]").forEach((el) => (el.innerHTML = ATTY));

  // ---------- Facts helpers ----------
  const stateOf = (e) => (GASES.includes(e.n) ? "Gas" : LIQUIDS.includes(e.n) ? "Liquid" : e.n >= 100 ? "Too rare to see" : "Solid");
  const stars = (n) => `<span class="stars" aria-label="${n} of 3 stars">${"★".repeat(n)}${"☆".repeat(3 - n)}</span>`;
  const story = (e) => (SYMBOL_STORIES[e.n] ? `<p class="story">Why ${e.s}? ${esc(SYMBOL_STORIES[e.n])}</p>` : "");
  const CHEERS = ["Awesome!", "You're a star scientist!", "Brilliant!", "Wow, great job!", "Super smart!", "Nailed it!"];

  // ---------- Header: score, color switch, sound ----------
  function updateScore() {
    $("#starCount").textContent = S.stars;
    $("#gotLine").textContent = `You've collected ${S.got.size} of 118 element pets.`;
    document.querySelectorAll(".tile").forEach((t) => t.classList.toggle("got", S.got.has(+t.dataset.n)));
  }
  function award(e, n) {
    S.stars += n; store.set("stars", S.stars);
    let fresh = false;
    if (n > 0 && !S.got.has(e.n)) { S.got.add(e.n); store.set("got", [...S.got]); fresh = true; }
    updateScore();
    return fresh;
  }
  function applyStd() {
    document.body.classList.toggle("std", S.std);
    const b = $("#colorSw"), label = S.std ? "Standard colors" : "Rainbow colors";
    b.setAttribute("aria-checked", String(!S.std));
    b.setAttribute("aria-label", "Rainbow colors");
    b.querySelector(".swl").textContent = label;
  }
  function applySound() {
    const b = $("#soundBtn");
    b.setAttribute("aria-pressed", String(S.sound));
    b.textContent = S.sound ? "Sound on" : "Sound off";
  }
  $("#colorSw").addEventListener("click", () => { S.std = !S.std; store.set("std", S.std); applyStd(); sfx.pop(); });
  $("#soundBtn").addEventListener("click", () => { S.sound = !S.sound; store.set("sound", S.sound); applySound(); sfx.pop(); });

  // ---------- Periodic table ----------
  let highlight = null;
  function buildTable() {
    const t = $("#ptable");
    t.innerHTML =
      ELEMENTS.map((e) => `<button class="tile f-${e.cat}" data-n="${e.n}" style="grid-column:${e.x};grid-row:${e.y}" aria-label="${esc(e.name)}, number ${e.n}"><span class="num">${e.n}</span><span class="sym">${e.s}</span><span class="nm">${esc(e.name)}</span></button>`).join("") +
      `<div class="ph f-lanthanide" style="grid-column:3;grid-row:6">57–71</div><div class="ph f-actinide" style="grid-column:3;grid-row:7">89–103</div>`;
    t.addEventListener("click", (ev) => { const b = ev.target.closest(".tile"); if (b) { sfx.pop(); openCard(byN[b.dataset.n]); } });
    const lg = $("#legend");
    lg.innerHTML = Object.entries(FAMILIES).map(([k, f]) => `<button class="chip f-${k}" data-cat="${k}" aria-pressed="false"><span class="dot"></span>${f.label}</button>`).join("");
    lg.addEventListener("click", (ev) => {
      const c = ev.target.closest(".chip"); if (!c) return;
      highlight = highlight === c.dataset.cat ? null : c.dataset.cat;
      lg.querySelectorAll(".chip").forEach((x) => { const on = x.dataset.cat === highlight; x.classList.toggle("on", on); x.setAttribute("aria-pressed", String(on)); });
      t.querySelectorAll(".tile").forEach((x) => x.classList.toggle("dim", !!highlight && byN[x.dataset.n].cat !== highlight));
      sfx.pop();
    });
  }

  // ---------- Fact card ----------
  const dlg = $("#card");
  function openCard(e) {
    const f = FAMILIES[e.cat];
    $("#cardBody").innerHTML = `
      <div class="cardtop f-${e.cat}">${pet(e, { cls: "pop" })}<div><div class="num"><b>Number ${e.n}</b></div><div class="sym">${e.s}</div><h2 id="cardName">${esc(e.name)}</h2></div></div>
      <div class="cardbody">
        <div class="facts"><span>${f.label}</span><span>${stateOf(e)}</span>${e.n >= 95 ? "<span>Made by scientists</span>" : ""}${S.got.has(e.n) ? "<span>★ In my sticker book</span>" : ""}</div>
        <p class="useline"><span aria-hidden="true">${USES[e.n][0]}</span> Used for: ${esc(USES[e.n][1])}</p>
        <p class="mood">Personality: ${f.mood}. ${esc(f.moodText)}</p>
        <p>${esc(e.fact)}</p>${story(e)}
        <div class="row"><button class="say" data-say="${esc(e.name + ". Used for: " + USES[e.n][1] + ". " + e.fact)}">Say it</button><button class="btn small" data-close>Close</button></div>
      </div>`;
    dlg.showModal();
  }
  dlg.addEventListener("click", (ev) => { if (ev.target === dlg || ev.target.closest("[data-close]")) dlg.close(); });

  // Speaker buttons anywhere on the page
  document.addEventListener("click", (ev) => { const b = ev.target.closest("[data-say]"); if (b) say(b.dataset.say); });

  // ---------- Levels and setup screens ----------
  const LEVELS = [
    { id: "starter", label: "Starter", sub: "1 to 20", pool: () => range(1, 20) },
    { id: "everyday", label: "Everyday", sub: "things around you", pool: () => EVERYDAY.map((n) => byN[n]) },
    { id: "explorer", label: "Explorer", sub: "21 to 56", pool: () => range(21, 56) },
    { id: "expert", label: "Expert", sub: "57 to 118", pool: () => range(57, 118) },
    { id: "all", label: "All 118", sub: "everything!", pool: () => ELEMENTS },
    ...Object.entries(FAMILIES).map(([k, f]) => ({ id: "fam-" + k, label: f.label, fam: k, pool: () => ELEMENTS.filter((e) => e.cat === k) })),
  ];
  const chip = (v, label, sub, cur, fam) =>
    `<button class="chip ${fam ? "f-" + fam : ""} ${v === cur ? "on" : ""}" data-v="${v}" aria-pressed="${v === cur}">${fam ? '<span class="dot"></span>' : ""}${label}${sub ? ` <small>${sub}</small>` : ""}</button>`;

  function setupHTML(game, title, intro, extra) {
    const lv = store.get(game + ":lv", "starter");
    return `<div class="panel setup"><span class="atty bob">${ATTY}</span><div>
      <h1>${title}</h1><p class="bubble">${intro}</p>
      <h3>Choose a level</h3><div class="chips" data-group="lv">${LEVELS.filter((l) => !l.fam).map((l) => chip(l.id, l.label, l.sub, lv)).join("")}</div>
      <h3>Or pick one family</h3><div class="chips" data-group="lv">${LEVELS.filter((l) => l.fam).map((l) => chip(l.id, l.label, "", lv, l.fam)).join("")}</div>
      ${extra}
      <div class="startrow"><button class="btn" data-start>Let's play!</button></div></div></div>`;
  }
  function wireChips(box, game) {
    box.querySelectorAll("[data-group] .chip").forEach((c) =>
      c.addEventListener("click", () => {
        const g = c.parentElement.dataset.group;
        box.querySelectorAll(`[data-group="${g}"] .chip`).forEach((x) => { x.classList.toggle("on", x === c); x.setAttribute("aria-pressed", String(x === c)); });
        store.set(game + ":" + g, c.dataset.v);
        sfx.pop();
      })
    );
  }
  function newRound(game) {
    const lv = LEVELS.find((l) => l.id === store.get(game + ":lv", "starter")) || LEVELS[0];
    const pool = lv.pool();
    return { pool, items: shuffle(pool).slice(0, 10), i: 0, stars: 0, fresh: [] };
  }
  const barHTML = (r) => `<div class="bar"><span>Element ${r.i + 1} of ${r.items.length}</span><span class="meter"><i style="width:${(r.i / r.items.length) * 100}%"></i></span><span>${r.stars} ★ this round</span><button class="btn ghost small" data-quit>Change level</button></div>`;
  const revealHTML = (e, n, fresh, last) => `<div class="reveal">${pet(e, { cls: "pop" })}<div>
      <h2>${esc(e.name)} (${e.s}) ${stars(n)}</h2>
      <p>${esc(e.fact)}</p>${story(e)}
      ${fresh ? '<p class="mood">New sticker for your book!</p>' : ""}
      <div class="under"><button class="say" data-say="${esc(e.name + ". " + e.fact)}">Say it</button><button class="btn" data-next>${last ? "See my stars!" : "Next element"}</button></div>
    </div></div>`;

  function results(box, r, again, setup) {
    const max = r.items.length * 3, ratio = r.stars / max;
    const msg = ratio >= 0.8 ? "Amazing! You're a real element expert!" : ratio >= 0.5 ? "Great work! Keep exploring to collect more stars." : "Good try! Every scientist learns by practicing. Play again!";
    box.innerHTML = `<div class="panel results"><span class="atty bob">${ATTY}</span>
      <div class="big">${r.stars} of ${max} stars!</div><p>${msg}</p>
      ${r.fresh.length ? `<h3>New stickers for your book</h3><div class="newrow">${r.fresh.map((e) => pet(e, { cls: "pop" })).join("")}</div>` : ""}
      <div class="startrow" style="justify-content:center"><button class="btn" data-again>Play again</button><button class="btn alt" data-quit>Choose a level</button></div></div>`;
    sfx.win();
    if (ratio >= 0.5) confetti();
    box.querySelector("[data-again]").onclick = again;
    box.querySelector("[data-quit]").onclick = setup;
  }

  // ---------- Game 1: Clue Quiz ----------
  const Q = { box: $("#quizBox"), r: null, cur: null };
  function quizSetup() {
    Q.r = null;
    Q.box.innerHTML = setupHTML("quiz", "Clue Quiz", "I'll give you clues about a mystery element. Guess it with fewer clues to win more stars!", "");
    wireChips(Q.box, "quiz");
    Q.box.querySelector("[data-start]").onclick = () => { Q.r = newRound("quiz"); quizAsk(); };
  }
  function cluesFor(e) {
    const masked = e.fact.replace(new RegExp(e.name + "|aluminum|cesium", "gi"), "▢▢▢");
    const st = stateOf(e);
    const where = st === "Too rare to see" ? "so rare that scientists can only make a few atoms of me at a time"
      : `a ${st.toLowerCase()} at room temperature`;
    return [masked, `I belong to the ${FAMILIES[e.cat].label.toLowerCase()} family, and I'm ${where}.`, `My atomic number is ${e.n}, and my symbol starts with "${e.s[0]}".`];
  }
  function quizAsk() {
    const r = Q.r, e = r.items[r.i];
    const others = shuffle((r.pool.length >= 4 ? r.pool : ELEMENTS).filter((x) => x !== e)).slice(0, 3);
    const c = (Q.cur = { e, shown: 1, done: false, clues: cluesFor(e) });
    Q.box.innerHTML = `<div class="panel">${barHTML(r)}
      <div class="stage"><div id="qpet">${pet(e, { mystery: true })}</div>
        <div><ol class="clues" id="clues"></ol><div class="under"><button class="btn ghost small" id="moreClue">Give me another clue</button></div></div></div>
      <div class="opts" id="opts">${shuffle([e, ...others]).map((o) => `<button class="opt" data-n="${o.n}"><span class="sq">${o.s}</span><span>${esc(o.name)}</span></button>`).join("")}</div>
      <p class="feedback" id="fb" aria-live="polite"></p><div id="after"></div></div>`;
    const showClues = () => {
      $("#clues").innerHTML = c.clues.slice(0, c.shown).map((t, i) => `<li><b>Clue ${i + 1}</b><span>${esc(t)}</span><button class="say" data-say="${esc(t.replace(/▢+/g, "blank"))}">Say</button></li>`).join("");
      $("#moreClue").disabled = c.shown >= 3;
    };
    const fb = (t, k) => { const p = $("#fb"); p.textContent = t; p.className = "feedback " + (k || ""); };
    showClues();
    $("#moreClue").onclick = () => { if (c.shown < 3 && !c.done) { c.shown++; showClues(); sfx.pop(); } };
    Q.box.querySelector("[data-quit]").onclick = quizSetup;
    $("#opts").onclick = (ev) => {
      const b = ev.target.closest(".opt");
      if (!b || b.disabled || c.done) return;
      if (+b.dataset.n === e.n) return finish(4 - c.shown);
      b.classList.add("no"); b.disabled = true; sfx.wrong();
      if (c.shown < 3) { c.shown++; showClues(); fb("Ooh, not that one! Here's another clue.", "bad"); }
      else finish(0);
    };
    function finish(n) {
      c.done = true;
      Q.box.querySelectorAll(".opt").forEach((o) => { o.disabled = true; if (+o.dataset.n === e.n) o.classList.add("yes"); });
      $("#qpet").innerHTML = pet(e, { cls: "pop" });
      $("#moreClue").hidden = true;
      const fresh = award(e, n);
      r.stars += n;
      if (fresh) r.fresh.push(e);
      if (n) { sfx.right(); confetti(); fb(pick(CHEERS), "good"); } else fb(`It was ${e.name}! You'll get it next time.`, "");
      const last = r.i + 1 >= r.items.length;
      $("#after").innerHTML = revealHTML(e, n, fresh, last);
      const next = Q.box.querySelector("[data-next]");
      next.onclick = () => { r.i++; last ? results(Q.box, r, () => { Q.r = newRound("quiz"); quizAsk(); }, quizSetup) : quizAsk(); };
      next.focus({ preventScroll: true });
    }
  }

  // ---------- Game 2: Fill the Letters ----------
  const L = { box: $("#lettersBox"), r: null, cur: null };
  function lettersSetup() {
    L.r = null; L.cur = null;
    const mode = store.get("letters:mode", "name"), diff = store.get("letters:diff", "easy");
    const extra = `<h3>Puzzle type</h3><div class="chips" data-group="mode">${chip("name", "Fill the name", "", mode)}${chip("symbol", "Find the symbol", "", mode)}${chip("mix", "Mix them up", "", mode)}</div>
      <h3>How tricky?</h3><div class="chips" data-group="diff">${chip("easy", "Easy", "a few letters missing", diff)}${chip("medium", "Medium", "half missing", diff)}${chip("hard", "Hard", "only the first letter shown", diff)}</div>`;
    L.box.innerHTML = setupHTML("letters", "Fill the Letters", "Look at the element and fill in the missing letters. Tap the letter buttons or type on your keyboard!", extra);
    wireChips(L.box, "letters");
    L.box.querySelector("[data-start]").onclick = () => { L.r = newRound("letters"); lettersAsk(); };
  }
  function lettersAsk() {
    const r = L.r, e = r.items[r.i];
    let mode = store.get("letters:mode", "name");
    if (mode === "mix") mode = Math.random() < 0.5 ? "name" : "symbol";
    const diff = store.get("letters:diff", "easy");
    const ans = (mode === "name" ? e.name : e.s).toUpperCase();
    let hide;
    if (mode === "symbol") hide = diff === "easy" && ans.length > 1 ? [1] : [...ans].map((_, i) => i);
    else {
      const k = diff === "easy" ? Math.min(2, Math.max(1, Math.round(ans.length / 4))) : diff === "medium" ? Math.ceil(ans.length / 2) : ans.length - 1;
      hide = shuffle([...ans].map((_, i) => i).slice(1)).slice(0, k);
    }
    const missing = hide.map((i) => ans[i]);
    const decoySrc = shuffle([...new Set([...(mode === "symbol" ? e.name.toUpperCase() : ""), ..."AEIOURSTLNMCBDGKP"])]).filter((ch) => !missing.includes(ch));
    const bank = shuffle([...missing, ...decoySrc.slice(0, Math.min(12, Math.max(6, missing.length + 3)) - missing.length)]).map((ch) => ({ ch, used: false }));
    const c = (L.cur = { e, mode, ans, hide: new Set(hide), filled: new Set(), bank, miss: 0, hints: 0, done: false, active: null });
    const show = (i) => (mode === "symbol" && i > 0 ? ans[i].toLowerCase() : ans[i]);
    const nextActive = () => { c.active = [...c.hide].sort((a, b) => a - b).find((i) => !c.filled.has(i)) ?? null; };
    nextActive();

    L.box.innerHTML = `<div class="panel">${barHTML(r)}
      <div class="stage"><div id="lpet">${mode === "name" ? `<div class="bigtile f-${e.cat}"><span class="num">${e.n}</span><span class="sym">${e.s}</span></div>` : pet(e, { belly: "" })}</div>
        <div><p class="prompt">${mode === "name" ? `My symbol is ${e.s}. Fill in the missing letters of my name!` : `I'm ${esc(e.name)}. What's my symbol?`}</p>
          <div class="slots" id="slots"></div><div class="keys" id="keys"></div>
          <div class="under"><button class="btn ghost small" id="hint">Hint (costs a star)</button>${mode === "name" ? `<button class="say" data-say="${esc(e.name)}">Hear my name</button>` : ""}</div></div></div>
      <p class="feedback" id="lfb" aria-live="polite"></p><div id="lafter"></div></div>`;
    const fb = (t, k) => { const p = $("#lfb"); p.textContent = t; p.className = "feedback " + (k || ""); };
    const draw = () => {
      $("#slots").innerHTML = [...ans].map((_, i) => {
        if (!c.hide.has(i)) return `<span class="slot">${show(i)}</span>`;
        if (c.filled.has(i)) return `<span class="slot filled">${show(i)}</span>`;
        return `<button class="slot hole ${i === c.active ? "act" : ""}" data-i="${i}" aria-label="Empty letter ${i + 1}"></button>`;
      }).join("");
      $("#keys").innerHTML = c.bank.map((k, i) => `<button class="key ${k.used ? "used" : ""}" data-k="${i}" ${k.used ? 'tabindex="-1"' : ""}>${k.ch}</button>`).join("");
    };
    draw();
    L.box.querySelector("[data-quit]").onclick = lettersSetup;
    $("#slots").onclick = (ev) => { const s = ev.target.closest(".hole"); if (s && !c.done) { c.active = +s.dataset.i; draw(); } };
    $("#keys").onclick = (ev) => { const k = ev.target.closest(".key"); if (k) press(+k.dataset.k); };
    $("#hint").onclick = () => {
      if (c.done || c.active == null) return;
      const i = c.active, k = c.bank.find((b) => !b.used && b.ch === ans[i]);
      if (k) k.used = true;
      c.filled.add(i); c.hints++; sfx.pop(); nextActive(); draw(); check();
    };
    function press(ki) {
      const k = c.bank[ki];
      if (!k || k.used || c.done) return;
      const open = [...c.hide].filter((i) => !c.filled.has(i));
      const target = ans[c.active] === k.ch ? c.active : open.sort((a, b) => a - b).find((i) => ans[i] === k.ch);
      if (target == null) {
        c.miss++; sfx.wrong(); fb("Not that letter. Try another one!", "bad");
        const b = $(`#keys [data-k="${ki}"]`);
        if (b) { b.classList.add("no", "wob"); setTimeout(() => b.classList.remove("no", "wob"), 450); }
        return;
      }
      k.used = true; c.filled.add(target); sfx.pop(); fb("", "");
      nextActive(); draw(); check();
    }
    c.press = (ch) => { const i = c.bank.findIndex((b) => !b.used && b.ch === ch); if (i >= 0) press(i); else { c.miss++; sfx.wrong(); fb(`There's no ${ch} button. Try another letter!`, "bad"); } };
    function check() {
      if ([...c.hide].some((i) => !c.filled.has(i))) return;
      c.done = true;
      const pen = c.miss + c.hints * 2, n = pen === 0 ? 3 : pen <= 2 ? 2 : 1;
      const fresh = award(e, n);
      r.stars += n;
      if (fresh) r.fresh.push(e);
      sfx.right(); confetti(); fb(pick(CHEERS), "good");
      $("#hint").hidden = true;
      $("#keys").innerHTML = "";
      const last = r.i + 1 >= r.items.length;
      $("#lafter").innerHTML = revealHTML(e, n, fresh, last);
      const next = L.box.querySelector("[data-next]");
      next.onclick = () => { r.i++; last ? results(L.box, r, () => { L.r = newRound("letters"); lettersAsk(); }, lettersSetup) : lettersAsk(); };
      next.focus({ preventScroll: true });
    }
  }
  document.addEventListener("keydown", (ev) => {
    if (currentView !== "letters" || !L.cur || L.cur.done || dlg.open || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (/^[a-z]$/i.test(ev.key)) { ev.preventDefault(); L.cur.press(ev.key.toUpperCase()); }
  });

  // ---------- Sticker book ----------
  let bookFam = "all", resetArmed = false;
  function buildBook() {
    const list = ELEMENTS.filter((e) => bookFam === "all" || e.cat === bookFam);
    $("#bookLine").textContent = `${S.got.size} of 118 element pets collected. Win at least one star in a game to earn a sticker.`;
    $("#bookMeter").style.width = (S.got.size / 118) * 100 + "%";
    $("#bookFilter").innerHTML = chip("all", "All", "", bookFam) + Object.entries(FAMILIES).map(([k, f]) => chip(k, f.label, `${ELEMENTS.filter((e) => e.cat === k && S.got.has(e.n)).length}/${ELEMENTS.filter((e) => e.cat === k).length}`, bookFam, k)).join("");
    $("#book").innerHTML = list.map((e) => S.got.has(e.n)
      ? `<button class="stk" data-n="${e.n}">${pet(e)}<div class="lb">${esc(e.name)}</div><div class="n">${e.n} · ${e.s}</div></button>`
      : `<button class="stk locked" data-n="${e.n}" aria-label="Locked sticker, element ${e.n}">${pet(e, { mystery: true })}<div class="lb">Locked</div><div class="n">No. ${e.n}</div></button>`).join("");
  }
  $("#bookFilter").addEventListener("click", (ev) => { const c = ev.target.closest(".chip"); if (c) { bookFam = c.dataset.v; buildBook(); sfx.pop(); } });
  $("#book").addEventListener("click", (ev) => {
    const s = ev.target.closest(".stk"); if (!s) return;
    if (s.classList.contains("locked")) {
      s.classList.remove("wob"); void s.offsetWidth; s.classList.add("wob");
      $("#bookLine").textContent = `Sticker ${s.dataset.n} is still locked. Play Clue Quiz or Fill the Letters to win it!`;
    } else openCard(byN[s.dataset.n]);
  });
  $("#resetBtn").addEventListener("click", (ev) => {
    const b = ev.currentTarget;
    if (!resetArmed) { resetArmed = true; b.textContent = "Tap again to erase all stickers and stars"; setTimeout(() => { resetArmed = false; b.textContent = "Reset progress"; }, 4000); return; }
    resetArmed = false; b.textContent = "Reset progress";
    S.got.clear(); S.stars = 0; store.set("got", []); store.set("stars", 0);
    updateScore(); buildBook();
  });

  // ---------- Uses: what each element is used for ----------
  let useFam = "all";
  function buildUses() {
    const q = $("#useSearch").value.trim().toLowerCase();
    const list = ELEMENTS.filter((e) =>
      (useFam === "all" || (useFam === "everyday" ? EVERYDAY.includes(e.n) : e.cat === useFam)) &&
      (!q || [e.name, e.s, USES[e.n][1]].some((t) => t.toLowerCase().includes(q))));
    $("#useFilter").innerHTML = chip("all", "All", "", useFam) + chip("everyday", "Everyday", "", useFam) + Object.entries(FAMILIES).map(([k, f]) => chip(k, f.label, "", useFam, k)).join("");
    $("#useCount").textContent = list.length ? `Showing ${list.length} element${list.length > 1 ? "s" : ""}` : "No elements match. Try another word!";
    $("#usesGrid").innerHTML = list.map((e) => `<button class="use f-${e.cat}" data-n="${e.n}">
        <span class="em" aria-hidden="true">${USES[e.n][0]}</span>
        <span class="usetile"><b>${e.s}</b><small>${e.n}</small></span>
        <span class="ut"><b>${esc(e.name)}</b><span>${esc(USES[e.n][1])}</span></span></button>`).join("");
  }
  $("#useSearch").addEventListener("input", buildUses);
  $("#useFilter").addEventListener("click", (ev) => { const c = ev.target.closest(".chip"); if (c) { useFam = c.dataset.v; buildUses(); sfx.pop(); } });
  $("#usesGrid").addEventListener("click", (ev) => {
    const b = ev.target.closest(".use"); if (!b) return;
    const e = byN[b.dataset.n];
    say(`${e.name}. ${USES[e.n][1]}.`);
    openCard(e);
  });

  // ---------- Flash cards ----------
  const F = { box: $("#flashBox"), q: null };
  function flashSetup() {
    F.q = null;
    const front = store.get("flash:front", "symbol");
    const extra = `<h3>The front of each card shows</h3><div class="chips" data-group="front">${chip("symbol", "Symbol", "", front)}${chip("name", "Name", "", front)}${chip("use", "What it's used for", "", front)}</div>`;
    F.box.innerHTML = setupHTML("flash", "Flash Cards", "Look at the front of the card and say the answer out loud. Then flip it to check. Keep going until you know them all!", extra);
    wireChips(F.box, "flash");
    F.box.querySelector("[data-start]").onclick = flashStart;
  }
  function flashStart() {
    const lv = LEVELS.find((l) => l.id === store.get("flash:lv", "starter")) || LEVELS[0];
    const deck = shuffle(lv.pool());
    F.q = { queue: deck, total: deck.length, known: 0, flipped: false, front: store.get("flash:front", "symbol") };
    flashShow();
  }
  function flashShow() {
    const s = F.q, e = s.queue[0];
    if (!e) return flashDone();
    s.flipped = false;
    const [em, use] = USES[e.n];
    const front = s.front === "symbol"
      ? `<span class="bigtile f-${e.cat}"><span class="num">${e.n}</span><span class="sym">${e.s}</span></span><span class="ask">What's my name?</span>`
      : s.front === "name"
      ? `<span class="fname">${esc(e.name)}</span><span class="ask">What's my symbol?</span>`
      : `<span class="fem" aria-hidden="true">${em}</span><span class="fuse">${esc(use)}</span><span class="ask">Which element am I?</span>`;
    F.box.innerHTML = `<div class="panel">
      <div class="bar"><span>Learned ${s.known} of ${s.total}</span><span class="meter"><i style="width:${(s.known / s.total) * 100}%"></i></span><span>${s.queue.length} to go</span><button class="btn ghost small" data-quit>Change deck</button></div>
      <div class="flip" id="flip">
        <button class="fc front" id="fcFront" aria-label="Flip the card">${front}<span class="tapline">Tap to flip</span></button>
        <div class="fc back f-${e.cat}">${pet(e)}<div class="bk">
          <div class="bsym">${e.s} <small>No. ${e.n}</small></div><h2>${esc(e.name)}</h2>
          <p class="useline"><span aria-hidden="true">${em}</span> ${esc(use)}</p><p>${esc(e.fact)}</p>
          <button class="say" data-say="${esc(e.name + ". " + use)}">Say it</button></div></div>
      </div>
      <div class="fbtns"><button class="btn ghost" id="fcAgain" hidden>Still learning</button><button class="btn alt" id="fcFlip">Flip card</button><button class="btn" id="fcKnow" hidden>I knew it!</button></div>
      <p class="kbd">Keyboard: Space flips the card, left arrow means still learning, right arrow means I knew it.</p></div>`;
    F.box.querySelector("[data-quit]").onclick = flashSetup;
    $("#fcFront").onclick = F.flip;
    $("#fcFlip").onclick = F.flip;
    F.box.querySelector(".back").onclick = (ev) => { if (!ev.target.closest(".say")) F.flip(); };
    $("#fcKnow").onclick = F.know;
    $("#fcAgain").onclick = F.again;
  }
  F.flip = () => {
    const s = F.q; if (!s || !s.queue.length) return;
    s.flipped = !s.flipped;
    $("#flip").classList.toggle("on", s.flipped);
    $("#fcAgain").hidden = $("#fcKnow").hidden = !s.flipped;
    $("#fcFlip").textContent = s.flipped ? "Flip back" : "Flip card";
    sfx.pop();
  };
  F.know = () => { const s = F.q; if (!s || !s.flipped) return; s.queue.shift(); s.known++; sfx.right(); flashShow(); };
  F.again = () => {
    const s = F.q; if (!s || !s.flipped) return;
    const e = s.queue.shift();
    s.queue.splice(Math.min(3, s.queue.length), 0, e); // see it again soon
    sfx.pop(); flashShow();
  };
  function flashDone() {
    const s = F.q;
    F.box.innerHTML = `<div class="panel results"><span class="atty bob">${ATTY}</span>
      <div class="big">You learned all ${s.total}!</div><p>Amazing memory! Now test yourself in the Clue Quiz or Fill the Letters to win stickers.</p>
      <div class="startrow" style="justify-content:center"><button class="btn" data-again>Practice again</button><button class="btn alt" data-quit>Choose a deck</button></div></div>`;
    sfx.win(); confetti();
    F.box.querySelector("[data-again]").onclick = flashStart;
    F.box.querySelector("[data-quit]").onclick = flashSetup;
  }
  document.addEventListener("keydown", (ev) => {
    if (currentView !== "flash" || !F.q || !F.q.queue.length || dlg.open || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const onButton = ev.target.closest && ev.target.closest("button");
    if ((ev.key === " " || ev.key === "Enter") && !onButton) { ev.preventDefault(); F.flip(); }
    else if (ev.key === "ArrowRight") { ev.preventDefault(); F.know(); }
    else if (ev.key === "ArrowLeft") { ev.preventDefault(); F.again(); }
  });

  // ---------- Views (hash routes: #table, #uses, #flash, #quiz, #letters, #stickers) ----------
  const VIEWS = ["table", "uses", "flash", "quiz", "letters", "stickers"];
  let currentView = "table";
  function route() {
    const v = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : "table";
    currentView = v;
    VIEWS.forEach((x) => ($("#v-" + x).hidden = x !== v));
    document.querySelectorAll(".tabs a").forEach((a) => { const on = a.dataset.view === v; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
    if (v === "stickers") buildBook();
    if (v === "uses") buildUses();
    if (v === "flash" && !F.q) flashSetup();
    if (v === "quiz" && !Q.r) quizSetup();
    if (v === "letters" && !L.r) lettersSetup();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);

  buildTable();
  applyStd();
  applySound();
  updateScore();
  route();
}
