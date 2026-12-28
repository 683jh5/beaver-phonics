/* 비버 파닉스 화면 */
const VER = 13;
const $ = (q, r = document) => r.querySelector(q), app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const dayKey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

/* ---------- 학습 자료 준비 ---------- */
const parseWord = raw => {
  const [a, ko] = raw.split('|');
  const t = a.split(' ').map(x => { const [g, p] = x.split(':'); return { g, p: p ?? SOUND_OF[g] }; });
  return { t, ko, w: t.map(x => x.g).join(''), ph: t.filter(x => x.p !== '-').map(x => x.p) };
};
const LESSONS = STAGES.flatMap(s => s.lessons.map((L, i) => ({
  id: s.id + '-' + (i + 1), st: s.id, no: i + 1, title: L.t, words: L.w.map(parseWord),
  sents: L.s.map(x => { const [en, ko] = x.split('|'); return { en, ko }; }),
  cards: L.g.map(c => { const parts = c.split('+').map(y => { const [g, p] = y.split(':'); return { g, p: p ?? SOUND_OF[g] }; }); return { g: parts.map(p => p.g).join(''), parts }; })
})));
const WORDS = {}; LESSONS.forEach((L, li) => L.words.forEach(w => { w.li = li; WORDS[w.w] = w; }));
const VOWEL = new Set(['a','e','i','o','u','ay','ee','igh','oa','yoo','oo','uu','ar','or','er','ow','oy','aw']);
const lessonAt = id => LESSONS.find(L => L.id === id);

const editDist = (a, b) => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
};
/* 헷갈릴 만한 다른 단어. 소리가 똑같은 단어는 빼고, 이미 배운 범위에서 고른다. */
function rivals(w, n) {
  let pool = LESSONS.slice(0, w.li + 1).flatMap(L => L.words);
  if (pool.length < 12) pool = LESSONS.filter(L => L.st === LESSONS[w.li].st).flatMap(L => L.words);
  const key = w.ph.join(' ');
  return shuffle(pool.filter(x => x.w !== w.w && x.ph.join(' ') !== key))
    .map(x => [editDist(w.ph, x.ph) + editDist([...w.w], [...x.w]) * .5 + Math.random() * .8, x])
    .sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]);
}

/* ---------- 기록 ---------- */
let lastAct = 0;
function logAnswer(ok) {
  const k = store.kid; if (!k) return;
  const e = dayRow(k), now = Date.now();
  e[0]++; if (ok) e[1]++; e[2] += lastAct ? Math.min(60, Math.round((now - lastAct) / 1000)) : 8; lastAct = now;
  const days = Object.keys(k.D).sort(); while (days.length > 180) delete k.D[days.shift()];
  store.put();
}
/* 한 문제의 결과를 기록하고 도토리를 준다. 퀴즈와 점프맵이 같이 쓴다. */
function record(ok, w) {
  const rv = S.mode === 'review', k = store.kid; S.total++; if (ok) S.first++;
  logAnswer(ok); if (w) { logWord(w.w, ok, rv); if (!ok) S.wrong.add(w.w); if (ok && rv && !S.seen?.has(w.w)) { (S.seen ||= new Set()).add(w.w); dayRow(k)[5]++; } }
  const n = giveAcorn(k, ok ? 2 : 1); S.ac = (S.ac || 0) + n; store.touch(store.s.cur); return n;
}
function logWord(w, ok, review) {
  const k = store.kid; if (!k || !w) return;
  const x = k.W[w] ? { ...k.W[w] } : { x: 0, o: 0, b: 0 };
  if (ok) { x.o++; if (review && x.x) x.b = Math.min(3, x.b + 1); } else { x.x++; x.b = 0; }
  x.t = Date.now(); k.W[w] = x;
}
const hardWords = k => Object.entries(k.W).filter(([w, v]) => WORDS[w] && v.x > 0 && v.b < 2).sort((a, b) => b[1].x - a[1].x || a[1].t - b[1].t);
const stageStars = (k, st) => LESSONS.filter(L => L.st === st).reduce((n, L) => n + (k.L[L.id]?.s || 0), 0);
const nextLesson = k => LESSONS.find(L => L.st >= k.st && !(k.L[L.id]?.s)) || LESSONS.find(L => !(k.L[L.id]?.s)) || LESSONS[LESSONS.length - 1];

/* ---------- 그림 ---------- */
const ICON = {
  ear: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 19V5L7.500 9.500z" fill="currentColor"/><path d="M15 9a4 4 0 0 1 0 6M17.500 6.500a7.500 7.500 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6H20v12H9L3 12z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M11.500 9.500l5 5m0-5l-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
};
const starRow = n => `<span class="stars" role="img" aria-label="별 ${n}개">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
const logEnd = n => `<svg class="ring" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" class="bark"/><circle cx="24" cy="24" r="17.500" class="wood"/>${[13, 8.5, 4].map((r, i) => `<circle cx="24" cy="24" r="${r}" class="grain ${i < n ? 'on' : ''}"/>`).join('')}</svg>`;
const block = (t, cls = '', tag = 'button', extra = '') => `<${tag} class="blk ${VOWEL.has(t.p) ? 'v' : ''} ${t.p === '-' ? 'mute' : ''} ${cls}" ${extra}>${esc(t.g)}</${tag}>`;

/* ---------- 화면 이동 ---------- */
let S = null, GM = null, toastTm;
const go = h => { if (location.hash.slice(1) === h) render(); else location.hash = h; };
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toastTm); toastTm = setTimeout(() => t.classList.remove('show'), 2600); }
function render() {
  audio.stop(); const h = location.hash.slice(1); if (GM) { GM.stop(); GM = null; }
  if (h !== 'play') S = null;
  document.body.dataset.view = h || 'home';
  if (!store.s.ready) return viewStart();
  if (h === 'play' && S) return S.gates && S.i >= S.q.length ? viewGame() : viewPlay();
  if (h === 'shop' && store.kid) return viewShop();
  if (h === 'parent') return viewParent();
  if (h === 'sounds' || h === 'check') return viewSounds(h === 'check');
  if (h === 'who' || !store.kid || store.kid.del) return viewWho();
  if (h === 'play') { history.replaceState(null, '', location.pathname); document.body.dataset.view = 'home'; }
  viewHome();
  scrollTo(0, 0);
}
addEventListener('hashchange', () => { render(); scrollTo(0, 0); });

