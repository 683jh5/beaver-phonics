/* 점프맵 규칙: 지도 만들기, 움직임, 문제 판정. 그리는 일은 game.js가 한다.
   앞쪽은 -z 방향. 모든 발판은 위에서만 밟는 상자다. */
const G = { grav: 30, jump: 11.2, speed: 6.2, r: .42, tall: 1.5 };

/* gates: [{type:'hear'|'read', w, opts:[단어...]}, {type:'spell'|'sent', items:[{g,p}], bag:[{g,p}]}] */
function makeCourse(gates, level, rnd = Math.random) {
  const P = [], cps = []; let z = 0, y = 0, x = 0;
  const add = o => { const p = { x: 0, y: 0, z: 0, w: 4, d: 4, h: 1, vx: 0, ...o }; p.x0 = p.x; p.y0 = p.y; P.push(p); return p; };
  add({ kind: 'start', x: 0, y: 0, z: -4, w: 9, d: 9 }); z = -8.5;
  gates.forEach((g, i) => {
    const hops = 2 + (i % 2), lock = i;                       // 앞 문제를 풀어야 나타나는 발판
    for (let k = 0; k < hops; k++) {
      const gap = 1.7 + rnd() * .5 + level * .08, d = 3.2, w = 3.4 - level * .1, up = (rnd() - .35) * .9;
      y += up; x = Math.max(-2, Math.min(2, x + (rnd() - .5) * 3));
      const mv = level > 0 && k === 1 ? { amp: 1.2 + level * .1, spd: 1 + level * .06, ph: rnd() * 6 } : null;
      add({ kind: 'hop', x, y, z: z - gap - d / 2, w, d, mv, lock }); z -= gap + d;
    }
    x = 0; const gap = 1.8, big = g.type === 'spell' || g.type === 'sent';
    if (big) {
      const s = g.bag.length > 8 ? 17 : 15;
      const a = add({ kind: 'arena', x: 0, y, z: z - gap - s / 2, w: s, d: s, lock, gate: i }); z -= gap + s;
      cps.push({ x: 0, y, z: a.z + s / 2 - 1.4 }); g.cubes = [];
      const n = g.bag.length, cols = Math.min(4, Math.ceil(Math.sqrt(n * 1.4))), rows = Math.ceil(n / cols);
      const cell = Array.from({ length: cols * rows }, (_, c) => c); for (let c = cell.length - 1; c > 0; c--) { const j = rnd() * (c + 1) | 0;[cell[c], cell[j]] = [cell[j], cell[c]]; }
      const rowGap = Math.min(3.2, (s - 6) / Math.max(1, rows - 1)), colGap = Math.min(3.8, (s - 2.4) / cols);
      g.bag.forEach((b, k) => { const c = cell[k] % cols, r = cell[k] / cols | 0; g.cubes.push({ ...b, k, x: (c - (cols - 1) / 2) * colGap, y: y + .95, z: a.z + s / 2 - 4.4 - r * rowGap, on: true }); });
    } else {
      const a = add({ kind: 'cp', x: 0, y, z: z - gap - 2.8, w: 11, d: 5.6, lock, gate: i }); z -= gap + 5.6;
      cps.push({ x: 0, y, z: a.z + .8 }); g.pads = [];
      g.opts.forEach((w, k) => g.pads.push(add({ kind: 'pad', x: (k - (g.opts.length - 1) / 2) * 4.3, y, z: z - 1.9 - 1.8, w: 3.3, d: 3.6, lock, gate: i, opt: k, word: w })));
      z -= 1.9 + 3.6;
    }
    x = 0;
  });
  add({ kind: 'goal', x: 0, y, z: z - 1.9 - 5, w: 11, d: 10, lock: gates.length });
  return { P, cps, gates, start: { x: 0, y: 0, z: -4 }, end: z - 12 };
}

