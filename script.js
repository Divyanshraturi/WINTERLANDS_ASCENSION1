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
    } catch (e) {
      
    }
    return d;
  }
  let data = loadData();
  function saveData() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(data));
    } catch (e) {
     
    }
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
      ' in Merry Mug Beats and ranked ' +
      G.result.rank.title +
      '! Can you beat it?';
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Merry Mug Beats', text: txt });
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

  /* hud cache */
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
      } catch (e) {
        
      }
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
      if (!window.confirm('Erase all scores and settings saved in this browser?')) return;
      try {
        localStorage.removeItem(STORE_KEY);
      } catch (e) {
        /* ignore */
      }
      data = loadData();
      selectedSong = SONGS[1];
      lastEntryId = null;
      syncSettings();
      applyVolume();
      renderSongs();
      toast('Saved data cleared');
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
      if (document.hidden) pauseGame();
    });
    window.addEventListener('blur', () => {
      pauseGame();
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
  function renderHub() {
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
    $('#trial-instructions').textContent = TRIALS[id].hint;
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
      if (trialState.time <= 0) finishTrial();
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
        b.textContent = trialState.matched.includes(i) || trialState.first === i ? c.v : '❄';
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
          $('#trial-feedback').textContent = i === target ? 'Perfect delivery!' : 'Missed chimney!';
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
      renderTrial();
      clearTimeout(memoryFlipTimeout);
      memoryFlipTimeout = setTimeout(() => {
        memoryFlipTimeout = null;
        if (!trialState || activeTrial !== 'memory') return;
        trialState.locked = false;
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
    const firstCompletion = !player.stamps.includes(id);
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
    const souvenir =
      'JR-' +
      player.name
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .slice(0, 6) +
      '-' +
      Math.random().toString(36).slice(2, 7).toUpperCase();
    $('#souvenir-code').textContent =
      player.stamps.length === 5 ? 'Souvenir code: ' + souvenir : '';
    $('#btn-share-souvenir').hidden = player.stamps.length !== 5;
    $('#trial-result-title').textContent =
      player.stamps.length === 5 ? '🎄 Winterland Ascended!' : 'Trial complete!';
    if (AC) chime(AC.currentTime + 0.05);
    $('#trial-result-score').textContent = score;
    $('#trial-result-copy').textContent = firstCompletion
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
    const name = $('#player-name').value.trim().slice(0, 16);
    if (!name) {
      $('#player-name').focus();
      toast('Enter a username to continue');
      return;
    }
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
  
  const santaClip = new Audio(
    'data:audio/mpeg;base64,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',
  );

  
  function santaGreeting() {
    
    const duck = level => {
      if (AC && winterMusicBus) winterMusicBus.gain.setTargetAtTime(level, AC.currentTime, 0.1);
    };
    santaClip.onended = () => duck(1);
    santaClip.currentTime = 0;
    santaClip
      .play()
      .then(() => {
        santaHeard = true;
        duck(0.15);
      })
      .catch(() => {
        
      });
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
      if (player.hiddenGift) {
        toast('You already found the secret present!');
        return;
      }
      player.hiddenGift = true;
      player.coins += 25;
      player.xp += 15;
      savePlayer();
      renderHub();
      toast('✨ Secret present found: +25 coins and +15 XP!');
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
        '/5\nSouvenir: ' +
        $('#souvenir-code').textContent;
      if (navigator.clipboard?.writeText)
        navigator.clipboard
          .writeText(text)
          .then(() => toast('Celebration card copied!'))
          .catch(() => toast(text));
      else toast(text);
    });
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