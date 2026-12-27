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
        } else {
          p.vx += Math.sin(p.y * 0.02) * 0.025;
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
          ctx.ellipse(0, 0, p.size, p.size * 0.5, 0, 0, Math.PI * 2);
          ctx.fill();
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
      if (particles.length > 0) {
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
    const bloomed = new Set();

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

    blowBtn.addEventListener('click', () => {
      candleFlame.classList.remove('is-lit');
      cakeImg.src = UNLIT_SRC;
      candleSmoke.classList.remove('is-puffing');
      void candleSmoke.offsetWidth;
      candleSmoke.classList.add('is-puffing');

      cakeStatus.textContent =
        'Yay! Wish made! Happy Birthday, Anamta — may every single wish come true!';
      blowBtn.hidden = true;
      relightBtn.hidden = false;

      playFanfare();
      spawnCelebration(75, true);
    });

    relightBtn.addEventListener('click', () => {
      cakeImg.src = LIT_SRC;
      candleFlame.classList.add('is-lit');
      candleSmoke.classList.remove('is-puffing');
      cakeStatus.textContent =
        'Candle relit! Go ahead and make another wish, Rehman Dakait.';
      relightBtn.hidden = true;
      blowBtn.hidden = false;
      playTone(659.25, 0.22, 0, 'sine', 0.05);
    });
  }

  // --- Page 5: Letter from Ulfat ---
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
  }
})();