class Sim {
  constructor(course) { this.c = course; this.solved = 0; this.miss = 0; this.t = 0; this.ev = []; this.p = { x: 0, y: .01, z: -3, vx: 0, vy: 0, vz: 0, face: Math.PI, on: null, coy: 0, buf: 0, stun: 0 }; this.gate = -1; this.got = 0; this.over = false; this.stand = null; }
  exists(p) { return (p.lock ?? 0) <= this.solved && !p.gone; }
  spot() { return this.gate >= 0 && this.gate < this.c.cps.length ? this.c.cps[this.gate] : this.solved > 0 ? this.last || this.c.start : this.c.start; }
  respawn() { const s = this.spot(), p = this.p; Object.assign(p, { x: s.x, y: s.y + .6, z: s.z, vx: 0, vy: 0, vz: 0, on: null, stun: .15 }); this.ev.push({ t: 'respawn' }); }
  step(dt, inp) {
    dt = Math.min(dt, .034); this.t += dt; const p = this.p, c = this.c;
    for (const q of c.P) {
      if (q.mv) { const nx = q.x0 + Math.sin(this.t * q.mv.spd + q.mv.ph) * q.mv.amp; q.vx = (nx - q.x) / dt; q.x = nx; }
      if (q.sink) { q.sink += dt; q.y = q.y0 - Math.max(0, q.sink - .25) * 9; if (q.sink > 1.1) { q.gone = true; if (p.on === q) p.on = null; } }
    }
    if (this.over) return this.flush();
    p.stun = Math.max(0, p.stun - dt);
    const m = Math.hypot(inp.x, inp.y), k = m > 1 ? 1 / m : 1, ax = p.stun ? 0 : inp.x * k * G.speed, az = p.stun ? 0 : inp.y * k * G.speed, f = 1 - Math.exp(-dt * (p.on ? 14 : 7));
    if (!p.kick) { p.vx += (ax - p.vx) * f; p.vz += (az - p.vz) * f; } else { p.kick = Math.max(0, p.kick - dt); }
    if (m > .15 && !p.stun) p.face = Math.atan2(inp.x, inp.y);
    p.coy = p.on ? .12 : Math.max(0, p.coy - dt); p.buf = inp.jump ? .14 : Math.max(0, p.buf - dt);
    if (p.buf && p.coy && !p.stun) { p.vy = G.jump; p.on = null; p.coy = p.buf = 0; this.ev.push({ t: 'jump' }); }
    const y0 = p.y; p.vy = Math.max(-26, p.vy - G.grav * dt);
    p.x += (p.vx + (p.on ? p.on.vx : 0)) * dt; p.z += p.vz * dt; p.y += p.vy * dt;
    const was = p.on; p.on = null;
    for (const q of c.P) {
      if (!this.exists(q)) continue;
      const dx = Math.abs(p.x - q.x) - q.w / 2, dz = Math.abs(p.z - q.z) - q.d / 2;
      if (dx > G.r || dz > G.r) continue;
      if (p.vy <= 0 && y0 >= q.y - .35 && p.y <= q.y + .02 && dx < G.r * .8 && dz < G.r * .8) { p.y = q.y; p.vy = q.sink ? -1 : 0; p.on = q; if (was !== q) this.land(q); }
      else if (p.y < q.y - .35 && p.y + G.tall > q.y - q.h) { if (dx > dz) p.x = q.x + Math.sign(p.x - q.x) * (q.w / 2 + G.r); else { p.z = q.z + Math.sign(p.z - q.z) * (q.d / 2 + G.r); } }
    }
    const g = c.gates[this.gate];
    if (g && this.gate === this.solved && g.cubes) { const want = g.items[this.got]?.g;   // 맞는 블록은 넉넉하게, 틀린 블록은 빠듯하게 닿는다
      for (const b of g.cubes) { const r = b.g === want ? 1.1 : .8; if (b.on && Math.abs(p.x - b.x) < r && Math.abs(p.z - b.z) < r && p.y < b.y + .55 && p.y + G.tall > b.y - .7) { this.touch(g, b); break; } } }
    if (p.y < this.spot().y - 9) { this.ev.push({ t: 'fall' }); this.respawn(); }
    return this.flush();
  }
  flush() { const e = this.ev; this.ev = []; return e; }
  land(q) {
    this.ev.push({ t: 'land' }); this.stand = q;
    if (q.gate != null && q.kind !== 'pad' && q.gate !== this.gate && q.gate >= this.solved) { this.gate = q.gate; this.miss = 0; this.got = 0; this.ev.push({ t: 'enter', gate: this.gate }); }
    if (q.kind === 'goal') { this.over = true; this.ev.push({ t: 'goal' }); }
    if (q.kind === 'pad' && q.gate === this.solved && !q.sink) { const g = this.c.gates[q.gate]; if (g.type === 'hear') this.choose(q); else this.ev.push({ t: 'listen', pad: q }); }
  }
  /* 읽기 문제에서 "이 소리!" 단추 */
  confirm() { const q = this.p.on; if (q && q.kind === 'pad' && q.gate === this.solved && !q.sink && this.c.gates[q.gate].type === 'read') { this.choose(q); return this.flush(); } return []; }
  choose(q) {
    const g = this.c.gates[q.gate];
    if (g.opts[q.opt] === g.w) { q.right = true; this.done(q); } else { this.miss++; q.sink = .001; this.ev.push({ t: 'wrong', pad: q }); }
  }
  touch(g, b) {
    const want = g.items[this.got];
    if (b.g === want.g) { b.on = false; this.got++; this.ev.push({ t: 'collect', cube: b, n: this.got }); if (this.got === g.items.length) this.done(null); }
    else if (!this.p.kick) {
      this.miss++; const p = this.p, a = Math.atan2(p.x - b.x, p.z - b.z); p.vx = Math.sin(a) * 9; p.vz = Math.cos(a) * 9; p.vy = 5; p.on = null; p.kick = .35; this.ev.push({ t: 'bump', cube: b, miss: this.miss });
    }
  }
  done(pad) { const i = this.solved; this.last = this.c.cps[i]; this.solved++; this.ev.push({ t: 'solve', gate: i, first: !this.miss, pad }); }
}
if (typeof module !== 'undefined') module.exports = { makeCourse, Sim, G };
