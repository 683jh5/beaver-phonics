/* 진도 저장: 이 기기(localStorage)에 먼저 저장하고, 가족 코드가 있으면 클라우드와 합친다.
   저장소를 바꾸려면 cloud 객체의 load/save 두 함수만 바꾸면 된다. */
const KEY = 'beaver-phonics-1';
const newKid = (n, st, wm) => ({ n, st, wm, m: 1, L: {}, W: {}, D: {}, A: {}, M: {}, R: {} });

const cloud = {
  async rpc(fn, body) {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 12000);
    try {
      const r = await fetch(CLOUD.url + '/rest/v1/rpc/' + fn, { method: 'POST', signal: ctl.signal,
        headers: { apikey: CLOUD.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => null);
      if (!r.ok) throw new Error(j && j.message === 'bad_code' ? 'bad_code' : 'net');
      return j;
    } catch (e) { throw e.message === 'bad_code' ? e : new Error('net'); }
    finally { clearTimeout(t); }
  },
  load(code) { return this.rpc('phonics_load', { p_code: code }); },
  save(code, id, data, version) { return this.rpc('phonics_save', { p_code: code, p_id: id, p_data: data, p_version: version || 0 }); }
};

/* 두 기기의 기록을 합친다. 어느 쪽에서 해도 별과 학습량이 줄지 않는다. */
function mergeKid(a, b) {
  if (!a) return b; if (!b) return a;
  const s = (b.m || 0) > (a.m || 0) ? b : a;
  const o = { n: s.n, st: s.st, wm: s.wm, m: s.m, L: {}, W: {}, D: {} };
  if (a.placed || b.placed) o.placed = 1;
  if (s.del) o.del = 1;
  for (const k of new Set([...Object.keys(a.L || {}), ...Object.keys(b.L || {})])) {
    const x = a.L?.[k] || {}, y = b.L?.[k] || {};
    o.L[k] = { s: Math.max(x.s || 0, y.s || 0), n: Math.max(x.n || 0, y.n || 0), t: Math.max(x.t || 0, y.t || 0) };
  }
  for (const k of new Set([...Object.keys(a.W || {}), ...Object.keys(b.W || {})])) {
    const x = a.W?.[k], y = b.W?.[k];
    o.W[k] = !x ? y : !y ? x : (y.t || 0) > (x.t || 0) ? y : x;
  }
  for (const day of new Set([...Object.keys(a.D || {}), ...Object.keys(b.D || {})])) {
    o.D[day] = {};
    for (const dev of new Set([...Object.keys(a.D?.[day] || {}), ...Object.keys(b.D?.[day] || {})])) {
      const x = a.D?.[day]?.[dev] || [], y = b.D?.[day]?.[dev] || [];
      o.D[day][dev] = [0, 1, 2, 3, 4, 5].map(i => Math.max(x[i] || 0, y[i] || 0));   // 문제, 한 번에 맞힘, 초, 도토리, 끝낸 판, 복습
    }
  }
  o.A = {}; for (const d of new Set([...Object.keys(a.A || {}), ...Object.keys(b.A || {})])) o.A[d] = Math.max(a.A?.[d] || 0, b.A?.[d] || 0);   // 기기별로 모은 도토리
  o.M = { ...a.M, ...b.M };                                                                                                             // 깬 미션
  o.R = { ...a.R }; for (const [id, y] of Object.entries(b.R || {})) if (!o.R[id] || (y.m || 0) > (o.R[id].m || 0)) o.R[id] = y;            // 상점 기록
  for (const g of ['P', 'V']) { const v = (b[g]?.m || 0) > (a[g]?.m || 0) ? b[g] : a[g]; if (v) o[g] = v; }                              // 부모 설정, 꾸미기
  return o;
}

const store = {
  s: null, sync: 'off', onchange: () => {},
  open() {
    let s = null; try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    this.s = Object.assign({ code: '', dev: Math.random().toString(36).slice(2, 7), cur: '', kids: {}, ver: {}, dirty: {}, off: [], voice: 'device', rate: .8, play: 'game', ready: 0 }, s || {});
  },
  put() { try { localStorage.setItem(KEY, JSON.stringify(this.s)); this.localOk = true; } catch (e) { this.localOk = false; } },
  kids() { return Object.entries(this.s.kids).filter(([, k]) => !k.del).sort((a, b) => (a[1].st - b[1].st) || a[0].localeCompare(b[0])); },
  get kid() { return this.s.kids[this.s.cur]; },
  add() { const id = crypto.randomUUID(); this.s.kids[id] = newKid('새 친구', 1, 'tile'); this.setKid(id, {}); return id; },
  touch(id) { this.s.dirty[id] = 1; this.put(); clearTimeout(this.tm); this.tm = setTimeout(() => this.syncNow(), 1500); },
  setKid(id, patch) { Object.assign(this.s.kids[id], patch, { m: Date.now() }); this.touch(id); },
  async connect(code) {
    const rows = await cloud.load(code);
    this.s.code = code; this.take(rows); this.s.ready = 1;
    const mine = Object.keys(this.s.kids);
    if (!mine.length) this.add(); else for (const id of mine) if (!this.s.ver[id]) this.s.dirty[id] = 1;
    this.put(); await this.syncNow(); return rows.length;
  },
  /* 열려 있는 화면이 잡고 있는 기록이 옛것이 되지 않도록, 물건은 그대로 두고 속만 바꾼다 */
  swap(id, n) { const o = this.s.kids[id]; if (!o) { this.s.kids[id] = n; return; } for (const k in o) if (!(k in n)) delete o[k]; Object.assign(o, n); },
  take(rows) {
    for (const r of rows) {
      const old = this.s.kids[r.id];
      this.swap(r.id, mergeKid(old, r.data)); this.s.ver[r.id] = r.version;
    }
  },
  async syncNow(full) {
    if (!this.s.code) { this.sync = 'off'; return; }
    if (this.busy) { this.again = true; return; }
    this.busy = true; clearTimeout(this.tm);
    try {
      if (full) this.take(await cloud.load(this.s.code));
      for (const id of Object.keys(this.s.dirty)) {
        for (let i = 0; i < 4; i++) {
          delete this.s.dirty[id];
          let r; try { r = await cloud.save(this.s.code, id, this.s.kids[id], this.s.ver[id]); } catch (e) { this.s.dirty[id] = 1; throw e; }
          this.s.ver[id] = r.version;
          if (r.ok) break;
          this.swap(id, mergeKid(this.s.kids[id], r.data)); this.s.dirty[id] = 1;
        }
      }
      this.sync = 'ok'; this.at = Date.now();
    } catch (e) { this.sync = e.message === 'bad_code' ? 'bad' : 'net'; }
    this.busy = false; this.put(); this.onchange();
    if (this.again) { this.again = false; this.syncNow(); }
  }
};
if (typeof module !== 'undefined') module.exports = { mergeKid, store, cloud, newKid };