/* ---------- 처음 화면 ---------- */
function viewStart() {
  app.innerHTML = `<main class="start"><div class="scene">${SCENE}</div><section class="panel"><h1>비버 파닉스</h1>
    <p>가족 코드를 넣으면 태블릿과 휴대폰의 기록이 하나로 이어져요.</p>
    <form id="cf"><label for="code">가족 코드</label><input id="code" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="영어 단어 다섯 개와 숫자">
    <p class="err" id="cerr" role="alert"></p><button class="go" id="cgo">연결하기</button></form>
    <button class="plain" id="solo">코드 없이 이 기기에서만 쓰기</button></section></main>`;
  $('#cf').onsubmit = async e => { e.preventDefault(); await tryCode($('#code').value, $('#cerr'), $('#cgo')) && go(location.hash.slice(1) === 'parent' ? 'parent' : 'who'); };
  $('#solo').onclick = () => { store.s.ready = 1; if (!store.kids().length) store.add();  store.put(); go('who'); };
}
async function tryCode(v, err, btn) {
  if (!v.trim()) { err.textContent = '가족 코드를 적어 주세요.'; return false; }
  const old = btn.textContent; btn.disabled = true; btn.textContent = '연결하는 중'; err.textContent = '';
  try { await store.connect(v.trim()); return true; }
  catch (e) { err.textContent = e.message === 'bad_code' ? '코드가 맞지 않아요. 철자와 숫자를 다시 확인해 주세요.' : '저장소에 연결하지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.'; return false; }
  finally { btn.disabled = false; btn.textContent = old; }
}

/* ---------- 누가 할까 ---------- */
function viewWho() {
  app.innerHTML = `<main class="who"><div class="scene">${SCENE}</div><section class="panel"><h1>누가 공부할까요?</h1>
    <div class="kids">${store.kids().map(([id, k]) => `<button data-id="${esc(id)}"><b>${esc(k.n)}</b><span>${esc(STAGES[k.st - 1].name)}</span></button>`).join('')}</div>
    <button class="plain" id="par">부모 화면 열기</button></section></main>`;
  app.querySelectorAll('.kids button').forEach(b => b.onclick = () => { store.s.cur = b.dataset.id; store.put(); store.syncNow(true); go(''); });
  $('#par').onclick = () => go('parent');
}

