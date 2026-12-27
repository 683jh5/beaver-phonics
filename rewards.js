/* 도토리, 미션, 상점. 도토리는 앱 안의 점수일 뿐이고, 용돈과 소원권은 부모가 직접 준다. */
const CAP = 100;                       // 하루에 모을 수 있는 도토리
const HATSHOP = [['leaf', '새싹', 40], ['cap', '파란 모자', 60], ['helmet', '안전모', 80], ['crown', '왕관', 150], ['halo', '반짝 고리', 200]];
const SHOP0 = [{ id: 'wish', n: '소원권 1장', p: 500, on: 0 }, { id: 'money', n: '용돈 1,000원', p: 300, on: 0 }];
const today = (k, i) => Object.values(k.D[dayKey()] || {}).reduce((n, e) => n + (e[i] || 0), 0);
const earned = k => Object.values(k.A || {}).reduce((n, x) => n + x, 0);
const spent = k => Object.values(k.R || {}).reduce((n, r) => n + (r.st === 'no' ? 0 : r.p), 0);
const acorns = k => Math.max(0, earned(k) - spent(k));
const shopOf = k => k.P?.shop || SHOP0;
function dayRow(k) { const d = (k.D[dayKey()] ||= {}), e = (d[store.s.dev] ||= [0, 0, 0, 0, 0, 0]); while (e.length < 6) e.push(0); return e; }
/* 하루 한도까지만 준다. 이번 주 미션은 한도와 따로 준다. */
function giveAcorn(k, n, free) { const e = dayRow(k); if (!free) { n = Math.max(0, Math.min(n, CAP - today(k, 3))); e[3] += n; } if (n) { (k.A ||= {})[store.s.dev] = (k.A[store.s.dev] || 0) + n; } return n; }

const monday = () => { const d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d; };
function weekDays(k) { let n = 0; const m = monday(); for (let i = 0; i < 7; i++) { const d = new Date(m); d.setDate(m.getDate() + i); if (Object.values(k.D[dayKey(d)] || {}).some(e => e[0] >= 10)) n++; } return n; }
function missions(k) {
  const hard = hardWords(k).length + today(k, 5) >= 3, t = dayKey();
  return [
    { id: t + 'a', n: '점프맵이나 퀴즈 하나 끝내기', v: today(k, 4), max: 1, p: 15 },
    { id: t + 'b', n: '한 번에 10문제 맞히기', v: today(k, 1), max: 10, p: 15 },
    hard ? { id: t + 'c', n: '틀린 단어 3개 다시 맞히기', v: today(k, 5), max: 3, p: 15 } : { id: t + 'c', n: '문제 20개 풀기', v: today(k, 0), max: 20, p: 15 },
    { id: 'w' + dayKey(monday()), n: '이번 주에 4일 공부하기', v: weekDays(k), max: 4, p: 50, week: 1 }
  ].map(m => ({ ...m, v: Math.min(m.v, m.max), ok: !!k.M?.[m.id] }));
}
/* 새로 깬 미션에 도토리를 주고, 그 목록을 돌려준다 */
function checkMissions() {
  const k = store.kid, out = []; if (!k) return out; k.M ||= {};
  for (const m of missions(k)) if (!m.ok && m.v >= m.max) { k.M[m.id] = Date.now(); m.got = giveAcorn(k, m.p, m.week); out.push(m); }
  const old = Date.now() - 40 * 864e5; for (const id in k.M) if (k.M[id] < old) delete k.M[id];
  if (out.length) store.touch(store.s.cur); return out;
}
const missionHTML = k => `<ul class="mis">${missions(k).map(m => `<li class="${m.ok ? 'done' : ''}"><div><b>${esc(m.n)}</b><div class="mbar"><i style="width:${m.v / m.max * 100}%"></i></div></div><span>${m.ok ? '완료' : `${m.v}/${m.max}`}</span><em>${ACORN}${m.p}</em></li>`).join('')}</ul>`;
const ACORN = '<svg class="ac" viewBox="0 0 24 24" aria-label="도토리"><path d="M5 10h14c0 6-3 10-7 12-4-2-7-6-7-12z" fill="#c98f57"/><path d="M3.500 10c0-4 4-6 8.500-6s8.500 2 8.500 6z" fill="#7c4d2a"/><path d="M12 4V1.500" stroke="#7c4d2a" stroke-width="2.200" stroke-linecap="round"/></svg>';

