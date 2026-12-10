"use strict";
/* ===== 999 Rescue Quest · Module 4d · Everyday English ===== */
const $ = s => document.querySelector(s), app = $("#app");
const sh = a => [...a].sort(() => Math.random() - .5);

/* ============ Audio: pre-recorded MP3 first, browser voice as a fallback ============ */
const AU = new Audio(); AU.preload = "auto";
let VO = [];
const loadV = () => { try { VO = speechSynthesis.getVoices() || []; } catch (e) {} };
try { loadV(); speechSynthesis.addEventListener("voiceschanged", loadV); } catch (e) {}
const pickV = () => VO.find(v => /^en[-_]GB/i.test(v.lang)) || VO.find(v => /^en/i.test(v.lang)) || null;
const note = m => {
  let n = $("#note");
  if (!n) { n = document.createElement("div"); n.id = "note"; n.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#fff;color:#111;padding:12px 22px;border-radius:999px;font-weight:600;z-index:120;max-width:90vw;text-align:center"; document.body.appendChild(n); }
  n.textContent = m; n.style.display = "block"; clearTimeout(n.t); n.t = setTimeout(() => n.style.display = "none", 4000);
};
const stopAudio = () => { AU.onended = null; try { AU.pause(); AU.currentTime = 0; } catch (e) {} try { speechSynthesis.cancel(); } catch (e) {} };
const speakTTS = (t, done) => {
  if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") { note("Audio is not supported here. Please use Chrome, Edge or Safari."); if (done) done(); return; }
  try {
    loadV();
    const u = new SpeechSynthesisUtterance(t), v = pickV();
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "en-GB";
    u.rate = .9; window.__u = u;
    u.onend = () => done && done();
    u.onerror = e => { if (e.error && e.error !== "interrupted" && e.error !== "canceled") note("Audio is blocked. Check the volume."); if (done) done(); };
    speechSynthesis.speak(u);
  } catch (e) { if (done) done(); }
};
const say = (t, done) => {
  stopAudio();
  const f = window.AUDIO && window.AUDIO[t];
  if (f) {
    AU.src = f; AU.onended = () => done && done();
    const p = AU.play();
    if (p && p.catch) p.catch(() => speakTTS(t, done));
    return;
  }
  speakTTS(t, done);
};
const playSeq = list => { const next = i => { if (i < list.length) say(list[i], () => next(i + 1)); }; next(0); };
const sp = t => `<button class="spk" data-s="${encodeURIComponent(t)}" aria-label="Listen">🔊</button>`;
document.addEventListener("click", e => { const b = e.target.closest("[data-s]"); if (b) say(decodeURIComponent(b.dataset.s)); });

/* ============ Sound effects (tiny beeps) ============ */
let AC = null, muted = false;
const tone = (f, d, t0 = 0, type = "sine") => {
  if (muted) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + t0;
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.1, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d);
  } catch (e) {}
};
const sfx = ok => ok ? (tone(660, .12), tone(880, .2, .1)) : tone(170, .3, 0, "sawtooth");

/* ============ Data ============ */
const SVC = [
  { k: "coast", ic: "🛟", n: "Coastguard" }, { k: "amb", ic: "🚑", n: "Ambulance" },
  { k: "pol", ic: "🚓", n: "Police" }, { k: "fire", ic: "🚒", n: "Fire service" }
];
/* Ex.1 — [what the caller says, service, "I’d call…" sentence] */
const CALLS = [
  ["My house is on fire!", "fire", "I’d call the fire service if there was a house fire."],
  ["Someone broke into my shop and took my laptop!", "pol", "I’d call the police if there was a burglary."],
  ["My grandfather is holding his chest and can’t breathe!", "amb", "I’d call an ambulance if someone had a heart attack."],
  ["Our boat is sinking and we are far from the beach!", "coast", "I’d call the coastguard if a boat was sinking."],
  ["A swimmer is shouting for help in the sea!", "coast", "I’d call the coastguard if someone was in trouble in the sea."],
  ["A car hit a lamp post and the driver is hurt!", "amb", "I’d call an ambulance if a driver was hurt in a crash."],
  ["There is a lot of smoke coming from the kitchen next door!", "fire", "I’d call the fire service if there was smoke in a kitchen."],
  ["A man is stealing a bicycle from my street right now!", "pol", "I’d call the police if someone was stealing a bike."]
];

