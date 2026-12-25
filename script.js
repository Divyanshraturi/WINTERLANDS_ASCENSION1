(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const fmt = n => Math.round(n).toLocaleString('en-US');
  const DISPLAY = '"Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif';
  const LANES = 4;
  const LANE_COLORS = ['#ff4d6d', '#3ddc97', '#ffd166', '#4aa8ff'];
  const LANE_LABELS = ['D', 'F', 'J', 'K'];
  const KEYMAP = { d: 0, f: 1, j: 2, k: 3, arrowleft: 0, arrowdown: 1, arrowup: 2, arrowright: 3 };
  const WIN = { perfect: 0.045, great: 0.09, good: 0.14 };
  const BASE_PTS = [300, 200, 100];
  const JUDGE = [
    { text: 'PERFECT', color: '#fff3a8' },
    { text: 'GREAT', color: '#7dffc2' },
    { text: 'GOOD', color: '#8cc8ff' },
  ];
  const LEAD = 4;
  const RANKS = [
    { min: 0.92, letter: 'S', title: 'Santa\u2019s Maestro', stars: 5 },
    { min: 0.8, letter: 'A', title: 'Head Elf', stars: 4 },
    { min: 0.62, letter: 'B', title: 'Reindeer Rookie', stars: 3 },
    { min: 0.4, letter: 'C', title: 'Snowman Apprentice', stars: 2 },
    { min: 0, letter: 'D', title: 'Coal Collector', stars: 1 },
  ];
  const multFor = combo => 1 + Math.min(3, Math.floor(combo / 10));
  const REDUCED_DEFAULT = !!(
    window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  const STORE_KEY = 'merry-mug-beats:v1';
  const defaults = () => ({
    name: 'Guest',
    song: 'jingle',
    lb: [],
    best: {},
    plays: 0,
    settings: { vol: 0.85, offset: 0, reduce: REDUCED_DEFAULT },
  });
  function loadData() {
    let d = defaults();
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        d = { ...d, ...p, settings: { ...d.settings, ...(p.settings || {}) } };
        if (!Array.isArray(d.lb)) d.lb = [];
        if (!d.best || typeof d.best !== 'object') d.best = {};
      }
    } catch (e) {}
    return d;
  }
  let data = loadData();
  function saveData() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  const NOTE_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function midiOf(n) {
    const m = /^([A-G])(#|b)?(\d)$/.exec(n);
    return (
      12 * (parseInt(m[3], 10) + 1) + NOTE_PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0)
    );
  }
  function parseMelody(str) {
    const notes = [];
    let beat = 0;
    str
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .forEach(tok => {
        const [n, d] = tok.split(':');
        const dur = parseFloat(d);
        if (n !== 'R') notes.push({ b: beat, m: midiOf(n), d: dur });
        beat += dur;
      });
    return { notes, total: beat };
  }
  const CHORDS = {
    C: { bass: 36, pad: [60, 64, 67] },
    F: { bass: 41, pad: [60, 65, 69] },
    G: { bass: 43, pad: [59, 62, 67] },
    Am: { bass: 45, pad: [60, 64, 69] },
  };

  const SONGS = [
    {
      id: 'silent',
      title: 'Silent Night',
      level: 'Easy',
      stars: 1,
      bpm: 66,
      bp: 3,
      approach: 1.9,
      style: 'calm',
      repeat: 1,
      melody:
        'G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1 G4:1 E4:1 G4:1.5 F4:.5 D4:1 C4:3',
      outro: '',
      prog: [
        'C',
        'C',
        'C',
        'C',
        'G',
        'G',
        'C',
        'C',
        'F',
        'F',
        'C',
        'C',
        'F',
        'F',
        'C',
        'C',
        'G',
        'G',
        'C',
        'C',
        'C',
        'G',
        'C',
      ],
    },
    {
      id: 'jingle',
      title: 'Jingle Bells',
      level: 'Medium',
      stars: 2,
      bpm: 120,
      bp: 4,
      approach: 1.6,
      style: 'groove',
      repeat: 3,
      melody:
        'E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 E4:1 D4:1 D4:1 E4:1 D4:2 G4:2',
      outro: 'C4:4',
      prog: ['C', 'C', 'C', 'C', 'F', 'C', 'C', 'G'],
    },
    {
      id: 'wish',
      title: 'We Wish You a Merry Christmas',
      short: 'We Wish You\u2026',
      level: 'Hard',
      stars: 3,
      bpm: 144,
      bp: 3,
      approach: 1.45,
      style: 'waltz',
      repeat: 3,
      melody:
        'C5:1 C5:.5 D5:.5 C5:.5 B4:.5 A4:1 A4:1 A4:1 D5:1 D5:.5 E5:.5 D5:.5 C5:.5 B4:1 G4:1 G4:1 E5:1 E5:.5 F5:.5 E5:.5 D5:.5 C5:1 A4:1 G4:.5 G4:.5 A4:1 D5:1 B4:1 C5:3',
      outro: '',
      prog: ['C', 'F', 'G', 'G', 'C', 'F', 'F', 'G', 'C'],
    },
  ];
  function buildChart(song) {
    const base = parseMelody(song.melody);
    const notes = [];
    let off = 0;
    for (let r = 0; r < song.repeat; r++) {
      base.notes.forEach(n => notes.push({ b: n.b + off, m: n.m, d: n.d }));
      off += base.total;
    }
    if (song.outro) {
      const o = parseMelody(song.outro);
      o.notes.forEach(n => notes.push({ b: n.b + off, m: n.m, d: n.d }));
      off += o.total;
    }
    const pitches = Array.from(new Set(notes.map(n => n.m))).sort((a, b) => a - b);
    notes.forEach(n => {
      n.lane =
        pitches.length < 2
          ? 1
          : Math.round((pitches.indexOf(n.m) * (LANES - 1)) / (pitches.length - 1));
    });
    return { notes, total: off };
  }
  function maxScoreOf(count) {
    let s = 0;
    for (let i = 0; i < count; i++) s += BASE_PTS[0] * multFor(i);
    return s;
  }

  let AC = null,
    master = null,
    musicBus = null,
    sfxBus = null,
    winterMusicBus = null,
    noiseBuf = null;
  function initAudio() {
    if (!AC) {
      try {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) return null;
        AC = new Ctor({ latencyHint: 'interactive' });
        const comp = AC.createDynamicsCompressor();
        master = AC.createGain();
        musicBus = AC.createGain();
        sfxBus = AC.createGain();
        winterMusicBus = AC.createGain();
        musicBus.gain.value = 0.8;
        sfxBus.gain.value = 1;
        winterMusicBus.gain.value = 1;
        musicBus.connect(master);
        sfxBus.connect(master);
        winterMusicBus.connect(musicBus);
        master.connect(comp);
        comp.connect(AC.destination);
        noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
        const ch = noiseBuf.getChannelData(0);
        for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
        applyVolume();
      } catch (e) {
        AC = null;
        return null;
      }
    }
    if (AC.state === 'suspended') {
      const p = AC.resume();
      if (p && p.catch) p.catch(() => {});
    }
    return AC;
  }
  function applyVolume() {
    if (master)
      master.gain.value =
        player && player.music === false
          ? 0
          : player && player.volume != null
            ? clamp(player.volume, 0, 1)
            : clamp(data.settings.vol, 0, 1);
  }
  const clockNow = () => (AC ? AC.currentTime : performance.now() / 1000);
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);

  function env(g, t, a, peak, d) {
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }
  function osc(type, f, t, d, peak, dest, a = 0.005, slideTo = 0) {
    const o = AC.createOscillator(),
      g = AC.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + d);
    env(g, t, a, peak, d);
    o.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + a + d + 0.05);
  }
  function bell(m, t, v = 0.22, d = 1.4, dest = sfxBus) {
    if (!AC) return;
    const f = hz(m);
    [
      [1, 1],
      [2.01, 0.34],
      [3.97, 0.16],
      [5.43, 0.07],
    ].forEach(([r, a], i) => osc('sine', f * r, t, d / (1 + i * 0.55), v * a, dest, 0.004));
  }
  function noiseHit(t, d, type, freq, q, peak, dest = musicBus) {
    const s = AC.createBufferSource(),
      f = AC.createBiquadFilter(),
      g = AC.createGain();
    s.buffer = noiseBuf;
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    env(g, t, 0.002, peak, d);
    s.connect(f);
    f.connect(g);
    g.connect(dest);
    s.start(t, Math.random() * 0.5);
    s.stop(t + d + 0.05);
  }
  const kick = (t, v = 1) => {
    osc('sine', 150, t, 0.2, 0.95 * v, musicBus, 0.002, 42);
  };
  const snare = (t, v = 1) => {
    noiseHit(t, 0.16, 'bandpass', 1900, 0.8, 0.5 * v);
    osc('triangle', 200, t, 0.1, 0.25 * v, musicBus, 0.002, 130);
  };
  const hat = (t, v = 1) => {
    noiseHit(t, 0.045, 'highpass', 8000, 0.7, 0.16 * v);
  };
  function sleigh(t, v = 1) {
    for (let i = 0; i < 3; i++) {
      const tt = t + i * 0.03;
      noiseHit(tt, 0.12, 'bandpass', 6200 + i * 700, 7, 0.22 * v);
      osc('sine', 4200 + i * 640, tt, 0.14, 0.02 * v, musicBus);
    }
  }
  function bass(m, t, d, dest = musicBus) {
    osc('triangle', hz(m), t, d, 0.5, dest, 0.01);
    osc('sine', hz(m) * 2, t, d * 0.6, 0.07, dest, 0.01);
  }
  function pad(notes, t, d, v, dest = musicBus) {
    notes.forEach(m => {
      [-4, 5].forEach(det => {
        const o = AC.createOscillator(),
          f = AC.createBiquadFilter(),
          g = AC.createGain();
        o.type = 'triangle';
        o.frequency.value = hz(m);
        o.detune.value = det;
        f.type = 'lowpass';
        f.frequency.value = 1500;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(v, t + Math.min(0.35, d * 0.3));
        g.gain.setValueAtTime(v, t + d * 0.75);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(f);
        f.connect(g);
        g.connect(dest);
        o.start(t);
        o.stop(t + d + 0.05);
      });
    });
  }
  function click(t, hi) {
    osc('square', hi ? 1500 : 1000, t, 0.05, 0.18, sfxBus, 0.001);
  }
  function thud(t) {
    osc('triangle', 170, t, 0.16, 0.3, sfxBus, 0.003, 70);
  }
  function chime(t) {
    [72, 76, 79, 84].forEach((m, i) => bell(m, t + i * 0.07, 0.16, 0.9));
  }

  function buildBacking(song, total) {
    const ev = [],
      bp = song.bp,
      bars = Math.ceil(total / bp) + 1;
    for (let i = -LEAD; i < 0; i++) {
      ev.push({ b: i, k: 'hat', v: 0.7 });
      ev.push({ b: i, k: 'sleigh', v: i === -1 ? 1 : 0.55 });
      if (i === -4 || i === -2) ev.push({ b: i, k: 'kick', v: 0.7 });
    }
    for (let bar = 0; bar < bars; bar++) {
      const ch = CHORDS[song.prog[bar % song.prog.length]],
        b0 = bar * bp;
      ev.push({ b: b0, k: 'pad', notes: ch.pad, d: bp, v: song.style === 'calm' ? 0.05 : 0.04 });
      ev.push({ b: b0, k: 'bass', m: ch.bass, d: song.style === 'calm' ? bp * 0.9 : 0.9 });
      if (song.style === 'groove') {
        ev.push({ b: b0 + 2, k: 'bass', m: ch.bass + 7, d: 0.9 });
        [0, 2].forEach(x => ev.push({ b: b0 + x, k: 'kick', v: 1 }));
        if (bar % 2) ev.push({ b: b0 + 3.5, k: 'kick', v: 0.7 });
        [1, 3].forEach(x => ev.push({ b: b0 + x, k: 'snare', v: 0.8 }));
        for (let x = 0; x < 4; x += 0.5) ev.push({ b: b0 + x, k: 'hat', v: x % 1 ? 0.5 : 0.8 });
        for (let x = 0; x < 4; x++) ev.push({ b: b0 + x, k: 'sleigh', v: x === 0 ? 0.8 : 0.45 });
        for (let x = 0, n = 0; x < 4; x += 0.5, n++)
          ev.push({ b: b0 + x, k: 'arp', m: ch.pad[[0, 1, 2, 1][n % 4]] + 12, v: 0.05 });
      } else if (song.style === 'waltz') {
        ev.push({ b: b0, k: 'kick', v: 1 });
        [1, 2].forEach(x => ev.push({ b: b0 + x, k: 'snare', v: 0.45 }));
        for (let x = 0; x < 3; x += 0.5) ev.push({ b: b0 + x, k: 'hat', v: x % 1 ? 0.45 : 0.75 });
        for (let x = 0; x < 3; x++) ev.push({ b: b0 + x, k: 'sleigh', v: x === 0 ? 0.8 : 0.4 });
        for (let x = 0, n = 0; x < 3; x += 0.5, n++)
          ev.push({ b: b0 + x, k: 'arp', m: ch.pad[[0, 1, 2][n % 3]] + 12, v: 0.045 });
      } else {
        ev.push({ b: b0, k: 'sleigh', v: 0.5 });
        ev.push({ b: b0 + 1.5, k: 'sleigh', v: 0.3 });
        for (let x = 0; x < 3; x++)
          ev.push({ b: b0 + x, k: 'arp', m: ch.pad[x % 3] + 12, v: 0.04 });
      }
    }
    ev.sort((a, b) => a.b - b.b);
    return ev;
  }

  let mode = 'menu';
  let G = null;
  let selectedSong = SONGS.find(s => s.id === data.song) || SONGS[1];
  let schedTimer = null;
  let lastEntryId = null;

  const laneDown = [0, 0, 0, 0];
  const laneFlash = [0, 0, 0, 0];
  const pointerLane = new Map();

  function startSong(song) {
    initAudio();
    hideScreens();
    stopScheduler();
    const spb = 60 / song.bpm,
      chart = buildChart(song),
      t0 = clockNow() + 0.9;
    G = {
      song,
      spb,
      T0: t0,
      notes: chart.notes.map(n => ({ ...n, at: t0 + (LEAD + n.b) * spb, state: 0, j: -1 })),
      totalBeats: chart.total,
      endAt: t0 + (LEAD + chart.total) * spb + 2.4,
      backing: buildBacking(song, chart.total),
      bi: 0,
      score: 0,
      combo: 0,
      maxCombo: 0,
      counts: [0, 0, 0],
      miss: 0,
      early: 0,
      late: 0,
      maxScore: maxScoreOf(chart.notes.length),
      prevBest: data.best[song.id] || 0,
      ended: false,
      lastBeat: -99,
      cdShown: -99,
    };
    particles.length = 0;
    popups.length = 0;
    mode = 'play';
    $('#hud').hidden = false;
    $('#hud-song').textContent = song.short || song.title;
    $('#hud-best').textContent = fmt(G.prevBest);
    setHud(true);
    startScheduler();
  }
  function startScheduler() {
    stopScheduler();
    schedTimer = setInterval(schedule, 25);
    schedule();
  }
  function stopScheduler() {
    if (schedTimer) {
      clearInterval(schedTimer);
      schedTimer = null;
    }
  }
  function schedule() {
    if (!G || !AC || mode !== 'play') return;
    const horizon = AC.currentTime + 0.25;
    while (G.bi < G.backing.length) {
      const e = G.backing[G.bi],
        t = G.T0 + (LEAD + e.b) * G.spb;
      if (t > horizon) break;
      G.bi++;
      if (t < AC.currentTime - 0.05) continue;
      playEvent(e, Math.max(t, AC.currentTime));
    }
  }
  function playEvent(e, t) {
    switch (e.k) {
      case 'pad':
        pad(e.notes, t, e.d * G.spb, e.v);
        break;
      case 'bass':
        bass(e.m, t, e.d * (e.d > 2 ? G.spb : G.spb * 0.95));
        break;
      case 'arp':
        bell(e.m, t, e.v, 0.8, musicBus);
        break;
      case 'kick':
        kick(t, e.v);
        break;
      case 'snare':
        snare(t, e.v);
        break;
      case 'hat':
        hat(t, e.v);
        break;
      case 'sleigh':
        sleigh(t, e.v);
        break;
      default:
        break;
    }
  }

  function press(lane) {
    if (mode === 'calibrate') {
      calTap();
      return;
    }
    if (mode !== 'play' || !G) return;
    laneDown[lane] = 1;
    laneFlash[lane] = 1;
    const t = clockNow() - data.settings.offset / 1000;
    let best = null,
      bd = 1;
    for (const n of G.notes) {
      if (n.state !== 0 || n.lane !== lane) continue;
      const d = t - n.at,
        a = Math.abs(d);
      if (d < -WIN.good) break;
      if (a <= WIN.good && a < bd) {
        bd = a;
        best = n;
        n.d2 = d;
      }
    }
    if (!best) {
      if (AC) osc('sine', 900, AC.currentTime, 0.03, 0.03, sfxBus);
      return;
    }
    const j = bd <= WIN.perfect ? 0 : bd <= WIN.great ? 1 : 2;
    best.state = 1;
    best.j = j;
    const mult = multFor(G.combo);
    G.score += BASE_PTS[j] * mult;
    G.combo++;
    G.maxCombo = Math.max(G.maxCombo, G.combo);
    G.counts[j]++;
    if (j > 0) {
      if (best.d2 < 0) G.early++;
      else G.late++;
    }
    if (AC) bell(best.m, AC.currentTime, j === 0 ? 0.26 : 0.2, 1.5);
    const x = laneX(lane);
    popups.push({
      text: JUDGE[j].text,
      color: JUDGE[j].color,
      sub: j ? (best.d2 < 0 ? 'EARLY' : 'LATE') : '',
      t0: clockNow(),
      x: V.cx,
    });
    burst(x, V.hitY, LANE_COLORS[lane], j === 0 ? 22 : 12);
    if (G.combo % 10 === 0) {
      G.milestone = clockNow();
      if (AC) chime(AC.currentTime);
      popups.push({
        text: G.combo + ' COMBO!',
        color: '#ffd166',
        sub: 'x' + multFor(G.combo),
        t0: clockNow(),
        x: V.cx,
        big: true,
      });
    }
    bumpCombo();
  }
  function release(lane) {
    laneDown[lane] = 0;
  }
  function registerMiss(n) {
    n.state = 2;
    G.miss++;
    if (G.combo >= 10)
      popups.push({ text: 'COMBO LOST', color: '#ff8c9a', sub: '', t0: clockNow(), x: V.cx });
    G.combo = 0;
    if (AC) thud(AC.currentTime);
    if (!data.settings.reduce) G.shake = clockNow();
  }
  function update() {
    if (mode !== 'play' || !G) return;
    const now = clockNow(),
      t = now - data.settings.offset / 1000;
    for (const n of G.notes) {
      if (n.state === 0 && t - n.at > WIN.good) registerMiss(n);
    }
    if (!G.ended && now > G.endAt) finishSong();
  }

  function finishSong() {
    if (!G || G.ended) return;
    G.ended = true;
    stopScheduler();
    const total = G.notes.length,
      [p, g, o] = G.counts;
    const acc = total ? (p * 100 + g * 75 + o * 40) / (total * 100) : 0;
    const ratio = G.score / G.maxScore;
    const rank = RANKS.find(r => ratio >= r.min) || RANKS[RANKS.length - 1];
    const isBest = G.score > G.prevBest;
    if (isBest) data.best[G.song.id] = G.score;
    data.plays++;
    const entry = {
      id: Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      name: data.name || 'Guest',
      score: G.score,
      song: G.song.short || G.song.title,
      rank: rank.letter,
      date: new Date().toISOString().slice(0, 10),
    };
    data.lb.push(entry);
    data.lb.sort((a, b) => b.score - a.score);
    const pos = data.lb.findIndex(e => e.id === entry.id);
    data.lb = data.lb.slice(0, 10);
    lastEntryId = pos >= 0 && pos < 10 ? entry.id : null;
    data.song = G.song.id;
    saveData();
    G.result = { acc, ratio, rank, isBest, pos: lastEntryId ? pos + 1 : 0 };
    mode = 'results';
    $('#hud').hidden = true;
    if (AC) chime(AC.currentTime + 0.05);
    setTimeout(() => {
      if (mode === 'results') {
        renderResults();
        show('results');
      }
    }, 500);
  }
  function renderResults() {
    const r = G.result,
      rk = r.rank;
    $('#res-rank').textContent = rk.letter;
    $('#res-title-rank').textContent = rk.title;
    $('#res-stars').innerHTML = Array.from(
      { length: 5 },
      (_, i) => '<span class="' + (i < rk.stars ? '' : 'off') + '">\u2605</span>',
    ).join('');
    countUp($('#res-score'), G.score);
    const best = data.best[G.song.id] || 0;
    $('#res-best').textContent = r.isBest
      ? G.prevBest
        ? 'New personal best! +' + fmt(G.score - G.prevBest) + ' points'
        : 'First score on the board for this song!'
      : 'Only ' + fmt(G.prevBest - G.score + 1) + ' points to beat your best (' + fmt(best) + ')';
    $('#res-grid').innerHTML = [
      ['Perfect', G.counts[0]],
      ['Great', G.counts[1]],
      ['Good', G.counts[2]],
      ['Missed', G.miss],
      ['Max combo', G.maxCombo],
      ['Accuracy', Math.round(r.acc * 100) + '%'],
    ]
      .map(x => '<div><b>' + x[1] + '</b><span>' + x[0] + '</span></div>')
      .join('');
    $('#name-input').value = data.name === 'Guest' ? '' : data.name;
    $('#res-place').textContent = r.pos
      ? '#' + r.pos + ' in the Hall of Cheer'
      : 'Beat ' +
        fmt((data.lb[data.lb.length - 1] || { score: 0 }).score) +
        ' to enter the Hall of Cheer';
    $('#btn-again').textContent = r.isBest ? 'Play again' : 'Beat your best';
    $('#res-title').textContent = G.song.title;
  }
  function countUp(el, to) {
    const start = performance.now(),
      dur = 900;
    const step = ts => {
      const k = clamp((ts - start) / dur, 0, 1),
        e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(to * e);
      if (k < 1 && mode === 'results') requestAnimationFrame(step);
      else el.textContent = fmt(to);
    };
    requestAnimationFrame(step);
  }
  function commitName() {
    const v = $('#name-input').value.trim().slice(0, 12);
    data.name = v || 'Guest';
    const e = data.lb.find(x => x.id === lastEntryId);
    if (e) e.name = data.name;
    saveData();
  }
  async function shareScore() {
    if (!G || !G.result) return;
    const txt =
      'I scored ' +
      fmt(G.score) +
      ' on ' +
      G.song.title +
      ' in JingleRush Beats and ranked ' +
      G.result.rank.title +
      '! Can you beat it?';
    try {
      if (navigator.share) {
        await navigator.share({ title: 'JingleRush Beats', text: txt });
        return;
      }
      await navigator.clipboard.writeText(txt);
      toast('Score copied. Paste it anywhere!');
    } catch (e) {
      toast(txt);
    }
  }

  let resumeTimer = null;
  function pauseGame() {
    if (mode !== 'play') return;
    mode = 'paused';
    stopScheduler();
    if (AC && AC.suspend) AC.suspend();
    laneDown.fill(0);
    show('pause');
  }
  function resumeGame() {
    if (mode !== 'paused') return;
    hideScreens();
    let n = 3;
    showCountdown(n);
    clearInterval(resumeTimer);
    resumeTimer = setInterval(() => {
      n--;
      if (n > 0) {
        showCountdown(n);
        return;
      }
      clearInterval(resumeTimer);
      $('#countdown').hidden = true;
      if (AC && AC.resume) AC.resume();
      mode = 'play';
      startScheduler();
    }, 700);
  }
  function showCountdown(n) {
    const el = $('#countdown');
    el.hidden = false;
    el.innerHTML = '<span>' + n + '</span>';
  }
  function quitToMenu() {
    clearInterval(resumeTimer);
    $('#countdown').hidden = true;
    stopScheduler();
    if (AC && AC.state === 'suspended') AC.resume();
    mode = 'menu';
    G = null;
    $('#hud').hidden = true;
    renderSongs();
    show('menu');
  }

  let cal = null;
  function startCalibration() {
    initAudio();
    const t0 = clockNow() + 1.0,
      clicks = [];
    for (let i = 0; i < 8; i++) {
      clicks.push(t0 + i * 0.6);
      if (AC) click(t0 + i * 0.6, i === 0);
    }
    cal = { clicks, taps: [] };
    mode = 'calibrate';
    $('#cal-result').textContent = 'Listen and tap\u2026';
    $('#btn-cal-start').disabled = true;
    clicks.forEach((c, i) =>
      setTimeout(
        () => {
          const d = $('#cal-dot');
          d.classList.add('on');
          setTimeout(() => d.classList.remove('on'), 90);
        },
        Math.max(0, (c - clockNow()) * 1000),
      ),
    );
    setTimeout(finishCalibration, (clicks[clicks.length - 1] - clockNow() + 0.9) * 1000);
  }
  function calTap() {
    if (!cal) return;
    const t = clockNow();
    let near = null,
      bd = 9;
    cal.clicks.forEach((c, i) => {
      const a = Math.abs(t - c);
      if (i >= 2 && a < bd) {
        bd = a;
        near = c;
      }
    });
    if (near !== null && bd < 0.35) cal.taps.push(t - near);
  }
  function finishCalibration() {
    if (!cal) return;
    const taps = cal.taps.slice().sort((a, b) => a - b);
    let msg;
    if (taps.length >= 3) {
      const med = taps[Math.floor(taps.length / 2)],
        ms = Math.round(clamp(med * 1000, -250, 250) / 5) * 5;
      data.settings.offset = ms;
      saveData();
      syncSettings();
      msg = 'Offset set to ' + (ms > 0 ? '+' : '') + ms + ' ms';
    } else msg = 'Not enough taps. Try again.';
    $('#cal-result').textContent = msg;
    $('#btn-cal-start').disabled = false;
    $('#btn-cal-start').textContent = 'Try again';
    cal = null;
    mode = 'menu';
  }

  const cv = $('#stage'),
    ctx = cv.getContext('2d');
  let W = 1,
    H = 1,
    dpr = 1;
  const V = { laneW: 80, left: 0, hitY: 0, topY: 0, cx: 0, r: 26, sc: 1 };
  const STARS = Array.from({ length: 80 }, () => ({
    x: Math.random(),
    y: Math.random() * 0.7,
    r: rand(0.5, 1.6),
    p: rand(0, 6.28),
  }));
  const FLAKES = Array.from({ length: 110 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: rand(1, 3.4),
    v: rand(18, 55),
    d: rand(-12, 12),
    p: rand(0, 6.28),
  }));
  const particles = [],
    popups = [];
  let skyGrad = null,
    vigGrad = null;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    V.sc = clamp(Math.min(W / 420, H / 700), 0.7, 1.35);
    V.laneW = Math.min(W * 0.94, 540 * V.sc) / LANES;
    V.left = (W - V.laneW * LANES) / 2;
    V.cx = W / 2;
    V.hitY = H * 0.8;
    V.topY = Math.max(110, H * 0.15);
    V.r = clamp(V.laneW * 0.34, 15, 36);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    skyGrad = ctx.createLinearGradient(0, 0, 0, H);
    skyGrad.addColorStop(0, '#050a28');
    skyGrad.addColorStop(0.5, '#171a5a');
    skyGrad.addColorStop(0.85, '#4d2a80');
    skyGrad.addColorStop(1, '#8a3d86');
    vigGrad = ctx.createRadialGradient(
      W / 2,
      H * 0.5,
      Math.min(W, H) * 0.35,
      W / 2,
      H * 0.5,
      Math.max(W, H) * 0.8,
    );
    vigGrad.addColorStop(0, 'rgba(0,0,20,0)');
    vigGrad.addColorStop(1, 'rgba(0,0,20,.55)');
  }
  const laneX = l => V.left + V.laneW * (l + 0.5);

  function burst(x, y, color, n) {
    const k = data.settings.reduce ? 0.35 : 1,
      c = Math.ceil(n * k);
    for (let i = 0; i < c && particles.length < 260; i++) {
      const a = rand(0, Math.PI * 2),
        s = rand(60, 260) * V.sc;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - 60,
        life: 0,
        ttl: rand(0.4, 0.9),
        c: color,
        r: rand(1.5, 4),
      });
    }
    if (particles.length < 260)
      particles.push({ x, y, ring: true, life: 0, ttl: 0.4, c: color, r: V.r });
  }
  function ridge(base, amp, off, color, k) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W + 12; x += 12) {
      const u = x + off;
      ctx.lineTo(x, base - (Math.sin(u * 0.006 * k) + Math.sin(u * 0.0143 * k + 2) * 0.5) * amp);
    }
    ctx.lineTo(W + 12, H);
    ctx.closePath();
    ctx.fill();
  }
  const TREE_COLS = ['#ff4d6d', '#ffd166', '#4aa8ff', '#3ddc97', '#d38bff'];
  function drawTree(time, pulse, beatI) {
    const cx = W / 2,
      base = H * 0.9,
      h = Math.min(H * 0.74, W * 1.15),
      tiers = 4;
    ctx.fillStyle = '#4a2a18';
    ctx.fillRect(cx - h * 0.04, base - h * 0.08, h * 0.08, h * 0.1);
    for (let i = 0; i < tiers; i++) {
      const tip = base - h + i * h * 0.19,
        bot = tip + h * 0.36,
        w = h * (0.15 + i * 0.075);
      ctx.fillStyle = i % 2 ? '#0e5a3a' : '#0b4a30';
      ctx.beginPath();
      ctx.moveTo(cx, tip);
      ctx.lineTo(cx - w, bot);
      ctx.lineTo(cx + w, bot);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.12)';
      ctx.beginPath();
      ctx.moveTo(cx, tip);
      ctx.lineTo(cx - w, bot);
      ctx.lineTo(cx - w * 0.3, bot);
      ctx.closePath();
      ctx.fill();
      const n = 5 + i * 2;
      for (let k = 0; k < n; k++) {
        const u = (k + 0.5) / n,
          x = cx + (u * 2 - 1) * w * 0.86,
          y = bot - 6 - Math.sin(u * Math.PI) * h * 0.075;
        const on = (k + i) % 3 === beatI % 3,
          a = on ? 0.55 + 0.45 * pulse : 0.28 + 0.18 * Math.sin(time * 2 + k + i);
        const col = TREE_COLS[(k + i * 2) % 5];
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = a * 0.7;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(x, y, h * 0.022 * (on ? 1 + pulse * 0.5 : 1), 0, 7);
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = Math.min(1, a + 0.3);
        ctx.beginPath();
        ctx.arc(x, y, h * 0.008, 0, 7);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    const sy = base - h,
      sr = h * 0.045 * (1 + pulse * 0.25);
    ctx.globalCompositeOperation = 'lighter';
    const gl = ctx.createRadialGradient(cx, sy, 0, cx, sy, sr * 4);
    gl.addColorStop(0, 'rgba(255,225,120,.7)');
    gl.addColorStop(1, 'rgba(255,225,120,0)');
    ctx.fillStyle = gl;
    ctx.fillRect(cx - sr * 4, sy - sr * 4, sr * 8, sr * 8);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#ffd95a';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 ? sr * 0.45 : sr,
        a = (i * Math.PI) / 5 - Math.PI / 2;
      ctx.lineTo(cx + Math.cos(a) * rr, sy + Math.sin(a) * rr);
    }
    ctx.fill();
  }
  function drawBackground(time, pulse, beatI) {
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, H);
    for (const s of STARS) {
      ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(time * 1.1 + s.p));
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(s.x * W, s.y * H, s.r, 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const mx = W * 0.84,
      my = H * 0.13,
      mr = Math.min(W, H) * 0.05;
    const mg = ctx.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 4);
    mg.addColorStop(0, 'rgba(255,250,220,.45)');
    mg.addColorStop(1, 'rgba(255,250,220,0)');
    ctx.fillStyle = mg;
    ctx.fillRect(mx - mr * 4, my - mr * 4, mr * 8, mr * 8);
    ctx.fillStyle = '#fffbe6';
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, 7);
    ctx.fill();
    ridge(H * 0.74, 34 * V.sc, time * 4, '#25307e', 1);
    ridge(H * 0.82, 28 * V.sc, time * 9 + 200, '#2c3c92', 1.7);
    drawTree(time, pulse, beatI);
    const gr = ctx.createLinearGradient(0, H * 0.86, 0, H);
    gr.addColorStop(0, '#f1f6ff');
    gr.addColorStop(1, '#8da4dd');
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W + 12; x += 12)
      ctx.lineTo(x, H * 0.9 + Math.sin(x * 0.012 + 1) * 8 * V.sc);
    ctx.lineTo(W + 12, H);
    ctx.fill();
    const n = 16;
    ctx.lineWidth = 2;
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        x = u * W,
        y = 10 + Math.sin(u * Math.PI * 4) * 6 + 12 * Math.sin(u * Math.PI);
      const on = i % 3 === beatI % 3;
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = (on ? 0.5 + 0.5 * pulse : 0.28) * 0.8;
      ctx.fillStyle = TREE_COLS[i % 5];
      ctx.beginPath();
      ctx.arc(x, y + 4, 9, 0, 7);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.95;
      ctx.beginPath();
      ctx.arc(x, y + 4, 3, 0, 7);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
  function drawLanes(vt, pulse) {
    const x0 = V.left,
      w = V.laneW * LANES,
      top = V.topY - 30;
    const bg = ctx.createLinearGradient(0, top, 0, H);
    bg.addColorStop(0, 'rgba(8,12,48,0)');
    bg.addColorStop(0.25, 'rgba(8,12,48,.55)');
    bg.addColorStop(1, 'rgba(8,12,48,.7)');
    ctx.fillStyle = bg;
    ctx.fillRect(x0, top, w, H - top);
    ctx.strokeStyle = 'rgba(255,255,255,.14)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= LANES; i++) {
      const x = x0 + i * V.laneW;
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let l = 0; l < LANES; l++) {
      const f = Math.max(laneFlash[l], laneDown[l] * 0.55);
      if (f > 0.02) {
        const g = ctx.createLinearGradient(0, V.hitY - V.laneW * 3, 0, V.hitY + V.r);
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(1, hexA(LANE_COLORS[l], 0.5 * f));
        ctx.fillStyle = g;
        ctx.fillRect(x0 + l * V.laneW, V.hitY - V.laneW * 3, V.laneW, V.laneW * 3 + V.r);
      }
    }
    ctx.strokeStyle = 'rgba(247,201,72,' + (0.35 + 0.3 * pulse) + ')';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0, V.hitY);
    ctx.lineTo(x0 + w, V.hitY);
    ctx.stroke();
    for (let l = 0; l < LANES; l++) {
      const x = laneX(l),
        pr = laneDown[l] ? 1.12 : 1 + pulse * 0.05,
        r = V.r * 1.12 * pr;
      ctx.beginPath();
      ctx.arc(x, V.hitY, r, 0, 7);
      ctx.fillStyle = hexA(LANE_COLORS[l], laneDown[l] ? 0.45 : 0.14);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = LANE_COLORS[l];
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = '700 ' + Math.round(V.r * 0.8) + 'px ' + DISPLAY;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.globalAlpha = 0.85;
      ctx.fillText(LANE_LABELS[l], x, V.hitY + 1);
      ctx.globalAlpha = 1;
    }
    if (!G) return;
    const speed = (V.hitY - V.topY) / G.song.approach;
    for (const n of G.notes) {
      if (n.state === 1) continue;
      const y = V.hitY - (n.at - vt) * speed;
      if (y < V.topY - 60 || y > H + 60) continue;
      drawOrnament(
        laneX(n.lane),
        y,
        LANE_COLORS[n.lane],
        n.state === 2,
        y < V.topY + 40 ? clamp((y - V.topY + 60) / 100, 0, 1) : 1,
      );
    }
  }
  function drawOrnament(x, y, color, dead, alpha) {
    const r = V.r;
    ctx.globalAlpha = (dead ? 0.35 : 1) * alpha;
    if (!dead) {
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 2);
      g.addColorStop(0, hexA(color, 0.5));
      g.addColorStop(1, hexA(color, 0));
      ctx.fillStyle = g;
      ctx.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
      ctx.globalCompositeOperation = 'source-over';
    }
    const bg = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    bg.addColorStop(0, dead ? '#cfd3e6' : '#ffffff');
    bg.addColorStop(0.25, dead ? '#8a90ad' : color);
    bg.addColorStop(1, dead ? '#4a4f6e' : shade(color, 0.55));
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#e8b53a';
    ctx.fillRect(x - r * 0.28, y - r * 1.12, r * 0.56, r * 0.28);
    ctx.strokeStyle = '#e8b53a';
    ctx.lineWidth = Math.max(1.5, r * 0.07);
    ctx.beginPath();
    ctx.arc(x, y - r * 1.22, r * 0.17, 0, 7);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.35, y - r * 0.38, r * 0.22, r * 0.12, -0.7, 0, 7);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.35)';
    ctx.lineWidth = Math.max(1.5, r * 0.09);
    ctx.beginPath();
    ctx.arc(x, y, r * 0.62, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  function hexA(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    return (
      'rgb(' +
      Math.round((n >> 16) * k) +
      ',' +
      Math.round(((n >> 8) & 255) * k) +
      ',' +
      Math.round((n & 255) * k) +
      ')'
    );
  }

  function drawParticlesAndPopups(dt, now) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += dt;
      if (p.life > p.ttl) {
        particles.splice(i, 1);
        continue;
      }
      const k = 1 - p.life / p.ttl;
      if (p.ring) {
        ctx.strokeStyle = hexA(p.c, k * 0.9);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (1 + (1 - k) * 1.8), 0, 7);
        ctx.stroke();
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 420 * dt;
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = hexA(p.c, k);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * k + 0.5, 0, 7);
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
      }
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i],
        age = now - p.t0;
      if (age > 0.75) {
        popups.splice(i, 1);
        continue;
      }
      const k = age / 0.75,
        sz = Math.round((p.big ? 34 : 26) * V.sc * (1 + (1 - Math.min(1, age * 8)) * 0.35));
      ctx.globalAlpha = 1 - k * k;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const y = V.hitY - V.laneW * (p.big ? 1.7 : 1.15) - k * 24;
      ctx.font = '800 ' + sz + 'px ' + DISPLAY;
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(10,10,40,.8)';
      ctx.strokeText(p.text, p.x, y);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, y);
      if (p.sub) {
        ctx.font = '700 ' + Math.round(13 * V.sc) + 'px ' + DISPLAY;
        ctx.fillStyle = '#fff';
        ctx.fillText(p.sub, p.x, y + sz * 0.8);
      }
      ctx.globalAlpha = 1;
    }
  }
  function drawSnow(dt, time) {
    const n = data.settings.reduce ? 40 : FLAKES.length;
    ctx.fillStyle = '#fff';
    for (let i = 0; i < n; i++) {
      const f = FLAKES[i];
      f.y += (f.v * dt) / H;
      f.x += ((f.d + Math.sin(time + f.p) * 8) * dt) / W;
      if (f.y > 1.02) {
        f.y = -0.02;
        f.x = Math.random();
      }
      if (f.x < -0.02) f.x = 1.02;
      else if (f.x > 1.02) f.x = -0.02;
      ctx.globalAlpha = f.r > 2.4 ? 0.85 : 0.55;
      ctx.beginPath();
      ctx.arc(f.x * W, f.y * H, f.r * V.sc, 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function drawCountIn(vt) {
    if (!G) return;
    const beat = (vt - G.T0) / G.spb;
    if (beat < LEAD && beat > -0.9) {
      const idx = Math.floor(beat),
        words = ['READY', '3', '2', '1'],
        text = beat < 0 ? '' : words[idx];
      if (!text) return;
      const frac = beat - idx;
      ctx.globalAlpha = 1 - frac * 0.8;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const sz = Math.round((idx === 0 ? 54 : 110) * V.sc * (1.25 - frac * 0.25));
      ctx.font = '800 ' + sz + 'px ' + DISPLAY;
      ctx.lineWidth = 8;
      ctx.strokeStyle = 'rgba(40,10,10,.7)';
      ctx.strokeText(text, V.cx, H * 0.42);
      ctx.fillStyle = '#ffd166';
      ctx.fillText(text, V.cx, H * 0.42);
      ctx.globalAlpha = 1;
    }
  }

  const hudCache = {};
  function setText(id, v) {
    if (hudCache[id] !== v) {
      hudCache[id] = v;
      $('#' + id).textContent = v;
    }
  }
  let comboShown = 0;
  function bumpCombo() {
    const w = $('#hud-combo-wrap');
    w.classList.remove('bump');
    void w.offsetWidth;
    w.classList.add('bump');
  }
  function setHud(force) {
    if (!G) return;
    if (force) Object.keys(hudCache).forEach(k => delete hudCache[k]);
    setText('hud-score', fmt(G.score));
    setText('hud-combo', String(G.combo));
    setText('hud-mult', 'x' + multFor(G.combo));
    $('#hud-combo-wrap').classList.toggle('on', G.combo >= 3);
    const p = clamp(
      (clockNow() - G.T0 - LEAD * G.spb) / (G.endAt - 2.4 - G.T0 - LEAD * G.spb),
      0,
      1,
    );
    $('#hud-progress').style.width = (p * 100).toFixed(1) + '%';
    const best = Math.max(G.prevBest, G.score);
    setText('hud-best', fmt(best));
  }

  let lastTs = performance.now();
  function frame(ts) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;
    const time = ts / 1000,
      now = clockNow();
    update();
    let beatPos,
      vt = now;
    if (G && (mode === 'play' || mode === 'paused')) beatPos = (now - G.T0) / G.spb - LEAD;
    else beatPos = time * 1.6;
    const frac = ((beatPos % 1) + 1) % 1,
      pulse = Math.exp(-frac * 4.5),
      beatI = Math.floor(beatPos) + 100;
    for (let l = 0; l < LANES; l++) laneFlash[l] = Math.max(0, laneFlash[l] - dt * 4.5);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.save();
    if (G && G.shake && now - G.shake < 0.25 && !data.settings.reduce) {
      const k = 1 - (now - G.shake) / 0.25;
      ctx.translate(rand(-5, 5) * k, rand(-5, 5) * k);
    }
    drawBackground(time, pulse, beatI);
    if (G && (mode === 'play' || mode === 'paused' || mode === 'results')) {
      drawLanes(vt, pulse);
      if (mode !== 'results') drawCountIn(vt);
      if (mode === 'play') setHud(false);
    }
    drawParticlesAndPopups(mode === 'paused' ? 0 : dt, now);
    drawSnow(mode === 'paused' ? 0 : dt, time);
    ctx.fillStyle = vigGrad;
    ctx.fillRect(-10, -10, W + 20, H + 20);
    ctx.restore();
  }

  const SCREENS = [
    'login',
    'hub',
    'trial',
    'trial-result',
    'menu',
    'how',
    'board',
    'settings',
    'calibrate',
    'pause',
    'results',
  ];
  function hideScreens() {
    SCREENS.forEach(s => $('#screen-' + s).classList.remove('active'));
  }
  function show(name) {
    hideScreens();
    const el = $('#screen-' + name);
    el.classList.add('active');
    el.scrollTop = 0;
    const f = el.querySelector('.btn.primary, .song[aria-checked="true"]');
    if (f && f.focus) {
      try {
        f.focus({ preventScroll: true });
      } catch (e) {}
    }
  }
  let toastTimer = null;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }
  function renderSongs() {
    const box = $('#song-list');
    box.innerHTML = '';
    SONGS.forEach(s => {
      const b = document.createElement('button');
      b.className = 'song';
      b.type = 'button';
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(s.id === selectedSong.id));
      const best = data.best[s.id];
      b.innerHTML =
        '<b></b><span class="lvl">' +
        '\u2605'.repeat(s.stars) +
        '\u2606'.repeat(3 - s.stars) +
        ' ' +
        s.level +
        '</span><small>' +
        s.bpm +
        ' BPM</small><span class="pb">' +
        (best ? 'Best ' + fmt(best) : 'No score yet') +
        '</span>';
      b.firstChild.textContent = s.title;
      b.addEventListener('click', () => {
        selectedSong = s;
        data.song = s.id;
        saveData();
        renderSongs();
        const sel = box.querySelector('[aria-checked="true"]');
        if (sel) sel.focus({ preventScroll: true });
      });
      box.appendChild(b);
    });
  }
  function renderBoard() {
    const ol = $('#board-list');
    ol.innerHTML = '';
    if (!data.lb.length) {
      ol.innerHTML = '<li class="empty">No scores yet. Be the first on the board!</li>';
      return;
    }
    data.lb.slice(0, 10).forEach((e, i) => {
      const li = document.createElement('li');
      if (e.id === lastEntryId) li.className = 'me';
      li.innerHTML =
        '<span class="pos"></span><span class="who"><b></b><small></small></span><span class="pts"></span>';
      li.querySelector('.pos').textContent = i + 1;
      li.querySelector('b').textContent = e.name;
      li.querySelector('small').textContent =
        e.song + ' \u00b7 Rank ' + e.rank + ' \u00b7 ' + e.date;
      li.querySelector('.pts').textContent = fmt(e.score);
      ol.appendChild(li);
    });
  }
  function syncSettings() {
    $('#set-vol').value = Math.round(data.settings.vol * 100);
    $('#out-vol').textContent = Math.round(data.settings.vol * 100);
    $('#set-offset').value = data.settings.offset;
    $('#out-offset').textContent =
      (data.settings.offset > 0 ? '+' : '') + data.settings.offset + ' ms';
    $('#set-reduce').checked = !!data.settings.reduce;
  }

  function wireUI() {
    $('#btn-play').addEventListener('click', () => {
      startSong(selectedSong);
    });
    const hubBack = $('#btn-home-hub');
    if (hubBack)
      hubBack.addEventListener('click', () => {
        renderHub();
        show('hub');
        if (player.music) startWinterMusic();
      });
    $('#btn-board').addEventListener('click', () => {
      renderBoard();
      show('board');
    });
    $('#btn-how').addEventListener('click', () => show('how'));
    $('#btn-settings').addEventListener('click', () => {
      syncSettings();
      show('settings');
    });
    $$('[data-back]').forEach(b =>
      b.addEventListener('click', () => {
        renderSongs();
        if (player && player.name) {
          renderHub();
          show('hub');
        } else show('menu');
      }),
    );
    $('#btn-pause').addEventListener('click', pauseGame);
    $('#btn-resume').addEventListener('click', resumeGame);
    $('#btn-restart').addEventListener('click', () => {
      if (AC && AC.state === 'suspended') AC.resume();
      startSong(G ? G.song : selectedSong);
    });
    $('#btn-quit').addEventListener('click', quitToMenu);
    $('#btn-again').addEventListener('click', () => {
      commitName();
      startSong(G ? G.song : selectedSong);
    });
    $('#btn-menu').addEventListener('click', () => {
      commitName();
      quitToMenu();
    });
    $('#btn-share').addEventListener('click', shareScore);
    $('#name-input').addEventListener('change', commitName);
    $('#name-input').addEventListener('keydown', e => {
      e.stopPropagation();
      if (e.key === 'Enter') {
        commitName();
        e.target.blur();
        toast('Name saved');
      }
    });
    $('#set-vol').addEventListener('input', e => {
      data.settings.vol = e.target.value / 100;
      $('#out-vol').textContent = e.target.value;
      applyVolume();
      saveData();
    });
    $('#set-offset').addEventListener('input', e => {
      data.settings.offset = parseInt(e.target.value, 10);
      $('#out-offset').textContent =
        (data.settings.offset > 0 ? '+' : '') + data.settings.offset + ' ms';
      saveData();
    });
    $('#set-reduce').addEventListener('change', e => {
      data.settings.reduce = e.target.checked;
      saveData();
    });
    $('#btn-test').addEventListener('click', () => {
      initAudio();
      if (AC) {
        const t = AC.currentTime + 0.05;
        [67, 72, 76, 79].forEach((m, i) => bell(m, t + i * 0.12, 0.25, 1.2));
      }
    });
    $('#btn-calibrate').addEventListener('click', () => {
      $('#cal-result').textContent = '';
      $('#btn-cal-start').textContent = 'Start';
      $('#btn-cal-start').disabled = false;
      show('calibrate');
    });
    $('#btn-cal-start').addEventListener('click', startCalibration);
    $('#btn-cal-done').addEventListener('click', () => {
      cal = null;
      mode = 'menu';
      syncSettings();
      show('settings');
    });
    $('#btn-reset').addEventListener('click', () => {
      if (!window.confirm('Erase all scores, stamps and settings saved in this browser?')) return;
      try {
        localStorage.removeItem(STORE_KEY);
        localStorage.removeItem(PLAYER_KEY);
      } catch (e) {}
      window.location.reload();
    });
  }

  function wireInput() {
    window.addEventListener('keydown', e => {
      if (e.target && e.target.tagName === 'INPUT' && e.target.type === 'text') return;
      const k = e.key.toLowerCase();
      if (k in KEYMAP && mode === 'play') {
        e.preventDefault();
        if (!e.repeat) press(KEYMAP[k]);
        return;
      }
      if (mode === 'calibrate' && (k === ' ' || k in KEYMAP)) {
        e.preventDefault();
        if (!e.repeat) calTap();
        return;
      }
      if (k === 'escape' || k === 'p') {
        if (mode === 'play') pauseGame();
        else if (mode === 'paused') resumeGame();
        return;
      }
      if (
        k === 'enter' &&
        mode === 'menu' &&
        $('#screen-menu').classList.contains('active') &&
        document.activeElement &&
        document.activeElement.tagName !== 'BUTTON'
      ) {
        startSong(selectedSong);
      }
    });
    window.addEventListener('keyup', e => {
      const k = e.key.toLowerCase();
      if (k in KEYMAP) release(KEYMAP[k]);
    });
    const laneFromX = x => clamp(Math.floor((x - V.left) / V.laneW), 0, LANES - 1);
    cv.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (mode === 'calibrate') {
        calTap();
        return;
      }
      if (mode !== 'play') return;
      const l = laneFromX(e.clientX);
      pointerLane.set(e.pointerId, l);
      press(l);
    });
    const up = e => {
      if (pointerLane.has(e.pointerId)) {
        release(pointerLane.get(e.pointerId));
        pointerLane.delete(e.pointerId);
      }
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointerleave', up);
    $('#screen-calibrate').addEventListener('pointerdown', e => {
      if (mode === 'calibrate' && !e.target.closest('button')) calTap();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        pauseGame();
        autoPauseTrial();
      }
    });
    window.addEventListener('blur', () => {
      pauseGame();
      autoPauseTrial();
    });
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', () => setTimeout(resize, 200));
    document.addEventListener(
      'pointerdown',
      () => {
        if (AC && AC.state === 'suspended' && mode !== 'paused') AC.resume();
      },
      { passive: true },
    );
  }

  const PLAYER_KEY = 'jinglerush:ascension:2';
  const AVATARS = ['🎅', '🧝', '🦌', '⛄', '🐧', '🧑‍🎄', '🦊', '🐻‍❄️', '🎄', '🧚'];
  const TRIALS = {
    gift: {
      title: 'Gift Dash',
      hint: 'Tap golden gifts for points. Avoid bombs and frozen coal.',
      stages: ['Easy', 'Medium', 'Hard'],
    },
    memory: {
      title: 'Memory Magic',
      hint: 'Find matching pairs. Tap two cards at a time.',
      stages: ['Easy', 'Medium', 'Hard'],
    },
    chimney: {
      title: 'Chimney Catch',
      hint: 'Choose the matching chimney lane to catch Santa’s gift.',
      stages: ['Easy', 'Medium', 'Hard'],
    },
    sort: {
      title: 'Snowflake Sort',
      hint: 'Tap the snowflake that matches the target rule shown.',
      stages: ['Easy', 'Medium', 'Hard'],
    },
    reflex: {
      title: 'Reindeer Reflex',
      hint: 'Wait for the green signal. Ignore fake signals.',
      stages: ['Easy', 'Medium', 'Hard'],
    },
  };
  let player = loadPlayer(),
    activeTrial = null,
    trialTimer = null,
    trialTick = null,
    trialState = null,
    lastTrial = 'gift';
  let reflexTimeout = null,
    memoryFlipTimeout = null;
  function loadPlayer() {
    try {
      return Object.assign(
        {
          name: '',
          avatar: '🎅',
          xp: 0,
          coins: 0,
          stamps: [],
          scores: {},
          daily: '',
          music: true,
          volume: 0.75,
          achievements: [],
        },
        JSON.parse(localStorage.getItem(PLAYER_KEY) || '{}'),
      );
    } catch (e) {
      return {
        name: '',
        avatar: '🎅',
        xp: 0,
        coins: 0,
        stamps: [],
        scores: {},
        daily: '',
        music: true,
        volume: 0.75,
        achievements: [],
      };
    }
  }
  function savePlayer() {
    try {
      localStorage.setItem(PLAYER_KEY, JSON.stringify(player));
    } catch (e) {}
  }
  function playerLevel() {
    return Math.floor(player.xp / 500) + 1;
  }
  function renderAvatarPicker() {
    const box = $('#avatar-picker');
    if (!box) return;
    box.innerHTML = '';
    AVATARS.forEach(a => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'avatar-option' + (player.avatar === a ? ' selected' : '');
      b.textContent = a;
      b.setAttribute('aria-label', 'Choose ' + a);
      b.addEventListener('click', () => {
        player.avatar = a;
        renderAvatarPicker();
      });
      box.appendChild(b);
    });
  }
  function prizeCode() {
    if (!Object.keys(TRIALS).every(id => player.stamps.includes(id))) return '';
    if (!player.prizeCode) {
      player.prizeCode = 'JR-' + Math.random().toString(36).slice(2, 8).toUpperCase();
      savePlayer();
    }
    return player.prizeCode;
  }
  function renderStampCard() {
    const icons = { gift: '🎁', memory: '🃏', chimney: '🎅', sort: '❄️', reflex: '🦌' };
    const box = $('#stamp-slots');
    box.innerHTML = '';
    Object.keys(TRIALS).forEach(id => {
      const slot = document.createElement('span');
      const earned = player.stamps.includes(id);
      slot.className = earned ? 'on' : '';
      slot.textContent = icons[id];
      slot.setAttribute('role', 'img');
      slot.setAttribute('aria-label', TRIALS[id].title + (earned ? ' stamp earned' : ' stamp locked'));
      box.appendChild(slot);
    });
    const code = prizeCode();
    $('#prize-status').textContent = code
      ? '🏆 Final prize unlocked! Your code: ' + code
      : '🔒 Collect all 5 stamps to unlock the final prize (' + player.stamps.length + '/5)';
    $('#btn-prize').hidden = !code;
  }
  const GIFT_SPOTS = [
    '.hub-top',
    '.stamp-card',
    '.hub-section-title',
    '.hub-bottom > div:first-child',
    '.hub-bottom > div:last-child',
  ];
  const giftSpot = GIFT_SPOTS[Math.floor(Math.random() * GIFT_SPOTS.length)];
  function placeHiddenGift() {
    $('#secret-gift')?.remove();
    if (player.hiddenGift) return;
    const host = $('#screen-hub ' + giftSpot);
    const gift = document.createElement('button');
    gift.id = 'secret-gift';
    gift.type = 'button';
    gift.textContent = '🎁';
    gift.setAttribute('aria-label', 'Secret present');
    gift.addEventListener('click', () => {
      player.hiddenGift = true;
      player.coins += 25;
      player.xp += 15;
      savePlayer();
      renderHub();
      toast('✨ Secret present found: +25 coins and +15 XP!');
    });
    host.classList.add('gift-host');
    host.appendChild(gift);
  }
  function renderHub() {
    placeHiddenGift();
    renderStampCard();
    $('#hub-name').textContent = player.name;
    $('#hub-avatar').textContent = player.avatar;
    $('#hub-level').textContent = 'Level ' + playerLevel();
    $('#hub-xp').textContent = 'Level ' + playerLevel() + ' · ' + player.xp + ' XP';
    $('#hub-xp-bar').style.width = (player.xp % 500) / 5 + '%';
    $('#hub-coins').textContent = '🪙 ' + player.coins;
    $('#hub-stamps').textContent = player.stamps.length + ' / 5';
    $('#passport-list').textContent = player.stamps.length
      ? player.stamps.map(x => TRIALS[x]?.title || x).join(' · ')
      : 'No stamps collected yet.';
    $('#hub-achievements').textContent = player.achievements.length
      ? player.achievements.join(' · ')
      : 'Complete your first trial to earn a badge.';
    $('#btn-audio').textContent = player.music ? '♫ Music: On' : '♫ Music: Off';
    $('#hub-volume').value = Math.round((player.volume ?? 0.75) * 100);
    $$('#trial-grid [data-trial]').forEach(b => {
      const id = b.dataset.trial;
      b.classList.toggle('done', player.stamps.includes(id));
      const small = b.querySelector('small');
      if (small && player.stamps.includes(id))
        small.textContent = '✓ Stamp collected · Best ' + (player.scores[id] || 0);
    });
  }
  let winterMusicTimer = null;
  let winterMusicRunId = 0;

  function playWinterlandTheme() {
    const song = SONGS.find(x => x.id === 'wish');
    const { notes, total } = parseMelody(song.melody);
    const start = AC.currentTime + 0.12;
    const beat = 60 / 132;

    notes.forEach(n => bell(n.m, start + n.b * beat, 0.055, 0.7, winterMusicBus));

    song.prog.slice(1).forEach((name, i) => {
      const at = start + (1 + i * 3) * beat;
      pad(CHORDS[name].pad, at, beat * 2.9, 0.018, winterMusicBus);
      bass(CHORDS[name].bass, at, beat * 1.5, winterMusicBus);
    });
    return total * beat;
  }
  function stopWinterMusic() {
    winterMusicRunId++;
    if (winterMusicTimer) {
      clearTimeout(winterMusicTimer);
      winterMusicTimer = null;
    }
    if (AC && winterMusicBus) {
      winterMusicBus.gain.cancelScheduledValues(AC.currentTime);
      winterMusicBus.gain.setTargetAtTime(0, AC.currentTime, 0.035);
    }
  }
  function startWinterMusic() {
    if (!player.music || !initAudio() || winterMusicTimer) return;
    const runId = ++winterMusicRunId;
    if (AC && winterMusicBus) {
      winterMusicBus.gain.cancelScheduledValues(AC.currentTime);
      winterMusicBus.gain.setTargetAtTime(1, AC.currentTime, 0.08);
    }
    const playLoop = () => {
      if (runId !== winterMusicRunId || !player.music || !AC) {
        winterMusicTimer = null;
        return;
      }
      if (AC.state !== 'running') {
        AC.resume()
          .then(() => {
            if (runId === winterMusicRunId && player.music) playLoop();
          })
          .catch(() => {
            winterMusicTimer = null;
          });
        return;
      }
      winterMusicTimer = setTimeout(playLoop, playWinterlandTheme() * 1000);
    };
    playLoop();
  }
  function claimDaily() {
    const today = new Date().toDateString();
    if (player.daily === today) {
      toast('Daily gift already claimed. See you tomorrow!');
      return;
    }
    player.daily = today;
    player.coins += 50;
    player.xp += 25;
    savePlayer();
    renderHub();
    toast('🎁 Daily gift: +50 coins · +25 XP');
  }
  const GOALS = { gift: 200, memory: 200, chimney: 200, sort: 200, reflex: 150 };
  function autoPauseTrial() {
    if (trialState && !trialState.paused) pauseTrial();
  }
  function beginTrial(id) {
    if (!TRIALS[id]) return;
    stopWinterMusic();
    clearTimeout(reflexTimeout);
    clearTimeout(memoryFlipTimeout);
    reflexTimeout = memoryFlipTimeout = null;
    clearInterval(trialTimer);
    activeTrial = id;
    lastTrial = id;
    trialState = {
      score: 0,
      combo: 0,
      bestCombo: 0,
      time: 120,
      stage: 0,
      round: 0,
      matched: [],
      deck: [],
      first: null,
      locked: false,
      signal: false,
      waiting: false,
      started: 0,
      move: 0,
    };
    $('#trial-title').textContent = TRIALS[id].title;
    $('#trial-instructions').textContent =
      TRIALS[id].hint + ' Score ' + GOALS[id] + ' to earn the stamp.';
    $('#btn-trial-pause').textContent = 'Pause';
    $('#trial-clock').textContent = '02:00';
    $('#trial-stage').textContent = 'STAGE 1 · EASY';
    $('#trial-feedback').textContent = 'Stage 1 begins — good luck!';
    hideScreens();
    show('trial');
    renderTrial();
    clearInterval(trialTimer);
    trialTimer = setInterval(() => {
      if (!trialState || trialState.paused) return;
      trialState.time--;
      trialState.stage = trialState.time > 80 ? 0 : trialState.time > 40 ? 1 : 2;
      $('#trial-clock').textContent =
        '0' +
        Math.floor(trialState.time / 60) +
        ':' +
        String(trialState.time % 60).padStart(2, '0');
      $('#trial-stage').textContent =
        'STAGE ' +
        (trialState.stage + 1) +
        ' · ' +
        TRIALS[id].stages[trialState.stage].toUpperCase();
      if (trialState.time <= 0) {
        finishTrial();
        return;
      }
      if (id === 'reflex' && trialState.waiting && Date.now() - trialState.started > 2200) {
        trialState.waiting = false;
        trialState.signal = false;
        $('#trial-feedback').textContent = 'Too slow! Watch for the next signal.';
        scheduleReflex();
      }
    }, 1000);
    if (id === 'reflex') scheduleReflex();
  }
  function renderTrial() {
    const a = $('#trial-arena');
    a.innerHTML = '';
    $('#trial-score').textContent = trialState.score;
    $('#trial-combo').textContent = '×' + Math.min(5, 1 + Math.floor(trialState.combo / 4));
    const stage = trialState.stage;
    if (activeTrial === 'gift') {
      const row = document.createElement('div');
      row.className = 'gift-field';
      const count = 5 + stage * 2;
      for (let i = 0; i < count; i++) {
        const good = Math.random() > 0.18 + stage * 0.04;
        const b = document.createElement('button');
        b.className = 'falling-gift ' + (good ? 'good' : 'bad');
        b.textContent = good ? ['🎁', '🎀', '⭐', '🪙'][i % 4] : '💣';
        b.style.animationDelay = i * 0.08 + 's';
        b.addEventListener('click', () => trialHit(good ? 12 + stage * 8 : -18, 'gift'));
        row.appendChild(b);
      }
      a.appendChild(row);
    } else if (activeTrial === 'memory') {
      if (!trialState.deck.length || trialState.round !== trialState.deckRound) {
        const pairs = stage + 3,
          icons = ['🎄', '🎅', '🦌', '⛄', '🎁', '🔔', '⭐', '🧤'];
        trialState.deck = icons
          .slice(0, pairs)
          .flatMap((v, i) => [
            { v, k: i },
            { v, k: i },
          ])
          .sort(() => Math.random() - 0.5);
        trialState.deckRound = trialState.round;
        trialState.matched = [];
        trialState.first = null;
      }
      const grid = document.createElement('div');
      grid.className = 'memory-grid';
      grid.style.setProperty('--cols', stage + 3);
      trialState.deck.forEach((c, i) => {
        const b = document.createElement('button');
        b.className = 'memory-card';
        b.textContent = trialState.matched.includes(i) || trialState.first === i || trialState.peek?.includes(i)
            ? c.v : '❄';
        b.disabled = trialState.matched.includes(i);
        b.addEventListener('click', () => memoryPick(i));
        grid.appendChild(b);
      });
      a.appendChild(grid);
    } else if (activeTrial === 'chimney') {
      const gift = document.createElement('div');
      gift.className = 'chimney-gift';
      gift.textContent = '🎁';
      a.appendChild(gift);
      const lanes = document.createElement('div');
      lanes.className = 'chimney-lanes';
      ['🧱', '🏠', '🎄'].forEach((v, i) => {
        const b = document.createElement('button');
        b.textContent = v;
        b.addEventListener('click', () => {
          const target = trialState.target ?? Math.floor(Math.random() * 3);
          trialState.target = Math.floor(Math.random() * 3);
          trialHit(i === target ? 20 + stage * 8 : -5, 'chimney');
          $('#trial-feedback').textContent =
            (i === target ? 'Perfect delivery!' : 'Missed!') +
            ' Next: chimney ' +
            (trialState.target + 1);
        });
        lanes.appendChild(b);
      });
      a.appendChild(lanes);
      if (trialState.target == null) trialState.target = Math.floor(Math.random() * 3);
      $('#trial-feedback').textContent =
        'Deliver the gift to chimney ' + (trialState.target + 1) + '!';
    } else if (activeTrial === 'sort') {
      const target = trialState.sortTarget || (Math.random() > 0.5 ? 'blue' : 'gold');
      trialState.sortTarget = target;
      const t = document.createElement('div');
      t.className = 'sort-target';
      t.textContent = 'Find the ' + target.toUpperCase() + ' snowflake';
      a.appendChild(t);
      const choices = document.createElement('div');
      choices.className = 'sort-choices';
      ['❄️', '✳️', '❅', '✻', '❆', '❉'].forEach((v, i) => {
        const b = document.createElement('button');
        b.textContent = v;
        b.classList.add(i % 2 === 0 ? 'blue' : 'gold');
        b.addEventListener('click', () => {
          const ok = (target === 'blue') === (i % 2 === 0);
          trialHit(ok ? 18 + stage * 7 : -6, 'sort');
          trialState.sortTarget = Math.random() > 0.5 ? 'blue' : 'gold';
          renderTrial();
        });
        choices.appendChild(b);
      });
      a.appendChild(choices);
    } else if (activeTrial === 'reflex') {
      const b = document.createElement('button');
      b.className = 'reflex-signal ' + (trialState.signal ? 'go' : 'wait');
      b.textContent = trialState.signal ? 'TAP NOW!' : 'WAIT FOR GREEN';
      b.addEventListener('click', () => {
        if (trialState.signal) {
          const ms = Date.now() - trialState.started;
          trialHit(Math.max(5, Math.round(35 - ms / 35)), 'reflex');
          trialState.signal = false;
          trialState.waiting = false;
          $('#trial-feedback').textContent = 'Reaction: ' + ms + ' ms';
          scheduleReflex();
          renderTrial();
          $('#trial-feedback').textContent = 'Reaction: ' + ms + ' ms';
        } else {
          trialHit(-10, 'reflex');
          $('#trial-feedback').textContent = 'False start! Stay sharp.';
        }
      });
      a.appendChild(b);
    }
  }
  function trialHit(points, kind) {
    if (!trialState || trialState.paused) return;
    if (points > 0) {
      if (AC) chime(AC.currentTime + 0.01);
      trialState.combo++;
      trialState.bestCombo = Math.max(trialState.bestCombo, trialState.combo);
      trialState.score += points * Math.min(5, 1 + Math.floor(trialState.combo / 4));
    } else {
      if (AC) thud(AC.currentTime + 0.01);
      trialState.combo = 0;
      trialState.score = Math.max(0, trialState.score + points);
    }
    $('#trial-score').textContent = trialState.score;
    $('#trial-combo').textContent = '×' + Math.min(5, 1 + Math.floor(trialState.combo / 4));
    if (kind === 'gift' || kind === 'chimney') renderTrial();
  }
  function memoryPick(i) {
    if (
      !trialState ||
      trialState.paused ||
      trialState.locked ||
      trialState.matched.includes(i) ||
      trialState.first === i
    )
      return;
    if (trialState.first === null) {
      trialState.first = i;
      renderTrial();
      return;
    }
    const first = trialState.first;
    trialState.first = null;
    if (trialState.deck[first].k === trialState.deck[i].k) {
      trialState.matched.push(first, i);
      trialHit(30 + trialState.stage * 10, 'memory');
    } else {
      trialHit(-3, 'memory');
      trialState.locked = true;
      trialState.peek = [first, i];
      renderTrial();
      clearTimeout(memoryFlipTimeout);
      memoryFlipTimeout = setTimeout(() => {
        memoryFlipTimeout = null;
        if (!trialState || activeTrial !== 'memory') return;
        trialState.locked = false;
        trialState.peek = null;
        renderTrial();
      }, 650);
      return;
    }
    renderTrial();
    if (trialState.matched.length === trialState.deck.length) {
      trialState.round++;
      trialState.deck = [];
      trialState.deckRound = -1;
      trialState.score += 50;
      $('#trial-feedback').textContent = '✨ Perfect memory bonus!';
      renderTrial();
    }
  }
  function scheduleReflex() {
    if (!trialState || activeTrial !== 'reflex' || trialState.time <= 0 || trialState.paused)
      return;
    clearTimeout(reflexTimeout);
    trialState.waiting = true;
    trialState.signal = false;
    $('#trial-feedback').textContent = 'Listen for the sleigh bell…';
    reflexTimeout = setTimeout(
      () => {
        reflexTimeout = null;
        if (!trialState || activeTrial !== 'reflex' || trialState.time <= 0 || trialState.paused)
          return;
        trialState.signal = true;
        trialState.started = Date.now();
        renderTrial();
      },
      900 + Math.random() * 1900,
    );
  }
  function finishTrial() {
    if (!trialState) return;
    clearInterval(trialTimer);
    trialTimer = null;
    clearTimeout(reflexTimeout);
    clearTimeout(memoryFlipTimeout);
    reflexTimeout = memoryFlipTimeout = null;
    const id = activeTrial,
      score = trialState.score;
    const old = player.scores[id] || 0;
    const passed = score >= GOALS[id];
    const firstCompletion = passed && !player.stamps.includes(id);
    player.scores[id] = Math.max(old, score);
    const xpReward = firstCompletion ? Math.max(40, Math.floor(score / 2)) : 0;
    const coinReward = firstCompletion ? Math.max(20, Math.floor(score / 8)) : 0;
    player.xp += xpReward;
    player.coins += coinReward;
    if (firstCompletion) player.stamps.push(id);
    if (player.stamps.length === 5 && !player.achievements.includes('Winterland Champion'))
      player.achievements.push('Winterland Champion');
    if (player.stamps.length >= 1 && !player.achievements.includes('First Frost'))
      player.achievements.push('First Frost');
    savePlayer();
    const code = prizeCode();
    $('#souvenir-code').textContent = code ? 'Souvenir code: ' + code : '';
    $('#btn-share-souvenir').hidden = player.stamps.length !== 5;
    $('#trial-result-title').textContent =
      !passed
        ? 'Almost there!'
        : player.stamps.length === 5
          ? '🎄 Winterland Ascended!'
          : 'Trial complete!';
    if (AC) chime(AC.currentTime + 0.05);
    $('#trial-result-score').textContent = score;
    $('#trial-result-copy').textContent = !passed
      ? 'Score ' + GOALS[id] + ' to earn this stamp. Try again!'
      : firstCompletion
      ? '+' +
        xpReward +
        ' XP · +' +
        coinReward +
        ' coins · ' +
        (old < score ? 'New personal best!' : 'Best: ' + player.scores[id]) +
        ' · Stamp earned!'
      : 'Replay complete · No duplicate stamp or completion rewards · ' +
        (old < score ? 'New personal best!' : 'Best: ' + player.scores[id]);
    show('trial-result');
    trialState = null;
  }
  function pauseTrial() {
    if (!trialState) return;
    trialState.paused = !trialState.paused;
    if (trialState.paused) {
      clearTimeout(reflexTimeout);
      reflexTimeout = null;
      trialState.waiting = false;
      trialState.signal = false;
    }
    $('#btn-trial-pause').textContent = trialState.paused ? 'Resume' : 'Pause';
    $('#trial-feedback').textContent = trialState.paused
      ? 'Paused — take a breath.'
      : 'Back in the game!';
    if (!trialState.paused && activeTrial === 'reflex') scheduleReflex();
  }
  function exitTrial() {
    clearInterval(trialTimer);
    clearTimeout(reflexTimeout);
    clearTimeout(memoryFlipTimeout);
    trialTimer = null;
    reflexTimeout = memoryFlipTimeout = null;
    trialState = null;
    renderHub();
    show('hub');
    if (player.music) startWinterMusic();
  }
  function startWinterMusicFresh() {
    if (AC && AC.state !== 'running') stopWinterMusic();
    startWinterMusic();
  }
  function enterWinterland() {
    const typed = $('#player-name').value.trim().slice(0, 16);
    const name = typed || player.name || 'Player';
    player.name = name;
    savePlayer();
    renderHub();
    show('hub');
    initAudio();
    startWinterMusic();
    if (!player.daily || player.daily !== new Date().toDateString()) {
      $('#btn-daily').textContent = '🎁 Claim daily gift';
    } else {
      $('#btn-daily').textContent = '✓ Daily gift claimed';
    }
  }
  let santaHeard = false;

  const santaAudio = new Audio('data:audio/mpeg;base64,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VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMUSwgv+pYwdyHbch35GElJqSNZZI0xPNn7TxuUaUfZfykzLH+KGDA0MvVmsssv/7UsTtgAuNhQpIDGBJJQui6LCM+Mjl+TLZZYoIHUP5Zf//NrP2ChgwNHllkP/mXL/5LL8UMFChHR5YDqP/ZbP2UMDBgnWK//qVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//tSxPiCDjmHAkwYwAluLqEo9IwIVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/+1LE0wPMSWrKDBhpgAAANIAAAARVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVQ==');
  const duckMusic = level => {
    if (AC && winterMusicBus) winterMusicBus.gain.setTargetAtTime(level, AC.currentTime, 0.1);
  };
  santaAudio.addEventListener('playing', () => {
    santaHeard = true;
    duckMusic(0.15);
  });
  santaAudio.addEventListener('ended', () => duckMusic(1));
  function santaGreeting() {
    santaAudio.currentTime = 0;
    santaAudio.play().catch(() => {});
  }
  function wireAscension() {
    renderAvatarPicker();
    $('#player-name').value = '';
    $('#btn-enter-winterland').addEventListener('click', enterWinterland);
    $('#player-name').addEventListener('keydown', e => {
      if (e.key === 'Enter') enterWinterland();
    });

    const greet = event => {
      window.removeEventListener('click', greet, true);
      window.removeEventListener('keydown', greet, true);
      const replay = event.target.closest?.('#btn-santa');
      if (!santaHeard && !replay) santaGreeting();
    };
    window.addEventListener('click', greet, true);
    window.addEventListener('keydown', greet, true);
    $('#btn-santa').addEventListener('click', santaGreeting);
    santaGreeting();

    startWinterMusic();
    const unlock = () => {
      startWinterMusicFresh();
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    $('#btn-daily').addEventListener('click', claimDaily);
    $('#btn-hidden-gift').addEventListener('click', () => {
      toast(
        player.hiddenGift
          ? 'You already found the secret present!'
          : 'Hint: scroll around and look for a tiny 🎁',
      );
    });
    $('#hub-volume').addEventListener('input', e => {
      player.volume = Number(e.target.value) / 100;
      savePlayer();
      if (master) master.gain.value = player.music ? player.volume : 0;
    });
    $('#btn-share-souvenir').addEventListener('click', () => {
      const text =
        '🎄 JINGLERUSH · CHRISTMAS ASCENSION\nPlayer: ' +
        player.name +
        '\nStamps: ' +
        player.stamps.length +
        '/5\nSouvenir code: ' +
        prizeCode();
      if (navigator.clipboard?.writeText)
        navigator.clipboard
          .writeText(text)
          .then(() => toast('Celebration card copied!'))
          .catch(() => toast(text));
      else toast(text);
    });
    $('#btn-prize').addEventListener('click', () => $('#btn-share-souvenir').click());
    $('#btn-continue').addEventListener('click', () => {
      const next = ['gift', 'memory', 'chimney', 'sort', 'reflex'].find(
        x => !player.stamps.includes(x),
      );
      beginTrial(next || 'gift');
    });
    $$('#trial-grid [data-trial]').forEach(b =>
      b.addEventListener('click', () => beginTrial(b.dataset.trial)),
    );
    $('#btn-original-rhythm').addEventListener('click', () => {
      stopWinterMusic();
      show('menu');
      renderSongs();
    });
    $('#btn-leaderboard').addEventListener('click', () => {
      renderBoard();
      show('board');
    });
    $('#btn-audio').addEventListener('click', () => {
      player.music = !player.music;
      player.settings = player.settings || {};
      player.settings.muted = !player.music;
      savePlayer();
      if (master)
        master.gain.value = player.music ? clamp(player.volume ?? data.settings.vol, 0, 1) : 0;
      if (player.music) startWinterMusic();
      else {
        stopWinterMusic();
      }
      renderHub();
    });
    $('#btn-trial-pause').addEventListener('click', pauseTrial);
    $('#btn-trial-restart').addEventListener('click', () => beginTrial(lastTrial));
    $('#btn-trial-exit').addEventListener('click', exitTrial);
    $('#btn-trial-home').addEventListener('click', () => {
      renderHub();
      show('hub');
      if (player.music) startWinterMusic();
    });
    $('#btn-trial-again').addEventListener('click', () => beginTrial(lastTrial));
  }

  resize();
  wireUI();
  wireInput();
  renderSongs();
  syncSettings();
  wireAscension();
  requestAnimationFrame(frame);
})();
(() => {
  'use strict';

  const santaButton = document.getElementById('btn-santa');
  const speak = () => santaButton.click();

  document.getElementById('btn-enter-winterland').addEventListener('click', speak);
  document.getElementById('player-name').addEventListener('keydown', e => {
    if (e.key === 'Enter') speak();
  });
})();