/* ---------- 아이 상점 ---------- */
const RST = { req: '부모님 확인을 기다려요', done: '받았어요', no: '도토리를 돌려받았어요' };
function viewShop() {
  shown = sig();
  const k = store.kid, items = shopOf(k).filter(i => i.on), have = acorns(k), own = k.R || {}, reqs = Object.entries(own).filter(([, r]) => r.st !== 'own').sort((a, b) => b[1].t - a[1].t).slice(0, 8);
  app.innerHTML = `<header class="top"><button class="chip" id="bk">뒤로</button><h1>도토리 상점</h1><span class="chip bal">${ACORN}${have}</span></header><main class="wide">
    <h2>보상</h2>${items.length ? `<div class="goods">${items.map(i => `<button data-b="${esc(i.id)}" ${have < i.p ? 'disabled' : ''}><b>${esc(i.n)}</b><span>${ACORN}${i.p}</span><div class="mbar"><i style="width:${Math.min(100, have / i.p * 100)}%"></i></div></button>`).join('')}</div>` : '<p class="none">부모님이 보상을 정하면 여기에 나와요.</p>'}
    ${reqs.length ? `<h3>내 신청</h3><ul class="reqs">${reqs.map(([, r]) => `<li><b>${esc(r.i)}</b><span class="${r.st}">${RST[r.st] || ''}</span></li>`).join('')}</ul>` : ''}
    <h2>비버 꾸미기</h2><div class="goods">${HATSHOP.map(([id, n, p]) => { const o = own['hat-' + id], w = k.V?.w === id; return `<button data-h="${id}" ${!o && have < p ? 'disabled' : ''} class="${w ? 'on' : ''}"><b>${n}</b><span>${w ? '쓰고 있어요' : o ? '쓰기' : ACORN + p}</span></button>`; }).join('')}</div></main>`;
  $('#bk').onclick = () => go('');
  const sure = (b, msg, f) => { if (b.dataset.sure) return f(); app.querySelectorAll('[data-sure]').forEach(x => { delete x.dataset.sure; $('span', x).textContent = x.dataset.old; }); b.dataset.sure = 1; b.dataset.old = $('span', b).textContent; $('span', b).textContent = msg; };
  app.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { const i = items.find(x => x.id === b.dataset.b); sure(b, '한 번 더 누르면 신청해요', () => { if (acorns(k) < i.p) return; (k.R ||= {})[crypto.randomUUID()] = { i: i.n, p: i.p, st: 'req', t: Date.now(), m: Date.now() }; store.touch(store.s.cur); viewShop(); toast('신청했어요. 부모님께 알려 주세요!'); }); });
  app.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { const [id, n, p] = HATSHOP.find(x => x[0] === b.dataset.h), key = 'hat-' + id; const wear = w => { k.V = { w, m: Date.now() }; store.touch(store.s.cur); viewShop(); };
    if (k.R?.[key]) return wear(k.V?.w === id ? '' : id); sure(b, '한 번 더 누르면 사요', () => { if (acorns(k) < p) return; (k.R ||= {})[key] = { i: n, p, st: 'own', t: Date.now(), m: Date.now() }; wear(id); }); });
}