/* ---------- 홈 ---------- */
let tab = 0;
let shown = ''; const sig = () => store.s.cur + JSON.stringify(store.kid);
function viewHome() {
  shown = sig();
  const k = store.kid, L = nextLesson(k), hard = hardWords(k); if (!tab) tab = L.st;
  const fresh = !k.placed && !Object.keys(k.L).length;
  app.innerHTML = `<header class="top"><button id="who" class="chip">${esc(k.n)}</button><span class="sync">${syncText()}</span><button id="shop" class="chip bal" aria-label="도토리 상점">${ACORN}${acorns(k)}</button><button id="par" class="chip">부모</button></header>
  <main><section class="hero"><div class="scene">${SCENE}</div><div class="call">
    ${fresh ? `<h1>어디서 시작할지 찾아볼까요?</h1><p>단어를 듣고 고르면 돼요. 틀려도 괜찮아요.</p><button class="go" id="place">레벨 찾기</button><button class="plain" id="skip">${esc(STAGES[k.st - 1].name)}부터 바로 시작</button>`
    : `<h1>${k.L[L.id]?.s ? '모두 끝냈어요! 한 번 더?' : '오늘 옮길 통나무'}</h1><p><b class="en">${esc(L.title)}</b> <span>${L.st}단계 ${L.no}번째</span></p><button class="go" id="cont">${store.s.play === 'game' && canGame() ? '점프맵 시작' : '퀴즈 시작'}</button>`}
    ${canGame() ? `<div class="seg" role="group" aria-label="공부 방식"><button data-m="game" aria-pressed="${store.s.play === 'game'}">점프맵</button><button data-m="quiz" aria-pressed="${store.s.play !== 'game'}">퀴즈</button></div>` : ''}
  </div></section>
  <section class="miss"><h2>오늘의 미션</h2>${missionHTML(k)}</section><section class="tools"><button id="rev" ${hard.length ? '' : 'disabled'}><b>틀린 단어 복습</b><span>${hard.length ? hard.length + '개가 기다려요' : '지금은 없어요'}</span></button><button id="snd"><b>소리표</b><span>소리와 입 모양 보기</span></button></section>
  <section class="river"><nav class="tabs" aria-label="단계">${STAGES.map(s => `<button data-s="${s.id}" aria-pressed="${s.id === tab}"><b>${s.id}</b><span>${esc(s.name)}</span></button>`).join('')}</nav>
  <div id="logs"></div></section></main>`;
  drawLogs();
  $('.tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; tab = +b.dataset.s; app.querySelectorAll('.tabs button').forEach(x => x.setAttribute('aria-pressed', x === b)); drawLogs(); };
  const on = $('.tabs [aria-pressed=true]'); $('.tabs').scrollLeft = on.offsetLeft - 60;
  $('#shop').onclick = () => go('shop'); app.querySelectorAll('.seg button').forEach(b => b.onclick = () => { store.s.play = b.dataset.m; store.put(); viewHome(); }); $('#who').onclick = () => { tab = 0; go('who'); }; $('#par').onclick = () => go('parent'); $('#snd').onclick = () => go('sounds'); $('#rev').onclick = startReview;
  if (fresh) { $('#place').onclick = startPlace; $('#skip').onclick = () => { k.placed = 1; store.setKid(store.s.cur, {}); startLesson(L); }; } else $('#cont').onclick = () => startLesson(L);
}
function drawLogs() {
  const s = STAGES[tab - 1], k = store.kid;
  $('#logs').innerHTML = `<h2>${esc(s.name)}</h2><p>${esc(s.sub)}. 별 ${stageStars(k, tab)}/18</p><div class="logs">${LESSONS.filter(L => L.st === tab).map(L => { const n = k.L[L.id]?.s || 0;
    return `<button data-l="${L.id}" class="log">${logEnd(n)}<span class="en">${esc(L.title)}</span>${starRow(n)}</button>`; }).join('')}</div>`;
  $('#logs').querySelectorAll('.log').forEach(b => b.onclick = () => startLesson(lessonAt(b.dataset.l)));
}
const syncText = () => ({ off: store.s.code ? '연결 중' : '이 기기에만 저장', ok: '저장됨', net: '연결되면 저장', bad: '가족 코드 확인 필요' }[store.sync]);

/* ---------- 수업 만들기 ---------- */
function makeLesson(L) {
  const w = shuffle(L.words), q = L.cards.map(c => ({ type: 'learn', card: c, L }));
  const picks = [...w, ...shuffle(w)];
  picks.slice(0, 5).forEach(x => q.push({ type: 'hear', w: x }));
  picks.slice(4, 9).forEach(x => q.push({ type: 'read', w: x }));
  [...picks.slice(0, 3), ...picks.slice(5, 8)].forEach(x => q.push({ type: 'spell', w: x }));
  L.sents.forEach(x => q.push({ type: 'sent', x }));
  return q;
}
const begin = o => { S = { i: 0, first: 0, total: 0, wrong: new Set(), ...o }; lastAct = 0; audio.unlock(); go('play'); };
const startLesson = L => {
  audio.prime(); const q = makeLesson(L);
  if (store.s.play !== 'game' || !canGame()) return begin({ mode: 'lesson', L, q });
  begin({ mode: 'lesson', L, q: store.kid.L[L.id]?.s ? [] : q.filter(x => x.type === 'learn'), gates: makeGates(L, store.kid.wm) });
};
const startReview = () => { audio.prime(); const ws = hardWords(store.kid).slice(0, 8).map(x => WORDS[x[0]]); if (store.s.play === 'game' && canGame()) return begin({ mode: 'review', q: [], gates: reviewGates(ws, store.kid.wm) }); begin({ mode: 'review', q: [...ws.map(w => ({ type: 'hear', w })), ...shuffle(ws).map(w => ({ type: 'spell', w, rv: 1 }))] }); };
const placeSet = st => shuffle(LESSONS.filter(L => L.st === st)).slice(0, 4).map(L => ({ type: 'hear', w: shuffle(L.words)[0], n: 4, place: st }));
const startPlace = () => begin({ mode: 'place', st: 1, ok: 0, q: placeSet(1) });

const STEP = { learn: '소리 익히기', hear: '듣고 고르기', read: '읽고 소리 찾기', spell: '듣고 쓰기', sent: '문장 만들기' };
function viewPlay() {
  const q = S.q[S.i]; if (!q) return S.gates ? viewGame() : finish();
  S.miss = 0; S.done = false;
  const pct = S.mode === 'place' ? (S.st - 1) / 6 * 100 : S.i / S.q.length * 100;
  app.innerHTML = `<div class="play"><header><button id="quit" class="ic" aria-label="그만하고 나가기">${ICON.x}</button><div class="bar"><i style="width:${pct}%"></i></div><span>${S.mode === 'place' ? '레벨 찾기' : STEP[q.type]}</span></header>
    <main id="q" class="q ${q.type}"></main><footer id="ft"><p id="msg" role="status"></p><button class="go" id="next" hidden>다음</button></footer></div>`;
  $('#quit').onclick = () => go('');
  $('#next').onclick = () => { S.i++; audio.stop(); viewPlay(); };
  ({ learn: qLearn, hear: qHear, read: qRead, spell: qSpell, sent: qSent }[q.type])(q);
}
/* 한 문제가 끝났을 때. ok는 첫 시도에 맞았는지 */
function settle(ok, msg, w, review) {
  if (S.done) return; S.done = true; if (S.mode !== 'place') record(ok, w);
  const m = $('#msg'); m.textContent = msg; $('#ft').className = ok ? 'good' : 'soft';
  const n = $('#next'); n.hidden = false; n.focus({ preventScroll: true });
}
const PRAISE = ['정확해요!', '잘 들었어요!', '바로 그거예요!', '딱 맞았어요!'];
const praise = () => PRAISE[Math.random() * PRAISE.length | 0];

/* ---------- 점프맵 ---------- */
let glOK; const canGame = () => { if (glOK == null) try { const c = document.createElement('canvas'); glOK = !!(c.getContext('webgl2')); } catch (e) { glOK = false; } return glOK; };
const gHear = w => ({ type: 'hear', w, opts: shuffle([w, ...rivals(w, 2)]) }), gRead = w => ({ ...gHear(w), type: 'read' });
function gSpell(w, wm) {
  const items = wm === 'key' ? [...w.w].map(g => ({ g, p: '' })) : w.t.map(t => ({ g: t.g, p: t.p })), have = new Set(items.map(t => t.g));
  if (wm === 'key') items.forEach(t => { t.p = 'aeiou'.includes(t.g) ? 'a' : ''; });
  const pool = wm === 'key' ? [...'abcdefghiklmnoprstuwy'].map(g => ({ g, p: 'aeiou'.includes(g) ? 'a' : '' })) : LESSONS.slice(0, Math.max(w.li + 1, 2)).slice(-6).flatMap(L => L.words.flatMap(x => x.t.map(t => ({ g: t.g, p: t.p })))).filter(t => t.p !== '-');
  const extra = []; for (const t of shuffle(pool)) if (extra.length < (wm === 'key' ? 3 : 2) && !have.has(t.g)) { have.add(t.g); extra.push(t); }
  return { type: 'spell', w, items, bag: shuffle([...items, ...extra]) };
}
function makeGates(L, wm) {
  const w = shuffle(L.words), x = shuffle(L.sents)[0], ws = x.en.split(' ').map(g => ({ g, p: '-' }));
  return [gHear(w[0]), gHear(w[1]), gSpell(w[6], wm), gRead(w[3]), gRead(w[4]), gSpell(w[7], wm), gHear(w[2]), gSpell(w[0], wm), gRead(w[5]), { type: 'sent', x, items: ws, bag: shuffle(ws) }];
}
const reviewGates = (ws, wm) => ws.slice(0, 6).flatMap((w, i) => i % 2 ? [gRead(w), gSpell(w, wm)] : [gHear(w), gSpell(w, wm)]);
async function viewGame() {
  const me = S, k = store.kid, g = S.gates, L = S.L; let got = 0, tm;
  app.innerHTML = `<div class="game" id="gm"><header><button id="quit" class="ic" aria-label="그만하고 나가기">${ICON.x}</button><div class="bar"><i id="gb" style="width:0"></i></div><span class="chip bal" id="ga">${ACORN}${acorns(k)}</span></header>
    <section class="gq"><p id="gt" role="status">점프맵을 만드는 중</p><div id="gx"></div></section><p id="gmsg" role="status"></p>
    <div id="stick" aria-hidden="true"><i></i></div><button id="act" class="go" hidden>이 소리!</button><button id="jump">점프</button></div>`;
  $('#quit').onclick = () => go('');
  const msg = t => { const m = $('#gmsg'); if (!m) return; m.textContent = t; m.classList.toggle('show', !!t); clearTimeout(tm); tm = setTimeout(() => m.classList.remove('show'), 2600); };
  const alive = () => S === me && $('#gm'), text = q => q.type === 'sent' ? q.x.en : q.w.w, speak = q => alive() && audio.say(text(q));
  const draw = q => {
    const T = { hear: '들리는 단어 발판으로 점프!', read: '소리 내어 읽고, 맞는 소리 발판을 찾아요', spell: '글자 블록을 순서대로 모아요', sent: '문장 순서대로 단어를 모아요' }; $('#gt').textContent = T[q.type];
    $('#gx').innerHTML = q.type === 'read' ? `<div class="word">${q.w.t.map((t, i) => block(t, '', 'button', `data-i="${i}" aria-label="${esc(t.g)} 소리"`)).join('')}</div>`
      : `${earBtn('gs')}${q.items ? `<div class="gslots ${q.type}">${q.type === 'spell' ? `<em>${esc(q.w.ko)}</em>` : ''}${q.items.map((t, i) => `<b class="en ${i < got ? 'full' : ''}">${i < got ? esc(t.g) : ''}</b>`).join('')}</div>` : ''}`;
    if ($('#gs')) $('#gs').onclick = () => speak(q);
    $('#gx').querySelectorAll('.word button').forEach(b => b.onclick = () => { const t = q.w.t[b.dataset.i]; t.p === '-' ? msg('이 글자는 소리가 없어요.') : audio.sound(t.p); });
  };
  try {
    const { startGame } = await import('./game.js?v=' + VER); if (!alive()) return;
    const game = await startGame({ makeCourse, Sim, host: $('#gm'), gates: g, level: (L ? L.st : LESSONS[g[0].w.li].st) - 1, stage: L ? L.st : 6, vowels: [...VOWEL], wear: k.V?.w, ui: { stick: $('#stick'), knob: $('#stick i'), jump: $('#jump'), act: $('#act') }, fx: x => audio.fx(x),
      onEnter(i) { got = 0; draw(g[i]); if (g[i].type !== 'read') speak(g[i]); },
      onListen(w) { audio.say(w.w); },
      onCollect(e) { got = e.n; const q = g[game.sim.solved] || g[e.gate]; audio.fx('get'); const cur = g.find(x => x.cubes?.includes(e.cube)); draw(cur); if (cur.type === 'spell' && cur.w.t.some(t => t.p === e.cube.p) && e.cube.p && e.cube.p !== '-' && k.wm !== 'key' && e.n < cur.items.length) audio.sound(e.cube.p); },
      onWrong(e) { audio.fx('no'); const q = g[game.sim.solved]; if (e.pad) { msg(q.type === 'hear' ? `그건 ${e.pad.word.w}예요. 다시 들어 봐요.` : '글자를 하나씩 눌러 소리를 이어 봐요.'); if (q.type === 'hear') setTimeout(() => speak(q), 1300); } else msg(e.miss >= 3 ? '커지는 블록을 찾아보세요.' : '다른 블록이에요. 다시 들어 봐요.'); },
      onSolve(e) { const q = g[e.gate], n = record(e.first, q.w); $('#gb').style.width = (e.gate + 1) / g.length * 100 + '%'; $('#ga').innerHTML = ACORN + acorns(k); audio.say(text(q)); got = q.items ? q.items.length : 0; draw(q); $('#gt').textContent = e.gate + 1 < g.length ? '다음 발판으로 가요' : '보물 상자까지 가요!'; msg(`${e.first ? praise() : '맞았어요!'} ${q.w ? q.w.ko : q.x.ko}${n ? ` (도토리 +${n})` : ''}`); },
      onGoal() { audio.fx('win'); bank(); setTimeout(() => { if (alive()) { GM?.stop(); GM = null; finish(); } }, 1700); }
    });
    if (!alive()) return game.stop(); GM = game; $('#gt').textContent = '앞으로 뛰어가요!'; $('#gx').innerHTML = '<p class="how">왼쪽 막대로 움직이고, 오른쪽 단추로 점프해요</p>';
  } catch (e) { if (!alive()) return; glOK = false; toast('이 기기에서는 점프맵이 열리지 않아 퀴즈로 바꿨어요.'); S.mode === 'review' ? startReview() : startLesson(L); render(); }
}

/* 1. 소리 익히기 */
function qLearn(q) {
  const c = q.card, last = c.parts.length > 1, main = c.parts[0].p;
  const split = /_/.test(c.g), inWord = w => split ? w.t.some(t => t.p === main && t.g === c.g[0]) && w.t.at(-1).p === '-' : last ? w.w.includes(c.g) : w.t.some(t => t.g === c.g && t.p === main);
  const ex = q.L.words.filter(inWord).slice(0, 3);
  const key = SOUNDS[main][0], keyW = !ex.length && key ? key : '';
  $('#q').innerHTML = `<h1>${last ? '두 소리를 이어 봐요' : '눌러서 듣고 따라 말해요'}</h1>
    <div class="card"><button class="big en ${VOWEL.has(main) ? 'v' : ''}" id="big" aria-label="소리 듣기">${esc(c.g.replace('_', '␣'))}</button>
    ${last ? `<div class="pair">${c.parts.map((p, i) => block(p, '', 'button', `data-i="${i}"`)).join('')}</div>` : `<p class="tip">${esc(SOUNDS[main][1])}</p>`}</div>
    <div class="exs">${ex.map(w => `<button data-w="${esc(w.w)}">${ICON.ear}<b class="en">${w.t.map(t => `<i class="${(split ? (t.p === main && t.g === c.g[0]) || t.p === '-' : t.g === c.g || (last && c.parts.some(p => p.g === t.g))) ? 'hl' : ''}">${esc(t.g)}</i>`).join('')}</b><span>${esc(w.ko)}</span></button>`).join('')}${keyW ? `<button data-w="${esc(keyW)}">${ICON.ear}<b class="en">${esc(keyW)}</b></button>` : ''}</div>`;
  if (split) $('#big').innerHTML = `${esc(c.g[0])}<i class="gap"></i>e`;
  const play = async () => { if (last) { const big = $('#big'); for (const p of c.parts) { if (!big?.isConnected) return; await audio.sound(p.p); } } else audio.sound(main); };
  $('#big').onclick = play; app.querySelectorAll('.pair button').forEach(b => b.onclick = () => audio.sound(c.parts[b.dataset.i].p));
  app.querySelectorAll('.exs button').forEach(b => b.onclick = () => audio.say(b.dataset.w));
  $('#next').hidden = false; $('#next').focus({ preventScroll: true }); play();
}

const earBtn = (id = 'say') => `<button class="ear" id="${id}" aria-label="다시 듣기">${ICON.ear}<span>다시 듣기</span></button>`;

/* 2. 듣고 고르기 */
function qHear(q) {
  const opts = shuffle([q.w, ...rivals(q.w, (q.n || 3) - 1)]);
  $('#q').innerHTML = `<h1>들리는 단어를 골라요</h1>${earBtn()}<div class="opts n${opts.length}">${opts.map(w => `<button class="en" data-w="${esc(w.w)}">${esc(w.w)}</button>`).join('')}</div>
    ${q.place ? '<button class="plain" id="dk">잘 모르겠어요</button>' : ''}`;
  $('#say').onclick = () => audio.say(q.w.w); audio.say(q.w.w);
  const end = ok => { app.querySelectorAll('.opts button').forEach(x => { x.disabled = true; if (x.dataset.w === q.w.w) x.classList.add('right'); }); };
  app.querySelectorAll('.opts button').forEach(b => b.onclick = () => {
    const ok = b.dataset.w === q.w.w;
    if (q.place) return placeAnswer(ok);
    if (ok) { end(); settle(!S.miss, S.miss ? `${q.w.w}, ${q.w.ko}` : `${praise()} ${q.w.ko}`, q.w); }
    else { S.miss++; b.disabled = true; b.classList.add('off'); $('#msg').textContent = `그건 ${b.dataset.w}예요. 다시 들어 봐요.`; audio.say(q.w.w); }
  });
  if (q.place) $('#dk').onclick = () => placeAnswer(false);
}
/* 단계마다 네 문제. 세 개 이상 맞으면 다음 단계, 아니면 그 단계에서 시작한다. */
function placeAnswer(ok) {
  if (ok) S.ok++; S.i++;
  const left = S.q.length - S.i, miss = S.i - S.ok;
  if (miss >= 2 || (!left && S.st === 6)) return placeDone(miss >= 2 ? S.st : 6);
  if (!left) { S.st++; S.i = 0; S.ok = 0; S.q = placeSet(S.st); }
  viewPlay();
}
function placeDone(st) {
  audio.stop(); const k = store.kid; k.placed = 1; tab = st; store.setKid(store.s.cur, { st }); S.over = true;
  app.innerHTML = `<main class="end"><div class="scene">${SCENE}</div><section class="panel"><h1>${esc(k.n)}, 여기서 시작해요</h1><p class="lead">${st}단계 ${esc(STAGES[st - 1].name)}</p><p>${esc(STAGES[st - 1].sub)}. 너무 쉽거나 어려우면 언제든 다른 단계를 골라도 돼요.</p><button class="go" id="ok">좋아요</button></section></main>`;
  $('#ok').onclick = () => go('');
}

/* 3. 읽고 소리 찾기: 글자를 소리로 풀어 읽고, 맞는 소리를 찾는다 */
function qRead(q) {
  const opts = shuffle([q.w, ...rivals(q.w, 2)]); let sel = -1;
  $('#q').innerHTML = `<h1>소리 내어 읽고, 맞는 소리를 찾아요</h1><div class="word">${q.w.t.map((t, i) => block(t, '', 'button', `data-i="${i}" aria-label="${esc(t.g)} 소리"`)).join('')}</div>
    <div class="ears">${opts.map((w, i) => `<button data-i="${i}" aria-pressed="false" aria-label="${i + 1}번 소리">${ICON.ear}<b>${i + 1}</b></button>`).join('')}</div><button class="go alt" id="chk" disabled>이 소리예요</button>`;
  app.querySelectorAll('.word button').forEach(b => b.onclick = () => { const t = q.w.t[b.dataset.i]; if (t.p === '-') $('#msg').textContent = '이 글자는 소리가 없어요.'; else audio.sound(t.p); });
  const ears = [...app.querySelectorAll('.ears button')];
  ears.forEach(b => b.onclick = () => { audio.say(opts[b.dataset.i].w); if (S.done) return; sel = +b.dataset.i; ears.forEach(x => x.setAttribute('aria-pressed', x === b)); $('#chk').disabled = false; });
  $('#chk').onclick = () => {
    if (sel < 0) return; const ok = opts[sel] === q.w;
    if (ok) { $('#chk').hidden = true; ears[sel].classList.add('right'); settle(!S.miss, S.miss ? `${q.w.w}, ${q.w.ko}` : `${praise()} ${q.w.ko}`, q.w); audio.say(q.w.w); }
    else { S.miss++; ears[sel].disabled = true; ears[sel].classList.add('off'); ears[sel].setAttribute('aria-pressed', false); sel = -1; $('#chk').disabled = true; $('#msg').textContent = '글자를 하나씩 눌러 소리를 이어 봐요.'; }
  };
}

/* 4. 듣고 쓰기: 글자 조각 또는 자판 */
function qSpell(q) {
  const typing = store.kid.wm === 'key', units = typing ? [...q.w.w].map(c => ({ g: c })) : q.w.t;
  let got = [], tries = 0;
  let tiles = [];
  if (!typing) {
    const have = new Set(units.map(t => t.g)), pool = shuffle([...new Set(LESSONS.slice(0, Math.max(q.w.li + 1, 2)).slice(-6).flatMap(L => L.words.flatMap(w => w.t.map(t => t.g + ':' + t.p))))]).map(x => { const [g, p] = x.split(':'); return { g, p }; }).filter(t => !have.has(t.g) && t.p !== '-');
    const extra = []; for (const t of pool) if (extra.length < 3 && !extra.some(x => x.g === t.g)) extra.push(t);
    tiles = shuffle([...units, ...extra]);
  }
  $('#q').innerHTML = `<h1>${typing ? '듣고 자판으로 써요' : '듣고 글자를 놓아요'}</h1><div class="row">${earBtn()}<p class="mean">${esc(q.w.ko)}</p></div><div class="slots ${typing ? 'let' : ''}" id="sl"></div>
    ${typing ? `<div class="kb">${['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].map((r, i) => `<div>${[...r].map(c => `<button class="en" data-c="${c}">${c}</button>`).join('')}${i === 2 ? `<button data-c="del" aria-label="지우기">${ICON.back}</button>` : ''}</div>`).join('')}</div>`
      : `<div class="tray">${tiles.map((t, i) => block(t, '', 'button', `data-i="${i}"`).replace(' mute', '')).join('')}</div>`}<button class="go alt" id="chk" disabled>확인</button>`;
  const draw = (bad) => {
    $('#sl').innerHTML = units.map((u, i) => { const g = got[i]; return `<button class="slot en ${g ? 'full' : ''} ${bad && g && g.g !== u.g ? 'bad' : ''}" data-i="${i}" ${g && !S.done ? '' : 'disabled'} aria-label="${g ? esc(g.g) + ' 빼기' : '빈칸'}">${g ? esc(g.g) : ''}</button>`; }).join('');
    $('#sl').querySelectorAll('button').forEach(b => b.onclick = () => { if (S.done) return; got.splice(+b.dataset.i); draw(); });
    app.querySelectorAll('.tray button').forEach(b => b.disabled = S.done || got.some(g => g.k === +b.dataset.i));
    $('#chk').disabled = got.length < units.length;
  };
  const add = c => { if (S.done || got.length >= units.length) return; got.push({ g: c }); draw(); };
  const del = () => { if (!S.done) { got.pop(); draw(); } };
  app.querySelectorAll('.tray button').forEach(b => b.onclick = () => { if (S.done || got.length >= units.length) return; const t = tiles[b.dataset.i]; got.push({ g: t.g, k: +b.dataset.i }); if (t.p !== '-') audio.sound(t.p); draw(); });
  app.querySelectorAll('.kb button').forEach(b => b.onclick = () => b.dataset.c === 'del' ? del() : add(b.dataset.c));
  const check = () => {
    if (got.length < units.length || S.done) return;
    const ok = got.every((g, i) => g.g === units[i].g);
    if (ok) { const first = !tries; settle(first, first ? praise() : `맞았어요. ${q.w.w}`, q.w, q.rv); draw(); $('#chk').hidden = true; audio.say(q.w.w); return; }
    tries++;
    if (tries >= 3) { got = units.map(u => ({ g: u.g })); settle(false, `이렇게 써요: ${q.w.w}`, q.w, q.rv); draw(); $('#chk').hidden = true; audio.say(q.w.w); return; }
    draw(true); $('#msg').textContent = '빨간 칸을 눌러 빼고 다시 놓아 봐요.'; audio.say(q.w.w);
  };
  $('#chk').onclick = check; S.key = typing ? e => { if (/^[a-z]$/i.test(e.key)) add(e.key.toLowerCase()); else if (e.key === 'Backspace') { e.preventDefault(); del(); } else if (e.key === 'Enter' && !S.done) { e.preventDefault(); check(); } } : null;
  $('#say').onclick = () => audio.say(q.w.w); draw(); audio.say(q.w.w);
}
addEventListener('keydown', e => { if (S?.key && !S.done && S.q[S.i]?.type === 'spell' && location.hash === '#play' && !e.metaKey && !e.ctrlKey) S.key(e); });

/* 5. 문장 만들기 */
function qSent(q) {
  const words = q.x.en.split(' '), bag = shuffle(words.map((w, i) => ({ w, i }))); let got = [], tries = 0;
  $('#q').innerHTML = `<h1>문장을 듣고 순서대로 놓아요</h1>${earBtn()}<div class="line" id="ln"></div><div class="bag">${bag.map((b, i) => `<button class="en" data-i="${i}">${esc(b.w)}</button>`).join('')}</div><button class="go alt" id="chk" disabled>확인</button>`;
  const draw = bad => {
    $('#ln').innerHTML = got.map((k, i) => `<button class="en ${bad && bag[k].w !== words[i] ? 'bad' : ''}" data-i="${i}" ${S.done ? 'disabled' : ''}>${esc(bag[k].w)}</button>`).join('') || '<span>여기에 놓여요</span>';
    $('#ln').querySelectorAll('button').forEach(b => b.onclick = () => { got.splice(+b.dataset.i, 1); draw(); });
    app.querySelectorAll('.bag button').forEach(b => b.disabled = S.done || got.includes(+b.dataset.i)); $('#chk').disabled = got.length < words.length;
  };
  app.querySelectorAll('.bag button').forEach(b => b.onclick = () => { got.push(+b.dataset.i); draw(); });
  $('#chk').onclick = () => {
    const ok = got.every((k, i) => bag[k].w === words[i]);
    if (ok) { settle(!tries, q.x.ko); draw(); $('#chk').hidden = true; audio.say(q.x.en); return; }
    tries++; if (tries >= 3) { got = words.map((_, i) => bag.findIndex(b => b.i === i)); settle(false, q.x.ko); draw(); $('#chk').hidden = true; audio.say(q.x.en); return; }
    draw(true); $('#msg').textContent = '빨간 단어의 자리를 바꿔 봐요.'; audio.say(q.x.en);
  };
  $('#say').onclick = () => audio.say(q.x.en); draw(); audio.say(q.x.en);
}

/* ---------- 끝 ---------- */
/* 결과 저장. 보물 상자에 닿는 순간 바로 저장해서, 끝 화면이 뜨기 전에 나가도 남는다 */
function bank() {
  const r = S.total ? S.first / S.total : 1, n = r >= .9 ? 3 : r >= .7 ? 2 : 1, k = store.kid, les = S.mode === 'lesson';
  if (les && !S.saved) { S.saved = 1; S.ac = (S.ac || 0) + giveAcorn(k, n * 5); dayRow(k)[4]++; const o = k.L[S.L.id] || { s: 0, n: 0 }; k.L[S.L.id] = { s: Math.max(o.s, n), n: o.n + 1, t: Date.now() }; k.placed = 1; tab = S.L.st; store.touch(store.s.cur); }
  if (S.mode === 'review' && !S.saved) { S.saved = 1; dayRow(k)[4]++; store.touch(store.s.cur); }
  return { r, n, k, les, ms: S.ms ||= checkMissions() };
}
function finish() {
  const { r, n, k, les, ms } = bank();
  const nx = les ? LESSONS[LESSONS.indexOf(S.L) + 1] : null, bad = [...S.wrong];
  app.innerHTML = `<main class="end"><div class="scene">${SCENE}</div><section class="panel"><h1>${les ? (n === 3 ? '통나무를 단단히 놓았어요!' : '통나무 하나를 옮겼어요!') : '복습을 마쳤어요!'}</h1>${les ? `<div class="bigstar">${starRow(n)}</div>` : ''}
    <p>한 번에 맞힌 문제 ${S.first}/${S.total}</p><p class="won">${ACORN}<b>+${(S.ac || 0) + ms.reduce((a, m) => a + m.got, 0)}</b></p>${today(k, 3) >= CAP ? '<p>오늘 모을 수 있는 도토리를 다 모았어요!</p>' : ''}${ms.map(m => `<p class="mdone">미션 완료! ${esc(m.n)}</p>`).join('')}${bad.length ? `<div class="again"><p>다시 볼 단어</p>${bad.map(w => `<button data-w="${esc(w)}">${ICON.ear}<b class="en">${esc(w)}</b><span>${esc(WORDS[w].ko)}</span></button>`).join('')}</div>` : ''}
    ${nx ? `<button class="go" id="nx">다음 통나무 <b class="en">${esc(nx.title)}</b></button>` : ''}${les && n < 3 ? '<button class="plain" id="re">한 번 더 해서 별 모으기</button>' : ''}<button class="plain" id="hm">처음으로</button></section></main>`;
  app.querySelectorAll('.again button').forEach(b => b.onclick = () => audio.say(b.dataset.w));
  if (nx) $('#nx').onclick = () => { S = null; startLesson(nx); }; if ($('#re')) { const L = S.L; $('#re').onclick = () => startLesson(L); } $('#hm').onclick = () => go('');
}

/* ---------- 소리표 / 소리 점검 ---------- */
function viewSounds(check) {
  const by = {}; LESSONS.forEach(L => L.words.forEach(w => w.t.forEach(t => { if (t.p !== '-' && SOUNDS[t.p]) (by[t.p] ||= new Set()).add(w.t.at(-1).p === '-' && VOWEL.has(t.p) && t.g.length === 1 ? t.g + '_e' : t.g); })));
  const ids = Object.keys(SOUNDS).filter(p => by[p]);
  app.innerHTML = `<header class="top"><button class="chip" id="bk">뒤로</button><h1>${check ? '낱소리 점검' : '소리표'}</h1></header><main class="wide">
    <p class="intro">${check ? '낱소리는 컴퓨터로 만든 소리예요. 이상하게 들리는 소리는 끄세요. 끄면 그 자리에서 예시 단어를 대신 들려줘요. 이 기기에만 적용돼요.' : '글자를 누르면 소리가, 단어를 누르면 예시가 나와요.'}</p>
    <div class="chart">${ids.map(p => `<div class="snd ${store.s.off.includes(p) ? 'isoff' : ''}"><button class="g en ${VOWEL.has(p) ? 'v' : ''}" data-p="${p}">${[...by[p]].map(esc).join(' ')}</button>${SOUNDS[p][0] ? `<button class="k en" data-w="${esc(SOUNDS[p][0])}">${ICON.ear}${esc(SOUNDS[p][0])}</button>` : ''}
      ${check ? `<label><input type="checkbox" data-o="${p}" ${store.s.off.includes(p) ? '' : 'checked'}> 낱소리 켜기</label>` : `<p>${esc(SOUNDS[p][1])}</p>`}</div>`).join('')}</div></main>`;
  $('#bk').onclick = () => go(check ? 'parent' : '');
  app.querySelectorAll('.g').forEach(b => b.onclick = () => audio.sound(b.dataset.p, check)); app.querySelectorAll('.k').forEach(b => b.onclick = () => audio.say(b.dataset.w));
  app.querySelectorAll('[data-o]').forEach(c => c.onchange = () => { store.s.off = store.s.off.filter(x => x !== c.dataset.o); if (!c.checked) store.s.off.push(c.dataset.o); store.put(); c.closest('.snd').classList.toggle('isoff', !c.checked); });
}

/* ---------- 부모 화면 ---------- */
const WD = ['일', '월', '화', '수', '목', '금', '토'];
function ago(t) { if (!t) return '아직 시작 안 함'; const d = new Date(t), now = new Date(), days = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5), hm = `${d.getHours() < 12 ? '오전' : '오후'} ${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`; return days <= 0 ? '오늘 ' + hm : days === 1 ? '어제 ' + hm : `${d.getMonth() + 1}월 ${d.getDate()}일(${WD[d.getDay()]})`; }
function kidStats(k) {
  const days = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); const e = Object.values(k.D[dayKey(d)] || {}); return { l: WD[d.getDay()], q: e.reduce((n, x) => n + x[0], 0), ok: e.reduce((n, x) => n + x[1], 0), m: Math.round(e.reduce((n, x) => n + x[2], 0) / 60 * 10) / 10 }; });
  const last = Math.max(0, ...Object.values(k.L).map(x => x.t || 0), ...Object.values(k.W).map(x => x.t || 0));
  const q = days.reduce((n, d) => n + d.q, 0), ok = days.reduce((n, d) => n + d.ok, 0);
  return { days, last, q, rate: q ? Math.round(ok / q * 100) : null, min: Math.round(days.reduce((n, d) => n + d.m, 0)), done: LESSONS.filter(L => k.L[L.id]?.s).length };
}
function viewParent() {
  const kids = store.kids();
  app.innerHTML = `<header class="top"><button class="chip" id="bk">아이 화면</button><h1>부모 화면</h1><button class="chip" id="rf">새로고침</button></header><main class="wide parent">
  <p class="syncline" role="status">${store.s.code ? ({ ok: `기록을 ${ago(store.at)}에 맞췄어요.`, net: '저장소에 연결하지 못했어요. 이 기기에 있는 기록을 보여 드려요.', bad: '가족 코드가 맞지 않아요. 아래에서 다시 넣어 주세요.', off: '기록을 불러오는 중이에요.' }[store.sync]) : '이 기기의 기록만 보여요. 아래에서 가족 코드를 넣으면 다른 기기 기록도 보여요.'}</p>
  ${waiting() ? rewardHTML().replace('set rw', 'set rw first') : ''}
  <div class="cards">${kids.map(([id, k]) => { const s = kidStats(k), mx = Math.max(10, ...s.days.map(d => d.m)), hard = hardWords(k).slice(0, 8), nl = nextLesson(k);
    return `<section class="kid" data-id="${esc(id)}"><h2>${esc(k.n)}</h2><p class="last">마지막 공부 <b>${ago(s.last)}</b></p>
      <div class="nums"><div><b>${s.min}분</b><span>7일 동안</span></div><div><b>${s.rate == null ? '없음' : s.rate + '%'}</b><span>한 번에 맞힘</span></div><div><b>${s.done}/36</b><span>끝낸 통나무</span></div></div>
      <div class="week" role="img" aria-label="최근 7일 공부 시간 ${s.days.map(d => d.l + ' ' + d.m + '분').join(', ')}">${s.days.map((d, i) => `<div><em>${d.m ? Math.max(1, Math.round(d.m)) : ''}</em><i style="height:${d.m / mx * 64}px"></i><span class="${i === 6 ? 'now' : ''}">${d.l}</span></div>`).join('')}</div>
      <h3>지금 할 차례: ${nl.st}단계 <span class="en">${esc(nl.title)}</span></h3>
      <div class="map">${STAGES.map(st => `<div><span>${esc(st.name)}</span><div>${LESSONS.filter(L => L.st === st.id).map(L => `<i class="s${k.L[L.id]?.s || 0}" title="${esc(L.title)}"></i>`).join('')}</div></div>`).join('')}</div><p class="key"><i class="s0"></i>아직 <i class="s1"></i><i class="s2"></i><i class="s3"></i>별 1, 2, 3개</p>
      <h3>자주 틀리는 단어</h3>${hard.length ? `<div class="hard">${hard.map(([w, v]) => `<button data-w="${esc(w)}"><b class="en">${esc(w)}</b><span>${v.x}번</span></button>`).join('')}</div>` : '<p class="none">아직 없어요.</p>'}
      <details><summary>${esc(k.n)} 설정</summary><label>별명<input data-f="n" maxlength="10" value="${esc(k.n)}"></label><p class="hint">실명 대신 별명을 써 주세요.</p>
        <label>시작 단계<select data-f="st">${STAGES.map(x => `<option value="${x.id}" ${x.id === k.st ? 'selected' : ''}>${x.id}. ${esc(x.name)}</option>`).join('')}</select></label>
        <label>듣고 쓰기 방식<select data-f="wm"><option value="tile" ${k.wm === 'tile' ? 'selected' : ''}>글자 조각 놓기 (쉬움)</option><option value="key" ${k.wm === 'key' ? 'selected' : ''}>자판으로 쓰기 (어려움)</option></select></label>
        <button class="plain" data-del>목록에서 빼기</button></details></section>`; }).join('')}</div>
  ${waiting() ? '' : rewardHTML()}
  <section class="set"><h2>이 기기 설정</h2>
    <form id="cf"><label for="code">가족 코드</label>${store.s.code ? `<p>연결되어 있어요.</p><button class="plain" type="button" id="cut">이 기기 연결 끊기</button>` : `<input id="code" autocomplete="off" autocapitalize="none" spellcheck="false"><p class="err" id="cerr" role="alert"></p><button class="go alt" id="cgo">연결하기</button>`}</form>
    <label>단어 목소리<select id="vc"><option value="device" ${store.s.voice === 'device' ? 'selected' : ''}>기기의 영어 목소리</option><option value="app" ${store.s.voice === 'app' ? 'selected' : ''}>앱에 든 목소리</option></select></label>
    <label>말하는 빠르기<select id="rt">${[[.65, '느리게'], [.8, '보통'], [1, '빠르게']].map(([v, t]) => `<option value="${v}" ${store.s.rate === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <button class="plain" id="hear">목소리 들어 보기</button><button class="plain" id="chkS">낱소리 점검하기</button><button class="plain" id="addk">아이 추가</button>${Object.entries(store.s.kids).filter(([, k]) => k.del).map(([id, k]) => `<button class="plain" data-back="${esc(id)}">${esc(k.n)} 다시 보이기</button>`).join('')}</section></main>`;
  app.querySelectorAll('[data-back]').forEach(b => b.onclick = () => { store.setKid(b.dataset.back, { del: 0 }); render(); toast('다시 보이게 했어요.'); });
  bindReward(); $('#bk').onclick = () => go('who'); $('#rf').onclick = async () => { $('#rf').textContent = '불러오는 중'; await store.syncNow(true); if (!store.s.code) render(); };
  $('#chkS').onclick = () => go('check'); $('#hear').onclick = () => audio.say('The cat is on my neck.');
  $('#vc').onchange = e => { store.s.voice = e.target.value; audio.ttsBad = false; store.put(); }; $('#rt').onchange = e => { store.s.rate = +e.target.value; store.put(); };
  $('#addk').onclick = () => { if (store.kids().length >= 6) return toast('여섯 명까지 만들 수 있어요.'); store.add(); render(); toast('새 친구를 추가했어요. 설정에서 별명을 바꿔 주세요.'); };
  if ($('#cut')) $('#cut').onclick = e => { if (!e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = '한 번 더 누르면 끊어요'; return; } store.s.code = ''; store.s.ver = {}; store.sync = 'off'; store.put(); render(); };
  else $('#cf').onsubmit = async e => { e.preventDefault(); if (await tryCode($('#code').value, $('#cerr'), $('#cgo'))) render(); };
  app.querySelectorAll('.kid').forEach(c => { const id = c.dataset.id;
    c.querySelectorAll('.hard button').forEach(b => b.onclick = () => audio.say(b.dataset.w));
    c.querySelectorAll('[data-f]').forEach(f => f.onchange = () => { const v = f.dataset.f === 'st' ? +f.value : f.value.trim(); if (!v) return; store.setKid(id, { [f.dataset.f]: v }); if (f.dataset.f === 'n') c.querySelector('h2').textContent = v; if (f.dataset.f === 'st') tab = 0; toast('바꿨어요.'); });
    $('[data-del]', c).onclick = e => { if (!e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = '한 번 더 누르면 빼요. 기록은 남아요'; return; } store.setKid(id, { del: 1 }); if (store.s.cur === id) store.s.cur = ''; render(); }; });
}

/* ---------- 시작 ---------- */
store.open();
store.onchange = () => {
  const v = document.body.dataset.view;
  if (v === 'parent') { const d = document.activeElement; if (!(d && /INPUT|SELECT/.test(d.tagName)) && ![...app.querySelectorAll('details')].some(x => x.open)) { const y = scrollY; viewParent(); scrollTo(0, y); } }
  else if ((v === 'home' || v === 'shop') && store.kid && sig() !== shown && !app.querySelector('[data-sure]')) { const y = scrollY; v === 'home' ? viewHome() : viewShop(); scrollTo(0, y); }   // 다른 기기의 기록이 들어왔을 때
  else { const s = $('.sync'); if (s) s.textContent = syncText(); }
};
addEventListener('pointerdown', () => audio.unlock(), { passive: true });
addEventListener('online', () => store.syncNow());
document.addEventListener('visibilitychange', () => { if (!document.hidden && store.s.code) store.syncNow(true); lastAct = 0; });
setInterval(() => { if (!document.hidden && document.body.dataset.view === 'parent' && store.s.code) store.syncNow(true); }, 60000);
if (location.hash === '#play') history.replaceState(null, '', location.pathname);
render(); if (store.s.code) store.syncNow(true);