/* Ex.2–3 — a practice emergency call (you are Sam) */
const CALL = [
  { v: "op", from: "Operator", t: "Emergency. Which service?", rep: ["Fire brigade, please.", "Ambulance, please.", "Police, please."], why: "The garage is on fire, so you need the <b>fire brigade</b> 🚒." },
  { v: "op", from: "Operator", t: "What number are you calling from?", rep: ["01632-960-148.", "I’m calling from the garage.", "My name is Sam."], why: "The operator wants your <b>phone number</b>.", after: [{ v: "op", from: "Operator", t: "Please stay on the line." }] },
  { v: "fire", from: "Fire service", t: "Hello. Where is the fire?", rep: ["It’s in the garage.", "It’s very hot.", "I don’t know."], why: "Answer the question: say <b>where</b> the fire is." },
  { v: "fire", from: "Fire service", t: "What’s the address, please?", rep: ["27, Mill Road, opposite the school.", "I live in England.", "It’s a big house."], why: "Give the <b>full address</b> and a landmark." },
  { v: "fire", from: "Fire service", t: "A fire engine is on its way. Get out of the building and close the doors behind you. Don’t go back inside until a firefighter says it’s safe.", rep: ["OK! I’m leaving now.", "No, I want to stay inside.", "Sorry, I can’t hear you."], why: "Follow the instructions and <b>confirm</b> clearly." }
];

/* Ex.4 — [speaker, direct speech, correct report, wrong reports, explanation] */
const REP = [
  ["Operator", "Emergency. Which service?", "The operator asked Sam which service he wanted.", ["The operator asked Sam which service does he want.", "The operator asked Sam which service he wants?"], "Reported question: <b>ask + wh-word + statement order</b>; present → past (<i>wanted</i>); no question mark."],
  ["Sam", "Fire brigade, please.", "Sam asked for the fire brigade.", ["Sam said that fire brigade, please.", "Sam told the fire brigade please."], "We report a request with <b>asked for</b>."],
  ["Operator", "What number are you calling from?", "The operator asked which number he was calling from.", ["The operator asked which number was he calling from.", "The operator asked which number he is calling from."], "<b>Statement order</b> + backshift: <i>are calling → was calling</i>; <i>you → he</i>."],
  ["Operator", "Please stay on the line.", "The operator told Sam to stay on the line.", ["The operator told Sam stay on the line.", "The operator said Sam to stay on the line."], "Command: <b>tell + person + to + infinitive</b>."],
  ["Fire service", "Hello. Where is the fire?", "The fire service asked Sam where the fire was.", ["The fire service asked Sam where was the fire.", "The fire service asked Sam where the fire is."], "Reported question: normal word order and <b>is → was</b>."],
  ["Sam", "It’s in the garage.", "Sam told them that the fire was in the garage.", ["Sam told them that the fire is in the garage.", "Sam said them that the fire was in the garage."], "Statement: <b>tell + person + that…</b> and <i>is → was</i>."],
  ["Fire service", "Get out of the building.", "The fire service told Sam to get out of the building.", ["The fire service told Sam that get out of the building.", "The fire service asked Sam get out of the building."], "Command → <b>tell + person + to + infinitive</b>."],
  ["Fire service", "Don’t go back inside until a firefighter says it’s safe.", "They told him not to go back inside until a firefighter said it was safe.", ["They told him to not going back inside until a firefighter says it was safe.", "They told him don’t go back inside until a firefighter said it was safe."], "Negative command: <b>not to + infinitive</b>; after a past reporting verb <i>says → said</i>, <i>is → was</i>."]
];
const VOICE = { "Operator": "op", "Sam": "sam", "Fire service": "fire" };

/* Ex.5 — pronunciation */
const WORDS = [["line", 0], ["fly", 0], ["kite", 0], ["buy", 0], ["time", 0], ["sky", 0], ["point", 1], ["boy", 1], ["boil", 1], ["toy", 1], ["coin", 1], ["voice", 1]];
const SND = ["/aɪ/ — like “my”", "/ɔɪ/ — like “boy”"];

