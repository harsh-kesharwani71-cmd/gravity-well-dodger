(() => {
  'use strict';

  const WIDTH = 960;
  const HEIGHT = 600;
  const STORAGE_KEY = 'gravityWellDodgerBestScore';
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  const ui = {
    level: document.getElementById('level-value'),
    score: document.getElementById('score-value'),
    time: document.getElementById('time-value'),
    hull: document.getElementById('hull-value'),
    checkpointCount: document.getElementById('checkpoint-count'),
    checkpointFill: document.getElementById('checkpoint-fill'),
    wellCount: document.getElementById('well-count'),
    hazardCount: document.getElementById('hazard-count'),
    best: document.getElementById('best-value'),
    velocity: document.getElementById('velocity-value'),
    gravity: document.getElementById('gravity-value'),
    objectiveTitle: document.getElementById('objective-title'),
    objectiveCopy: document.getElementById('objective-copy'),
    sectorBanner: document.getElementById('sector-banner'),
    toast: document.getElementById('toast'),
    boostLabel: document.getElementById('boost-label'),
    boostFill: document.getElementById('boost-meter-fill'),
    startOverlay: document.getElementById('start-overlay'),
    pauseOverlay: document.getElementById('pause-overlay'),
    endOverlay: document.getElementById('end-overlay'),
    endKicker: document.getElementById('end-kicker'),
    endTitle: document.getElementById('end-title'),
    endCopy: document.getElementById('end-copy'),
    finalScore: document.getElementById('final-score'),
    helpModal: document.getElementById('help-modal'),
    soundButton: document.getElementById('sound-button'),
    soundIcon: document.getElementById('sound-icon'),
    soundLabel: document.getElementById('sound-label'),
    canvasFrame: document.getElementById('canvas-frame')
  };

  const sectors = [
    {
      name: 'First Contact',
      briefing: 'Learn to ride a single gravity well and keep clear of its core.',
      start: { x: 92, y: 302, angle: 0 },
      portal: { x: 875, y: 302 },
      wells: [
        { x: 465, y: 302, strength: 235000, core: 28, field: 238, color: '#67dce9' }
      ],
      hazards: [
        { x: 690, y: 135, r: 22, color: '#ff718b' }
      ],
      checkpoints: [
        { x: 254, y: 172 },
        { x: 704, y: 444 }
      ]
    },
    {
      name: 'Twin Tides',
      briefing: 'Two gravity wells overlap. Time your route through the shifting pull.',
      start: { x: 88, y: 500, angle: -0.28 },
      portal: { x: 875, y: 100 },
      wells: [
        { x: 345, y: 260, strength: 190000, core: 27, field: 210, color: '#6d9dff' },
        { x: 650, y: 390, strength: 245000, core: 30, field: 235, color: '#69e2e8' }
      ],
      hazards: [
        { x: 490, y: 128, r: 23, moveX: 42, speed: 0.8, phase: 1.2 },
        { x: 790, y: 330, r: 18, moveY: 36, speed: 1.1, phase: 2.4 }
      ],
      checkpoints: [
        { x: 225, y: 388 },
        { x: 495, y: 475 },
        { x: 750, y: 170 }
      ]
    },
    {
      name: 'Moving Target',
      briefing: 'A roaming well changes the flight path. Watch its field before committing.',
      start: { x: 88, y: 100, angle: 0.12 },
      portal: { x: 875, y: 500 },
      wells: [
        { x: 360, y: 300, strength: 220000, core: 28, field: 220, color: '#6ce7f2', moveY: 75, speed: 0.72, phase: 0.2 },
        { x: 690, y: 240, strength: 200000, core: 26, field: 205, color: '#8a9cff' }
      ],
      hazards: [
        { x: 235, y: 300, r: 20, moveY: 50, speed: 1, phase: 0.8 },
        { x: 585, y: 500, r: 22, moveX: 60, speed: 0.9, phase: 2.1 },
        { x: 800, y: 105, r: 18 }
      ],
      checkpoints: [
        { x: 220, y: 180 },
        { x: 490, y: 420 },
        { x: 740, y: 390 },
        { x: 820, y: 230 }
      ]
    },
    {
      name: 'The Crosscurrent',
      briefing: 'Crossing fields and moving hazards leave little room for error.',
      start: { x: 90, y: 300, angle: 0 },
      portal: { x: 874, y: 300 },
      wells: [
        { x: 315, y: 190, strength: 215000, core: 27, field: 215, color: '#7e9dff' },
        { x: 610, y: 410, strength: 255000, core: 30, field: 245, color: '#68dce7', moveX: 38, speed: 0.65, phase: 0.5 },
        { x: 730, y: 165, strength: 145000, core: 23, field: 180, color: '#a18cff' }
      ],
      hazards: [
        { x: 470, y: 150, r: 23, moveX: 45, speed: 0.85, phase: 2.6 },
        { x: 480, y: 480, r: 22, moveX: 55, speed: 0.75, phase: 0.3 },
        { x: 810, y: 365, r: 19, moveY: 48, speed: 1.1, phase: 1.2 }
      ],
      checkpoints: [
        { x: 205, y: 130 },
        { x: 390, y: 330 },
        { x: 640, y: 535 },
        { x: 770, y: 280 }
      ]
    },
    {
      name: 'Event Horizon',
      briefing: 'The final corridor has dense fields, faster hazards, and a narrow exit window.',
      start: { x: 85, y: 520, angle: -0.3 },
      portal: { x: 880, y: 82 },
      wells: [
        { x: 260, y: 350, strength: 225000, core: 28, field: 225, color: '#6c9cff', moveY: 35, speed: 0.9, phase: 0.8 },
        { x: 485, y: 185, strength: 245000, core: 30, field: 235, color: '#69e3e9', moveX: 32, speed: 0.8, phase: 1.7 },
        { x: 710, y: 385, strength: 285000, core: 32, field: 250, color: '#9b8aff', moveY: 42, speed: 0.95, phase: 2.2 }
      ],
      hazards: [
        { x: 190, y: 170, r: 22, moveX: 40, speed: 1.2, phase: 0.4 },
        { x: 400, y: 475, r: 23, moveX: 66, speed: 1.1, phase: 2.5 },
        { x: 625, y: 290, r: 24, moveY: 50, speed: 1.05, phase: 1.1 },
        { x: 820, y: 195, r: 19, moveY: 55, speed: 1.25, phase: 0.7 }
      ],
      checkpoints: [
        { x: 175, y: 415 },
        { x: 355, y: 110 },
        { x: 510, y: 390 },
        { x: 730, y: 520 },
        { x: 825, y: 300 }
      ]
    }
  ];

  let state = 'ready';
  let levelIndex = 0;
  let score = 0;
  let runTime = 0;
  let hull = 3;
  let bestScore = readBestScore();
  let levelTime = 0;
  let worldTime = 0;
  let boostCooldown = 0;
  let boostMaxCooldown = 4.2;
  let respawnTimer = 0;
  let invulnerableTimer = 0;
  let hitFlash = 0;
  let screenShake = 0;
  let toastTimer = 0;
  let toastMessage = '';
  let soundMuted = false;
  let audioContext = null;
  let lastFrame = 0;
  let lastUiUpdate = 0;
  let lastBestSave = 0;
  let thrusting = false;
  let activeGravity = 0;
  let keys = new Set();
  let particles = [];
  let trails = [];
  let stars = [];
  let currentLevel;

  const ship = { x: 90, y: 300, vx: 0, vy: 0, angle: 0, radius: 9 };
  const PHYSICS = {
    thrust: 310,
    reverse: 165,
    rotation: 3.1,
    damping: 0.992,
    maxSpeed: 390,
    gravitySoftening: 1000,
    gravityLimit: 245
  };

  function readBestScore() {
    try {
      return Number(localStorage.getItem(STORAGE_KEY)) || 0;
    } catch (error) {
      return 0;
    }
  }

  function saveBestScore() {
    if (score <= bestScore) return;
    bestScore = score;
    try {
      localStorage.setItem(STORAGE_KEY, String(bestScore));
    } catch (error) {
      // The game remains playable when storage is unavailable.
    }
  }

  function formatScore(value) {
    return String(Math.max(0, Math.floor(value))).padStart(5, '0');
  }

  function formatTime(seconds) {
    const total = Math.floor(seconds);
    const minutes = Math.floor(total / 60);
    const remainder = total % 60;
    return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
  }

  function cloneLevel(index) {
    const source = sectors[index];
    return {
      ...source,
      start: { ...source.start },
      portal: { ...source.portal },
      wells: source.wells.map((well) => ({ ...well, baseX: well.x, baseY: well.y, x: well.x, y: well.y })),
      hazards: source.hazards.map((hazard) => ({ ...hazard, baseX: hazard.x, baseY: hazard.y, x: hazard.x, y: hazard.y })),
      checkpoints: source.checkpoints.map((checkpoint) => ({ ...checkpoint, collected: false, phase: Math.random() * Math.PI * 2 }))
    };
  }

  function initializeStars() {
    let seed = 20260317;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    stars = Array.from({ length: 190 }, () => ({
      x: random() * WIDTH,
      y: random() * HEIGHT,
      size: random() * 1.45 + 0.25,
      alpha: random() * 0.56 + 0.15,
      phase: random() * Math.PI * 2,
      speed: random() * 1.2 + 0.25
    }));
  }

  function loadSector(index, resetHull = false) {
    levelIndex = index;
    currentLevel = cloneLevel(index);
    levelTime = 0;
    respawnTimer = 0;
    invulnerableTimer = 1.1;
    boostCooldown = 0;
    if (resetHull) hull = 3;
    ship.x = currentLevel.start.x;
    ship.y = currentLevel.start.y;
    ship.vx = 0;
    ship.vy = 0;
    ship.angle = currentLevel.start.angle;
    particles = [];
    trails = [];
    updateInterface(true);
    showToast(`SECTOR ${String(index + 1).padStart(2, '0')} · ${currentLevel.name.toUpperCase()}`, 2.1);
  }

  function startGame() {
    score = 0;
    runTime = 0;
    hull = 3;
    state = 'playing';
    ui.startOverlay.classList.add('hidden');
    ui.pauseOverlay.classList.add('hidden');
    ui.endOverlay.classList.add('hidden');
    loadSector(0, true);
    ensureAudio();
    playTone(520, 0.09, 'sine', 0.045);
  }

  function pauseGame() {
    if (state === 'playing') {
      state = 'paused';
      keys.clear();
      ui.pauseOverlay.classList.remove('hidden');
    } else if (state === 'paused') {
      state = 'playing';
      ui.pauseOverlay.classList.add('hidden');
      lastFrame = performance.now();
    }
  }

  function finishGame(victory) {
    state = victory ? 'won' : 'over';
    keys.clear();
    saveBestScore();
    ui.endKicker.textContent = victory ? 'MISSION COMPLETE' : 'FLIGHT TERMINATED';
    ui.endTitle.innerHTML = victory ? 'All sectors <span>cleared.</span>' : 'Ship <span>disabled.</span>';
    ui.endCopy.textContent = victory
      ? 'Five sectors cleared. You have escaped the gravity field.'
      : 'Your hull failed in the final sector. Recalibrate and try again.';
    ui.finalScore.textContent = formatScore(score);
    ui.endOverlay.classList.remove('hidden');
    playTone(victory ? 720 : 150, 0.28, victory ? 'triangle' : 'sawtooth', 0.05);
    updateInterface(true);
  }

  function ensureAudio() {
    if (soundMuted || audioContext) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    try {
      audioContext = new AudioContextClass();
      if (audioContext.state === 'suspended') audioContext.resume();
    } catch (error) {
      audioContext = null;
    }
  }

  function playTone(frequency, duration, type = 'sine', volume = 0.035, slide = 0) {
    if (soundMuted) return;
    ensureAudio();
    if (!audioContext) return;
    const start = audioContext.currentTime;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (slide) oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, frequency + slide), start + duration);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.015);
  }

  function toggleSound() {
    soundMuted = !soundMuted;
    ui.soundButton.setAttribute('aria-pressed', String(soundMuted));
    ui.soundButton.setAttribute('aria-label', soundMuted ? 'Turn sound on' : 'Mute sound');
    ui.soundIcon.textContent = soundMuted ? '♪̸' : '♫';
    ui.soundLabel.textContent = soundMuted ? 'Sound off' : 'Sound on';
    if (!soundMuted) {
      ensureAudio();
      playTone(620, 0.08, 'sine', 0.035);
    }
  }

  function showToast(message, duration = 1.4) {
    toastMessage = message;
    toastTimer = duration;
    ui.toast.textContent = message;
    ui.toast.classList.add('show');
  }

  function pulseBoost() {
    if (state !== 'playing' || boostCooldown > 0 || respawnTimer > 0) return;
    ensureAudio();
    const speed = Math.hypot(ship.vx, ship.vy);
    if (speed > 225) {
      ship.vx *= 0.56;
      ship.vy *= 0.56;
      showToast('BRAKE PULSE · VELOCITY DAMPED', 1.1);
      playTone(260, 0.16, 'triangle', 0.05, -140);
      emitParticles(ship.x, ship.y, '#81cfff', 10, 120);
    } else {
      ship.vx += Math.cos(ship.angle) * 205;
      ship.vy += Math.sin(ship.angle) * 205;
      showToast('BOOST PULSE · THRUST INCREASED', 1.1);
      playTone(180, 0.2, 'sawtooth', 0.045, 520);
      emitParticles(ship.x - Math.cos(ship.angle) * 8, ship.y - Math.sin(ship.angle) * 8, '#ffc979', 15, 175);
    }
    boostCooldown = boostMaxCooldown;
  }

  function emitParticles(x, y, color, count = 8, force = 80) {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * force + force * 0.25;
      const life = Math.random() * 0.6 + 0.35;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life,
        maxLife: life,
        size: Math.random() * 2.5 + 1,
        color
      });
    }
  }

  function addTrail() {
    const backX = ship.x - Math.cos(ship.angle) * 10;
    const backY = ship.y - Math.sin(ship.angle) * 10;
    trails.push({ x: backX, y: backY, life: 0.28, maxLife: 0.28, size: Math.random() * 2 + 1 });
    if (trails.length > 75) trails.shift();
  }

  function updateWorldObjects() {
    currentLevel.wells.forEach((well) => {
      well.x = well.baseX + Math.sin(worldTime * (well.speed || 0) + (well.phase || 0)) * (well.moveX || 0);
      well.y = well.baseY + Math.cos(worldTime * (well.speed || 0) + (well.phase || 0)) * (well.moveY || 0);
    });
    currentLevel.hazards.forEach((hazard) => {
      hazard.x = hazard.baseX + Math.sin(worldTime * (hazard.speed || 0) + (hazard.phase || 0)) * (hazard.moveX || 0);
      hazard.y = hazard.baseY + Math.cos(worldTime * (hazard.speed || 0) + (hazard.phase || 0)) * (hazard.moveY || 0);
    });
  }

  function updatePhysics(dt) {
    thrusting = false;
    const rotateLeft = keys.has('ArrowLeft') || keys.has('a');
    const rotateRight = keys.has('ArrowRight') || keys.has('d');
    const thrustForward = keys.has('ArrowUp') || keys.has('w');
    const thrustReverse = keys.has('ArrowDown') || keys.has('s');

    if (rotateLeft) ship.angle -= PHYSICS.rotation * dt;
    if (rotateRight) ship.angle += PHYSICS.rotation * dt;
    if (thrustForward) {
      ship.vx += Math.cos(ship.angle) * PHYSICS.thrust * dt;
      ship.vy += Math.sin(ship.angle) * PHYSICS.thrust * dt;
      thrusting = true;
      if (Math.random() < 0.8) emitParticles(ship.x - Math.cos(ship.angle) * 10, ship.y - Math.sin(ship.angle) * 10, '#6ce7f2', 1, 24);
    }
    if (thrustReverse) {
      ship.vx -= Math.cos(ship.angle) * PHYSICS.reverse * dt;
      ship.vy -= Math.sin(ship.angle) * PHYSICS.reverse * dt;
      thrusting = true;
    }

    let strongestPull = 0;
    currentLevel.wells.forEach((well) => {
      const dx = well.x - ship.x;
      const dy = well.y - ship.y;
      const distanceSquared = dx * dx + dy * dy;
      const distance = Math.sqrt(distanceSquared);
      const softened = distanceSquared + PHYSICS.gravitySoftening;
      const magnitude = Math.min(PHYSICS.gravityLimit, well.strength / softened);
      ship.vx += (dx / Math.max(distance, 1)) * magnitude * dt;
      ship.vy += (dy / Math.max(distance, 1)) * magnitude * dt;
      if (distance < well.field) strongestPull = Math.max(strongestPull, magnitude);
    });
    activeGravity = strongestPull;

    const damping = Math.pow(PHYSICS.damping, dt * 60);
    ship.vx *= damping;
    ship.vy *= damping;
    const speed = Math.hypot(ship.vx, ship.vy);
    if (speed > PHYSICS.maxSpeed) {
      ship.vx = (ship.vx / speed) * PHYSICS.maxSpeed;
      ship.vy = (ship.vy / speed) * PHYSICS.maxSpeed;
    }
    ship.x += ship.vx * dt;
    ship.y += ship.vy * dt;

    if (thrusting && Math.random() < 0.8) addTrail();
    if (boostCooldown > 0) boostCooldown = Math.max(0, boostCooldown - dt);
  }

  function updateParticles(dt) {
    particles.forEach((particle) => {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vx *= Math.pow(0.975, dt * 60);
      particle.vy *= Math.pow(0.975, dt * 60);
      particle.life -= dt;
    });
    particles = particles.filter((particle) => particle.life > 0);
    trails.forEach((trail) => { trail.life -= dt; });
    trails = trails.filter((trail) => trail.life > 0);
  }

  function checkCollisions() {
    if (respawnTimer > 0 || invulnerableTimer > 0) return;
    if (ship.x < 12 || ship.x > WIDTH - 12 || ship.y < 12 || ship.y > HEIGHT - 12) {
      takeHit('BOUNDARY IMPACT');
      return;
    }

    for (const well of currentLevel.wells) {
      if (Math.hypot(ship.x - well.x, ship.y - well.y) < well.core + ship.radius) {
        takeHit('GRAVITY CORE COLLISION');
        return;
      }
    }
    for (const hazard of currentLevel.hazards) {
      if (Math.hypot(ship.x - hazard.x, ship.y - hazard.y) < hazard.r + ship.radius) {
        takeHit('HAZARD CORE COLLISION');
        return;
      }
    }

    currentLevel.checkpoints.forEach((checkpoint) => {
      if (!checkpoint.collected && Math.hypot(ship.x - checkpoint.x, ship.y - checkpoint.y) < 19) {
        checkpoint.collected = true;
        score += 125;
        saveBestScore();
        emitParticles(checkpoint.x, checkpoint.y, '#7be9f0', 22, 135);
        playTone(780, 0.15, 'sine', 0.045, 340);
        showToast('ENERGY CELL ACQUIRED  +125', 1.2);
        updateInterface(true);
      }
    });

    if (allCheckpointsCollected() && Math.hypot(ship.x - currentLevel.portal.x, ship.y - currentLevel.portal.y) < 27) {
      clearSector();
    }
  }

  function allCheckpointsCollected() {
    return currentLevel.checkpoints.every((checkpoint) => checkpoint.collected);
  }

  function takeHit(reason) {
    hull -= 1;
    score = Math.max(0, score - 35);
    respawnTimer = 0.82;
    invulnerableTimer = 1.85;
    hitFlash = 0.45;
    screenShake = 0.34;
    ship.vx = 0;
    ship.vy = 0;
    emitParticles(ship.x, ship.y, '#ff748d', 27, 175);
    playTone(190, 0.22, 'sawtooth', 0.055, -115);
    showToast(`${reason} · HULL ${Math.max(0, hull)}/3`, 1.4);

    if (hull <= 0) {
      hull = 3;
      currentLevel.checkpoints.forEach((checkpoint) => { checkpoint.collected = false; });
      score = Math.max(0, score - 125);
      levelTime = 0;
      showToast('HULL DEPLETED · SECTOR RESET', 1.8);
    }
    updateInterface(true);
  }

  function respawnShip() {
    ship.x = currentLevel.start.x;
    ship.y = currentLevel.start.y;
    ship.angle = currentLevel.start.angle;
    ship.vx = 0;
    ship.vy = 0;
    respawnTimer = 0;
    emitParticles(ship.x, ship.y, '#77dfe9', 15, 80);
  }

  function clearSector() {
    const sectorBonus = 350 + Math.max(0, Math.floor((190 - levelTime) * 2));
    score += sectorBonus;
    saveBestScore();
    playTone(560, 0.12, 'triangle', 0.05, 310);
    emitParticles(currentLevel.portal.x, currentLevel.portal.y, '#91eaff', 36, 190);
    if (levelIndex === sectors.length - 1) {
      finishGame(true);
      return;
    }
    const nextIndex = levelIndex + 1;
    showToast(`SECTOR CLEAR · +${sectorBonus}`, 1.4);
    hull = Math.min(3, hull + 1);
    loadSector(nextIndex, false);
    state = 'playing';
  }

  function update(dt) {
    if (state !== 'paused') {
      worldTime += dt;
      updateWorldObjects();
      updateParticles(dt);
    }
    if (state !== 'paused' && toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) ui.toast.classList.remove('show');
    }
    if (state !== 'paused' && invulnerableTimer > 0) invulnerableTimer = Math.max(0, invulnerableTimer - dt);
    if (state !== 'paused' && hitFlash > 0) hitFlash = Math.max(0, hitFlash - dt);
    if (state !== 'paused' && screenShake > 0) screenShake = Math.max(0, screenShake - dt);

    if (state !== 'playing') return;
    runTime += dt;
    levelTime += dt;
    if (respawnTimer > 0) {
      respawnTimer -= dt;
      if (respawnTimer <= 0) respawnShip();
    } else {
      updatePhysics(dt);
      checkCollisions();
    }

    if (runTime - lastBestSave > 2) {
      saveBestScore();
      lastBestSave = runTime;
    }
    if (runTime - lastUiUpdate > 0.08) {
      updateInterface(false);
      lastUiUpdate = runTime;
    }
  }

  function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
    gradient.addColorStop(0, '#091326');
    gradient.addColorStop(0.52, '#070e1c');
    gradient.addColorStop(1, '#0b1423');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.save();
    ctx.strokeStyle = 'rgba(113, 151, 195, .045)';
    ctx.lineWidth = 1;
    for (let x = 40; x < WIDTH; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, HEIGHT); ctx.stroke();
    }
    for (let y = 40; y < HEIGHT; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WIDTH, y); ctx.stroke();
    }
    ctx.restore();

    stars.forEach((star) => {
      const twinkle = 0.66 + Math.sin(worldTime * star.speed + star.phase) * 0.28;
      ctx.globalAlpha = star.alpha * twinkle;
      ctx.fillStyle = star.size > 1.25 ? '#c2eaff' : '#8ba9ce';
      ctx.fillRect(star.x, star.y, star.size, star.size);
    });
    ctx.globalAlpha = 1;

    const nebula = ctx.createRadialGradient(690, 295, 10, 690, 295, 340);
    nebula.addColorStop(0, 'rgba(44, 107, 142, .12)');
    nebula.addColorStop(1, 'rgba(44, 107, 142, 0)');
    ctx.fillStyle = nebula;
    ctx.fillRect(300, 0, 660, HEIGHT);

    ctx.save();
    ctx.strokeStyle = 'rgba(123, 170, 214, .22)';
    ctx.setLineDash([5, 8]);
    ctx.strokeRect(11, 11, WIDTH - 22, HEIGHT - 22);
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(108, 231, 242, .22)';
    ctx.lineWidth = 2;
    const corner = 18;
    [[11, 11, 1, 1], [WIDTH - 11, 11, -1, 1], [11, HEIGHT - 11, 1, -1], [WIDTH - 11, HEIGHT - 11, -1, -1]].forEach(([x, y, sx, sy]) => {
      ctx.beginPath();
      ctx.moveTo(x + sx * corner, y);
      ctx.lineTo(x, y);
      ctx.lineTo(x, y + sy * corner);
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawGravityWells() {
    currentLevel.wells.forEach((well) => {
      const pulse = 1 + Math.sin(worldTime * 1.6 + well.x * 0.01) * 0.025;
      const fieldGradient = ctx.createRadialGradient(well.x, well.y, well.core * 0.4, well.x, well.y, well.field);
      fieldGradient.addColorStop(0, 'rgba(10, 16, 34, .52)');
      fieldGradient.addColorStop(0.55, 'rgba(40, 91, 134, .06)');
      fieldGradient.addColorStop(1, 'rgba(40, 91, 134, 0)');
      ctx.fillStyle = fieldGradient;
      ctx.beginPath(); ctx.arc(well.x, well.y, well.field, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.translate(well.x, well.y);
      ctx.scale(1, 0.76);
      for (let ring = 0; ring < 4; ring += 1) {
        ctx.beginPath();
        ctx.arc(0, 0, well.core + 25 + ring * 39, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(108, 204, 232, ${0.19 - ring * 0.031})`;
        ctx.lineWidth = 1;
        ctx.setLineDash(ring % 2 ? [2, 9] : [4, 8]);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      for (let i = 0; i < 4; i += 1) {
        const angle = (Math.PI / 2) * i + worldTime * 0.15;
        const r = well.core + 54;
        const sx = Math.cos(angle) * r;
        const sy = Math.sin(angle) * r;
        const ex = Math.cos(angle) * (r - 21);
        const ey = Math.sin(angle) * (r - 21);
        ctx.strokeStyle = 'rgba(130, 211, 237, .34)';
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(ex, ey);
        ctx.lineTo(ex + Math.cos(angle + 0.55) * 6, ey + Math.sin(angle + 0.55) * 6);
        ctx.moveTo(ex, ey);
        ctx.lineTo(ex + Math.cos(angle - 0.55) * 6, ey + Math.sin(angle - 0.55) * 6);
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      ctx.shadowBlur = 25;
      ctx.shadowColor = well.color;
      const coreGradient = ctx.createRadialGradient(well.x - 8, well.y - 9, 2, well.x, well.y, well.core * 1.25);
      coreGradient.addColorStop(0, '#25344e');
      coreGradient.addColorStop(0.55, '#101c31');
      coreGradient.addColorStop(0.83, well.color);
      coreGradient.addColorStop(1, 'rgba(10, 18, 31, .95)');
      ctx.fillStyle = coreGradient;
      ctx.beginPath(); ctx.arc(well.x, well.y, well.core * pulse, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(192, 233, 255, .65)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(well.x, well.y, well.core * pulse * 0.82, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(2, 7, 18, .75)';
      ctx.beginPath(); ctx.arc(well.x, well.y, well.core * 0.45, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
  }

  function drawHazards() {
    currentLevel.hazards.forEach((hazard) => {
      const pulse = 1 + Math.sin(worldTime * 4 + hazard.x) * 0.08;
      ctx.save();
      ctx.translate(hazard.x, hazard.y);
      ctx.rotate(worldTime * 0.35);
      ctx.shadowBlur = 20;
      ctx.shadowColor = '#ff647f';
      ctx.strokeStyle = 'rgba(255, 112, 139, .32)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(0, 0, hazard.r * 1.65, 0, Math.PI * 2); ctx.stroke();
      ctx.rotate(-worldTime * 0.7);
      ctx.fillStyle = 'rgba(255, 99, 127, .12)';
      ctx.beginPath(); ctx.arc(0, 0, hazard.r * pulse, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ff7891';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-hazard.r * 0.65, -hazard.r * 0.65); ctx.lineTo(hazard.r * 0.65, hazard.r * 0.65);
      ctx.moveTo(hazard.r * 0.65, -hazard.r * 0.65); ctx.lineTo(-hazard.r * 0.65, hazard.r * 0.65);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffd4dc';
      ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
  }

  function drawCheckpoints() {
    currentLevel.checkpoints.forEach((checkpoint) => {
      if (checkpoint.collected) {
        ctx.save();
        ctx.globalAlpha = 0.34;
        ctx.strokeStyle = '#6ce7f2';
        ctx.setLineDash([2, 5]);
        ctx.beginPath(); ctx.arc(checkpoint.x, checkpoint.y, 13, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
        return;
      }
      const pulse = 1 + Math.sin(worldTime * 3.4 + checkpoint.phase) * 0.12;
      ctx.save();
      ctx.translate(checkpoint.x, checkpoint.y);
      ctx.rotate(Math.PI / 4 + worldTime * 0.32);
      ctx.shadowBlur = 20;
      ctx.shadowColor = '#77eaf1';
      ctx.fillStyle = 'rgba(104, 230, 240, .12)';
      ctx.strokeStyle = '#8ff4f6';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.rect(-8 * pulse, -8 * pulse, 16 * pulse, 16 * pulse); ctx.fill(); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#e5ffff';
      ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = 'rgba(110, 228, 240, .18)';
      ctx.beginPath(); ctx.arc(checkpoint.x, checkpoint.y, 19 + Math.sin(worldTime * 2 + checkpoint.phase) * 2, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    });
  }

  function drawPortal() {
    const portal = currentLevel.portal;
    const active = allCheckpointsCollected();
    const pulse = 1 + Math.sin(worldTime * 2.5) * 0.06;
    ctx.save();
    ctx.translate(portal.x, portal.y);
    ctx.rotate(worldTime * (active ? 0.42 : 0.12));
    ctx.globalAlpha = active ? 1 : 0.46;
    ctx.shadowBlur = active ? 25 : 8;
    ctx.shadowColor = active ? '#75e9f5' : '#7890ac';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.ellipse(0, 0, (20 + i * 9) * pulse, (28 + i * 9) * pulse, i * 0.17, 0, Math.PI * 2);
      ctx.strokeStyle = i === 0 ? '#b5fbff' : active ? 'rgba(105, 224, 242, .7)' : 'rgba(138, 161, 188, .45)';
      ctx.lineWidth = i === 0 ? 2 : 1;
      ctx.stroke();
    }
    ctx.rotate(-worldTime * 0.9);
    ctx.fillStyle = active ? 'rgba(93, 221, 239, .17)' : 'rgba(105, 132, 164, .09)';
    ctx.beginPath(); ctx.arc(0, 0, 17 * pulse, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = active ? '#d6ffff' : '#8798ad';
    ctx.font = '12px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(active ? '↗' : '·', 0, 0);
    ctx.restore();
    ctx.fillStyle = active ? 'rgba(117, 231, 241, .8)' : 'rgba(129, 148, 174, .65)';
    ctx.font = '9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(active ? 'EXTRACT' : 'LOCKED', portal.x, portal.y + 49);
  }

  function drawParticles() {
    trails.forEach((trail) => {
      ctx.globalAlpha = Math.max(0, trail.life / trail.maxLife) * 0.42;
      ctx.fillStyle = '#72dce9';
      ctx.beginPath(); ctx.arc(trail.x, trail.y, trail.size, 0, Math.PI * 2); ctx.fill();
    });
    particles.forEach((particle) => {
      ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
      ctx.fillStyle = particle.color;
      ctx.beginPath(); ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  function drawShip() {
    if (respawnTimer > 0) return;
    if (invulnerableTimer > 0 && Math.floor(worldTime * 14) % 2 === 0) return;
    const speed = Math.hypot(ship.vx, ship.vy);
    ctx.save();
    ctx.translate(ship.x, ship.y);
    ctx.rotate(ship.angle);

    if (thrusting) {
      const flameLength = 10 + Math.random() * 9 + Math.min(speed * 0.018, 5);
      const flame = ctx.createLinearGradient(-7, 0, -flameLength, 0);
      flame.addColorStop(0, '#fff2bf');
      flame.addColorStop(0.35, '#ffc779');
      flame.addColorStop(1, 'rgba(255, 110, 116, 0)');
      ctx.fillStyle = flame;
      ctx.beginPath(); ctx.moveTo(-6, -3.6); ctx.lineTo(-flameLength, 0); ctx.lineTo(-6, 3.6); ctx.closePath(); ctx.fill();
    }

    ctx.shadowBlur = 17;
    ctx.shadowColor = '#66e0ed';
    ctx.fillStyle = '#dffaff';
    ctx.strokeStyle = '#68ddeb';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(13, 0);
    ctx.lineTo(-8, -7.5);
    ctx.lineTo(-4, 0);
    ctx.lineTo(-8, 7.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#478eae';
    ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(-5, -3); ctx.lineTo(-5, 3); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function draw() {
    ctx.save();
    if (screenShake > 0) {
      const amount = screenShake * 12;
      ctx.translate((Math.random() - 0.5) * amount, (Math.random() - 0.5) * amount);
    }
    drawBackground();
    drawGravityWells();
    drawHazards();
    drawCheckpoints();
    drawPortal();
    drawParticles();
    drawShip();
    ctx.restore();

    if (hitFlash > 0) {
      ctx.fillStyle = `rgba(255, 75, 108, ${hitFlash * 0.14})`;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
    }
  }

  function updateInterface(force) {
    const count = currentLevel.checkpoints.filter((checkpoint) => checkpoint.collected).length;
    const total = currentLevel.checkpoints.length;
    ui.level.innerHTML = `${String(levelIndex + 1).padStart(2, '0')} <small>/ 05</small>`;
    ui.score.textContent = formatScore(score);
    ui.time.textContent = formatTime(runTime);
    ui.hull.textContent = Array.from({ length: 3 }, (_, index) => index < hull ? '◆' : '◇').join(' ');
    ui.hull.setAttribute('aria-label', `${hull} of 3 hull points`);
    ui.checkpointCount.textContent = `${count} / ${total}`;
    ui.checkpointFill.style.width = `${(count / total) * 100}%`;
    ui.wellCount.textContent = String(currentLevel.wells.length).padStart(2, '0');
    ui.hazardCount.textContent = String(currentLevel.hazards.length).padStart(2, '0');
    ui.best.textContent = formatScore(Math.max(bestScore, score));
    ui.velocity.textContent = `${Math.hypot(ship.vx, ship.vy).toFixed(1)} m/s`;
    ui.gravity.textContent = activeGravity > 9 ? 'HIGH' : activeGravity > 3 ? 'MEDIUM' : 'LOW';
    ui.boostFill.style.width = `${(1 - boostCooldown / boostMaxCooldown) * 100}%`;
    ui.boostLabel.textContent = boostCooldown > 0 ? `RECHARGING · ${boostCooldown.toFixed(1)}s` : 'READY · SPACE';
    ui.objectiveTitle.textContent = allCheckpointsCollected() ? 'Reach extraction' : 'Collect all charge';
    ui.objectiveCopy.textContent = allCheckpointsCollected()
      ? 'The portal is active. Fly into the extraction ring to enter the next sector.'
      : 'Activate every energy checkpoint to unlock the extraction portal.';
    if (force) {
      ui.sectorBanner.querySelector('.banner-kicker').textContent = `SECTOR ${String(levelIndex + 1).padStart(2, '0')}`;
      ui.sectorBanner.querySelector('strong').textContent = currentLevel.name;
      ui.sectorBanner.style.opacity = '1';
    }
  }

  function animationLoop(timestamp) {
    if (!lastFrame) lastFrame = timestamp;
    const dt = Math.min((timestamp - lastFrame) / 1000, 0.033);
    lastFrame = timestamp;
    update(dt);
    draw();
    requestAnimationFrame(animationLoop);
  }

  function showHelp() {
    ui.helpModal.classList.remove('hidden');
    document.getElementById('close-help').focus();
  }

  function hideHelp() {
    ui.helpModal.classList.add('hidden');
    document.getElementById('help-button').focus();
  }

  function handleKeyDown(event) {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault();
    if (event.repeat && (event.key === ' ' || key === 'm' || key === 'Escape' || key === 'p')) return;
    if (key === 'Escape' || key === 'p') {
      if (!ui.helpModal.classList.contains('hidden')) hideHelp();
      else if (state === 'playing' || state === 'paused') pauseGame();
      return;
    }
    if (key === 'm') {
      toggleSound();
      return;
    }
    if (event.key === ' ') {
      pulseBoost();
      return;
    }
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(key)) keys.add(key);
  }

  function handleKeyUp(event) {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    keys.delete(key);
  }

  function bindTouchControls() {
    document.querySelectorAll('.touch-key').forEach((button) => {
      const key = button.dataset.key;
      const release = () => {
        keys.delete(key);
        button.classList.remove('pressed');
      };
      button.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        if (state !== 'playing') return;
        keys.add(key);
        button.classList.add('pressed');
        button.setPointerCapture(event.pointerId);
      });
      button.addEventListener('pointerup', release);
      button.addEventListener('pointercancel', release);
      button.addEventListener('lostpointercapture', release);
      button.addEventListener('contextmenu', (event) => event.preventDefault());
    });
  }

  document.getElementById('start-button').addEventListener('click', startGame);
  document.getElementById('restart-button').addEventListener('click', startGame);
  document.getElementById('resume-button').addEventListener('click', pauseGame);
  document.getElementById('boost-button').addEventListener('click', pulseBoost);
  ui.soundButton.addEventListener('click', toggleSound);
  document.getElementById('help-button').addEventListener('click', showHelp);
  document.getElementById('close-help').addEventListener('click', hideHelp);
  document.getElementById('help-done').addEventListener('click', hideHelp);
  ui.helpModal.addEventListener('click', (event) => {
    if (event.target === ui.helpModal) hideHelp();
  });
  window.addEventListener('keydown', handleKeyDown, { passive: false });
  window.addEventListener('keyup', handleKeyUp);
  window.addEventListener('blur', () => { keys.clear(); });
  bindTouchControls();

  initializeStars();
  loadSector(0, true);
  requestAnimationFrame(animationLoop);
})();