/* ---------- 부모: 보상 관리 ---------- */
const pinHash = async p => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('beaver-' + p)))].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
const setP = (id, patch) => { const k = store.s.kids[id]; k.P = { shop: shopOf(k), ...k.P, ...patch, m: Date.now() }; store.touch(id); };
const kidPin = () => store.kids().map(([, k]) => k.P).filter(p => p?.pin).sort((a, b) => b.m - a.m)[0]?.pin;
const unlocked = () => { const p = kidPin(); return !!p && store.s.pin === p; };
/* 기다리는 신청이 있으면 부모 화면 맨 위에 보여 준다 */
const waiting = () => store.kids().some(([, k]) => Object.values(k.R || {}).some(r => r.st === 'req'));
function rewardHTML() {
  const pin = kidPin();
  if (!unlocked()) return `<section class="set rw"><h2>용돈과 소원권</h2><p>${waiting() ? '아이가 보상을 신청했어요. ' : ''}${pin ? '보상을 바꾸거나 허락하려면 부모 비밀번호가 필요해요.' : '먼저 부모 비밀번호 네 자리를 정해 주세요. 아이가 스스로 허락하지 못하게 막아 줘요.'}</p><form id="pf"><label for="pin">${pin ? '부모 비밀번호' : '새 비밀번호 네 자리'}</label><input id="pin" type="password" inputmode="numeric" maxlength="4" autocomplete="off"><p class="err" id="perr" role="alert"></p><button class="go alt">${pin ? '열기' : '정하기'}</button></form></section>`;
  return `<section class="set rw"><h2>용돈과 소원권</h2>${store.kids().map(([id, k]) => { const rq = Object.entries(k.R || {}).filter(([, r]) => r.st === 'req'); return `<div class="rk" data-id="${esc(id)}"><h3>${esc(k.n)} <span class="bal">${ACORN}${acorns(k)}</span></h3>
    ${rq.map(([rid, r]) => `<div class="ask"><p><b>${esc(r.i)}</b> 신청 (${ACORN}${r.p})</p><button class="go" data-ok="${esc(rid)}">줬어요</button><button class="plain" data-no="${esc(rid)}">돌려보내기</button></div>`).join('') || '<p class="none">기다리는 신청이 없어요.</p>'}
    <details><summary>${esc(k.n)} 보상 정하기</summary>${shopOf(k).map((i, n) => `<div class="it"><label class="ck"><input type="checkbox" data-n="${n}" data-k="on" ${i.on ? 'checked' : ''}> 상점에 보이기</label><label>이름<input data-n="${n}" data-k="n" maxlength="20" value="${esc(i.n)}"></label><label>필요한 도토리<input data-n="${n}" data-k="p" type="number" inputmode="numeric" min="1" max="99999" value="${i.p}"></label></div>`).join('')}<button class="plain" data-add>보상 하나 더 만들기</button></details></div>`; }).join('')}
    <p class="hint">도토리는 하루에 ${CAP}개까지 모을 수 있고, 이번 주 미션 50개는 따로예요. 용돈은 앱에서 나가지 않으니 직접 챙겨 주세요.</p></section>`;
}
function bindReward() {
  if ($('#pf')) $('#pf').onsubmit = async e => { e.preventDefault(); const v = $('#pin').value; if (!/^\d{4}$/.test(v)) { $('#perr').textContent = '숫자 네 자리로 적어 주세요.'; return; } const h = await pinHash(v), p = kidPin(); if (p && p !== h) { $('#perr').textContent = '비밀번호가 맞지 않아요.'; $('#pin').value = ''; return; } if (!p) store.kids().forEach(([id]) => setP(id, { pin: h })); store.s.pin = h; store.put(); viewParent(); };
  app.querySelectorAll('.rk').forEach(d => { const id = d.dataset.id, k = store.s.kids[id];
    const mark = (rid, st) => { Object.assign(k.R[rid], { st, m: Date.now() }); store.touch(id); viewParent(); };
    d.querySelectorAll('[data-ok]').forEach(b => b.onclick = () => mark(b.dataset.ok, 'done')); d.querySelectorAll('[data-no]').forEach(b => b.onclick = () => mark(b.dataset.no, 'no'));
    d.querySelectorAll('[data-k]').forEach(f => f.onchange = () => { const s = shopOf(k).map(x => ({ ...x })), i = s[f.dataset.n], key = f.dataset.k; if (key === 'on') i.on = f.checked ? 1 : 0; else if (key === 'p') { const v = Math.round(+f.value); if (!(v > 0)) { f.value = i.p; return; } i.p = Math.min(99999, v); f.value = i.p; } else { if (!f.value.trim()) { f.value = i.n; return; } i.n = f.value.trim(); } setP(id, { shop: s }); toast('바꿨어요.'); });
    $('[data-add]', d).onclick = () => { const s = shopOf(k); if (s.length >= 8) return toast('여덟 개까지 만들 수 있어요.'); setP(id, { shop: [...s, { id: Math.random().toString(36).slice(2, 8), n: '새 보상', p: 300, on: 0 }] }); viewParent(); [...app.querySelectorAll('.rk')].find(x => x.dataset.id === id).querySelector('details').open = true; }; });
}