/* Ex.6 — build the ambulance call (correct order) */
const ORD = [
  { v: "op", w: "Operator", t: "Emergency. Which service?" },
  { v: "sam", w: "You", t: "Ambulance, please." },
  { v: "op", w: "Operator", t: "What number are you calling from?" },
  { v: "sam", w: "You", t: "01632-960-777." },
  { v: "op", w: "Operator", t: "Please stay on the line." },
  { v: "fire", w: "Ambulance", t: "Hello. What is the emergency?" },
  { v: "sam", w: "You", t: "There’s been an accident. A cyclist has been hit by a bus." },
  { v: "fire", w: "Ambulance", t: "What’s the address?" },
  { v: "sam", w: "You", t: "Station Road, outside the library." },
  { v: "fire", w: "Ambulance", t: "The ambulance is on its way. Please stay on the line." }
];

/* ============ Rules catalog ============ */
const R = [
  { n: "Reported statements", sub: "say / tell + that", ic: "💬",
    f: ["say / tell + (that) + clause", "the tense goes one step back"],
    u: "We report what someone said. After a past reporting verb (said, told) we usually move the tense one step back. This is called backshift.",
    ex: ["[Sam told them] {that the fire was in the garage}.", "[The operator said] {that the ambulance was on its way}."],
    tb: [["am / is / are", "was / were"], ["present simple", "past simple"], ["present continuous", "past continuous"], ["will", "would"], ["can", "could"], ["past simple", "past perfect"]],
    tip: "tell + person (told Sam). say + no person (said that…).", m: 2 },
  { n: "Reported questions", sub: "ask + if / wh-word", ic: "❓",
    f: ["ask + if / wh-word", "+ statement word order (no do / does / did)"],
    u: "In reported questions the word order is like a statement, there is no question mark and the tense goes one step back.",
    ex: ["[The fire service asked Sam] {where the fire was}.", "[The operator asked him] {which number he was calling from}.", "[She asked him] {if he was hurt}."],
    tb: [["Where is the fire?", "asked where the fire was"], ["Are you hurt?", "asked if he was hurt"]],
    tip: "Yes / no questions → if (or whether). Question words stay: where, which, what.", m: 2 },
  { n: "Reported commands", sub: "tell / ask + to", ic: "📣",
    f: ["tell / ask + person + to + infinitive", "negative: not to + infinitive"],
    u: "We report orders and requests with tell or ask + person + to + infinitive. There is no change of tense.",
    ex: ["[The operator told Sam] {to stay on the line}.", "[They told him] {not to go back inside}."],
    tb: [["Stay on the line.", "told him to stay on the line"], ["Don’t go back inside.", "told him not to go back inside"]],
    tip: "✗ told him don’t go… ✓ told him not to go…", m: 2 },
  { n: "Words that change", sub: "pronouns, time, place", ic: "🔁",
    f: ["pronouns change with the speaker", "time and place words move away"],
    u: "When we report, pronouns change (I → he) and time or place words often change too.",
    ex: ["[Sam said] {he was leaving then}.", "[She said] {that her house was there}."],
    tb: [["I / my", "he / his"], ["you", "I / he"], ["now", "then"], ["today", "that day"], ["tomorrow", "the next day"], ["yesterday", "the day before"], ["here", "there"]],
    tip: "Think: who is speaking now, and when are we reporting?", m: 2 },
  { n: "Calling 999", sub: "useful emergency phrases", ic: "📞",
    f: ["stay calm and speak clearly", "say the service, number and place"],
    u: "In an emergency call the operator asks short questions. Answer them clearly and do what you are told.",
    ex: ["[There’s been an accident.] {Please send an ambulance.}", "[The fire is in the kitchen.] {The address is 12, High Street.}"],
    tb: [["Which service?", "Fire brigade, please."], ["What number are you calling from?", "01632-960-148."], ["Where is the fire?", "It’s in the garage."], ["What’s the address?", "27, Mill Road."], ["Please stay on the line.", "OK!"]],
    tip: "UK: 999. Kazakhstan: 112 (101 fire · 102 police · 103 ambulance).", m: 1 },
  { n: "/aɪ/ and /ɔɪ/", sub: "two vowel sounds", ic: "🔊",
    f: ["sound “eye”: line, fly, kite, buy", "sound “oy”: point, boy, boil, toy"],
    u: "Spelling helps: oi and oy are usually /ɔɪ/. The sound /aɪ/ is often spelt i + consonant + e, y or uy.",
    ex: ["[I’m going to] {buy} [a kite].", "[The boy] {points} [at the toy]."],
    tb: [["/aɪ/", "line · fly · kite · buy"], ["/ɔɪ/", "point · boy · boil · toy"]],
    tip: "Say the pair aloud: buy – boy. The first sound changes everything!", m: 3 }
];
const fmt = s => s.replace(/\[(.+?)\]/g, '<span class="a">$1</span>').replace(/\{(.+?)\}/g, '<span class="b">$1</span>');
const fs = r => r.f.join(", then ");
const ex2 = e => e.replace(/[\[\]{}]/g, "");
const ruleHTML = i => {
  const r = R[i];
  return `<div class="tag">Rule ${i + 1} of ${R.length}</div>
    <h1 class="rh">${r.ic} ${r.n} ${sp(r.n + ". " + r.sub)}</h1><div class="rs">${r.sub}</div>
    <div class="fm">${sp(fs(r))}<span class="a">${r.f[0]}</span><span>→</span><span class="b">${r.f[1]}</span></div>
    <div class="ru"><b>When?</b> ${r.u}</div>
    ${r.ex.map(e => `<div class="ex">${sp(ex2(e))}${fmt(e)}</div>`).join("")}
    ${r.tb ? `<div class="tb">${r.tb.map(p => `<div><span class="a">${p[0]}</span><span>→</span><span class="b">${p[1]}</span></div>`).join("")}</div>` : ""}
    <div class="tip">💡 ${r.tip}</div>`;
};

