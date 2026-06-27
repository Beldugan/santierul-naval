/* Șantierul Naval al Evei — logica laboratorului de plutire
   Fără biblioteci externe. Rulează direct în browser. */
"use strict";
(function () {
  /* ---------- geometrie comună a bazinului ---------- */
  const TANK_H = 330, WATER_H = 225;        // px
  const SURFACE = TANK_H - WATER_H;          // y al suprafeței apei (de sus)
  const FLOOR = TANK_H - 12;                 // y al fundului

  /* poziția pe verticală a unui obiect plutitor/scufundat */
  function floatTop(densitate, h) {
    if (densitate >= 1) return FLOOR - h;                    // se scufundă pe fund
    return SURFACE - h * (1 - densitate);                    // plutește: cu cât e mai ușor, cu atât mai sus
  }

  /* ---------- progres + insigne (salvate local) ---------- */
  const STORE = "santierEva.v1";
  const state = load();
  function load() {
    try { return JSON.parse(localStorage.getItem(STORE)) || {}; }
    catch (e) { return {}; }
  }
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {}
  }
  function earn(key) {
    if (state[key]) return;
    state[key] = true; save();
    const b = document.querySelector('.badge[data-badge="' + key + '"]');
    if (b) { b.classList.add("earned", "pop"); setTimeout(() => b.classList.remove("pop"), 700); }
    const pill = document.querySelector('.pill[data-go="' + key + '"]');
    if (pill) pill.classList.add("done");
    maybeCertificate();
  }
  function refreshBadges() {
    document.querySelectorAll(".badge").forEach(b => {
      if (state[b.dataset.badge]) b.classList.add("earned");
    });
    document.querySelectorAll(".pill").forEach(p => {
      if (state[p.dataset.go]) p.classList.add("done");
    });
  }

  /* ---------- navigare între misiuni ---------- */
  function showMission(id) {
    document.querySelectorAll(".mission").forEach(m => m.classList.toggle("active", m.id === id));
    document.querySelectorAll(".pill").forEach(p => p.classList.toggle("active", p.dataset.target === id));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  document.querySelectorAll(".pill").forEach(p =>
    p.addEventListener("click", () => showMission(p.dataset.target)));

  /* =========================================================
     MISIUNEA 1 — Plutește sau se scufundă? (prezice + testează)
     ========================================================= */
  const OBJECTS = [
    { e: "🧊", n: "Cub de gheață", d: 0.92, why: "Gheața e puțin mai ușoară decât apa — de aceea aisbergurile plutesc!" },
    { e: "🪵", n: "Bucată de lemn", d: 0.55, why: "Lemnul e ușor pentru mărimea lui, plin de aer în fibre." },
    { e: "🍏", n: "Măr", d: 0.79, why: "Are mult aer în interior, așa că plutește." },
    { e: "🦆", n: "Rățușcă de plastic", d: 0.30, why: "E goală pe dinăuntru, plină de aer — foarte ușoară." },
    { e: "🧽", n: "Burete uscat", d: 0.30, why: "Cât e plin de aer plutește; dacă se umple cu apă, se scufundă (ca un submarin!)." },
    { e: "🍇", n: "Strugure", d: 1.10, why: "E doar puțin mai greu decât apa — și se scufundă lent." },
    { e: "🪙", n: "Monedă", d: 8.0, why: "Metalul e foarte greu pentru mărimea lui." },
    { e: "🔑", n: "Cheie de metal", d: 7.8, why: "Metal dens, greu pentru cât e de mic — cade la fund." },
    { e: "🪨", n: "Pietricică", d: 2.6, why: "Piatra e mult mai grea decât apa." }
  ];
  let selected = null;
  const shelf = document.getElementById("m1-shelf");
  const tank1 = document.getElementById("m1-tank");
  const predictBox = document.getElementById("m1-predict");
  const verdict1 = document.getElementById("m1-verdict");
  const scoreEl = document.getElementById("m1-score");
  const tested = new Set();
  let correct = 0;

  OBJECTS.forEach((o, i) => {
    const c = document.createElement("button");
    c.className = "chip"; c.type = "button"; c.dataset.i = i;
    c.setAttribute("aria-pressed", "false");
    c.innerHTML = '<span class="e">' + o.e + "</span>" + o.n;
    c.addEventListener("click", () => selectObject(i, c));
    shelf.appendChild(c);
  });

  function selectObject(i, chip) {
    selected = i;
    document.querySelectorAll("#m1-shelf .chip").forEach(c => c.setAttribute("aria-pressed", "false"));
    chip.setAttribute("aria-pressed", "true");
    verdict1.className = "verdict";
    predictBox.style.display = "block";
    predictBox.querySelector("p").textContent = 'Ce crezi că face „' + OBJECTS[i].n + '”?';
  }

  predictBox.querySelectorAll("button").forEach(btn =>
    btn.addEventListener("click", () => runTest(btn.dataset.guess === "float")));

  function runTest(guessFloat) {
    if (selected === null) return;
    const o = OBJECTS[selected];
    const floats = o.d < 1;
    predictBox.style.display = "none";

    // desenează obiectul în bazin
    tank1.querySelectorAll(".item").forEach(el => el.remove());
    const item = document.createElement("div");
    item.className = "item";
    item.style.left = "calc(50% - 22px)";
    item.style.top = "-44px";
    item.innerHTML = '<div class="item__inner">' + o.e + '</div><div class="item__tag">' + o.n + "</div>";
    tank1.appendChild(item);
    const h = 44;
    requestAnimationFrame(() => {
      item.style.top = floatTop(o.d, h) + "px";
      if (!floats) item.classList.add("sunk");
    });

    const right = guessFloat === floats;
    if (!tested.has(selected)) {
      tested.add(selected);
      if (right) correct++;
      document.querySelector('#m1-shelf .chip[data-i="' + selected + '"]').classList.add("tested");
    }
    scoreEl.textContent = correct + " / " + tested.size;

    verdict1.className = "verdict show " + (floats ? "float" : "sink");
    verdict1.innerHTML =
      "<b>" + (floats ? "Plutește! 🟢" : "Se scufundă! 🔴") + "</b>" +
      (right ? " Predicție corectă, inginer!" : " De data asta apa te-a păcălit.") +
      "<small>" + o.why + "</small>";

    if (tested.size >= 6) earn("m1");
    selected = null;
  }

  /* =========================================================
     MISIUNEA 2 — Secretul densității (cursor)
     ========================================================= */
  const slider2 = document.getElementById("m2-slider");
  const block = document.getElementById("m2-block");
  const dVal = document.getElementById("m2-d");
  const verdict2 = document.getElementById("m2-verdict");
  let sawFloat = false, sawSink = false;

  function updateBlock() {
    const d = (+slider2.value) / 100;            // 0.10 .. 2.00
    const h = 96;
    block.style.top = floatTop(d, h) + "px";
    block.textContent = d.toFixed(2);
    dVal.textContent = d.toFixed(2);
    const floats = d < 1;
    block.style.background = floats
      ? "linear-gradient(135deg,#9be8c4,#3fb985)"
      : "linear-gradient(135deg,#ffb3ab,#ff6b5e)";
    verdict2.className = "verdict show " + (floats ? "float" : "sink");
    verdict2.innerHTML = floats
      ? "<b>Plutește 🟢</b> Densitatea " + d.toFixed(2) + " e mai mică decât 1,00 (apa). E ușor pentru mărimea lui."
      : (d === 1 ? "<b>Exact la limită!</b> La 1,00 obiectul stă chiar la suprafață."
                 : "<b>Se scufundă 🔴</b> Densitatea " + d.toFixed(2) + " e mai mare decât 1,00. E greu pentru mărimea lui.");
    if (floats) sawFloat = true; else sawSink = true;
    if (sawFloat && sawSink) earn("m2");
  }
  slider2.addEventListener("input", updateBlock);
  document.querySelectorAll("#m2 .preset").forEach(p =>
    p.addEventListener("click", () => { slider2.value = p.dataset.v; updateBlock(); }));

  /* =========================================================
     MISIUNEA 3 — Secretul formei (bilă vs barcă)
     ========================================================= */
  const stage3 = document.getElementById("m3-stage");
  const verdict3 = document.getElementById("m3-verdict");
  const holeBtn = document.getElementById("m3-hole");
  let shape = "bila", holed = false, seenBila = false, seenBarca = false;

  function renderShape() {
    stage3.querySelectorAll(".item,.boat").forEach(el => el.remove());
    if (shape === "bila") {
      const el = document.createElement("div");
      el.className = "item sunk";
      el.style.left = "calc(50% - 26px)";
      el.innerHTML = '<div class="item__inner" style="font-size:52px">⚪</div><div class="item__tag">bilă de folie</div>';
      stage3.appendChild(el);
      requestAnimationFrame(() => { el.style.top = (FLOOR - 60) + "px"; });
      verdict3.className = "verdict show sink";
      verdict3.innerHTML = "<b>Bila se scufundă 🔴</b><small>Strânsă ghem, dă la o parte puțină apă — apa nu are cum s-o împingă destul.</small>";
      seenBila = true;
    } else {
      const boat = makeBoat(120);
      boat.style.top = (holed ? FLOOR - 30 : SURFACE - 26) + "px";
      if (holed) { boat.classList.add("sunk"); boat.style.opacity = "0"; boat.style.top = (FLOOR - 20) + "px"; }
      stage3.appendChild(boat);
      if (holed) {
        verdict3.className = "verdict show sink";
        verdict3.innerHTML = "<b>S-a scufundat 🔴</b><small>Prin gaură a intrat apa, a ieșit aerul — barca a devenit grea pentru mărimea ei, ca o corabie cu spărtură.</small>";
      } else {
        verdict3.className = "verdict show float";
        verdict3.innerHTML = "<b>Barca plutește 🟢</b><small>Aceeași folie, dar întinsă: dă la o parte multă apă și prinde aer înăuntru. Așa plutesc corăbiile de oțel!</small>";
        seenBarca = true;
      }
    }
    holeBtn.disabled = (shape !== "barca") || holed;
    if (seenBila && seenBarca) earn("m3");
  }
  document.querySelectorAll("#m3 .toggle button").forEach(b =>
    b.addEventListener("click", () => {
      document.querySelectorAll("#m3 .toggle button").forEach(x => x.classList.remove("on"));
      b.classList.add("on");
      shape = b.dataset.shape; holed = false; renderShape();
    }));
  holeBtn.addEventListener("click", () => { holed = true; renderShape(); });

  /* mică barcă SVG, lățime variabilă */
  function makeBoat(width) {
    const w = width, hull = 46;
    const boat = document.createElement("div");
    boat.className = "boat";
    boat.innerHTML =
      '<svg width="' + w + '" height="' + hull + '" viewBox="0 0 ' + w + ' ' + hull + '">' +
      '<path d="M4 2 H' + (w - 4) + ' L' + (w - 16) + ' ' + (hull - 4) +
      ' Q' + (w / 2) + ' ' + (hull + 6) + ' 16 ' + (hull - 4) + ' Z" ' +
      'fill="%23d9d9de" stroke="%238a8a93" stroke-width="2"/>' +
      '<rect x="2" y="0" width="' + (w - 4) + '" height="6" rx="2" fill="%23b9bcc4"/></svg>';
    boat.innerHTML = boat.innerHTML.replace(/%23/g, "#");
    return boat;
  }

  /* =========================================================
     MISIUNEA 4 — Provocarea încărcăturii
     ========================================================= */
  const stage4 = document.getElementById("m4-stage");
  const widthSlider = document.getElementById("m4-width");
  const loadBtn = document.getElementById("m4-load");
  const resetBtn = document.getElementById("m4-reset");
  const cargoCount = document.getElementById("m4-count");
  const capLabel = document.getElementById("m4-cap");
  const recordLabel = document.getElementById("m4-record");
  const verdict4 = document.getElementById("m4-verdict");
  let boat4, cargo = 0, capacity = 8, boatWidth = 120, sunk4 = false;
  let record = state.m4record || 0;
  recordLabel.textContent = record;

  function buildBoat4() {
    sunk4 = false; cargo = 0;
    boatWidth = 70 + (+widthSlider.value) * 1.0;        // 70..170
    capacity = Math.round(boatWidth / 11);              // ~6..15
    stage4.querySelectorAll(".boat").forEach(el => el.remove());
    boat4 = makeBoat(boatWidth);
    const stack = document.createElement("div");
    stack.className = "cargo-stack"; stack.id = "m4-stack";
    boat4.appendChild(stack);
    stage4.appendChild(boat4);
    positionBoat();
    capLabel.textContent = capacity;
    cargoCount.textContent = "0";
    verdict4.className = "verdict";
    loadBtn.disabled = false;
  }
  function positionBoat() {
    const sink = Math.min(cargo / capacity, 1) * 34;     // cât de adânc stă
    boat4.style.top = (SURFACE - 26 + sink) + "px";
  }
  function addCargo() {
    if (sunk4) return;
    cargo++;
    const stack = document.getElementById("m4-stack");
    const box = document.createElement("div"); box.className = "cargo-box";
    stack.appendChild(box);
    cargoCount.textContent = cargo;
    positionBoat();
    if (cargo > capacity) {                              // prea grea -> se scufundă
      sunk4 = true; loadBtn.disabled = true;
      boat4.classList.add("sunk");
      boat4.style.top = (FLOOR - 16) + "px";
      boat4.style.opacity = "0";
      const carried = cargo - 1;
      if (carried > record) { record = carried; state.m4record = record; save(); recordLabel.textContent = record; }
      verdict4.className = "verdict show sink";
      verdict4.innerHTML = "<b>S-a scufundat la " + carried + " cutii! 🔴</b><small>Greutatea totală a întrecut împingerea apei. Fă barca mai lată ca să ducă mai mult — și bate recordul!</small>";
      earn("m4");
    } else if (cargo === capacity) {
      verdict4.className = "verdict show float";
      verdict4.innerHTML = "<b>La limită! ⚠️</b><small>Barca e încărcată până la linia de plutire. Încă o cutie ar putea s-o scufunde…</small>";
    }
  }
  widthSlider.addEventListener("input", buildBoat4);
  loadBtn.addEventListener("click", addCargo);
  resetBtn.addEventListener("click", buildBoat4);

  /* =========================================================
     MISIUNEA 5 — Submarinul (balast)
     ========================================================= */
  const ballast = document.getElementById("m5-ballast");
  const sub = document.getElementById("m5-sub");
  const subState = document.getElementById("m5-state");
  let wentUp = false, wentDown = false;

  function updateSub() {
    const b = +ballast.value;                            // 0..100  (0 = aer, 100 = apă)
    const top = SURFACE - 18 + (b / 100) * (FLOOR - SURFACE - 30);
    sub.style.top = top + "px";
    if (b < 25) { subState.textContent = "Rezervoare cu AER → submarinul URCĂ la suprafață 🟢"; wentUp = true; }
    else if (b > 75) { subState.textContent = "Rezervoare cu APĂ → submarinul COBOARĂ în adânc 🔵"; wentDown = true; }
    else { subState.textContent = "Pe jumătate apă, pe jumătate aer → plutește în echilibru."; }
    if (wentUp && wentDown) earn("m5");
  }
  ballast.addEventListener("input", updateSub);

  /* =========================================================
     TEST FINAL — biletul de ieșire
     ========================================================= */
  const QUIZ = [
    { q: "Apa împinge obiectele în ce direcție?", a: ["În jos", "În sus", "În lateral"], c: 1 },
    { q: "Un obiect plutește dacă este…", a: ["greu pentru mărimea lui", "ușor pentru mărimea lui", "colorat"], c: 1 },
    { q: "O corabie de oțel plutește pentru că forma ei…", a: ["dă la o parte multă apă", "dă la o parte puțină apă", "e foarte grea"], c: 0 }
  ];
  const quizBox = document.getElementById("quiz-box");
  let answered = 0;
  QUIZ.forEach((item, qi) => {
    const wrap = document.createElement("div"); wrap.className = "quiz-q";
    const p = document.createElement("p"); p.textContent = (qi + 1) + ". " + item.q; wrap.appendChild(p);
    item.a.forEach((txt, ai) => {
      const o = document.createElement("button");
      o.className = "opt"; o.type = "button"; o.textContent = txt;
      o.addEventListener("click", () => {
        if (wrap.dataset.done) return;
        wrap.dataset.done = "1";
        wrap.querySelectorAll(".opt").forEach(x => x.disabled = true);
        if (ai === item.c) o.classList.add("correct");
        else { o.classList.add("wrong"); wrap.querySelectorAll(".opt")[item.c].classList.add("correct"); }
        answered++;
        if (answered === QUIZ.length) earn("quiz");
      });
      wrap.appendChild(o);
    });
    quizBox.appendChild(wrap);
  });

  /* certificat la 6 insigne */
  function maybeCertificate() {
    const keys = ["m1", "m2", "m3", "m4", "m5", "quiz"];
    const done = keys.filter(k => state[k]).length;
    if (done === keys.length) {
      const cert = document.getElementById("cert");
      cert.classList.add("show");
      document.getElementById("cert-date").textContent =
        new Date().toLocaleDateString("ro-RO", { day: "numeric", month: "long", year: "numeric" });
    }
  }

  /* nume pe certificat */
  const nameInput = document.getElementById("cert-name-input");
  if (nameInput) {
    nameInput.value = state.name || "Eva";
    document.getElementById("cert-name").textContent = nameInput.value;
    nameInput.addEventListener("input", () => {
      const v = nameInput.value.trim() || "Eva";
      document.getElementById("cert-name").textContent = v;
      state.name = v; save();
    });
  }
  const printBtn = document.getElementById("cert-print");
  if (printBtn) printBtn.addEventListener("click", () => window.print());

  /* reset progres */
  const wipe = document.getElementById("wipe");
  if (wipe) wipe.addEventListener("click", () => {
    if (confirm("Ștergi tot progresul și insignele?")) {
      try { localStorage.removeItem(STORE); } catch (e) {}
      location.reload();
    }
  });

  /* ---------- init ---------- */
  refreshBadges();
  updateBlock();
  document.querySelector('#m3 .toggle button[data-shape="bila"]').classList.add("on");
  renderShape();
  buildBoat4();
  updateSub();
  maybeCertificate();
})();
