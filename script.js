/* ==========================================================================
   Anamta's Sunflower Birthday — Cute Shared Interactions & Animations
   ========================================================================== */

(() => {
  'use strict';

  // --- Audio Chimes (Web Audio API, persisted across pages) ---
  let audioCtx = null;
  let soundEnabled = localStorage.getItem('anamta_sound_on') !== 'false';

  function ensureAudio() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) audioCtx = new AudioContextClass();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  }

  function playTone(freq, duration = 0.25, delay = 0, type = 'sine', gainPeak = 0.06) {
    if (!soundEnabled) return;
    ensureAudio();
    if (!audioCtx) return;

    const now = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playSparkleChime() {
    playTone(587.33, 0.28, 0, 'triangle', 0.06);
    playTone(783.99, 0.32, 0.08, 'triangle', 0.06);
    playTone(1046.5, 0.45, 0.16, 'sine', 0.06);
  }

  function playBloomNote(idx) {
    const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 987.77, 1046.5];
    playTone(notes[idx % notes.length], 0.3, 0, 'sine', 0.055);
  }

  function playFanfare() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, i) =>
      playTone(n, 0.42, i * 0.08, 'triangle', 0.065)
    );
  }

  function createNoiseBuffer(duration = 1.0) {
    const sampleRate = audioCtx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const buffer = audioCtx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  // 🐍 Realistic snake hiss (bandpass-filtered noise with subtle S-pulse)
  function playSnakeHiss(duration = 0.75) {
    if (!soundEnabled) return;
    ensureAudio();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    const src = audioCtx.createBufferSource();
    src.buffer = createNoiseBuffer(duration);

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(4200, now);
    filter.frequency.linearRampToValueAtTime(5400, now + duration * 0.5);
    filter.Q.value = 2.6;

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.09, now + 0.06);
    gain.gain.setValueAtTime(0.08, now + duration * 0.65);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  // 🕷️ Spider leg-skittering / chittering ticks
  function playSpiderScuttle() {
    if (!soundEnabled) return;
    ensureAudio();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    for (let i = 0; i < 10; i++) {
      const t = now + i * 0.042 + Math.random() * 0.015;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      const baseFreq = 1100 + Math.random() * 1400;
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.45, t + 0.025);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.045, t + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.028);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + 0.032);
    }
  }

  // 🦎 Gecko / lizard "chak-chak-chirp"
  function playLizardChirp() {
    if (!soundEnabled) return;
    ensureAudio();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    [
      [0, 1550, 950, 0.055],
      [0.09, 1700, 1050, 0.055],
      [0.19, 1950, 2450, 0.08],
    ].forEach(([offset, f1, f2, dur]) => {
      const t = now + offset;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f1, t);
      osc.frequency.exponentialRampToValueAtTime(f2, t + dur);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.065, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.01);
    });
  }

  // 🐉 Deep chesty dragon growl/roar when summoned
  function playDragonRoar() {
    if (!soundEnabled) return;
    ensureAudio();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const sub = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.75);

    sub.type = 'triangle';
    sub.frequency.setValueAtTime(72, now);
    sub.frequency.exponentialRampToValueAtTime(38, now + 0.75);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(480, now);
    filter.frequency.exponentialRampToValueAtTime(180, now + 0.75);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);

    osc.connect(filter);
    sub.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    sub.start(now);
    osc.stop(now + 0.82);
    sub.stop(now + 0.82);
  }

  // 🐉 Dragon fire/wind breath whoosh while blowing out the candle
  function playDragonBreath() {
    if (!soundEnabled) return;
    ensureAudio();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    const dur = 0.95;

    // Rushing wind/fire noise
    const src = audioCtx.createBufferSource();
    src.buffer = createNoiseBuffer(dur);
    const bp = audioCtx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(320, now);
    bp.frequency.exponentialRampToValueAtTime(1250, now + 0.35);
    bp.frequency.exponentialRampToValueAtTime(260, now + dur);
    bp.Q.value = 1.1;

    const nGain = audioCtx.createGain();
    nGain.gain.setValueAtTime(0.0001, now);
    nGain.gain.exponentialRampToValueAtTime(0.14, now + 0.15);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(bp);
    bp.connect(nGain);
    nGain.connect(audioCtx.destination);
    src.start(now);
    src.stop(now + dur + 0.02);

    // Underlying low dragon throat rumble
    const rumble = audioCtx.createOscillator();
    const rGain = audioCtx.createGain();
    rumble.type = 'sawtooth';
    rumble.frequency.setValueAtTime(95, now);
    rumble.frequency.exponentialRampToValueAtTime(48, now + dur);

    const lp = audioCtx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 240;

    rGain.gain.setValueAtTime(0.0001, now);
    rGain.gain.exponentialRampToValueAtTime(0.075, now + 0.12);
    rGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    rumble.connect(lp);
    lp.connect(rGain);
    rGain.connect(audioCtx.destination);
    rumble.start(now);
    rumble.stop(now + dur + 0.02);
  }

  const soundBtn = document.getElementById('soundToggle');
  if (soundBtn) {
    const updateSoundUI = () => {
      soundBtn.setAttribute('aria-pressed', String(soundEnabled));
      soundBtn.textContent = soundEnabled ? '♪ Chimes On' : '♪ Muted';
    };
    updateSoundUI();
    soundBtn.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      localStorage.setItem('anamta_sound_on', String(soundEnabled));
      updateSoundUI();
      if (soundEnabled) playTone(783.99, 0.22, 0, 'sine', 0.05);
    });
  }

  // --- Cute Canvas Particles (Floating Petals, Sparkles, Hearts, Confetti) ---
  const canvas = document.getElementById('fxCanvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const particles = [];
  let animId = null;
  let snakeState = null;
  const spidersState = [];
  const lizardsState = [];
  let dragonState = null;

  function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function spawnPetals(count = 16) {
    if (!canvas) return;
    const colors = ['#FBBF24', '#F59E0B', '#FDE047', '#FCD34D'];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: -15 - Math.random() * 120,
        vx: (Math.random() - 0.5) * 1.1,
        vy: 1.1 + Math.random() * 1.6,
        size: 6 + Math.random() * 7,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.06,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
        decay: 0.0024 + Math.random() * 0.0018,
        kind: 'petal',
      });
    }
    startLoop();
  }

  function spawnCelebration(count = 65, includeHearts = false) {
    if (!canvas) return;
    const colors = ['#FBBF24', '#E76F51', '#588157', '#F4A29E', '#FDE047'];
    const cx = canvas.width * 0.5;
    const cy = canvas.height * 0.45;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 2.5 + Math.random() * 6.5;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 2.6,
        size: 6 + Math.random() * 6,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.16,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
        decay: 0.007 + Math.random() * 0.005,
        kind: includeHearts && i % 3 === 0 ? 'heart' : 'confetti',
      });
    }
    startLoop();
  }

  function spawnClickSparkles(x, y) {
    if (!canvas) return;
    const colors = ['#FBBF24', '#F4A29E', '#FDE047'];
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8 + Math.random() * 0.3;
      const sp = 1.4 + Math.random() * 2.2;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 0.8,
        size: 4 + Math.random() * 3,
        angle: 0,
        spin: 0.08,
        color: colors[i % colors.length],
        life: 1,
        decay: 0.025,
        kind: 'petal',
      });
    }
    startLoop();
  }

  function spawnFlyingBouquetFlowers(count = 36) {
    if (!canvas) return;
    const kinds = ['sunflower', 'black_orchid', 'white_rose'];
    const cx = canvas.width * 0.5;
    const cy = canvas.height * 0.48;
    for (let i = 0; i < count; i++) {
      const kind = kinds[i % kinds.length];
      const edge = i % 4;
      let sx = Math.random() * canvas.width;
      let sy = -30;
      if (edge === 1) {
        sx = canvas.width + 30;
        sy = Math.random() * canvas.height;
      } else if (edge === 2) {
        sx = Math.random() * canvas.width;
        sy = canvas.height + 30;
      } else if (edge === 3) {
        sx = -30;
        sy = Math.random() * canvas.height;
      }
      const dx = cx - sx + (Math.random() - 0.5) * 260;
      const dy = cy - sy + (Math.random() - 0.5) * 220;
      const dist = Math.hypot(dx, dy) || 1;
      const speed = 2.6 + Math.random() * 2.8;
      particles.push({
        x: sx,
        y: sy,
        vx: (dx / dist) * speed,
        vy: (dy / dist) * speed,
        size: 15 + Math.random() * 11,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.045,
        color: kind === 'sunflower' ? '#FBBF24' : kind === 'black_orchid' ? '#2E1065' : '#FFFDF8',
        life: 1,
        decay: 0.0042 + Math.random() * 0.0025,
        kind,
        bloomProgress: 0.3,
        flyingBouquet: true,
      });
    }
    startLoop();
  }

  function spawnSunflowerBloom(count = 26) {
    if (!canvas) return;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height * 0.9,
        vx: (Math.random() - 0.5) * 0.9,
        vy: -0.35 + Math.random() * 1.0,
        size: 14 + Math.random() * 14,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.03,
        color: i % 2 === 0 ? '#FBBF24' : '#FDE047',
        life: 1,
        decay: 0.0045 + Math.random() * 0.003,
        kind: 'sunflower',
        bloomProgress: 0,
      });
    }
    startLoop();
  }

  function spawnSpiders(count = 14) {
    if (!canvas) return;
    const species = [
      { name: 'jumping', body: '#1F2937', dark: '#030712', accent: '#2DD4BF', pattern: 'stripes', scale: 0.9 },
      { name: 'orb', body: '#92400E', dark: '#451A03', accent: '#FBBF24', pattern: 'spots', scale: 1.05 },
      { name: 'widow', body: '#18181B', dark: '#000000', accent: '#EF4444', pattern: 'hourglass', scale: 0.95 },
      { name: 'lynx', body: '#15803D', dark: '#052E16', accent: '#BEF264', pattern: 'stripes', scale: 0.9 },
      { name: 'tarantula', body: '#5C3A21', dark: '#271509', accent: '#EA580C', pattern: 'fuzzy', scale: 1.2 },
    ];
    for (let i = 0; i < count; i++) {
      const sp = species[Math.floor(Math.random() * species.length)];
      const angle = Math.random() * Math.PI * 2;
      spidersState.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        angle,
        speed: 0.9 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        turnTimer: 40 + Math.random() * 100,
        species: sp,
      });
    }
    startLoop();
  }

  function spawnLizards(count = 10) {
    if (!canvas) return;
    const species = [
      { body: '#22C55E', dark: '#14532D', accent: '#BBF7D0', spots: false, scale: 1.0 },
      { body: '#FACC15', dark: '#713F12', accent: '#422006', spots: true, scale: 1.05 },
      { body: '#06B6D4', dark: '#164E63', accent: '#A5F3FC', spots: false, scale: 0.95 },
      { body: '#EA580C', dark: '#7C2D12', accent: '#FED7AA', spots: false, scale: 1.0 },
      { body: '#64748B', dark: '#1E293B', accent: '#F97316', spots: true, scale: 1.1 },
    ];
    for (let i = 0; i < count; i++) {
      const sp = species[Math.floor(Math.random() * species.length)];
      lizardsState.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        angle: Math.random() * Math.PI * 2,
        speed: 1.3 + Math.random() * 1.5,
        phase: Math.random() * Math.PI * 2,
        pauseTimer: 0,
        turnTimer: 35 + Math.random() * 90,
        species: sp,
      });
    }
    startLoop();
  }

  function startLoop() {
    if (animId || !ctx) return;
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.angle += p.spin;
        if (p.kind === 'confetti' || p.kind === 'heart') {
          p.vy += 0.12;
          p.vx *= 0.99;
        } else if (p.kind === 'sunflower' || p.kind === 'black_orchid' || p.kind === 'white_rose') {
          p.bloomProgress = Math.min(1, (p.bloomProgress || 0) + 0.06);
          if (p.flyingBouquet) {
            p.vx *= 0.985;
            p.vy *= 0.985;
          } else {
            p.vx += Math.sin(p.y * 0.025) * 0.02;
          }
        } else {
          p.vx += Math.sin(p.y * 0.02) * 0.025;
        }
        p.life -= p.decay;

        if (p.life <= 0 || (!p.flyingBouquet && p.y > canvas.height + 50)) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;

        if (p.kind === 'petal') {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.5, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'sunflower') {
          const s = p.size * (0.25 + 0.75 * (p.bloomProgress || 1));
          const petals = 10;
          ctx.fillStyle = p.color;
          for (let k = 0; k < petals; k++) {
            ctx.save();
            ctx.rotate((Math.PI * 2 * k) / petals);
            ctx.beginPath();
            ctx.ellipse(s * 0.72, 0, s * 0.45, s * 0.22, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          ctx.fillStyle = '#5C3A21';
          ctx.beginPath();
          ctx.arc(0, 0, s * 0.36, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'black_orchid') {
          const s = p.size * (0.3 + 0.7 * (p.bloomProgress || 1));
          // Velvety obsidian-plum 5-petal orchid
          for (let k = 0; k < 5; k++) {
            ctx.save();
            ctx.rotate((Math.PI * 2 * k) / 5 - Math.PI / 2);
            ctx.fillStyle = k % 2 === 0 ? '#1E1B2E' : '#3B0764';
            ctx.beginPath();
            ctx.ellipse(0, -s * 0.56, s * 0.28, s * 0.54, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          // Delicate golden-violet throat lip
          ctx.fillStyle = '#A855F7';
          ctx.beginPath();
          ctx.ellipse(0, s * 0.18, s * 0.26, s * 0.32, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FBBF24';
          ctx.beginPath();
          ctx.arc(0, 0, s * 0.14, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'white_rose') {
          const s = p.size * (0.3 + 0.7 * (p.bloomProgress || 1));
          // Outer soft ivory petals
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = 'rgba(214, 198, 178, 0.7)';
          ctx.lineWidth = 0.9;
          for (let k = 0; k < 6; k++) {
            ctx.save();
            ctx.rotate((Math.PI * 2 * k) / 6);
            ctx.beginPath();
            ctx.arc(s * 0.38, 0, s * 0.42, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
          // Inner warm cream spiral petals
          ctx.fillStyle = '#FEF3C7';
          ctx.beginPath();
          ctx.arc(0, 0, s * 0.36, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#E6CCB2';
          ctx.beginPath();
          ctx.arc(0, 0, s * 0.2, 0.3, Math.PI * 1.7);
          ctx.stroke();
        } else if (p.kind === 'heart') {
          const s = p.size * 0.7;
          ctx.beginPath();
          ctx.moveTo(0, s * 0.35);
          ctx.bezierCurveTo(-s, -s * 0.5, -s * 1.4, s * 0.6, 0, s * 1.4);
          ctx.bezierCurveTo(s * 1.4, s * 0.6, s, -s * 0.5, 0, s * 0.35);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
        }
        ctx.restore();
      }

      if (snakeState && snakeState.points.length > 0) {
        const { points, carrying, resting } = snakeState;
        snakeState.phase = (snakeState.phase || 0) + 0.14;

        // When resting after building the nest, gently patrol/circle on screen
        if (resting) {
          snakeState.restAngle = (snakeState.restAngle || 0) + 0.018;
          const rx = Math.min(260, window.innerWidth * 0.34);
          const ry = Math.min(180, window.innerHeight * 0.26);
          snakeState.targetX = window.innerWidth * 0.5 + Math.cos(snakeState.restAngle) * rx;
          snakeState.targetY = window.innerHeight * 0.52 + Math.sin(snakeState.restAngle * 1.3) * ry;
        }

        const { targetX, targetY } = snakeState;
        const head = points[0];
        const moveDx = targetX - head.x;
        const moveDy = targetY - head.y;
        const moveAngle = Math.atan2(moveDy, moveDx);

        // Slower, graceful slither toward target with lateral sway
        const sway = Math.sin(snakeState.phase) * 2.4;
        head.x += moveDx * 0.11 + Math.cos(moveAngle + Math.PI / 2) * sway * 0.3;
        head.y += moveDy * 0.11 + Math.sin(moveAngle + Math.PI / 2) * sway * 0.3;

        for (let i = 1; i < points.length; i++) {
          const prev = points[i - 1];
          const cur = points[i];
          const dx = prev.x - cur.x;
          const dy = prev.y - cur.y;
          const dist = Math.hypot(dx, dy) || 1;
          const spacing = 9.5;
          if (dist > spacing) {
            cur.x = prev.x - (dx / dist) * spacing;
            cur.y = prev.y - (dy / dist) * spacing;
          }
        }

        // Build S-curved spine points for realistic undulation
        const spine = points.map((pt, i) => {
          if (i === 0) return { x: pt.x, y: pt.y };
          const prev = points[i - 1];
          const segAngle = Math.atan2(prev.y - pt.y, prev.x - pt.x);
          const wave = Math.sin(snakeState.phase - i * 0.48) * Math.min(7.5, i * 0.65);
          return {
            x: pt.x + Math.cos(segAngle + Math.PI / 2) * wave,
            y: pt.y + Math.sin(segAngle + Math.PI / 2) * wave,
          };
        });

        // Elevated 3D drop shadow so the snake appears floating above the screen
        ctx.save();
        ctx.shadowColor = 'rgba(20, 12, 6, 0.34)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetX = 12;
        ctx.shadowOffsetY = 18;
        ctx.strokeStyle = 'rgba(27, 67, 50, 0.28)';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 0; i < spine.length - 1; i++) {
          const t = i / (spine.length - 1);
          ctx.lineWidth = Math.max(3, 20 * (1 - t * 0.82));
          ctx.beginPath();
          ctx.moveTo(spine[i].x, spine[i].y);
          ctx.lineTo(spine[i + 1].x, spine[i + 1].y);
          ctx.stroke();
        }
        ctx.restore();

        // 3D cylindrical volume body: vibrant lime-emerald green with dark-edged diamond scale mesh
        for (let i = spine.length - 2; i >= 0; i--) {
          const p1 = spine[i];
          const p2 = spine[i + 1];
          const t = i / (spine.length - 1);
          const width = Math.max(3, 18 * (1 - t * 0.82));
          const segAngle = Math.atan2(p1.y - p2.y, p1.x - p2.x);
          const nx = Math.cos(segAngle - Math.PI / 2) * (width * 0.5);
          const ny = Math.sin(segAngle - Math.PI / 2) * (width * 0.5);

          const bodyGrad = ctx.createLinearGradient(
            p1.x + nx,
            p1.y + ny,
            p1.x - nx,
            p1.y - ny
          );
          bodyGrad.addColorStop(0, '#9EF01A');
          bodyGrad.addColorStop(0.32, '#70E000');
          bodyGrad.addColorStop(0.68, '#38B000');
          bodyGrad.addColorStop(1, '#004B23');

          ctx.save();
          ctx.lineCap = 'round';
          ctx.strokeStyle = bodyGrad;
          ctx.lineWidth = width;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();

          // Fine overlapping diamond scale rows (like reference image 2)
          if (t < 0.9) {
            const scaleLen = width * 0.34;
            const scaleWid = width * 0.2;
            [-0.28, 0, 0.28].forEach((offsetFrac) => {
              const sx = p1.x + nx * offsetFrac;
              const sy = p1.y + ny * offsetFrac;
              ctx.fillStyle = offsetFrac < 0 ? 'rgba(158, 240, 26, 0.45)' : 'rgba(56, 176, 0, 0.4)';
              ctx.strokeStyle = 'rgba(0, 56, 26, 0.42)';
              ctx.lineWidth = 0.75;
              ctx.beginPath();
              ctx.moveTo(sx + Math.cos(segAngle) * scaleLen, sy + Math.sin(segAngle) * scaleLen);
              ctx.lineTo(sx + Math.cos(segAngle + Math.PI / 2) * scaleWid, sy + Math.sin(segAngle + Math.PI / 2) * scaleWid);
              ctx.lineTo(sx - Math.cos(segAngle) * scaleLen, sy - Math.sin(segAngle) * scaleLen);
              ctx.lineTo(sx - Math.cos(segAngle + Math.PI / 2) * scaleWid, sy - Math.sin(segAngle + Math.PI / 2) * scaleWid);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            });
          }

          // Glossy 3D specular highlight along the lit upper ridge
          if (t < 0.88) {
            ctx.strokeStyle = 'rgba(235, 255, 190, 0.35)';
            ctx.lineWidth = Math.max(1, width * 0.14);
            ctx.beginPath();
            ctx.moveTo(p1.x + nx * 0.42, p1.y + ny * 0.42);
            ctx.lineTo(p2.x + nx * 0.42, p2.y + ny * 0.42);
            ctx.stroke();
          }
          ctx.restore();
        }

        // Sleek elongated green-mamba head (matching reference images)
        const neck = spine[1] || head;
        const headAngle = Math.atan2(head.y - neck.y, head.x - neck.x);
        ctx.save();
        ctx.translate(head.x, head.y);
        ctx.rotate(headAngle);

        // Flicking forked tongue
        if (Math.sin(snakeState.phase * 1.4) > -0.15) {
          const flick = 7 + Math.sin(snakeState.phase * 2.8) * 4;
          ctx.strokeStyle = '#D62828';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(18, 0);
          ctx.lineTo(18 + flick, 0);
          ctx.lineTo(21 + flick, -2.8);
          ctx.moveTo(18 + flick, 0);
          ctx.lineTo(21 + flick, 2.8);
          ctx.stroke();
        }

        // 3D sleek elongated head + elevated shadow
        ctx.shadowColor = 'rgba(20, 12, 6, 0.35)';
        ctx.shadowBlur = 14;
        ctx.shadowOffsetX = 8;
        ctx.shadowOffsetY = 12;

        const headGrad = ctx.createLinearGradient(0, -9, 0, 9);
        headGrad.addColorStop(0, '#9EF01A');
        headGrad.addColorStop(0.35, '#70E000');
        headGrad.addColorStop(0.75, '#38B000');
        headGrad.addColorStop(1, '#004B23');
        ctx.fillStyle = headGrad;
        ctx.beginPath();
        ctx.moveTo(20, 0);
        ctx.quadraticCurveTo(13, -6.5, 2, -7.8);
        ctx.quadraticCurveTo(-7, -8.5, -10, -5.5);
        ctx.quadraticCurveTo(-12, 0, -10, 5.5);
        ctx.quadraticCurveTo(-7, 8.5, 2, 7.8);
        ctx.quadraticCurveTo(13, 6.5, 20, 0);
        ctx.fill();

        ctx.shadowColor = 'transparent';

        // Subtle head scale plate lines & snout ridge
        ctx.strokeStyle = 'rgba(0, 60, 28, 0.35)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(-6, -3.5);
        ctx.lineTo(7, -2.5);
        ctx.lineTo(14, 0);
        ctx.lineTo(7, 2.5);
        ctx.lineTo(-6, 3.5);
        ctx.stroke();

        // Nostrils near rounded snout tip
        ctx.fillStyle = '#003518';
        ctx.beginPath();
        ctx.arc(15.5, -2.1, 0.9, 0, Math.PI * 2);
        ctx.arc(15.5, 2.1, 0.9, 0, Math.PI * 2);
        ctx.fill();

        // Large round glossy black eyes with thin lime-gold rim (as in reference)
        [-4.6, 4.6].forEach((ey) => {
          ctx.fillStyle = '#B5E48C';
          ctx.beginPath();
          ctx.arc(6.5, ey, 3.1, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#0A0F0D';
          ctx.beginPath();
          ctx.arc(6.5, ey, 2.4, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(5.7, ey - 0.8, 0.85, 0, Math.PI * 2);
          ctx.fill();
        });

        // Mini Polaroid carried gently in front of snout
        if (carrying) {
          ctx.shadowColor = 'rgba(20, 12, 6, 0.28)';
          ctx.shadowBlur = 8;
          ctx.shadowOffsetX = 4;
          ctx.shadowOffsetY = 6;
          ctx.fillStyle = '#FFFDF6';
          ctx.strokeStyle = '#E08E0B';
          ctx.lineWidth = 1.6;
          ctx.fillRect(21, -9.5, 16, 19);
          ctx.strokeRect(21, -9.5, 16, 19);
          ctx.shadowColor = 'transparent';
          ctx.fillStyle = '#FBBF24';
          ctx.fillRect(23, -7.5, 12, 11.5);
        }
        ctx.restore();
      }

      // --- Spiders (multiple species & colors, staying on screen) ---
      for (let i = 0; i < spidersState.length; i++) {
        const s = spidersState[i];
        s.phase += 0.28;
        s.turnTimer -= 1;
        if (s.turnTimer <= 0) {
          s.angle += (Math.random() - 0.5) * 1.4;
          s.turnTimer = 35 + Math.random() * 90;
        }
        s.x += Math.cos(s.angle) * s.speed;
        s.y += Math.sin(s.angle) * s.speed;

        if (s.x < -30) s.x = canvas.width + 30;
        if (s.x > canvas.width + 30) s.x = -30;
        if (s.y < -30) s.y = canvas.height + 30;
        if (s.y > canvas.height + 30) s.y = -30;

        const sp = s.species;
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.angle);
        ctx.scale(sp.scale, sp.scale);

        ctx.shadowColor = 'rgba(20, 12, 6, 0.3)';
        ctx.shadowBlur = 7;
        ctx.shadowOffsetX = 4;
        ctx.shadowOffsetY = 6;

        // 8 articulated jointed legs
        ctx.strokeStyle = sp.dark;
        ctx.lineWidth = sp.pattern === 'fuzzy' ? 2.4 : 1.6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        [-1, 1].forEach((side) => {
          [-0.95, -0.35, 0.25, 0.85].forEach((baseA, li) => {
            const swing = Math.sin(s.phase + li * 1.7 + (side > 0 ? 0 : Math.PI)) * 0.22;
            const a1 = side * (Math.PI * 0.42 + baseA * 0.55) + swing;
            const kx = Math.cos(a1) * 11;
            const ky = Math.sin(a1) * 11;
            const tx = kx + Math.cos(a1 + side * 0.38) * 10;
            const ty = ky + Math.sin(a1 + side * 0.38) * 10;
            ctx.beginPath();
            ctx.moveTo(2, side * 2);
            ctx.lineTo(kx, ky);
            ctx.lineTo(tx, ty);
            ctx.stroke();
          });
        });

        // Abdomen (3D gradient + species marking)
        const abdGrad = ctx.createRadialGradient(-8, -2, 1, -7, 0, 9);
        abdGrad.addColorStop(0, sp.body);
        abdGrad.addColorStop(1, sp.dark);
        ctx.fillStyle = abdGrad;
        ctx.beginPath();
        ctx.ellipse(-7.5, 0, 8.2, 6.4, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowColor = 'transparent';

        if (sp.pattern === 'hourglass') {
          ctx.fillStyle = sp.accent;
          ctx.beginPath();
          ctx.moveTo(-10, -2.5);
          ctx.lineTo(-5, -2.5);
          ctx.lineTo(-7.5, 0);
          ctx.lineTo(-5, 2.5);
          ctx.lineTo(-10, 2.5);
          ctx.lineTo(-7.5, 0);
          ctx.closePath();
          ctx.fill();
        } else if (sp.pattern === 'spots') {
          ctx.fillStyle = sp.accent;
          [[-9, -2], [-9, 2], [-6, 0]].forEach(([px, py]) => {
            ctx.beginPath();
            ctx.arc(px, py, 1.5, 0, Math.PI * 2);
            ctx.fill();
          });
        } else {
          ctx.strokeStyle = sp.accent;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(-12, -2);
          ctx.lineTo(-4, -2);
          ctx.moveTo(-12, 2);
          ctx.lineTo(-4, 2);
          ctx.stroke();
        }

        // Cephalothorax & glossy eyes
        ctx.fillStyle = sp.body;
        ctx.beginPath();
        ctx.ellipse(2.5, 0, 5.2, 4.4, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = sp.accent;
        ctx.beginPath();
        ctx.arc(6.2, -1.6, 1.2, 0, Math.PI * 2);
        ctx.arc(6.2, 1.6, 1.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      // --- Lizards (multiple species & colors, staying on screen) ---
      for (let i = 0; i < lizardsState.length; i++) {
        const l = lizardsState[i];
        if (l.pauseTimer > 0) {
          l.pauseTimer -= 1;
          l.phase += 0.05;
        } else {
          l.phase += 0.24;
          l.turnTimer -= 1;
          if (l.turnTimer <= 0) {
            l.angle += (Math.random() - 0.5) * 1.1;
            l.turnTimer = 30 + Math.random() * 80;
            if (Math.random() < 0.25) l.pauseTimer = 18 + Math.random() * 35;
          }
          l.x += Math.cos(l.angle) * l.speed;
          l.y += Math.sin(l.angle) * l.speed;
        }

        if (l.x < -50) l.x = canvas.width + 50;
        if (l.x > canvas.width + 50) l.x = -50;
        if (l.y < -50) l.y = canvas.height + 50;
        if (l.y > canvas.height + 50) l.y = -50;

        const sp = l.species;
        ctx.save();
        ctx.translate(l.x, l.y);
        ctx.rotate(l.angle);
        ctx.scale(sp.scale, sp.scale);

        ctx.shadowColor = 'rgba(20, 12, 6, 0.28)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetX = 5;
        ctx.shadowOffsetY = 7;

        // 4 scuttling legs
        ctx.strokeStyle = sp.dark;
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        [[6, -1], [6, 1], [-8, -1], [-8, 1]].forEach(([lx, side], li) => {
          const sw = Math.sin(l.phase + li * 1.8) * 4;
          ctx.beginPath();
          ctx.moveTo(lx, side * 3);
          ctx.lineTo(lx + sw, side * 12);
          ctx.lineTo(lx + sw + 3, side * 14);
          ctx.stroke();
        });

        // S-wiggling tapered tail
        const wag1 = Math.sin(l.phase * 0.9) * 7;
        const wag2 = Math.cos(l.phase * 0.9) * 10;
        ctx.strokeStyle = sp.body;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-12, 0);
        ctx.quadraticCurveTo(-24, wag1, -38, wag2);
        ctx.stroke();

        // 3D shaded torso
        const torsoGrad = ctx.createLinearGradient(0, -6, 0, 6);
        torsoGrad.addColorStop(0, sp.accent);
        torsoGrad.addColorStop(0.5, sp.body);
        torsoGrad.addColorStop(1, sp.dark);
        ctx.fillStyle = torsoGrad;
        ctx.beginPath();
        ctx.ellipse(-1, 0, 14, 5.6, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowColor = 'transparent';

        if (sp.spots) {
          ctx.fillStyle = sp.accent;
          [[-6, -1.5], [-1, 1.5], [4, -1.5]].forEach(([sx, sy]) => {
            ctx.beginPath();
            ctx.arc(sx, sy, 1.7, 0, Math.PI * 2);
            ctx.fill();
          });
        }

        // Tapered gecko/anole head & glossy eyes
        ctx.fillStyle = torsoGrad;
        ctx.beginPath();
        ctx.moveTo(22, 0);
        ctx.quadraticCurveTo(15, -5.8, 10, -4.5);
        ctx.lineTo(10, 4.5);
        ctx.quadraticCurveTo(15, 5.8, 22, 0);
        ctx.fill();

        ctx.fillStyle = '#111827';
        ctx.beginPath();
        ctx.arc(15, -2.8, 1.4, 0, Math.PI * 2);
        ctx.arc(15, 2.8, 1.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      // --- Animated 3D-Shaded Dragon (for Cake Page) ---
      if (dragonState) {
        const d = dragonState;
        d.wingPhase += 0.085;
        d.hoverPhase += 0.045;

        if (d.stage === 'approaching') {
          const dx = d.targetX - d.x;
          const dy = d.targetY - d.y;
          const dist = Math.hypot(dx, dy);
          d.facing = dx >= 0 ? 1 : -1;
          if (dist < 10) {
            d.stage = 'blowing';
            d.blowTimer = 0;
            d.facing = 1;
          } else {
            const stepSpeed = Math.min(2.6, Math.max(1.15, dist * 0.022));
            d.x += (dx / dist) * stepSpeed;
            d.y += (dy / dist) * stepSpeed;
          }
        } else if (d.stage === 'blowing') {
          d.blowTimer += 1;
          d.facing = 1;
          if (d.blowTimer === 1) {
            playDragonBreath();
          }
          if (d.blowTimer % 2 === 0 && d.blowTimer < 46) {
            for (let k = 0; k < 3; k++) {
              particles.push({
                x: d.x + 68,
                y: d.y - 2 + (Math.random() - 0.5) * 10,
                vx: 3.5 + Math.random() * 2.4,
                vy: (Math.random() - 0.5) * 1.2,
                size: 4.5 + Math.random() * 4.5,
                angle: Math.random() * Math.PI * 2,
                spin: 0.09,
                color: k === 0 ? '#FDE047' : k === 1 ? '#FB923C' : '#BAE6FD',
                life: 0.85,
                decay: 0.032,
                kind: 'petal',
              });
            }
          }
          if (d.blowTimer === 36 && typeof d.onBlow === 'function') {
            d.onBlow();
          }
          if (d.blowTimer > 64) {
            d.stage = 'vanishing';
            d.alpha = 1;
          }
        } else if (d.stage === 'vanishing') {
          d.alpha = Math.max(0, (d.alpha ?? 1) - 0.022);
          d.x += 2.2;
          d.y -= 1.3;
          if (Math.random() < 0.45) {
            particles.push({
              x: d.x + (Math.random() - 0.5) * 30,
              y: d.y + (Math.random() - 0.5) * 20,
              vx: (Math.random() - 0.5) * 0.8,
              vy: -0.6 + Math.random() * 0.4,
              size: 3 + Math.random() * 3,
              angle: 0,
              spin: 0.05,
              color: '#FDE047',
              life: 0.8,
              decay: 0.03,
              kind: 'petal',
            });
          }
          if (d.alpha <= 0) {
            dragonState = null;
          }
        }

        if (dragonState) {
          const flap = Math.sin(d.wingPhase);
          const flapLag = Math.sin(d.wingPhase - 0.65);
          const bob = Math.sin(d.hoverPhase) * 4.5;
          ctx.save();
          ctx.globalAlpha = d.alpha ?? 1;
          ctx.translate(d.x, d.y + bob);
          ctx.scale(d.facing || 1, 1);

          // Elevated 3D shadow above the screen
          ctx.shadowColor = 'rgba(20, 12, 6, 0.36)';
          ctx.shadowBlur = 22;
          ctx.shadowOffsetX = 12 * (d.facing || 1);
          ctx.shadowOffsetY = 22;

          // Back multi-fingered scalloped wing
          {
            const ex = -2 + flap * 7;
            const ey = -34 - flap * 20;
            const tx = -36 + flapLag * 14;
            const ty = -68 - flapLag * 26;
            const f1x = -46 + flapLag * 10;
            const f1y = -46 - flapLag * 14;
            const f2x = -42 + flapLag * 6;
            const f2y = -28 - flapLag * 6;
            ctx.fillStyle = '#7F1D1D';
            ctx.beginPath();
            ctx.moveTo(8, -4);
            ctx.quadraticCurveTo(10, -24, ex, ey);
            ctx.lineTo(tx, ty);
            ctx.quadraticCurveTo(-36, -54, f1x, f1y);
            ctx.quadraticCurveTo(-38, -36, f2x, f2y);
            ctx.quadraticCurveTo(-24, -18, -14, -4);
            ctx.closePath();
            ctx.fill();
          }

          // Sinuous spiked tail with diamond spade tip
          const tailWag1 = Math.sin(d.hoverPhase * 1.4) * 11;
          const tailWag2 = Math.cos(d.hoverPhase * 1.4) * 14;
          ctx.strokeStyle = '#991B1B';
          ctx.lineWidth = 8;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(-22, 2);
          ctx.bezierCurveTo(-42, tailWag1, -58, -tailWag2 * 0.6, -80, tailWag2 * 0.4);
          ctx.stroke();

          ctx.fillStyle = '#F59E0B';
          ctx.beginPath();
          ctx.moveTo(-80, tailWag2 * 0.4);
          ctx.lineTo(-93, tailWag2 * 0.4 - 7);
          ctx.lineTo(-86, tailWag2 * 0.4);
          ctx.lineTo(-93, tailWag2 * 0.4 + 7);
          ctx.closePath();
          ctx.fill();

          // Tucked flying claws under belly
          ctx.strokeStyle = '#7F1D1D';
          ctx.lineWidth = 3.2;
          [10, -14].forEach((lx) => {
            ctx.beginPath();
            ctx.moveTo(lx, 10);
            ctx.lineTo(lx - 6, 18);
            ctx.lineTo(lx - 2, 20);
            ctx.stroke();
          });

          // 3D scaled torso with warm golden underbelly
          const dBodyGrad = ctx.createLinearGradient(0, -16, 0, 16);
          dBodyGrad.addColorStop(0, '#F59E0B');
          dBodyGrad.addColorStop(0.32, '#DC2626');
          dBodyGrad.addColorStop(0.74, '#991B1B');
          dBodyGrad.addColorStop(1, '#FDE68A');
          ctx.fillStyle = dBodyGrad;
          ctx.beginPath();
          ctx.ellipse(-2, 1, 29, 13.5, 0, 0, Math.PI * 2);
          ctx.fill();

          // Curved golden belly-plate ribs
          ctx.strokeStyle = 'rgba(254, 243, 199, 0.45)';
          ctx.lineWidth = 1.2;
          [-14, -6, 2, 10].forEach((bx) => {
            ctx.beginPath();
            ctx.arc(bx, 6, 7, 0.2, Math.PI - 0.2);
            ctx.stroke();
          });

          // Dorsal spines along back & neck
          ctx.fillStyle = '#FBBF24';
          [-20, -12, -4, 4, 12, 22].forEach((sx) => {
            ctx.beginPath();
            ctx.moveTo(sx - 3, -10);
            ctx.lineTo(sx, -18);
            ctx.lineTo(sx + 4, -10);
            ctx.closePath();
            ctx.fill();
          });

          // S-curved muscular neck connecting chest to head
          ctx.strokeStyle = '#B91C1C';
          ctx.lineWidth = 13;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(16, 0);
          ctx.bezierCurveTo(24, -10, 30, -12, 38, -8);
          ctx.stroke();

          ctx.shadowColor = 'transparent';

          // Sculpted dragon head & upper snout
          ctx.fillStyle = '#DC2626';
          ctx.beginPath();
          ctx.moveTo(32, -14);
          ctx.quadraticCurveTo(48, -14, 64, -5);
          ctx.lineTo(61, 0);
          ctx.lineTo(32, 0);
          ctx.closePath();
          ctx.fill();

          // Articulated lower jaw (opens wide when blowing)
          const jawDrop = d.stage === 'blowing' ? 7 : 1;
          ctx.fillStyle = '#991B1B';
          ctx.beginPath();
          ctx.moveTo(33, 0);
          ctx.lineTo(59, 0 + jawDrop);
          ctx.lineTo(54, 5 + jawDrop);
          ctx.lineTo(33, 5);
          ctx.closePath();
          ctx.fill();

          // Swept-back golden horns & ear-fin
          ctx.fillStyle = '#FBBF24';
          ctx.beginPath();
          ctx.moveTo(36, -12);
          ctx.lineTo(14, -27);
          ctx.lineTo(28, -9);
          ctx.closePath();
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(32, -6);
          ctx.lineTo(18, -13);
          ctx.lineTo(29, -3);
          ctx.closePath();
          ctx.fill();

          // Nostril & glowing amber eye
          ctx.fillStyle = '#450A0A';
          ctx.beginPath();
          ctx.arc(58, -5.5, 1.1, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#FEF08A';
          ctx.beginPath();
          ctx.ellipse(43, -7.5, 3.6, 2.3, -0.1, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#111827';
          ctx.beginPath();
          ctx.ellipse(43.7, -7.5, 1.0, 2.0, 0, 0, Math.PI * 2);
          ctx.fill();

          // Front multi-fingered scalloped wing
          {
            const ex = -1 + flap * 9;
            const ey = 28 + flap * 20;
            const tx = -34 + flapLag * 16;
            const ty = 64 + flapLag * 28;
            const f1x = -44 + flapLag * 11;
            const f1y = 44 + flapLag * 16;
            const f2x = -40 + flapLag * 6;
            const f2y = 26 + flapLag * 8;
            const wingGrad = ctx.createLinearGradient(4, 4, tx, ty);
            wingGrad.addColorStop(0, '#DC2626');
            wingGrad.addColorStop(0.65, '#B91C1C');
            wingGrad.addColorStop(1, '#F59E0B');

            ctx.fillStyle = wingGrad;
            ctx.beginPath();
            ctx.moveTo(10, 4);
            ctx.quadraticCurveTo(12, 20, ex, ey);
            ctx.lineTo(tx, ty);
            ctx.quadraticCurveTo(-34, 52, f1x, f1y);
            ctx.quadraticCurveTo(-36, 34, f2x, f2y);
            ctx.quadraticCurveTo(-22, 16, -12, 4);
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = '#7F1D1D';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(8, 4);
            ctx.lineTo(ex, ey);
            ctx.lineTo(tx, ty);
            ctx.moveTo(ex, ey);
            ctx.lineTo(f1x, f1y);
            ctx.moveTo(ex, ey);
            ctx.lineTo(f2x, f2y);
            ctx.stroke();
          }

          ctx.restore();
        }
      }

      if (
        particles.length > 0 ||
        snakeState ||
        spidersState.length > 0 ||
        lizardsState.length > 0 ||
        dragonState
      ) {
        animId = requestAnimationFrame(tick);
      } else {
        animId = null;
      }
    }
    animId = requestAnimationFrame(tick);
  }

  // Gentle welcome petals on every page
  spawnPetals(12);

  // Cute sparkle on interactive button clicks
  document.addEventListener('click', (e) => {
    const target = e.target.closest('button, .btn');
    if (target) {
      spawnClickSparkles(e.clientX, e.clientY);
    }
  });

  // --- Page 1: Home / Welcome ---
  const showerBtn = document.getElementById('sunflowerShowerBtn');
  if (showerBtn) {
    showerBtn.addEventListener('click', () => {
      playSparkleChime();
      spawnPetals(32);
    });
  }

  // --- Page 2: Nicknames Secret Notes ---
  document.querySelectorAll('.card-secret-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-secret');
      const note = document.getElementById(targetId);
      if (!note) return;
      const isHidden = note.hidden;
      note.hidden = !isHidden;
      btn.textContent = isHidden ? 'Hide Little Note' : 'Peek Little Note';
      if (isHidden) playSparkleChime();
    });
  });

  // --- Page 3: Sunflower Wish Garden ---
  const gardenEl = document.getElementById('sunflowerGarden');
  if (gardenEl) {
    const wishes = [
      {
        title: 'Sunflower Wish #1',
        text: 'May your year be as bright, sunny, and radiant as a whole field of sunflowers.',
        photo: 'assets/sunflower.jpg',
        alt: 'Anamta standing in a bright sunflower field',
      },
      {
        title: 'Sunflower Wish #2 (Ms. Hitler Edition)',
        text: 'May nobody test Ms. Hitler’s patience this year — and may your coffee always be perfect.',
        photo: 'assets/IMG-20261227-WA0039.jpg',
        alt: 'Anamta giving a classic Ms. Hitler side-eye',
      },
      {
        title: 'Sunflower Wish #3 (Rehman Dakait Edition)',
        text: 'Walk into every room with unstoppable Rehman Dakait confidence — you own the spotlight.',
        photo: 'assets/IMG-20261227-WA0036.jpg',
        alt: 'Anamta in sunglasses with Rehman Dakait aura',
      },
      {
        title: 'Sunflower Wish #4',
        text: 'Here’s to every big dream you’re chasing. May every single one bloom effortlessly for you.',
        photo: 'assets/IMG-20261227-WA0047.jpg',
        alt: 'Anamta smiling warmly at a cozy café with coffee',
      },
      {
        title: 'Sunflower Wish #5',
        text: 'Thank you for being the most loyal, hilarious, and wonderful friend anyone could ask for.',
        photo: 'assets/IMG-20261227-WA0032.jpg',
        alt: 'Ulfat and Anamta laughing together on her birthday',
      },
      {
        title: 'Sunflower Wish #6',
        text: 'May every ordinary day bring you at least one reason to smile wide and laugh out loud.',
        photo: 'assets/IMG-20261227-WA0030.jpg',
        alt: 'Anamta smiling over her shoulder in floral print',
      },
      {
        title: 'Sunflower Wish #7',
        text: 'Above all, Anamta, may you always feel deeply loved, celebrated, and surrounded by sunshine.',
        photo: 'assets/IMG-20261227-WA0078.jpg',
        alt: 'Anamta glowing in golden-hour light',
      },
    ];

    const bloomCounter = document.getElementById('bloomCounter');
    const wishPhoto = document.getElementById('wishPhoto');
    const wishTitle = document.getElementById('wishTitle');
    const wishText = document.getElementById('wishText');
    const bloomAllBtn = document.getElementById('bloomAllBtn');
    const bonusBox = document.getElementById('bonusSunflowerBox');
    const claimVoucherBtn = document.getElementById('claimVoucherBtn');
    const voucherStamp = document.getElementById('voucherStamp');
    const bloomed = new Set();

    const applyClaimedState = () => {
      if (voucherStamp) voucherStamp.hidden = false;
      if (claimVoucherBtn) {
        claimVoucherBtn.textContent = 'Voucher Claimed ♡';
        claimVoucherBtn.disabled = true;
      }
    };

    if (localStorage.getItem('anamta_voucher_claimed') === 'true') {
      applyClaimedState();
    }

    if (claimVoucherBtn) {
      claimVoucherBtn.addEventListener('click', () => {
        localStorage.setItem('anamta_voucher_claimed', 'true');
        applyClaimedState();
        playFanfare();
        spawnCelebration(60, true);
        spawnSunflowerBloom(18);
      });
    }

    const flowerSVG = `
      <svg class="sunflower-icon" viewBox="0 0 64 64" aria-hidden="true">
        <g fill="#FBBF24">
          <ellipse cx="32" cy="11" rx="5" ry="10" />
          <ellipse cx="32" cy="53" rx="5" ry="10" />
          <ellipse cx="11" cy="32" rx="10" ry="5" />
          <ellipse cx="53" cy="32" rx="10" ry="5" />
          <ellipse cx="17" cy="17" rx="5" ry="10" transform="rotate(-45 17 17)" />
          <ellipse cx="47" cy="47" rx="5" ry="10" transform="rotate(-45 47 47)" />
          <ellipse cx="47" cy="17" rx="5" ry="10" transform="rotate(45 47 17)" />
          <ellipse cx="17" cy="47" rx="5" ry="10" transform="rotate(45 17 47)" />
        </g>
        <g fill="#FDE047">
          <ellipse cx="32" cy="13" rx="3.5" ry="8" transform="rotate(22.5 32 32)" />
          <ellipse cx="32" cy="13" rx="3.5" ry="8" transform="rotate(67.5 32 32)" />
          <ellipse cx="32" cy="13" rx="3.5" ry="8" transform="rotate(112.5 32 32)" />
          <ellipse cx="32" cy="13" rx="3.5" ry="8" transform="rotate(157.5 32 32)" />
          <ellipse cx="32" cy="13" rx="3.5" ry="8" transform="rotate(202.5 32 32)" />
          <ellipse cx="32" cy="13" rx="3.5" ry="8" transform="rotate(247.5 32 32)" />
          <ellipse cx="32" cy="13" rx="3.5" ry="8" transform="rotate(292.5 32 32)" />
          <ellipse cx="32" cy="13" rx="3.5" ry="8" transform="rotate(337.5 32 32)" />
        </g>
        <circle cx="32" cy="32" r="12" fill="#5C3A21" />
        <circle cx="28" cy="30" r="1.6" fill="#FFFDF6" />
        <circle cx="36" cy="30" r="1.6" fill="#FFFDF6" />
        <path d="M29 35 Q32 38 35 35" stroke="#FFFDF6" stroke-width="1.6" fill="none" stroke-linecap="round" />
      </svg>
    `;

    const refreshStatus = () => {
      if (bloomCounter) bloomCounter.textContent = `${bloomed.size} of ${wishes.length} bloomed`;
      if (bloomed.size === wishes.length && bonusBox && bonusBox.hidden) {
        bonusBox.hidden = false;
        playFanfare();
        spawnCelebration(55, true);
      }
    };

    wishes.forEach((wish, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = `sunflower-${i + 1}`;
      btn.className = 'sunflower-tile';
      btn.setAttribute('aria-label', `Bloom sunflower ${i + 1}`);
      btn.innerHTML = `${flowerSVG}<span class="tile-label">Flower ${i + 1}</span>`;

      btn.addEventListener('click', () => {
        document.querySelectorAll('.sunflower-tile').forEach((t) => t.classList.remove('is-active'));
        btn.classList.add('is-bloomed', 'is-active');
        bloomed.add(i);
        if (wishPhoto && wish.photo) {
          wishPhoto.src = wish.photo.replace('assets/', 'assets/thumbs/');
          wishPhoto.alt = wish.alt || wish.title;
          wishPhoto.hidden = false;
        }
        if (wishTitle) wishTitle.textContent = wish.title;
        if (wishText) wishText.textContent = wish.text;
        playBloomNote(i);
        refreshStatus();
      });

      gardenEl.appendChild(btn);
    });

    if (bloomAllBtn) {
      bloomAllBtn.addEventListener('click', () => {
        document.querySelectorAll('.sunflower-tile').forEach((t, i) => {
          t.classList.add('is-bloomed');
          bloomed.add(i);
        });
        const lastWish = wishes[wishes.length - 1];
        if (wishPhoto && lastWish.photo) {
          wishPhoto.src = lastWish.photo.replace('assets/', 'assets/thumbs/');
          wishPhoto.alt = lastWish.alt || lastWish.title;
          wishPhoto.hidden = false;
        }
        if (wishTitle) wishTitle.textContent = lastWish.title;
        if (wishText) wishText.textContent = lastWish.text;
        refreshStatus();
      });
    }
  }

  // --- Page 4: Birthday Cake ---
  const cakeImg = document.getElementById('cakeImg');
  const candleFlame = document.getElementById('candleFlame');
  const candleSmoke = document.getElementById('candleSmoke');
  const blowBtn = document.getElementById('blowCandleBtn');
  const relightBtn = document.getElementById('relightCandleBtn');
  const cakeStatus = document.getElementById('cakeStatusText');

  if (cakeImg && blowBtn && relightBtn && candleFlame && candleSmoke && cakeStatus) {
    const LIT_SRC = 'assets/sunflower-cake.jpg';
    const UNLIT_SRC = 'assets/sunflower-cake-unlit.jpg';
    const preloader = new Image();
    preloader.src = UNLIT_SRC;
    const easterDragonBtn = document.getElementById('easterDragonBtn');
    const cakeCard = document.getElementById('cakeCard');
    const cakeVideoWrap = document.getElementById('cakeVideoWrap');
    const cakeVideo = document.getElementById('cakeVideo');

    function extinguishCandle() {
      candleFlame.classList.remove('is-lit');
      cakeImg.src = UNLIT_SRC;
      candleSmoke.classList.remove('is-puffing');
      void candleSmoke.offsetWidth;
      candleSmoke.classList.add('is-puffing');

      cakeStatus.textContent =
        'Yay! Wish made! Happy Birthday, Anamta — may every single wish come true!';
      blowBtn.hidden = true;
      relightBtn.hidden = false;

      // Stop chime on candle blow and play the birthday video with audio
      if (cakeVideoWrap && cakeVideo) {
        cakeVideoWrap.hidden = false;
        if (cakeCard) cakeCard.classList.add('has-video');
        cakeVideo.muted = false;
        cakeVideo.currentTime = 0;
        cakeVideo.play().catch(() => {});
      }

      spawnCelebration(75, true);
    }

    function summonDragonToBlowCandle() {
      if (dragonState && (dragonState.stage === 'approaching' || dragonState.stage === 'blowing')) {
        return;
      }
      if (!candleFlame.classList.contains('is-lit')) {
        cakeImg.src = LIT_SRC;
        candleFlame.classList.add('is-lit');
        candleSmoke.classList.remove('is-puffing');
        relightBtn.hidden = true;
        blowBtn.hidden = false;
      }

      cakeStatus.textContent = 'Here comes your birthday dragon to blow out the candle... 🐉';
      playDragonRoar();
      const flameRect = candleFlame.getBoundingClientRect();
      dragonState = {
        x: -130,
        y: Math.max(100, flameRect.top - 50),
        targetX: Math.max(90, flameRect.left - 82),
        targetY: flameRect.top + 6,
        wingPhase: 0,
        hoverPhase: 0,
        facing: 1,
        stage: 'approaching',
        blowTimer: 0,
        onBlow: extinguishCandle,
      };
      startLoop();
    }

    blowBtn.addEventListener('click', summonDragonToBlowCandle);
    if (easterDragonBtn) {
      easterDragonBtn.addEventListener('click', summonDragonToBlowCandle);
    }

    relightBtn.addEventListener('click', () => {
      cakeImg.src = LIT_SRC;
      candleFlame.classList.add('is-lit');
      candleSmoke.classList.remove('is-puffing');
      if (cakeVideoWrap && cakeVideo) {
        cakeVideo.pause();
        cakeVideoWrap.hidden = true;
        if (cakeCard) cakeCard.classList.remove('has-video');
      }
      cakeStatus.textContent =
        'Candle relit! Go ahead and make another wish, Rehman Dakait.';
      relightBtn.hidden = true;
      blowBtn.hidden = false;
      playTone(659.25, 0.22, 0, 'sine', 0.05);
    });
  }

  // --- Page 5: Letter from Ulfat (Sunflower Wax-Seal Envelope + Hug) ---
  const envelopeWrap = document.getElementById('envelopeWrap');
  const waxSealBtn = document.getElementById('waxSealBtn');
  const letterSheet = document.getElementById('letterSheet');

  if (envelopeWrap && waxSealBtn && letterSheet) {
    waxSealBtn.addEventListener('click', () => {
      const card = envelopeWrap.querySelector('.envelope-card');
      if (card) card.classList.add('is-opening');
      playSparkleChime();
      spawnCelebration(38, true);
      setTimeout(() => {
        envelopeWrap.hidden = true;
        letterSheet.hidden = false;
        letterSheet.classList.add('is-unfolding');
      }, 320);
    });
  }

  const sendHugBtn = document.getElementById('sendHugBtn');
  const hugStatus = document.getElementById('hugStatus');
  if (sendHugBtn && hugStatus) {
    sendHugBtn.addEventListener('click', () => {
      hugStatus.hidden = false;
      sendHugBtn.textContent = 'Hug Sent to Ulfat!';
      sendHugBtn.disabled = true;
      playFanfare();
      spawnCelebration(60, true);
      spawnPetals(24);
    });
  }

  // --- Page 6: Polaroid Memories Scrapbook & Lightbox ---
  const galleryEl = document.getElementById('polaroidGallery');
  const stripEl = document.getElementById('polaroidStrip');
  if (galleryEl) {
    const memories = [
      {
        src: 'assets/sunflower.jpg',
        caption: 'Our sunflower queen in her element 🌻',
        pos: 'center 62%',
      },
      {
        src: 'assets/IMG-20261227-WA0000.jpg',
        caption: 'Birthday glow with white roses & fairy lights ♡',
        pos: 'center 15%',
      },
      {
        src: 'assets/IMG-20261227-WA0014.jpg',
        caption: 'Pure Rehman Dakait aura by the vintage Benz 🕶️',
      },
      {
        src: 'assets/IMG-20261227-WA0024.jpg',
        caption: 'The sweetest golden-hour smile ✨',
      },
      {
        src: 'assets/IMG-20261227-WA0002.jpg',
        caption: 'Ms. Hitler holding court on the giant tree roots 👑',
      },
      {
        src: 'assets/IMG-20261227-WA0032.jpg',
        caption: 'Best birthday laughs',
      },
      {
        src: 'assets/IMG-20261227-WA0036.jpg',
        caption: 'Too cool for the camera 🕶️',
      },
      {
        src: 'assets/IMG-20261227-WA0047.jpg',
        caption: 'Cozy café dates & warm lattes ☕',
      },
      {
        src: 'assets/IMG-20261227-WA0030.jpg',
        caption: 'Over-the-shoulder smile & floral magic 🌸',
      },
      {
        src: 'assets/IMG-20261227-WA0011.jpg',
        caption: 'Dipping feet in the waterfall & laughing freely 🌊',
      },
      {
        src: 'assets/IMG-20261227-WA0005.jpg',
        caption: 'Effortless main character energy ✨',
      },
      {
        src: 'assets/IMG-20261227-WA0027.jpg',
        caption: 'Dinner table daydreams & pretty earrings 💫',
      },
      {
        src: 'assets/IMG-20261227-WA0028.jpg',
        caption: 'Gorgeous look ✨',
      },
      {
        src: 'assets/IMG-20261227-WA0029.jpg',
        caption: 'Stone arches & effortless style 🏛️',
      },
      {
        src: 'assets/IMG-20261227-WA0031.jpg',
        caption: 'Festive maroon mirror check 🪞',
      },
      {
        src: 'assets/IMG-20261227-WA0033.jpg',
        caption: 'Peeking through a hand-heart just for you ♡',
      },
      {
        src: 'assets/IMG-20261227-WA0037.jpg',
        caption: 'Soft cream drape & those expressive eyes ✨',
      },
      {
        src: 'assets/IMG-20261227-WA0041.jpg',
        caption: 'Vintage monochrome menu browsing 🖤',
      },
      {
        src: 'assets/IMG-20261227-WA0042.jpg',
        caption: 'Jhumkas & the softest smile 💫',
      },
      {
        src: 'assets/IMG-20261227-WA0054.jpg',
        caption: 'Celebrating our favorite human together 💐',
      },
      {
        src: 'assets/IMG-20261227-WA0077.jpg',
        caption: 'Wrapped in coral & looking dreamy 🌸',
      },
      {
        src: 'assets/IMG-20261227-WA0078.jpg',
        caption: 'Golden film-frame saree glow 🎞️',
      },
      {
        src: 'assets/IMG-20261227-WA0003.jpg',
        caption: 'Crossing misty tea-hill bridges like a dream 🌿',
      },
      {
        src: 'assets/IMG-20261227-WA0004.jpg',
        caption: 'Quiet lake breeze & mountain horizons ☁️',
      },
      {
        src: 'assets/IMG-20261227-WA0006.jpg',
        caption: 'Peaceful waterfall moments in nature 🍃',
      },
      {
        src: 'assets/IMG-20261227-WA0001.jpg',
        caption: 'Unwrapping gifts & celebrating Anamta 🎁',
      },
      {
        src: 'assets/IMG-20261227-WA0035.jpg',
        caption: 'Cozy brown cardigan mirror snap 🤎',
      },
      {
        src: 'assets/IMG-20261227-WA0038.jpg',
        caption: 'Candid motion blur getting ready 🪞',
      },
      {
        src: 'assets/IMG-20261227-WA0039.jpg',
        caption: 'Certified Ms. Hitler side-eye moment 👀',
      },
      {
        src: 'assets/IMG-20261227-WA0040.jpg',
        caption: 'Mid-storyteller hand gestures ☝️',
      },
    ];

    const overlay = document.getElementById('lightboxOverlay');
    const lbImg = document.getElementById('lightboxImg');
    const lbCaption = document.getElementById('lightboxCaption');
    const lbClose = document.getElementById('lightboxClose');
    const lbPrev = document.getElementById('lightboxPrev');
    const lbNext = document.getElementById('lightboxNext');
    const lbLike = document.getElementById('lightboxLike');
    const playSlideshowBtn = document.getElementById('playSlideshowBtn');
    const shuffleBtn = document.getElementById('shuffleMemoriesBtn');

    let currentIdx = 0;
    let slideTimer = null;

    function openLightbox(idx) {
      currentIdx = (idx + memories.length) % memories.length;
      const item = memories[currentIdx];
      if (lbImg) {
        lbImg.src = item.src;
        lbImg.alt = item.caption;
      }
      if (lbCaption) lbCaption.textContent = item.caption;
      if (overlay) overlay.hidden = false;
      playBloomNote(currentIdx);

      // Preload next & previous full-res photos for instant navigation
      [-1, 1].forEach((offset) => {
        const neighbor = memories[(currentIdx + offset + memories.length) % memories.length];
        const pre = new Image();
        pre.src = neighbor.src;
      });
    }

    function closeLightbox() {
      if (overlay) overlay.hidden = true;
      if (slideTimer) {
        clearInterval(slideTimer);
        slideTimer = null;
      }
      if (playSlideshowBtn) playSlideshowBtn.textContent = 'Play Memory Slideshow ✨';
    }

    const innerRingCount = 8;
    const outerRingCount = 14;
    const sunflowerTotal = 1 + innerRingCount + outerRingCount; // 23 in double-ring sunflower

    memories.forEach((item, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.id = `memory-${idx + 1}`;
      const posStyle = item.pos ? `style="object-position: ${item.pos};"` : '';

      const thumbSrc = item.src.replace('assets/', 'assets/thumbs/');

      if (idx < sunflowerTotal) {
        card.className = 'memory-polaroid';
        card.style.animationDelay = `${idx * 55}ms`;

        if (idx === 0) {
          card.classList.add('is-sunflower-center');
        } else if (idx <= innerRingCount) {
          const petalIndex = idx - 1;
          const angleRad = ((petalIndex * (360 / innerRingCount)) - 90) * (Math.PI / 180);
          const radius = 195;
          const tx = Math.round(Math.cos(angleRad) * radius);
          const ty = Math.round(Math.sin(angleRad) * radius);
          const rot = ((petalIndex % 2 === 0 ? -1 : 1) * (3 + (petalIndex % 4)));
          card.style.setProperty('--tx', `${tx}px`);
          card.style.setProperty('--ty', `${ty}px`);
          card.style.setProperty('--rot', `${rot}deg`);
        } else {
          card.classList.add('is-outer-petal');
          const petalIndex = idx - 1 - innerRingCount;
          const angleRad = ((petalIndex * (360 / outerRingCount)) - 90 + (180 / outerRingCount)) * (Math.PI / 180);
          const radius = 355;
          const tx = Math.round(Math.cos(angleRad) * radius);
          const ty = Math.round(Math.sin(angleRad) * radius);
          const rot = ((petalIndex % 2 === 0 ? 1 : -1) * (2 + (petalIndex % 5)));
          card.style.setProperty('--tx', `${tx}px`);
          card.style.setProperty('--ty', `${ty}px`);
          card.style.setProperty('--rot', `${rot}deg`);
        }

        card.innerHTML = `
          <span class="memory-tape" aria-hidden="true"></span>
          <div class="memory-img-box">
            <img src="${thumbSrc}" alt="${item.caption}" decoding="async" ${posStyle} />
          </div>
          <p class="memory-caption">${item.caption}</p>
        `;
        card.addEventListener('click', () => openLightbox(idx));
        galleryEl.appendChild(card);
      } else if (stripEl) {
        const stripIdx = idx - sunflowerTotal;
        const rot = (stripIdx % 2 === 0 ? -1 : 1) * (1.5 + (stripIdx % 3));
        card.className = 'strip-polaroid';
        card.style.setProperty('--strip-rot', `${rot}deg`);
        card.innerHTML = `
          <span class="memory-tape" aria-hidden="true"></span>
          <div class="memory-img-box">
            <img src="${thumbSrc}" alt="${item.caption}" loading="lazy" decoding="async" ${posStyle} />
          </div>
          <p class="memory-caption">${item.caption}</p>
        `;
        card.addEventListener('click', () => openLightbox(idx));
        stripEl.appendChild(card);
      }
    });

    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    if (lbPrev) lbPrev.addEventListener('click', () => openLightbox(currentIdx - 1));
    if (lbNext) lbNext.addEventListener('click', () => openLightbox(currentIdx + 1));
    if (lbLike) {
      lbLike.addEventListener('click', () => {
        playSparkleChime();
        spawnCelebration(35, true);
      });
    }
    if (overlay) {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeLightbox();
      });
    }
    document.addEventListener('keydown', (e) => {
      if (!overlay || overlay.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') openLightbox(currentIdx - 1);
      if (e.key === 'ArrowRight') openLightbox(currentIdx + 1);
    });

    if (playSlideshowBtn) {
      playSlideshowBtn.addEventListener('click', () => {
        openLightbox(0);
        if (slideTimer) clearInterval(slideTimer);
        slideTimer = setInterval(() => openLightbox(currentIdx + 1), 2800);
      });
    }

    if (shuffleBtn) {
      shuffleBtn.addEventListener('click', () => {
        playSparkleChime();
        spawnPetals(32);
      });
    }

    // Easter Egg #1: Cute Snake bringing all photos one by one into the nest
    const easterSnakeBtn = document.getElementById('easterSnakeBtn');
    let isSnakeRunning = false;
    if (easterSnakeBtn) {
      easterSnakeBtn.addEventListener('click', () => {
        if (isSnakeRunning) return;
        isSnakeRunning = true;
        easterSnakeBtn.disabled = true;
        playSnakeHiss(0.8);

        const allCards = Array.from(document.querySelectorAll('.memory-polaroid, .strip-polaroid'));
        allCards.forEach((c) => {
          c.classList.remove('is-snake-placed');
          c.classList.add('is-snake-hidden');
        });

        galleryEl.scrollIntoView({ behavior: 'smooth', block: 'center' });

        setTimeout(() => {
          const startX = -40;
          const startY = window.innerHeight * 0.35;
          snakeState = {
            points: Array.from({ length: 24 }, () => ({ x: startX, y: startY })),
            targetX: startX + 80,
            targetY: startY,
            carrying: true,
            phase: 0,
          };
          startLoop();

          let step = 0;
          const placeNext = () => {
            if (step >= allCards.length) {
              snakeState.carrying = false;
              snakeState.resting = true;
              snakeState.restAngle = 0;
              playFanfare();
              spawnCelebration(55, true);
              isSnakeRunning = false;
              easterSnakeBtn.disabled = false;
              return;
            }

            const card = allCards[step];
            if (step === sunflowerTotal && stripEl) {
              stripEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
            const rect = card.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;

            snakeState.targetX = cx;
            snakeState.targetY = cy;
            snakeState.carrying = true;

            setTimeout(() => {
              card.classList.remove('is-snake-hidden');
              card.classList.add('is-snake-placed');
              spawnClickSparkles(cx, cy);
              playBloomNote(step);
              step += 1;
              setTimeout(placeNext, 200);
            }, 220);
          };

          placeNext();
        }, 420);
      });
    }

    // Automatically trigger sunflower bloom when opening the Memories page
    spawnSunflowerBloom(24);

    // Easter Egg #2: Sunflower button triggering a full bloom of sunflowers
    const easterBloomBtn = document.getElementById('easterBloomBtn');
    if (easterBloomBtn) {
      easterBloomBtn.addEventListener('click', () => {
        galleryEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const petals = Array.from(galleryEl.querySelectorAll('.memory-polaroid'));
        petals.forEach((p, idx) => {
          p.classList.remove('is-snake-hidden', 'is-snake-placed');
          p.style.animation = 'none';
          void p.offsetWidth;
          p.style.animation = '';
          p.style.animationDelay = `${idx * 45}ms`;
        });
        playFanfare();
        spawnSunflowerBloom(30);
        spawnPetals(24);
      });
    }

    // Easter Egg #3: Multiple species & colors of spiders (never stops other effects)
    const easterSpiderBtn = document.getElementById('easterSpiderBtn');
    if (easterSpiderBtn) {
      easterSpiderBtn.addEventListener('click', () => {
        playSpiderScuttle();
        spawnSpiders(14);
      });
    }

    // Easter Egg #4: Multiple species & colors of lizards (never stops other effects)
    const easterLizardBtn = document.getElementById('easterLizardBtn');
    if (easterLizardBtn) {
      easterLizardBtn.addEventListener('click', () => {
        playLizardChirp();
        spawnLizards(10);
      });
    }
  }

  // --- Global Pocket Bee Compliment Buddy ---
  const beeCompliments = [
    'Certified main character energy today! ✨',
    'Ms. Hitler deserves iced coffee and zero nonsense ☕',
    '10/10 smile — brighter than a sunflower field 🌻',
    'Rehman Dakait walked in & owned the room 🕶️',
    'Reminder: you are Ulfat’s favorite human ♡',
    'Strict on the outside, total sweetheart inside 💛',
    'May today bring you fresh yellow sunflowers! 🌻',
    'Nobody pulls off effortless style like you do ✨',
  ];

  const beeWrap = document.createElement('div');
  beeWrap.className = 'pocket-bee-wrap';
  beeWrap.innerHTML = `
    <div id="beeSpeechBubble" class="bee-bubble" hidden></div>
    <button id="pocketBeeBtn" class="pocket-bee-btn" type="button" aria-label="Tap the cute bee for a birthday compliment" title="Tap me!">
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <ellipse cx="16" cy="13" rx="6" ry="4" fill="#E0F2FE" stroke="#432818" stroke-width="1.5" transform="rotate(-20 16 13)" />
        <ellipse cx="24" cy="13" rx="6" ry="4" fill="#E0F2FE" stroke="#432818" stroke-width="1.5" transform="rotate(20 24 13)" />
        <ellipse cx="20" cy="23" rx="9" ry="7" fill="#FBBF24" stroke="#432818" stroke-width="1.8" />
        <path d="M17 16.5 V29.5 M23 16.5 V29.5" stroke="#432818" stroke-width="2" />
        <circle cx="25.5" cy="21.5" r="1.3" fill="#432818" />
      </svg>
    </button>
  `;
  document.body.appendChild(beeWrap);

  const pocketBeeBtn = document.getElementById('pocketBeeBtn');
  const beeBubble = document.getElementById('beeSpeechBubble');
  let lastBeeIdx = -1;
  let beeHideTimer = null;

  if (pocketBeeBtn && beeBubble) {
    pocketBeeBtn.addEventListener('click', () => {
      let idx = Math.floor(Math.random() * beeCompliments.length);
      if (idx === lastBeeIdx) idx = (idx + 1) % beeCompliments.length;
      lastBeeIdx = idx;

      beeBubble.textContent = beeCompliments[idx];
      beeBubble.hidden = false;
      playTone(880, 0.14, 0, 'sine', 0.045);
      playTone(1046.5, 0.18, 0.07, 'sine', 0.045);

      if (beeHideTimer) clearTimeout(beeHideTimer);
      beeHideTimer = setTimeout(() => {
        beeBubble.hidden = true;
      }, 4200);
    });
  }

  // --- Flying Flower Bouquet Experience (Sunflower, Black Orchid & White Rose) ---
  const receiveBouquetBtn = document.getElementById('receiveBouquetBtn');
  if (receiveBouquetBtn) {
    let bouquetOverlay = null;
    let bouquetTimer = null;

    const createBouquetModal = () => {
      if (bouquetOverlay) return bouquetOverlay;
      bouquetOverlay = document.createElement('div');
      bouquetOverlay.className = 'bouquet-overlay';
      bouquetOverlay.setAttribute('role', 'dialog');
      bouquetOverlay.setAttribute('aria-modal', 'true');
      bouquetOverlay.setAttribute('aria-label', 'Your Birthday Bouquet');
      bouquetOverlay.innerHTML = `
        <div class="bouquet-card">
          <div id="bouquetIntro">
            <p class="bouquet-quote">
              “Last year I found out this makes you awkward — so here’s another year of doing the exact same thing!” ♡
            </p>
            <p class="bouquet-waiting">Your bouquet is flying in... 🌻</p>
          </div>
          <div id="bouquetReveal" hidden>
            <div class="bouquet-photo-wrap">
              <img
                src="assets/bouquet.webp"
                alt="A bouquet of sunflowers, black orchids, and white roses"
                class="bouquet-photo"
              />
            </div>
            <p class="bouquet-subtitle">Sunflowers, Black Orchids &amp; White Roses — hand-picked with love ♡</p>
            <div class="bouquet-actions">
              <button id="bouquetMoreBtn" class="btn btn-sun" type="button">Shower More Flowers ✨</button>
              <button id="bouquetCloseBtn" class="btn btn-soft" type="button">Keep &amp; Close ♡</button>
            </div>
          </div>
        </div>
      `;

      document.body.appendChild(bouquetOverlay);

      const closeBouquet = () => {
        if (bouquetTimer) {
          clearTimeout(bouquetTimer);
          bouquetTimer = null;
        }
        if (bouquetOverlay) bouquetOverlay.hidden = true;
      };

      bouquetOverlay.querySelector('#bouquetCloseBtn').addEventListener('click', closeBouquet);
      bouquetOverlay.querySelector('#bouquetMoreBtn').addEventListener('click', () => {
        playSparkleChime();
        spawnFlyingBouquetFlowers(36);
        spawnPetals(20);
      });
      bouquetOverlay.addEventListener('click', (e) => {
        if (e.target === bouquetOverlay) closeBouquet();
      });

      return bouquetOverlay;
    };

    receiveBouquetBtn.addEventListener('click', () => {
      if (bouquetTimer) {
        clearTimeout(bouquetTimer);
        bouquetTimer = null;
      }

      const modal = createBouquetModal();
      const introEl = modal.querySelector('#bouquetIntro');
      const revealEl = modal.querySelector('#bouquetReveal');
      if (introEl) introEl.hidden = false;
      if (revealEl) revealEl.hidden = true;
      modal.hidden = false;

      playTone(659.25, 0.22, 0, 'sine', 0.045);

      bouquetTimer = setTimeout(() => {
        if (introEl) introEl.hidden = true;
        if (revealEl) revealEl.hidden = false;
        playFanfare();
        spawnFlyingBouquetFlowers(40);
        spawnPetals(24);
        bouquetTimer = null;
      }, 8000);
    });
  }
})();