/* texts that need an MP3 (used by the audio generator) */
const audioTexts = () => {
  const o = [], add = (t, v = "def") => o.push({ t, v });
  R.forEach(r => { add(r.n + ". " + r.sub); add(fs(r)); r.ex.forEach(e => add(ex2(e))); });
  CALLS.forEach(c => { add(c[0], "sam"); add(c[2]); });
  CALL.forEach(s => { add(s.t, s.v); add(s.rep[0], "sam"); (s.after || []).forEach(a => add(a.t, a.v)); });
  REP.forEach(r => { add(r[1], VOICE[r[0]]); add(r[2]); });
  WORDS.forEach(w => add(w[0]));
  ORD.forEach(l => add(l.t, l.v));
  return o;
};

/* ============ State & header ============ */
let score = 0, streak = 0; const best = {};
let S = null;
const RANKS = [[0, "🚦 Rookie"], [350, "🚑 Responder"], [1000, "🎧 Dispatcher"], [2000, "🏅 Chief"]];
const save = () => {
  $("#sc").textContent = "⭐ " + score; $("#st").textContent = "🔥 " + streak;
  $("#rk").textContent = [...RANKS].reverse().find(r => score >= r[0])[1];
};
const boom = () => { const c = document.createElement("div"); c.className = "confetti"; c.textContent = ["🚨", "⭐", "✨", "🎉"][Math.random() * 4 | 0]; c.style.left = Math.random() * 100 + "vw"; document.body.appendChild(c); setTimeout(() => c.remove(), 1900); };
const award = (base, ok) => { if (ok) { streak++; const p = base + Math.min(streak, 5) * 10; score += p; S.sc += p; S.right++; boom(); sfx(true); save(); return p; } streak = 0; sfx(false); save(); return 0; };

/* ============ Missions list ============ */
const MS = [
  { ic: "📞", name: "Dispatch Desk", ex: "Ex. 1", d: "Send the right service to 8 emergency calls", run: m1, rule: 4 },
  { ic: "☎️", name: "The Call", ex: "Ex. 2–3", d: "Make a real 999 call, then take roles", run: m2, rule: 4 },
  { ic: "🎙️", name: "Reporter Desk", ex: "Ex. 4", d: "Report the dialogue — reported speech", run: () => quiz(2), rule: 0 },
  { ic: "🔊", name: "Sound Lab", ex: "Ex. 5", d: "Listen: /aɪ/ or /ɔɪ/?", run: () => quiz(3), rule: 5 },
  { ic: "🎭", name: "Role-play Studio", ex: "Ex. 6", d: "Build the ambulance call, then act it out", run: m5, rule: 4 }
];

