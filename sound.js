/* 소리 재생. 낱소리는 늘 앱에 든 파일로, 단어와 문장은 기기의 영어 목소리로 들려준다.
   기기에 영어 목소리가 없으면 앱에 든 단어 파일을 쓴다. */
const audio = {
  ctx: null, buf: {}, src: null, ttsBad: false,
  unlock() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    if (!this.ctx) { const C = window.AudioContext || window.webkitAudioContext; if (C) this.ctx = new C(); }
    if (this.ctx && this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  },
  file(name) {
    return this.buf[name] ||= fetch('audio/' + name + (name === 'sounds' ? '.wav' : '.mp3')).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then(a => new Promise((ok, no) => this.ctx.decodeAudioData(a, ok, no))).catch(e => { delete this.buf[name]; throw e; });
  },
  stop() {
    this.turn = (this.turn || 0) + 1;
    if (this.src) { try { this.src.stop(); } catch (e) {} this.src = null; }
    if (window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel();
  },
  async clip(name, id, turn) {
    this.unlock(); if (!this.ctx) return;
    const b = await this.file(name), [at, len] = AUDIO_INDEX[name][id];
    if (turn !== this.turn) return;
    return new Promise(done => {
      const n = this.ctx.createBufferSource(); n.buffer = b; n.connect(this.ctx.destination); n.onended = done; this.src = n;
      const pad = name === 'sounds' ? .02 : .09; n.start(0, Math.max(0, at - pad), len + pad * 2);
      setTimeout(done, (len + 1) * 1000);
    });
  },
  voice() {
    if (!window.speechSynthesis) return null;
    const v = speechSynthesis.getVoices(), us = v.filter(x => /^en[-_]US/i.test(x.lang));
    const odd = /albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley/i;
    return us.find(x => /samantha|ava|allison|aria|jenny|google us/i.test(x.name)) || us.find(x => !odd.test(x.name)) || null;
  },
  tts(text, turn) {
    return new Promise((ok, no) => {
      const v = this.voice(), u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US'; if (v) u.voice = v; u.rate = store.s.rate;
      this.utt = u; let on = false;
      u.onstart = () => { on = true; }; u.onend = ok; u.onerror = e => /cancel|interrupt/.test(e.error) ? ok() : no(e);
      speechSynthesis.speak(u);
      setTimeout(() => { if (!on && turn === this.turn) { speechSynthesis.cancel(); no(new Error('silent')); } }, 2500);
      setTimeout(ok, 9000);
    });
  },
  canTTS() {
    if (this.ttsBad || store.s.voice !== 'device' || !window.speechSynthesis) return false;
    return !!this.voice() || !speechSynthesis.getVoices().length;
  },
  async say(text) {
    this.stop(); this.unlock(); const turn = this.turn;
    if (this.canTTS()) { try { await this.tts(text, turn); return; } catch (e) { this.ttsBad = true; } }
    if (turn !== this.turn) return;
    const f = Object.keys(AUDIO_INDEX).find(k => k !== 'sounds' && AUDIO_INDEX[k][text]);
    if (f) try { await this.clip(f, text, turn); } catch (e) { this.fail(); }
  },
  async sound(id, alone) {
    if (id === '-') return;
    if (store.s.off.includes(id) && !alone) { const w = SOUNDS[id][0]; if (w) return this.say(w); return; }
    this.stop(); try { await this.clip('sounds', id, this.turn); } catch (e) { this.fail(); }
  },
  fail() { toast('소리를 불러오지 못했어요. 인터넷을 확인해 주세요.'); }
};
if (window.speechSynthesis) { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => {}; }
