/* ==========================================================================
   Operation Sunflower — Interactive Birthday Experience
   ========================================================================== */

(() => {
  'use strict';

  // --- Audio Synthesizer (Web Audio API, no external files required) ---
  let audioCtx = null;
  let soundEnabled = true;

  function ensureAudio() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  }

  function playTone(freq, duration = 0.25, delay = 0, type = 'sine', gainPeak = 0.08) {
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

  function playUnsealChime() {
    playTone(523.25, 0.35, 0, 'triangle', 0.07);
    playTone(659.25, 0.35, 0.09, 'triangle', 0.07);
    playTone(783.99, 0.55, 0.18, 'triangle', 0.08);
    playTone(1046.5, 0.7, 0.28, 'sine', 0.07);
  }

  function playBloomChime(index) {
    const scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 1046.5];
    playTone(scale[index % scale.length], 0.32, 0, 'sine', 0.06);
  }

  function playCelebrationFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => playTone(n, 0.45, i * 0.08, 'triangle', 0.07));
  }

  function playStampThud() {
    playTone(110, 0.16, 0, 'triangle', 0.12);
    playTone(75, 0.2, 0.02, 'sine', 0.1);
  }

  const soundToggle = document.getElementById('soundToggle');
  if (soundToggle) {
    soundToggle.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      soundToggle.setAttribute('aria-pressed', String(soundEnabled));
      soundToggle.querySelector('.sound-label').textContent = soundEnabled ? 'Chimes On' : 'Muted';
      if (soundEnabled) playTone(659.25, 0.2, 0, 'sine', 0.05);
    });
  }

  // --- Canvas Sunflower Petals & Confetti System ---
  const canvas = document.getElementById('petalCanvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const particles = [];
  let animFrameId = null;

  function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function spawnPetals(count = 28) {
    if (!canvas) return;
    const colors = ['#EAB308', '#FACC15', '#D97706', '#FDE047', '#CA8A04'];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 1.4,
        vy: 1.4 + Math.random() * 2.1,
        size: 7 + Math.random() * 8,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.07,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
        decay: 0.0022 + Math.random() * 0.0018,
        kind: 'petal',
      });
    }
    startParticleLoop();
  }

  function spawnConfettiBurst(count = 65) {
    if (!canvas) return;
    const colors = ['#EAB308', '#A8201A', '#4B5E26', '#FDE047', '#1E1914'];
    const cx = canvas.width * 0.5;
    const cy = canvas.height * 0.48;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 7;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3,
        size: 6 + Math.random() * 6,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.18,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
        decay: 0.007 + Math.random() * 0.006,
        kind: 'confetti',
      });
    }
    startParticleLoop();
  }

  function startParticleLoop() {
    if (animFrameId || !ctx) return;
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.angle += p.spin;
        if (p.kind === 'confetti') {
          p.vy += 0.14;
          p.vx *= 0.99;
        } else {
          p.vx += Math.sin(p.y * 0.02) * 0.03;
        }
        p.life -= p.decay;

        if (p.life <= 0 || p.y > canvas.height + 40) {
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
          ctx.ellipse(0, 0, p.size, p.size * 0.48, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
        }
        ctx.restore();
      }

      if (particles.length > 0) {
        animFrameId = requestAnimationFrame(tick);
      } else {
        animFrameId = null;
      }
    }
    animFrameId = requestAnimationFrame(tick);
  }

  // --- Act 1: Dossier Gate ---
  const dossierGate = document.getElementById('dossierGate');
  const mainContent = document.getElementById('mainContent');
  const unsealBtn = document.getElementById('unsealBtn');

  if (unsealBtn && dossierGate && mainContent) {
    unsealBtn.addEventListener('click', () => {
      dossierGate.classList.add('is-unsealed');
      mainContent.classList.remove('is-locked');
      playUnsealChime();
      spawnPetals(36);
    });
  }

  // --- Act 2: Alias Dossier Tabs ---
  const tabs = document.querySelectorAll('.dossier-tab');
  const panels = document.querySelectorAll('.dossier-panel');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetId = tab.getAttribute('data-target');
      tabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      panels.forEach((p) => {
        p.classList.remove('is-active');
        p.hidden = true;
      });

      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      const targetPanel = document.getElementById(targetId);
      if (targetPanel) {
        targetPanel.hidden = false;
        targetPanel.classList.add('is-active');
      }
      playTone(587.33, 0.16, 0, 'sine', 0.04);
    });
  });

  // --- Act 3: Interactive 7-Sunflower Wish Garden ---
  const wishes = [
    {
      tag: 'WISH 01 // SUNFLOWER ENERGY',
      text: 'May your year be as bright, bold, and effortlessly radiant as a field of sunflowers at golden hour.',
    },
    {
      tag: 'WISH 02 // MS. HITLER PROTOCOL',
      text: 'May nobody dare test Ms. Hitler’s patience this year — and may your coffee always be the exact right temperature.',
    },
    {
      tag: 'WISH 03 // REHMAN DAKAIT AURA',
      text: 'Walk into every room this year with pure unstoppable confidence. Rehman Dakait doesn’t ask for the spotlight — she owns it.',
    },
    {
      tag: 'WISH 04 // UNSTOPPABLE WINS',
      text: 'Here’s to every goal you’ve been quietly plotting. May you conquer every single one with style and zero stress.',
    },
    {
      tag: 'WISH 05 // LOYALTY & LAUGHTER',
      text: 'Thank you for being the kind of friend who keeps everyone grounded, protected, and laughing until their ribs hurt.',
    },
    {
      tag: 'WISH 06 // MAIN CHARACTER MOMENTS',
      text: 'May every trip, every celebration, and every ordinary Tuesday feel like a scene worth replaying.',
    },
    {
      tag: 'WISH 07 // PURE HAPPINESS',
      text: 'Above all, Anamta, may you always be surrounded by warmth, genuine love, and fresh sunflowers.',
    },
  ];

  const gardenEl = document.getElementById('sunflowerGarden');
  const bloomCounter = document.getElementById('bloomCounter');
  const wishDisplay = document.getElementById('wishDisplay');
  const wishText = document.getElementById('wishText');
  const bloomAllBtn = document.getElementById('bloomAllBtn');
  const secretFinale = document.getElementById('secretFinale');

  const bloomedSet = new Set();

  function createSunflowerSVG() {
    return `
      <svg class="flower-svg" viewBox="0 0 64 64" aria-hidden="true">
        <g fill="#EAB308">
          <ellipse cx="32" cy="11" rx="5" ry="10" />
          <ellipse cx="32" cy="53" rx="5" ry="10" />
          <ellipse cx="11" cy="32" rx="10" ry="5" />
          <ellipse cx="53" cy="32" rx="10" ry="5" />
          <ellipse cx="17" cy="17" rx="5" ry="10" transform="rotate(-45 17 17)" />
          <ellipse cx="47" cy="47" rx="5" ry="10" transform="rotate(-45 47 47)" />
          <ellipse cx="47" cy="17" rx="5" ry="10" transform="rotate(45 47 17)" />
          <ellipse cx="17" cy="47" rx="5" ry="10" transform="rotate(45 17 47)" />
        </g>
        <g fill="#FACC15" opacity="0.9">
          <ellipse cx="32" cy="13" rx="3.5" ry="8" transform="rotate(22.5 32 32)" />
          <ellipse cx="32" cy="13" rx="3.5" ry="8" transform="rotate(67.5 32 32)" />
          <ellipse cx="32" cy="13" rx="3.5" ry="8" transform="rotate(112.5 32 32)" />
          <ellipse cx="32" cy="13" rx="3.5" ry="8" transform="rotate(157.5 32 32)" />
          <ellipse cx="32" cy="13" rx="3.5" ry="8" transform="rotate(202.5 32 32)" />
          <ellipse cx="32" cy="13" rx="3.5" ry="8" transform="rotate(247.5 32 32)" />
          <ellipse cx="32" cy="13" rx="3.5" ry="8" transform="rotate(292.5 32 32)" />
          <ellipse cx="32" cy="13" rx="3.5" ry="8" transform="rotate(337.5 32 32)" />
        </g>
        <circle cx="32" cy="32" r="12" fill="#4A2C11" />
        <circle cx="32" cy="32" r="8.5" fill="#6B4220" />
      </svg>
    `;
  }

  function updateGardenStatus() {
    if (bloomCounter) {
      bloomCounter.textContent = `${bloomedSet.size} / ${wishes.length} SUNFLOWERS BLOOMED`;
    }
    if (bloomedSet.size === wishes.length && secretFinale && secretFinale.hidden) {
      secretFinale.hidden = false;
      playCelebrationFanfare();
      spawnPetals(24);
    }
  }

  if (gardenEl) {
    wishes.forEach((wish, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = `sunflower-${index + 1}`;
      btn.className = 'sunflower-btn';
      btn.setAttribute('aria-label', `Bloom sunflower ${index + 1}`);
      btn.innerHTML = `${createSunflowerSVG()}<span class="flower-num">NO. 0${index + 1}</span>`;

      btn.addEventListener('click', () => {
        document.querySelectorAll('.sunflower-btn').forEach((b) => b.classList.remove('is-selected'));
        btn.classList.add('is-bloomed', 'is-selected');
        bloomedSet.add(index);

        if (wishDisplay && wishText) {
          wishDisplay.querySelector('.wish-tag').textContent = wish.tag;
          wishText.textContent = wish.text;
        }
        playBloomChime(index);
        updateGardenStatus();
      });

      gardenEl.appendChild(btn);
    });
  }

  if (bloomAllBtn) {
    bloomAllBtn.addEventListener('click', () => {
      const buttons = document.querySelectorAll('.sunflower-btn');
      buttons.forEach((btn, idx) => {
        btn.classList.add('is-bloomed');
        bloomedSet.add(idx);
      });
      if (wishDisplay && wishText) {
        wishDisplay.querySelector('.wish-tag').textContent = wishes[wishes.length - 1].tag;
        wishText.textContent = wishes[wishes.length - 1].text;
      }
      updateGardenStatus();
    });
  }

  // --- Act 4: Interactive Birthday Cake Ceremony ---
  const cakeImg = document.getElementById('cakeImg');
  const candleFlame = document.getElementById('candleFlame');
  const candleSmoke = document.getElementById('candleSmoke');
  const blowCandleBtn = document.getElementById('blowCandleBtn');
  const relightCandleBtn = document.getElementById('relightCandleBtn');
  const cakeStatusText = document.getElementById('cakeStatusText');

  const LIT_CAKE_SRC = 'assets/sunflower-cake.jpg';
  const UNLIT_CAKE_SRC = 'assets/sunflower-cake-unlit.jpg';
  const preloadUnlit = new Image();
  preloadUnlit.src = UNLIT_CAKE_SRC;

  if (blowCandleBtn && relightCandleBtn && candleFlame && candleSmoke && cakeStatusText) {
    blowCandleBtn.addEventListener('click', () => {
      candleFlame.classList.remove('is-lit');
      if (cakeImg) cakeImg.src = UNLIT_CAKE_SRC;
      candleSmoke.classList.remove('is-puffing');
      void candleSmoke.offsetWidth; // trigger reflow for animation replay
      candleSmoke.classList.add('is-puffing');

      cakeStatusText.textContent =
        'Wish made! Happy Birthday, Anamta — may every sunflower wish come true!';
      blowCandleBtn.hidden = true;
      relightCandleBtn.hidden = false;

      playCelebrationFanfare();
      spawnConfettiBurst(75);
      spawnPetals(20);
    });

    relightCandleBtn.addEventListener('click', () => {
      if (cakeImg) cakeImg.src = LIT_CAKE_SRC;
      candleFlame.classList.add('is-lit');
      candleSmoke.classList.remove('is-puffing');
      cakeStatusText.textContent =
        'Candle relit! Go ahead and make another wish, Rehman Dakait.';
      relightCandleBtn.hidden = true;
      blowCandleBtn.hidden = false;
      playTone(659.25, 0.25, 0, 'sine', 0.05);
    });
  }

  // --- Act 5: Official Birthday Decree Stamp ---
  const approveDecreeBtn = document.getElementById('approveDecreeBtn');
  const decreeStampMark = document.getElementById('decreeStampMark');

  if (approveDecreeBtn && decreeStampMark) {
    approveDecreeBtn.addEventListener('click', () => {
      decreeStampMark.hidden = false;
      approveDecreeBtn.textContent = 'Officially Celebrated ✓';
      approveDecreeBtn.disabled = true;
      playStampThud();
      spawnConfettiBurst(45);
    });
  }
})();