/* ============ Home ============ */
function home() {
  S = null; stopAudio(); save();
  app.innerHTML = `
    <div class="hero"><div class="num">999</div>
      <h1>Emergency! Can you help? 🚨</h1>
      <p>Take emergency calls, learn reported speech and master two tricky sounds — Everyday English 4d.</p>
      <div class="chips"><span>📞 5 missions</span><span>📖 6 rules</span><span>🔊 audio everywhere</span></div></div>
    <div class="facts">🌍 <b>Your country:</b> In Kazakhstan call <b>112</b> (all services) · <b>101</b> fire · <b>102</b> police · <b>103</b> ambulance. In the UK: <b>999</b>.</div>
    <h2 class="sec">📖 Rules catalog</h2>
    <div class="grid">${R.map((r, i) => `<button class="lvl" data-r="${i}"><div class="ic">${r.ic}</div><h3>${r.n}</h3><p>${r.sub}</p></button>`).join("")}</div>
    <h2 class="sec">🎮 Missions</h2>
    <div class="grid">${MS.map((m, i) => `<button class="lvl" data-m="${i}"><div class="ic">${m.ic}</div><h3>${i + 1}. ${m.name}</h3><p>${m.ex} · ${m.d}</p><div class="stars">${"★".repeat(best[i] || 0)}${"☆".repeat(3 - (best[i] || 0))}</div></button>`).join("")}</div>`;
  app.querySelectorAll("[data-r]").forEach(b => b.onclick = () => rule(+b.dataset.r));
  app.querySelectorAll("[data-m]").forEach(b => b.onclick = () => MS[+b.dataset.m].run(+b.dataset.m));
}
function rule(i) {
  S = null;
  app.innerHTML = `<div class="card">${ruleHTML(i)}<div class="vb"><button class="next alt" id="pv">← Back</button> <button class="next alt" id="nx">Next →</button> <button class="next" id="pl">🎮 Practise: ${MS[R[i].m].name}</button></div></div>`;
  $("#pv").onclick = () => rule((i + R.length - 1) % R.length);
  $("#nx").onclick = () => rule((i + 1) % R.length);
  $("#pl").onclick = () => MS[R[i].m].run();
}
function popRule(i) {
  const o = document.createElement("div"); o.className = "ov";
  o.innerHTML = `<div class="card">${ruleHTML(i)}<button class="next" id="cl">Got it ✓</button></div>`;
  o.onclick = e => { if (e.target === o || e.target.id === "cl") o.remove(); };
  document.body.appendChild(o);
}
const ruleBtn = i => `<button class="ghost" id="rl">📖 Open rule</button>`;

/* ============ Finish screen ============ */
function finish(extra = "") {
  stopAudio();
  const pc = S.right / S.total, st = pc >= .9 ? 3 : pc >= .7 ? 2 : pc >= .4 ? 1 : 0;
  best[S.m] = Math.max(best[S.m] || 0, st);
  if (st > 1) for (let i = 0; i < 20; i++) setTimeout(boom, i * 60);
  app.innerHTML = `<div class="card res"><div class="tag">Mission ${S.m + 1} complete</div><div class="big">${S.right}/${S.total}</div>
    <div class="stars" style="font-size:48px">${"★".repeat(st)}${"☆".repeat(3 - st)}</div>
    <p style="font-size:22px">${st == 3 ? "Outstanding! You saved the day! 🏅" : st == 2 ? "Great job, hero! 💪" : "Good try — read the rule and play again!"}</p>
    <div class="rows"><div><span>Points this mission</span><b>${S.sc}</b></div><div><span>Total score</span><b>${score}</b></div><div><span>Accuracy</span><b>${Math.round(pc * 100)}%</b></div></div>
    ${extra}
    <button class="next" id="again">↻ Play again</button> <button class="next alt" id="rl">📖 Read the rule</button> <button class="next alt" id="hm">🏠 All missions</button></div>`;
  const m = S.m; $("#again").onclick = () => MS[m].run(m); $("#rl").onclick = () => rule(MS[m].rule); $("#hm").onclick = home;
}

