/**
 * The Valentine Psychological Experiment
 * Main application logic — screens, questions, reveal, celebration
 */

(function () {
  'use strict';

  /* ---------- DOM references ---------- */
  const screens = document.querySelectorAll('.screen');
  const beginBtn = document.getElementById('beginBtn');
  const submitChoicesBtn = document.getElementById('submitChoicesBtn');
  const seeResultBtn = document.getElementById('seeResultBtn');
  const resultPrompt = document.getElementById('resultPrompt');
  const acceptBtnYes = document.getElementById('acceptBtnYes');
  const noBtn = document.getElementById('noBtn');
  const confettiCanvas = document.getElementById('confetti-canvas');
  const heartsFloat = document.getElementById('heartsFloat');
  const celebrationOverlay = document.getElementById('celebrationOverlay');
  const questionProgress = document.getElementById('questionProgress');
  const questionSteps = document.querySelectorAll('.question-step');

  /* ---------- State ---------- */
  let currentStep = 1;
  let selected = {};
  const RUN_AWAY_RADIUS = 100;
  const ANALYSIS_PROMPT_DELAY_MS = 4200;
  const ANALYSIS_BUTTON_DELAY_MS = 5200;
  let noBtnPosition = { x: 0, y: 0 };

  const recipientNameInput = document.getElementById('recipientName');
  const recipientErrorEl = document.getElementById('recipientError');
  const revealCompatibilityEl = document.getElementById('revealCompatibility');
  const acceptedMessageEl = document.getElementById('acceptedMessage');

  const SENDER_NAME = 'Mark';

  function getRecipientName() {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get('name') || params.get('to');
    return (fromUrl && fromUrl.trim()) ? fromUrl.trim() : '';
  }

  function setRecipientInUrl(name) {
    if (!name) return;
    const url = new URL(window.location.href);
    url.searchParams.set('name', name.trim());
    window.history.replaceState({}, '', url.toString());
  }

  function clearRecipientFromUrl() {
    const url = new URL(window.location.href);
    url.searchParams.delete('name');
    url.searchParams.delete('to');
    window.history.replaceState({}, '', url.toString());
  }

  function resetRecipientInput() {
    if (recipientNameInput) {
      recipientNameInput.value = '';
      recipientNameInput.readOnly = false;
      recipientNameInput.placeholder = 'Recipient\'s name';
    }
  }

  function capitalizeName(str) {
    if (!str || !str.trim()) return '';
    const s = str.trim();
    return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
  }

  (function initRecipient() {
    const name = getRecipientName();
    if (name) {
      if (recipientNameInput) {
        recipientNameInput.value = name;
        recipientNameInput.readOnly = true;
        recipientNameInput.placeholder = '';
      }
    }
  })();

  /* ---------- Screen navigation ---------- */
  function showScreen(id) {
    screens.forEach(function (s) {
      s.classList.remove('visible');
      s.classList.add('hidden');
    });
    const el = document.getElementById('screen' + id);
    if (el) {
      el.classList.remove('hidden');
      el.classList.add('visible');
    }
  }

  function showQuestionStep(step) {
    questionSteps.forEach(function (s) {
      s.classList.remove('active');
    });
    const el = document.querySelector('.question-step[data-step="' + step + '"]');
    if (el) el.classList.add('active');
    questionProgress.textContent = 'Question ' + step + ' of 5';
  }

  function clearRecipientError() {
    if (recipientErrorEl) {
      recipientErrorEl.textContent = '';
      recipientErrorEl.classList.remove('visible');
      if (recipientNameInput) recipientNameInput.classList.remove('input-error');
    }
  }

  function showRecipientError(message) {
    if (recipientErrorEl) {
      recipientErrorEl.textContent = message;
      recipientErrorEl.classList.add('visible');
      if (recipientNameInput) recipientNameInput.classList.add('input-error');
    }
  }

  /* ---------- Welcome → Phase 1 ---------- */
  beginBtn.addEventListener('click', function () {
    clearRecipientError();
    const fromUrl = getRecipientName();
    const fromInput = (recipientNameInput && recipientNameInput.value.trim()) || '';
    const name = fromUrl || fromInput;
    if (!name) {
      showRecipientError('Please enter the recipient\'s name to continue.');
      return;
    }
    if (fromInput) setRecipientInUrl(fromInput);
    showScreen(2);
    currentStep = 1;
    selected = {};
    showQuestionStep(1);
    submitChoicesBtn.classList.remove('visible');
  });

  /* ---------- Phase 1 — One question at a time (must answer all 5) ---------- */
  document.querySelectorAll('.choice-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const q = this.getAttribute('data-q');
      const choice = this.getAttribute('data-choice');
      document.querySelectorAll('.choice-btn[data-q="' + q + '"]').forEach(function (b) {
        b.classList.remove('selected');
      });
      this.classList.add('selected');
      selected[q] = choice;
      var answeredCount = Object.keys(selected).length;
      if (answeredCount < 5) {
        setTimeout(function () {
          var nextStep = Object.keys(selected).length + 1;
          currentStep = nextStep;
          showQuestionStep(currentStep);
        }, 450);
      } else {
        currentStep = 5;
        submitChoicesBtn.classList.add('visible');
      }
    });
  });

  /* ---------- Submit → Analysis screen (only if all 5 answered) ---------- */
  submitChoicesBtn.addEventListener('click', function () {
    if (Object.keys(selected).length !== 5) return;
    showScreen(3);
    resultPrompt.style.animation = 'none';
    resultPrompt.offsetHeight;
    resultPrompt.style.animation = '';
    resultPrompt.style.opacity = '0';
    seeResultBtn.classList.remove('visible');

    setTimeout(function () {
      resultPrompt.style.opacity = '1';
      resultPrompt.style.animation = 'fadeIn 0.6s ease forwards';
    }, ANALYSIS_PROMPT_DELAY_MS);

    setTimeout(function () {
      seeResultBtn.classList.add('visible');
    }, ANALYSIS_BUTTON_DELAY_MS);
  });

  /* ---------- See Result → Reveal screen ---------- */
  function updateRevealScreen() {
    const recipient = capitalizeName(getRecipientName());
    if (revealCompatibilityEl) {
      revealCompatibilityEl.textContent = recipient
        ? recipient + ', you are compatible with ' + SENDER_NAME + '.'
        : 'You are compatible with ' + SENDER_NAME + '.';
    }
  }

  seeResultBtn.addEventListener('click', function () {
    showScreen(4);
    updateRevealScreen();
    noBtn.classList.add('visible');
    noBtnPosition = randomPosition();
    placeNoButton();
    if (acceptedMessageEl) acceptedMessageEl.textContent = '';
    if (acceptedMessageEl) acceptedMessageEl.classList.remove('visible');
  });

  /* ---------- Runaway No button ---------- */
  function randomPosition() {
    return {
      x: Math.random(),
      y: Math.random()
    };
  }

  function placeNoButton() {
    const padding = 60;
    const x = padding + noBtnPosition.x * (window.innerWidth - padding * 2);
    const y = padding + noBtnPosition.y * (window.innerHeight - padding * 2);
    noBtn.style.left = x + 'px';
    noBtn.style.top = y + 'px';
    noBtn.style.transform = 'translate(-50%, -50%)';
  }

  function distance(x1, y1, x2, y2) {
    return Math.hypot(x2 - x1, y2 - y1);
  }

  function onPointerMove(clientX, clientY) {
    const rect = noBtn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    if (distance(clientX, clientY, cx, cy) < RUN_AWAY_RADIUS) {
      noBtnPosition = randomPosition();
      placeNoButton();
    }
  }

  document.addEventListener('mousemove', function (e) {
    if (noBtn.classList.contains('visible') && !noBtn.closest('.screen.hidden')) {
      onPointerMove(e.clientX, e.clientY);
    }
  });

  document.addEventListener('touchmove', function (e) {
    if (e.touches.length && noBtn.classList.contains('visible') && !noBtn.closest('.screen.hidden')) {
      onPointerMove(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  noBtn.addEventListener('click', function (e) {
    e.preventDefault();
    noBtnPosition = randomPosition();
    placeNoButton();
  });

  /* ---------- Confetti ---------- */
  function resizeCanvas() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function runConfetti(intensity) {
    const ctx = confettiCanvas.getContext('2d');
    const count = intensity === 'big' ? 180 : 90;
    const colors = ['#c41e3a', '#e63950', '#ff6b8a', '#b91c3c', '#ff8fa3'];
    const particles = [];

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * confettiCanvas.width,
        y: confettiCanvas.height + 20,
        vx: (Math.random() - 0.5) * 6,
        vy: -Math.random() * 8 - 4,
        size: Math.random() * 8 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 10
      });
    }

    let frame = 0;
    const maxFrames = 120;

    function draw() {
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      particles.forEach(function (p) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.15;
        p.rotation += p.rotationSpeed;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      });
      frame++;
      if (frame < maxFrames) requestAnimationFrame(draw);
    }
    draw();
  }

  /* ---------- Floating hearts ---------- */
  function runHearts(count) {
    heartsFloat.innerHTML = '';
    const symbols = ['❤️', '💕', '💖', '💗', '💓'];
    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.className = 'heart-float';
      el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      el.style.left = Math.random() * 100 + '%';
      el.style.animationDelay = Math.random() * 1.5 + 's';
      el.style.fontSize = (Math.random() * 1 + 1) + 'rem';
      heartsFloat.appendChild(el);
    }
    setTimeout(function () {
      heartsFloat.innerHTML = '';
    }, 3500);
  }

  /* ---------- Celebration (Yes button) ---------- */
  function celebrate(level) {
    celebrationOverlay.style.animation = 'none';
    celebrationOverlay.offsetHeight;
    celebrationOverlay.style.animation = 'overlayIn 1.5s ease forwards';
    runConfetti(level);
    runHearts(level === 'big' ? 25 : 12);
  }

  const dateModal = document.getElementById('dateModal');
  const closeDateModalBtn = document.getElementById('closeDateModal');

  function showDateModal() {
    var recipient = capitalizeName(getRecipientName());
    var modalRecipientEl = document.getElementById('modalRecipient');
    if (modalRecipientEl) modalRecipientEl.textContent = recipient || 'you';
    if (dateModal) {
      dateModal.classList.add('visible');
      dateModal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }
  }

  function hideDateModal() {
    if (dateModal) {
      dateModal.classList.remove('visible');
      dateModal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }
  }

  acceptBtnYes.addEventListener('click', function () {
    celebrate('big');
    const name = capitalizeName(getRecipientName());
    if (acceptedMessageEl) {
      acceptedMessageEl.textContent = name ? name + ' said yes! 💌' : 'You said yes! 💌';
      acceptedMessageEl.classList.add('visible');
    }
    setTimeout(showDateModal, 1500);
  });

  if (closeDateModalBtn) closeDateModalBtn.addEventListener('click', hideDateModal);
  if (dateModal) dateModal.addEventListener('click', function (e) {
    if (e.target === dateModal) hideDateModal();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && dateModal && dateModal.classList.contains('visible')) hideDateModal();
  });

})();
