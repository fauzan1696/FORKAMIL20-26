/* ==========================================================================
   GOLDEN TWENTY — main engine
   ========================================================================== */
(() => {
  'use strict';

  const $ = (sel) => document.querySelector(sel);
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const isMobile = matchMedia('(pointer:coarse)').matches;

  const GOLD_SHADES = ['#ffe9a8', '#d4af37', '#f3d9a4', '#fff3d0', '#8a6a1f'];

  /* ======================================================================
     1. PARTICLE ENGINE
     ====================================================================== */
  const canvas = $('#particle-canvas');
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, DPR = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  const AMBIENT_CAP = isMobile ? 140 : 340;
  let particles = [];

  function makeAmbient() {
    const type = pick(['dust', 'sparkle', 'star', 'firefly', 'ember']);
    return {
      type, x: rand(0, W), y: rand(0, H),
      vx: rand(-0.15, 0.15), vy: rand(-0.25, -0.03),
      size: rand(1, type === 'star' ? 3.2 : 2.4),
      alpha: rand(0.25, 0.9), alphaDir: pick([1, -1]) * rand(0.002, 0.01),
      color: pick(GOLD_SHADES), life: Infinity, twinklePhase: rand(0, Math.PI * 2),
      drift: rand(0.3, 1.2)
    };
  }

  function spawnBurst(kind, count, origin) {
    for (let i = 0; i < count; i++) {
      const angle = rand(0, Math.PI * 2);
      const speed = rand(1.5, kind === 'firework' ? 7 : 4.5);
      const ox = origin ? origin.x : rand(W * 0.15, W * 0.85);
      const oy = origin ? origin.y : rand(H * 0.15, H * 0.5);
      particles.push({
        type: kind, x: ox, y: oy,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - (kind === 'firework' ? 1.5 : 0),
        size: rand(1.5, kind === 'confetti' ? 6 : kind === 'diamond' ? 5 : 3.5),
        alpha: 1, alphaDir: -rand(0.006, 0.02),
        color: kind === 'confetti' ? pick(['#ffe9a8', '#d4af37', '#fff', '#f3d9a4', '#8a6a1f']) : pick(GOLD_SHADES),
        life: rand(60, 140), age: 0,
        rot: rand(0, Math.PI * 2), rotSpeed: rand(-0.15, 0.15),
        gravity: kind === 'confetti' ? 0.05 : kind === 'firework' ? 0.045 : 0.015
      });
    }
  }

  function spawnRibbon() {
    particles.push({
      type: 'ribbon', x: rand(0, W), y: -20, vx: rand(-0.3, 0.3), vy: rand(0.6, 1.4),
      size: rand(10, 22), alpha: rand(0.5, 0.9), alphaDir: 0, color: pick(GOLD_SHADES),
      life: 400, age: 0, rot: rand(0, 6.28), rotSpeed: rand(-0.03, 0.03), phase: rand(0, 6.28)
    });
  }
  function spawnFeather() {
    particles.push({
      type: 'feather', x: rand(0, W), y: -20, vx: rand(-0.2, 0.2), vy: rand(0.3, 0.7),
      size: rand(8, 16), alpha: rand(0.4, 0.8), alphaDir: 0, color: '#fff3d0',
      life: 500, age: 0, rot: rand(0, 6.28), rotSpeed: rand(-0.02, 0.02), phase: rand(0, 6.28)
    });
  }
  function spawnButterfly() {
    particles.push({
      type: 'butterfly', x: rand(0, W), y: rand(H * 0.4, H), vx: rand(-0.4, 0.4), vy: rand(-0.6, -0.2),
      size: rand(6, 10), alpha: rand(0.5, 0.9), alphaDir: 0, color: pick(GOLD_SHADES),
      life: 460, age: 0, phase: rand(0, 6.28), wing: 0
    });
  }
  function spawnShootingStar() {
    const y0 = rand(0, H * 0.4);
    particles.push({
      type: 'shootingstar', x: rand(0, W * 0.6), y: y0, vx: rand(5, 9), vy: rand(2, 4),
      size: rand(1.5, 2.5), alpha: 1, alphaDir: -0.012, color: '#fff', life: 90, age: 0
    });
  }
  function spawnBalloon() {
    particles.push({
      type: 'balloon', x: rand(W * 0.1, W * 0.9), y: H + 40, vx: rand(-0.3, 0.3), vy: rand(-1.2, -0.6),
      size: rand(14, 24), alpha: rand(0.7, 1), alphaDir: 0, color: pick(['#d4af37', '#ffe9a8', '#8a6a1f']),
      life: 600, age: 0, phase: rand(0, 6.28)
    });
  }

  function drawParticle(p) {
    ctx.save();
    ctx.globalAlpha = clamp(p.alpha, 0, 1);
    switch (p.type) {
      case 'dust':
      case 'sparkle':
      case 'star':
      case 'firefly':
      case 'ember':
      case 'firework':
      case 'confetti':
      case 'glow': {
        ctx.translate(p.x, p.y);
        if (p.rot) ctx.rotate(p.rot);
        if (p.type === 'confetti') {
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
        } else if (p.type === 'star') {
          drawStar(0, 0, p.size * 1.4, p.color);
        } else {
          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size * 3.2);
          grad.addColorStop(0, p.color);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad;
          ctx.beginPath(); ctx.arc(0, 0, p.size * 3.2, 0, 6.283); ctx.fill();
          ctx.fillStyle = p.color;
          ctx.beginPath(); ctx.arc(0, 0, p.size * 0.5, 0, 6.283); ctx.fill();
        }
        break;
      }
      case 'diamond': {
        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, -p.size); ctx.lineTo(p.size * 0.7, 0); ctx.lineTo(0, p.size); ctx.lineTo(-p.size * 0.7, 0);
        ctx.closePath(); ctx.fill();
        break;
      }
      case 'ribbon': {
        ctx.translate(p.x + Math.sin(p.phase + p.age * 0.05) * 12, p.y);
        ctx.rotate(Math.sin(p.phase + p.age * 0.04) * 0.5);
        ctx.fillStyle = p.color;
        ctx.fillRect(-1.5, -p.size, 3, p.size * 2);
        break;
      }
      case 'feather': {
        ctx.translate(p.x + Math.sin(p.phase + p.age * 0.03) * 16, p.y);
        ctx.rotate(Math.sin(p.phase + p.age * 0.02) * 0.6);
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.ellipse(0, 0, p.size * 0.35, p.size, 0, 0, 6.283); ctx.fill();
        break;
      }
      case 'butterfly': {
        const wing = Math.sin(p.age * 0.3) * 0.5 + 0.5;
        ctx.translate(p.x + Math.sin(p.phase + p.age * 0.04) * 20, p.y);
        ctx.fillStyle = p.color;
        ctx.save(); ctx.scale(0.4 + wing * 0.6, 1);
        ctx.beginPath(); ctx.ellipse(-p.size * 0.5, 0, p.size * 0.5, p.size * 0.7, 0, 0, 6.283); ctx.fill();
        ctx.beginPath(); ctx.ellipse(p.size * 0.5, 0, p.size * 0.5, p.size * 0.7, 0, 0, 6.283); ctx.fill();
        ctx.restore();
        break;
      }
      case 'shootingstar': {
        const grad = ctx.createLinearGradient(p.x, p.y, p.x - p.vx * 8, p.y - p.vy * 8);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = grad; ctx.lineWidth = p.size;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 8, p.y - p.vy * 8); ctx.stroke();
        break;
      }
      case 'balloon': {
        ctx.translate(p.x + Math.sin(p.phase + p.age * 0.05) * 10, p.y);
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.ellipse(0, 0, p.size * 0.7, p.size, 0, 0, 6.283); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, p.size); ctx.lineTo(0, p.size + 26); ctx.stroke();
        break;
      }
      case 'crown': {
        ctx.translate(p.x, p.y); ctx.font = `${p.size * 6}px serif`;
        ctx.textAlign = 'center'; ctx.fillStyle = p.color; ctx.fillText('♛', 0, 0);
        break;
      }
    }
    ctx.restore();
  }

  function drawStar(cx, cy, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (Math.PI / 2) * i;
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.lineTo(cx + Math.cos(a + Math.PI / 4) * r * 0.28, cy + Math.sin(a + Math.PI / 4) * r * 0.28);
    }
    ctx.closePath(); ctx.fill();
  }

  let lastRibbonSpawn = 0, lastFeatherSpawn = 0, lastButterflySpawn = 0, lastShootingStar = 0, lastAmbientFireworkAuto = 0;

  function updateParticle(p, dt) {
    p.age = (p.age || 0) + dt;
    if (p.life !== Infinity && p.age > p.life) return false;
    switch (p.type) {
      case 'dust': case 'sparkle': case 'firefly':
        p.x += p.vx * p.drift; p.y += p.vy * p.drift;
        p.alpha += p.alphaDir; if (p.alpha < 0.15 || p.alpha > 0.95) p.alphaDir *= -1;
        p.x += Math.sin((p.twinklePhase += 0.01)) * 0.15;
        if (p.y < -10) p.y = H + 10; if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10;
        return true;
      case 'star':
        p.x += p.vx * p.drift; p.y += p.vy * p.drift;
        p.alpha = 0.5 + Math.sin((p.twinklePhase += 0.05)) * 0.4;
        if (p.y < -10) p.y = H + 10;
        return true;
      case 'ember':
        p.x += p.vx; p.y += p.vy - 0.02 * p.age * 0.02;
        p.alpha -= 0.001;
        if (p.y < -10 || p.alpha <= 0) { p.y = H + rand(0,60); p.x = rand(0,W); p.alpha = rand(0.4,0.9); }
        return true;
      case 'firework': case 'confetti': case 'diamond': case 'glow':
        p.vy += p.gravity; p.x += p.vx; p.y += p.vy; p.vx *= 0.985; p.vy *= 0.985;
        p.rot += p.rotSpeed || 0; p.alpha += p.alphaDir;
        return p.alpha > 0;
      case 'ribbon': case 'feather':
        p.y += p.vy; return p.y < H + 40;
      case 'butterfly':
        p.y += p.vy; p.x += Math.sin(p.age * 0.02) * 0.3;
        return p.age < p.life;
      case 'shootingstar':
        p.x += p.vx * 3; p.y += p.vy * 3; p.alpha += p.alphaDir;
        return p.alpha > 0;
      case 'balloon':
        p.y += p.vy; return p.y > -60;
      case 'crown':
        p.vy += p.gravity; p.x += p.vx; p.y += p.vy; p.alpha += p.alphaDir;
        return p.alpha > 0;
      default: return true;
    }
  }

  let lastFrame = performance.now();
  let visualEnergy = 0; // 0..1 driven by audio bass, adds extra sparkle rate

  function tick() {
    const now = performance.now();
    const dt = clamp((now - lastFrame) / 16.6, 0.2, 3);
    lastFrame = now;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';

    // maintain ambient population
    while (particles.filter(p => ['dust','sparkle','star','firefly','ember'].includes(p.type)).length < AMBIENT_CAP) {
      particles.push(makeAmbient());
    }
    // gentle ambient extras over time
    if (now - lastRibbonSpawn > 2600 && particles.length < AMBIENT_CAP + 260) { spawnRibbon(); lastRibbonSpawn = now; }
    if (now - lastFeatherSpawn > 3400 && particles.length < AMBIENT_CAP + 260) { spawnFeather(); lastFeatherSpawn = now; }
    if (now - lastButterflySpawn > 5200 && particles.length < AMBIENT_CAP + 260) { spawnButterfly(); lastButterflySpawn = now; }
    if (now - lastShootingStar > (4200 - visualEnergy * 2000) && particles.length < AMBIENT_CAP + 260) { spawnShootingStar(); lastShootingStar = now; }
    if (now - lastAmbientFireworkAuto > (5000 - visualEnergy * 2500) && appStarted) {
      spawnBurst('firework', isMobile ? 22 : 40);
      lastAmbientFireworkAuto = now;
    }

    particles = particles.filter(p => updateParticle(p, dt));
    for (const p of particles) drawParticle(p);
    ctx.globalCompositeOperation = 'source-over';
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  window.GT = { spawnBurst, spawnBalloon };

  /* ======================================================================
     2. CUSTOM CURSOR + TRAIL
     ====================================================================== */
  if (!isMobile) {
    const cCanvas = $('#cursor-canvas');
    const cCtx = cCanvas.getContext('2d');
    const dot = $('#cursor-dot'), ring = $('#cursor-ring');
    let trail = [];
    function resizeCursor() { cCanvas.width = window.innerWidth * DPR; cCanvas.height = window.innerHeight * DPR; cCanvas.style.width='100%'; cCanvas.style.height='100%'; cCtx.setTransform(DPR,0,0,DPR,0,0); }
    window.addEventListener('resize', resizeCursor); resizeCursor();

    let mx = innerWidth/2, my = innerHeight/2, rx = mx, ry = my;
    window.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      trail.push({ x: mx, y: my, life: 24 });
      if (trail.length > 40) trail.shift();
      const target = e.target.closest('button,a,input,#enter-gate');
      document.body.classList.toggle('cursor-hover', !!target);
    });
    function cursorLoop() {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      dot.style.left = mx + 'px'; dot.style.top = my + 'px';
      ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
      cCtx.clearRect(0, 0, cCanvas.width, cCanvas.height);
      cCtx.globalCompositeOperation = 'lighter';
      trail.forEach((t, i) => {
        t.life -= 1;
        const a = t.life / 24;
        cCtx.fillStyle = `rgba(255,217,102,${a * 0.5})`;
        cCtx.beginPath(); cCtx.arc(t.x, t.y, 3 * a + 0.5, 0, 6.283); cCtx.fill();
      });
      trail = trail.filter(t => t.life > 0);
      requestAnimationFrame(cursorLoop);
    }
    cursorLoop();
    window.addEventListener('click', (e) => spawnBurst('sparkle', 10, { x: e.clientX, y: e.clientY }));
  } else {
    document.body.classList.add('no-custom-cursor');
  }

  /* ======================================================================
     3. SCENE MANAGER
     ====================================================================== */
  const scenes = Array.from(document.querySelectorAll('.scene'));
  let sceneIdx = 0;
  setInterval(() => {
    scenes[sceneIdx].classList.remove('active');
    sceneIdx = (sceneIdx + 1) % scenes.length;
    scenes[sceneIdx].classList.add('active');
  }, 17000);

  /* ======================================================================
     4. INTRO CINEMATIC SEQUENCE
     ====================================================================== */
  const intro = $('#intro'), enterGate = $('#enter-gate'), introText = $('#intro-text'), countdownEl = $('#countdown');
  const app = $('#app');
  let appStarted = false;
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));

  function spawnIntroSpark() {
    const s = document.createElement('div');
    s.className = 'spark';
    s.style.left = rand(35, 65) + 'vw';
    s.style.top = rand(35, 65) + 'vh';
    intro.appendChild(s);
    setTimeout(() => s.remove(), 2600);
  }

  async function showLine(text, dur = 1800) {
    introText.classList.remove('show');
    introText.textContent = text;
    await sleep(30);
    introText.classList.add('show');
    await sleep(dur);
  }

  async function runIntro() {
    for (let i = 0; i < 8; i++) spawnIntroSpark();
    const lines = ['WELCOME...', 'TONIGHT IS NOT JUST ANOTHER NIGHT...', 'THIS...', 'IS...', 'THE CELEBRATION OF A LIFETIME.'];
    for (const l of lines) { await showLine(l); }
    introText.classList.remove('show');
    await sleep(400);
    for (const n of ['3', '2', '1']) {
      countdownEl.textContent = n;
      countdownEl.classList.remove('show'); await sleep(30);
      countdownEl.classList.add('show');
      await sleep(950);
    }
    countdownEl.classList.remove('show');
    explode();
    await sleep(700);
    intro.classList.add('hidden');
    app.classList.add('reveal');
    appStarted = true;
    startAmbientProgram();
  }

  function explode() {
    document.documentElement.classList.add('shake');
    setTimeout(() => document.documentElement.classList.remove('shake'), 400);
    const center = { x: W / 2, y: H / 2 };
    spawnBurst('firework', isMobile ? 60 : 140, center);
    for (let i = 0; i < 6; i++) {
      setTimeout(() => spawnBurst('firework', isMobile ? 30 : 70), i * 140);
    }
    for (let i = 0; i < 4; i++) spawnBalloon();
    for (let i = 0; i < 20; i++) spawnBurst('confetti', 6);
  }

  enterGate.addEventListener('click', async () => {
    enterGate.classList.add('hidden');
    try { await audio.play(); audio.pause(); audio.currentTime = 0; } catch (e) {}
    unlockAudioContext();
    runIntro();
  }, { once: true });

  function startAmbientProgram() {
    // periodic ambient fireworks + balloons handled in tick(); nothing extra needed
  }

  $('#start-btn').addEventListener('click', () => {
    playAudio();
    spawnBurst('firework', isMobile ? 40 : 90);
    for (let i = 0; i < 8; i++) spawnBalloon();
    document.documentElement.classList.add('shake');
    setTimeout(() => document.documentElement.classList.remove('shake'), 350);
  });

  /* ======================================================================
     5. AUDIO ENGINE + VISUALIZER
     ====================================================================== */
  const audio = $('#audio');
  const player = $('#player');
  const playBtn = $('#play-btn'), prevBtn = $('#prev-btn'), nextBtn = $('#next-btn');
  const muteBtn = $('#mute-btn'), volumeSlider = $('#volume');
  const seek = $('#seek'), timeCurrent = $('#time-current'), timeDuration = $('#time-duration');
  const albumArt = $('#album-art');
  const vizCanvas = $('#viz-canvas'); const vizCtx = vizCanvas.getContext('2d');

  let audioCtx, analyser, freqData, sourceNode;
  function unlockAudioContext() {
    if (audioCtx) return;
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    sourceNode = audioCtx.createMediaElementSource(audio);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    freqData = new Uint8Array(analyser.frequencyBinCount);
    sourceNode.connect(analyser); analyser.connect(audioCtx.destination);
  }

  function fmtTime(s) {
    if (!isFinite(s)) return '0:00';
    const m = Math.floor(s / 60), sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  }

  function playAudio() {
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    audio.play().then(() => {
      playBtn.textContent = '⏸';
      albumArt.classList.add('playing');
      player.classList.add('visible');
      $('#lyrics-panel').classList.add('visible');
    }).catch(() => {});
  }
  function pauseAudio() {
    audio.pause(); playBtn.textContent = '▶'; albumArt.classList.remove('playing');
  }
  playBtn.addEventListener('click', () => { audio.paused ? playAudio() : pauseAudio(); });
  prevBtn.addEventListener('click', () => { audio.currentTime = 0; });
  nextBtn.addEventListener('click', () => { audio.currentTime = Math.min(audio.duration || 178, audio.currentTime + 30); });
  muteBtn.addEventListener('click', () => {
    audio.muted = !audio.muted; muteBtn.textContent = audio.muted ? '🔇' : '🔊';
  });
  volumeSlider.addEventListener('input', () => { audio.volume = +volumeSlider.value; audio.muted = false; muteBtn.textContent = '🔊'; });
  audio.volume = +volumeSlider.value;

  seek.addEventListener('input', () => {
    if (audio.duration) audio.currentTime = (seek.value / 100) * audio.duration;
  });

  audio.addEventListener('loadedmetadata', () => { timeDuration.textContent = fmtTime(audio.duration); });
  audio.addEventListener('ended', () => { triggerEnding(); });

  let lastBeatTime = 0, bassSmooth = 0;
  function drawVisualizer() {
    vizCtx.clearRect(0, 0, vizCanvas.width, vizCanvas.height);
    if (analyser) {
      analyser.getByteFrequencyData(freqData);
      const bars = 16, w = vizCanvas.width / bars;
      let bassSum = 0;
      for (let i = 0; i < bars; i++) {
        const v = freqData[i * 4] / 255;
        if (i < 4) bassSum += v;
        const h = v * vizCanvas.height;
        vizCtx.fillStyle = i < 4 ? '#ffe9a8' : '#d4af37';
        vizCtx.fillRect(i * w + 1, vizCanvas.height - h, w - 2, h);
      }
      const bass = bassSum / 4;
      bassSmooth += (bass - bassSmooth) * 0.2;
      visualEnergy = bassSmooth;
      const now = performance.now();
      if (bassSmooth > 0.62 && now - lastBeatTime > 260) {
        lastBeatTime = now;
        document.documentElement.classList.add('shake');
        setTimeout(() => document.documentElement.classList.remove('shake'), 220);
        if (Math.random() < 0.7) spawnBurst('sparkle', 14);
      }
    }
    requestAnimationFrame(drawVisualizer);
  }
  drawVisualizer();

  setInterval(() => {
    if (!audio.paused && audio.duration) {
      const pct = (audio.currentTime / audio.duration) * 100;
      seek.value = pct; seek.style.setProperty('--progress', pct + '%');
      timeCurrent.textContent = fmtTime(audio.currentTime);
    }
  }, 250);

  /* ======================================================================
     6. KARAOKE LYRICS (LRC PARSER + RENDERER)
     ====================================================================== */
  const lyricsTrack = $('#lyrics-track');
  let lyricLines = [];

  function parseLRC(text) {
    const out = [];
    text.split('\n').forEach(line => {
      const m = line.match(/\[(\d{2}):(\d{2})\.(\d{2})\]\s*(.*)/);
      if (m) {
        const t = (+m[1]) * 60 + (+m[2]) + (+m[3]) / 100;
        const content = m[4].trim();
        if (content) out.push({ t, text: content });
      }
    });
    out.sort((a, b) => a.t - b.t);
    for (let i = 0; i < out.length; i++) out[i].end = out[i + 1] ? out[i + 1].t : out[i].t + 4;
    return out;
  }

  function buildLyricsDOM() {
    lyricsTrack.innerHTML = '';
    lyricLines.forEach((l, i) => {
      const div = document.createElement('div');
      div.className = 'lyric-line';
      div.dataset.index = i;
      const words = l.text.split(' ');
      div.innerHTML = words.map(w => `<span class="word">${w}</span>`).join(' ');
      lyricsTrack.appendChild(div);
    });
  }

  fetch('music/birthday.lrc').then(r => { if (!r.ok) throw 0; return r.text(); })
    .then(text => { lyricLines = parseLRC(text); buildLyricsDOM(); })
    .catch(() => {
      const div = document.createElement('div');
      div.className = 'lyric-line active';
      div.textContent = 'Please add synchronized lyrics.';
      lyricsTrack.appendChild(div);
    });

  let currentLyricIdx = -1;
  function updateLyrics() {
    if (lyricLines.length && !audio.paused) {
      const t = audio.currentTime;
      let idx = lyricLines.findIndex(l => t >= l.t && t < l.end);
      if (idx === -1 && t >= lyricLines[lyricLines.length - 1].t) idx = lyricLines.length - 1;
      if (idx !== currentLyricIdx && idx !== -1) {
        currentLyricIdx = idx;
        const lines = lyricsTrack.children;
        for (let i = 0; i < lines.length; i++) {
          lines[i].classList.remove('active', 'past');
          if (i === idx) lines[i].classList.add('active');
          else if (i < idx) lines[i].classList.add('past');
        }
        const activeEl = lines[idx];
        if (activeEl) lyricsTrack.style.transform = `translateY(${-activeEl.offsetTop + 40}px)`;
      }
      // word-by-word reveal within active line
      if (idx !== -1) {
        const l = lyricLines[idx];
        const el = lyricsTrack.children[idx];
        if (el) {
          const words = el.querySelectorAll('.word');
          const frac = clamp((t - l.t) / Math.max(0.1, l.end - l.t), 0, 1);
          const sungCount = Math.round(frac * words.length);
          words.forEach((w, i) => w.classList.toggle('sung', i < sungCount));
        }
      }
    }
    requestAnimationFrame(updateLyrics);
  }
  updateLyrics();

  /* ======================================================================
     7. SPECIAL MOMENT + SYNCED CUES (approx song timeline)
     ====================================================================== */
  const banner = $('#special-banner');
  const cues = [
    { t: 26, action: () => spawnBurst('confetti', isMobile ? 20 : 45) },
    { t: 62, action: () => spawnBurst('firework', isMobile ? 30 : 70) },
    { t: 94, action: () => { for (let i=0;i<5;i++) setTimeout(()=>spawnBurst('firework', 50),i*120); } },
    { t: 116, action: () => { banner.textContent = '🎉 Selamat Ulang Tahun, Kamil! 🎉'; banner.classList.remove('show'); void banner.offsetWidth; banner.classList.add('show'); for (let i=0;i<10;i++) spawnBalloon(); spawnBurst('firework', isMobile?60:120); } },
    { t: 132, action: () => spawnBurst('diamond', 26) },
    { t: 160, action: () => { for (let i=0;i<4;i++) setTimeout(()=>spawnBurst('firework', 60),i*200); } }
  ];
  let firedCues = new Set();
  setInterval(() => {
    if (audio.paused) return;
    cues.forEach(c => {
      if (!firedCues.has(c.t) && audio.currentTime >= c.t) { firedCues.add(c.t); c.action(); }
    });
    if (audio.duration && audio.currentTime > audio.duration - 6) triggerEnding();
  }, 300);

  /* ======================================================================
     8. ENDING SEQUENCE
     ====================================================================== */
  const ending = $('#ending');
  let endingTriggered = false;
  async function triggerEnding() {
    if (endingTriggered) return; endingTriggered = true;
    pauseAudio();
    spawnBurst('firework', isMobile ? 70 : 150);
    await sleep(1200);
    ending.classList.add('show');
    const lines = ['#end-line-1', '#end-line-2', '#end-line-3', '#end-line-4', '#end-line-5'];
    for (const sel of lines) { await sleep(700); $(sel).classList.add('in'); }
  }
  $('#replay-btn').addEventListener('click', () => {
    ending.classList.remove('show');
    lines_reset();
    audio.currentTime = 0; endingTriggered = false; firedCues.clear();
    playAudio();
  });
  function lines_reset() {
    ['#end-line-1','#end-line-2','#end-line-3','#end-line-4','#end-line-5'].forEach(sel => $(sel).classList.remove('in'));
  }

})();