/* ============ Mission 1 · Dispatch Desk (Ex. 1) ============ */
function m1(m = 0) { S = { m, n: 0, right: 0, total: CALLS.length, sc: 0, order: sh(CALLS) }; call1(); }
function call1() {
  const c = S.order[S.n];
  app.innerHTML = `<div class="card"><div class="top"><div class="tag">Mission 1 · Dispatch Desk</div><button class="ghost" id="rl">📖 Open rule</button></div>
    <div class="task">Ex. 1 · Which service would you call? Be quick for bonus points!</div>
    <div class="bar"><i style="width:${S.n / S.total * 100}%"></i></div>
    <div class="incoming"><div class="ring">📞</div><div><div class="small">INCOMING CALL ${S.n + 1} / ${S.total}</div><div class="callq">“${c[0]}” ${sp(c[0])}</div></div></div>
    <div class="tbar"><i id="tb"></i></div>
    <div class="svc">${SVC.map(s => `<button class="sv" data-k="${s.k}"><span>${s.ic}</span>${s.n}</button>`).join("")}</div><div id="fb"></div></div>`;
  $("#rl").onclick = () => popRule(4);
  const tb = $("#tb"); requestAnimationFrame(() => { tb.style.transition = "width 10s linear"; tb.style.width = "0%"; });
  S.t0 = performance.now(); say(c[0]);
  app.querySelectorAll(".sv").forEach(b => b.onclick = () => {
    const ok = b.dataset.k === c[1], el = (performance.now() - S.t0) / 1000;
    tb.style.transition = "none"; tb.style.width = getComputedStyle(tb).width;
    app.querySelectorAll(".sv").forEach(x => { x.disabled = true; if (x.dataset.k === c[1]) x.classList.add("ok"); });
    if (!ok) b.classList.add("bad", "shake");
    const p = award(100 + Math.max(0, 40 - Math.floor(el * 4)) - 0, ok);
    const last = S.n + 1 >= S.total;
    $("#fb").innerHTML = `<div class="fb ${ok ? "ok" : "bad"}"><b>${ok ? `🎉 Correct! +${p} pts` : "💡 Not this one — the right service is in green."}</b>${sp(c[2])} ${c[2]}</div><button class="next" id="nx">${last ? "See results 🏆" : "Next call →"}</button>`;
    say(c[2]);
    $("#nx").onclick = () => { stopAudio(); S.n++; last ? finish() : call1(); };
  });
}

/* ============ Mission 2 · The Call (Ex. 2–3) ============ */
function m2(m = 1) {
  S = { m, n: 0, right: 0, total: CALL.length + 1, sc: 0 };
  app.innerHTML = `<div class="card"><div class="top"><div class="tag">Mission 2 · The Call</div><button class="ghost" id="rl">📖 Open rule</button></div>
    <div class="task">Ex. 2–3 · Your friend’s garage is on fire. You are <b>Sam</b>. Call 999 and choose the best reply each time.</div>
    <div class="phone"><div class="ph-h"><span>📞 999 · Emergency call</span><span id="ps">1 / ${CALL.length}</span></div><div class="chat" id="chat"></div><div class="rep" id="rep"></div></div></div>`;
  $("#rl").onclick = () => popRule(4);
  step2(0);
}
const bub = (cls, who, t) => { const c = $("#chat"); c.insertAdjacentHTML("beforeend", `<div class="bub ${cls}"><small>${who}</small>${t}</div>`); c.scrollTop = c.scrollHeight; };
function step2(i) {
  if (i >= CALL.length) return final2();
  const s = CALL[i]; $("#ps").textContent = `${i + 1} / ${CALL.length}`;
  bub("l", s.from, s.t); say(s.t);
  const opts = sh(s.rep.map((t, k) => ({ t, ok: k === 0 })));
  $("#rep").innerHTML = opts.map((o, k) => `<button data-k="${k}">${o.t}</button>`).join("");
  $("#rep").querySelectorAll("button").forEach(b => b.onclick = () => {
    const o = opts[+b.dataset.k];
    $("#rep").querySelectorAll("button").forEach((x, k) => { x.disabled = true; if (opts[k].ok) x.classList.add("ok"); });
    if (!o.ok) b.classList.add("bad", "shake");
    const p = award(100, o.ok);
    bub("r", "Sam (you)", s.rep[0]); say(s.rep[0]);
    bub(o.ok ? "l" : "x", "Tip", `${o.ok ? "✅ +" + p + " · " : "💡 "}${s.why}`);
    let k = 0; const more = (s.after || []);
    setTimeout(() => { more.forEach(a => bub("l", a.from, a.t)); setTimeout(() => step2(i + 1), 1800 + (more.length ? 1500 : 0)); }, 600);
  });
}
function final2() {
  $("#rep").innerHTML = `<div style="padding:4px 2px"><b>Ex. 2a · Which emergency service was the call to?</b></div>` + sh(SVC).map(s => `<button data-k="${s.k}">${s.ic} ${s.n}</button>`).join("");
  $("#rep").querySelectorAll("button").forEach(b => b.onclick = () => {
    const ok = b.dataset.k === "fire";
    $("#rep").querySelectorAll("button").forEach(x => { x.disabled = true; if (x.dataset.k === "fire") x.classList.add("ok"); });
    if (!ok) b.classList.add("bad"); award(100, ok);
    const lines = []; CALL.forEach(s => { lines.push({ w: s.from, t: s.t }); lines.push({ w: "Sam", t: s.rep[0] }); (s.after || []).forEach(a => lines.push({ w: a.from, t: a.t })); });
    const extra = `<div class="card" style="margin:14px 0;text-align:left"><b>Ex. 3 · Take roles and read the dialogue.</b> Student A: Operator &amp; Fire service · Student B: Sam<br><button class="next alt" id="pa">▶ Play the whole call</button>
      ${lines.map(l => `<div class="ex">${sp(l.t)}<b>${l.w}:</b> ${l.t}</div>`).join("")}</div>`;
    setTimeout(() => { finish(extra); $("#pa").onclick = () => playSeq(lines.map(l => l.t)); }, 1100);
  });
}

/* ============ Missions 3–4 · quiz engine (Ex. 4, Ex. 5) ============ */
const mk = (t, r, w, e, extra = {}) => { const o = sh([r, ...w]); return { t, b: [{ o, a: o.indexOf(r) }], e, ...extra }; };
const QZ = {
  2: { name: "Reporter Desk", task: "Ex. 4 · Report the dialogue: choose the correct reported sentence.", rule: 0,
    qs: REP.map(r => mk(`<div class="said"><b>${r[0]}:</b> “${r[1]}”</div>Report it: {0}`, r[2], r[3], r[4], { hear: r[1], say: r[2] })) },
  3: { name: "Sound Lab", task: "Ex. 5 · Listen. Which sound do you hear: /aɪ/ or /ɔɪ/?", rule: 5,
    qs: sh(WORDS).map(w => ({ t: `<span class="bw">${w[0]}</span> {0}`, b: [{ o: SND, a: w[1] }], e: `<b>${w[0]}</b> has the sound ${SND[w[1]]}.`, hear: w[0], say: w[0] })) }
};
function quiz(id) {
  const q0 = QZ[id]; if (id === 3) q0.qs = sh(q0.qs);
  S = { m: id, id, n: 0, right: 0, total: 0, sc: 0 }; S.total = q0.qs.reduce((a, q) => a + q.b.length, 0); showQ();
}
function showQ() {
  const e = QZ[S.id], q = e.qs[S.n]; S.done = 0; S.ok = true;
  const t = q.t.replace(/\{(\d)\}/g, (m, k) => `<span class="blank" id="bl${k}">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>`);
  app.innerHTML = `<div class="card"><div class="top"><div class="tag">Mission ${S.m + 1} · ${e.name}</div><button class="ghost" id="rl">📖 Open rule</button></div><div class="task">${e.task}</div>
    <div class="bar"><i style="width:${S.n / e.qs.length * 100}%"></i></div>
    <div class="q">${q.hear ? sp(q.hear) : ""}${t}</div>
    ${q.b.map((b, k) => `<div class="opts" id="o${k}">${b.o.map((x, j) => `<button class="opt" data-k="${k}" data-j="${j}">${x}</button>`).join("")}</div>`).join("")}<div id="fb"></div></div>`;
  $("#rl").onclick = () => popRule(e.rule);
  app.querySelectorAll(".opt").forEach(b => b.onclick = () => pickQ(b));
  if (q.hear) say(q.hear);
}
function pickQ(b) {
  const e = QZ[S.id], q = e.qs[S.n], k = +b.dataset.k, j = +b.dataset.j, bl = q.b[k], ok = j === bl.a;
  $("#o" + k).querySelectorAll(".opt").forEach((x, m) => { x.disabled = true; if (m === bl.a) x.classList.add("ok"); });
  if (!ok) { b.classList.add("bad", "shake"); S.ok = false; }
  const sp_ = $("#bl" + k); if (sp_) { sp_.textContent = bl.o[bl.a].split(" — ")[0]; sp_.className = "blank " + (ok ? "ok" : "bad"); }
  const p = award(100, ok);
  if (++S.done === q.b.length) {
    const last = S.n + 1 >= e.qs.length;
    $("#fb").innerHTML = `<div class="fb ${S.ok ? "ok" : "bad"}"><b>${S.ok ? "🎉 Correct! +" + p : "💡 Not quite — the correct answer is in green."}</b>${q.e}<div style="margin-top:8px">${sp(q.say)} Listen again</div></div><button class="next" id="nx">${last ? "See results 🏆" : "Next →"}</button>`;
    say(q.say);
    $("#nx").onclick = () => { stopAudio(); S.n++; last ? finish() : showQ(); };
  }
}

/* ============ Mission 5 · Role-play Studio (Ex. 6) ============ */
function m5(m = 4) {
  S = { m, n: 0, right: 0, total: ORD.length, sc: 0, bad: new Set() };
  app.innerHTML = `<div class="card"><div class="top"><div class="tag">Mission 5 · Role-play Studio</div><button class="ghost" id="rl">📖 Open rule</button></div>
    <div class="task">Ex. 6 · You see an accident! Build the call to the ambulance: tap the lines in the <b>correct order</b>.</div>
    <div class="bar"><i id="pb" style="width:0"></i></div><div class="ordg"><div class="ordl" id="bank"></div><div class="ordl" id="tr"></div></div><div id="fb"></div></div>`;
  $("#rl").onclick = () => popRule(4);
  $("#bank").innerHTML = sh(ORD.map((l, i) => i)).map(i => `<button data-i="${i}">${ORD[i].t}</button>`).join("");
  $("#tr").innerHTML = ORD.map((l, i) => `<div class="slotl e" id="s${i}">…</div>`).join("");
  $("#bank").querySelectorAll("button").forEach(b => b.onclick = () => {
    const i = +b.dataset.i;
    if (i === S.n) {
      const first = !S.bad.has(i); const p = award(100, first); if (!first) { sfx(true); }
      const s = $("#s" + i); s.className = "slotl"; s.innerHTML = `<b>${ORD[i].w}:</b> ${ORD[i].t}`; b.remove(); say(ORD[i].t);
      S.n++; $("#pb").style.width = S.n / ORD.length * 100 + "%";
      if (S.n >= ORD.length) {
        const extra = `<div class="roles"><div><h4>Student A · Operator &amp; Ambulance</h4><ul><li>Ask which service.</li><li>Ask for the phone number.</li><li>Ask the caller to hold.</li><li>Ask what the emergency is.</li><li>Ask for the address.</li><li>Say the ambulance is coming.</li></ul></div><div><h4>Student B · Witness</h4><ul><li>Say which service you want.</li><li>Give a phone number.</li><li>Describe the accident.</li><li>Give the address.</li></ul></div></div><p><b>Now act it out in pairs</b> — change the accident, the number and the address!</p>`;
        setTimeout(() => finish(extra), 900);
      }
    } else { S.bad.add(S.n); sfx(false); streak = 0; save(); b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 350); }
  });
}

/* ============ Header buttons ============ */
$("#hb").onclick = home;
$("#mu").onclick = () => { muted = !muted; $("#mu").textContent = muted ? "🔕" : "🔔"; };
$("#fs").onclick = () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch (e) {} };
$("#th").onclick = () => { const r = document.documentElement; r.dataset.theme = r.dataset.theme === "light" ? "dark" : "light"; };
home();
