/**
 * Quickupp Softech — Full Animated Cinema Walkthrough, Particles & Scroll Engine
 */
export function initWalkthrough() {
  let _destroyed = false;
  let _rafId = 0;

  const IMG_W = 1672;
  const IMG_H = 941;

  const track = document.getElementById('walkthrough-track');
  const viewport = track ? track.querySelector('.walkthrough-viewport') : null;
  const frame0 = document.getElementById('wt-frame-0');
  const frame1 = document.getElementById('wt-frame-1');
  const frame2 = document.getElementById('wt-frame-2');
  const frame3 = document.getElementById('wt-frame-3');
  const frame4 = document.getElementById('wt-frame-4');
  const doorLeft = document.getElementById('wt-door-left');
  const doorRight = document.getElementById('wt-door-right');
  const heroScrim = document.getElementById('wt-scrim-hero');
  const frostedScrim = document.getElementById('wt-scrim-frosted');
  const scrollCue = document.getElementById('wt-scroll-cue');
  const progressBar = document.getElementById('scroll-progress-bar');
  const timelineFill = document.getElementById('wt-timeline-fill');
  const particlesCanvas = document.getElementById('wt-particles-canvas');

  const playToggleBtns = Array.from(document.querySelectorAll('[data-wt-play-toggle]'));
  const stages = Array.from(document.querySelectorAll('.wt-stage'));
  const stepButtons = Array.from(document.querySelectorAll('[data-wt-goto]'));

  const STAGE_TARGETS = {
    0: 0.0,
    1: 0.27,
    2: 0.5,
    3: 0.72,
    4: 0.94,
  };

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function norm(p, a, b) {
    if (b === a) return p >= b ? 1 : 0;
    return clamp01((p - a) / (b - a));
  }

  function smooth(p, a, b) {
    const t = norm(p, a, b);
    return t * t * (3 - 2 * t);
  }

  function bandOpacity(p, inStart, inEnd, outStart, outEnd) {
    if (p < inStart || p > outEnd) return 0;
    if (p < inEnd) return smooth(p, inStart, inEnd);
    if (p > outStart) return 1 - smooth(p, outStart, outEnd);
    return 1;
  }

  /* ------------------------------------------------------------------------
     1. Synchronized 16:9 Cover Geometry (1672x941)
     ------------------------------------------------------------------------ */
  let coverMetrics = {
    w: window.innerWidth,
    h: window.innerHeight,
    baseLeft: 0,
    baseTop: 0,
    vw: window.innerWidth,
    vh: window.innerHeight,
  };

  function computeCoverMetrics() {
    if (!viewport) return;
    const vw = viewport.clientWidth || window.innerWidth;
    const vh = viewport.clientHeight || window.innerHeight;
    const scale = Math.max(vw / IMG_W, vh / IMG_H);
    const frameW = IMG_W * scale;
    const frameH = IMG_H * scale;
    const focalX = vw < 960 ? 0.66 : 0.6;
    const baseLeft = -(frameW - vw) * focalX;
    const baseTop = -(frameH - vh) * 0.5;

    coverMetrics = { w: frameW, h: frameH, baseLeft, baseTop, vw, vh };

    [frame0, frame1, frame2, frame3, frame4].forEach((f) => {
      if (!f) return;
      f.style.width = `${frameW.toFixed(1)}px`;
      f.style.height = `${frameH.toFixed(1)}px`;
      f.style.left = `${baseLeft.toFixed(1)}px`;
      f.style.top = `${baseTop.toFixed(1)}px`;
    });

    if (particlesCanvas) {
      particlesCanvas.width = vw;
      particlesCanvas.height = vh;
    }
  }

  /* ------------------------------------------------------------------------
     2. Floating Atmospheric Light Particles (Always Alive on 2D Canvas)
     ------------------------------------------------------------------------ */
  const PARTICLE_COUNT = 34;
  const particles = Array.from({ length: PARTICLE_COUNT }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 1.2 + Math.random() * 2.8,
    vx: (Math.random() - 0.5) * 0.012,
    vy: -0.008 - Math.random() * 0.014,
    phase: Math.random() * Math.PI * 2,
    tint: Math.random() > 0.35 ? '255, 224, 150' : '94, 234, 212',
  }));

  function drawParticles(dt, timeSec, p) {
    if (!particlesCanvas || prefersReducedMotion) return;
    const ctx = particlesCanvas.getContext('2d');
    if (!ctx) return;

    const w = particlesCanvas.width;
    const h = particlesCanvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle visibility modulation (warm mist on entrance, brighter sun motes indoors)
    const masterAlpha = p > 0.9 ? 0.2 : 0.45;

    for (let i = 0; i < particles.length; i++) {
      const pt = particles[i];
      pt.x = (pt.x + pt.vx * dt + 1) % 1;
      pt.y = (pt.y + pt.vy * dt + 1) % 1;
      const pulse = 0.45 + 0.55 * Math.sin(timeSec * 1.4 + pt.phase);
      const alpha = masterAlpha * pulse;

      ctx.beginPath();
      ctx.arc(pt.x * w, pt.y * h, pt.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${pt.tint}, ${alpha.toFixed(3)})`;
      ctx.fill();
    }
  }

  /* ------------------------------------------------------------------------
     3. Auto-Play Cinema Tour Director (Smooth Guided Walkthrough Mode)
     ------------------------------------------------------------------------ */
  let isAutoPlaying = false;
  let autoPlayProg = 0;

  // Piecewise timed beats so camera glides through doors smoothly and lingers gently at each room
  function getTourScrollAtTime(tNorm) {
    // tNorm in [0..1] over ~20 seconds
    if (tNorm < 0.22) {
      // 0 -> 0.27 (Swing open doors & enter reception)
      return smooth(tNorm, 0.0, 0.22) * 0.27;
    }
    if (tNorm < 0.33) {
      // Linger gently in reception
      return 0.27 + ((tNorm - 0.22) / 0.11) * 0.03;
    }
    if (tNorm < 0.5) {
      // Glide into Doctor Authority corridor
      return 0.3 + smooth(tNorm, 0.33, 0.5) * 0.2;
    }
    if (tNorm < 0.6) {
      // Linger in Doctor corridor
      return 0.5 + ((tNorm - 0.5) / 0.1) * 0.03;
    }
    if (tNorm < 0.77) {
      // Glide into CRM Coordination Suite
      return 0.53 + smooth(tNorm, 0.6, 0.77) * 0.19;
    }
    if (tNorm < 0.87) {
      // Linger in CRM Suite
      return 0.72 + ((tNorm - 0.77) / 0.1) * 0.03;
    }
    // Glide out to Hospital Atrium Finale
    return 0.75 + smooth(tNorm, 0.87, 1.0) * 0.21;
  }

  function setAutoPlay(active) {
    isAutoPlaying = active;
    document.body.classList.toggle('is-cinema-playing', active);
    playToggleBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(active));
      const label = btn.querySelector('.wt-play-label');
      const iconPlay = btn.querySelector('.icon-play');
      const iconPause = btn.querySelector('.icon-pause');
      if (label) label.textContent = active ? 'Pause Tour' : btn.getAttribute('data-idle-label') || 'Play Tour';
      if (iconPlay) iconPlay.style.display = active ? 'none' : 'inline-block';
      if (iconPause) iconPause.style.display = active ? 'inline-block' : 'none';
    });

    if (active && track) {
      const cur = getScrollProgress();
      autoPlayProg = cur >= 0.93 ? 0 : cur;
    }
  }

  playToggleBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (!isAutoPlaying && getScrollProgress() >= 0.93) {
        const trackTop = track.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: trackTop, behavior: 'instant' });
      }
      setAutoPlay(!isAutoPlaying);
    });
  });

  // Interrupt cinema autoplay cleanly if user grabs wheel or touch
  ['wheel', 'touchstart', 'keydown'].forEach((evt) => {
    window.addEventListener(
      evt,
      (e) => {
        if (!isAutoPlaying) return;
        if (evt === 'keydown' && !['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space'].includes(e.code)) {
          return;
        }
        setAutoPlay(false);
      },
      { passive: true }
    );
  });

  /* ------------------------------------------------------------------------
     4. Continuous 60fps Animation, WebGL & Scroll Engine
     ------------------------------------------------------------------------ */
  let targetMouseX = 0;
  let targetMouseY = 0;
  let curMouseX = 0;
  let curMouseY = 0;

  if (!prefersReducedMotion) {
    window.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse') return;
        targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
      },
      { passive: true }
    );
  }

  function getScrollProgress() {
    if (!track) return 0;
    const rect = track.getBoundingClientRect();
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    return clamp01(-rect.top / scrollable);
  }

  let targetP = getScrollProgress();
  let currentP = targetP;
  let lastNow = performance.now();

  function renderFrame(p, mx, my, timeSec) {
    if (progressBar) {
      const docMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = clamp01(window.scrollY / docMax) * 100;
      progressBar.style.width = `${pct.toFixed(2)}%`;
    }

    if (timelineFill) {
      timelineFill.style.width = `${(clamp01(p) * 100).toFixed(2)}%`;
    }

    if (!track) return;

    const pxShiftX = prefersReducedMotion ? 0 : mx * -7;
    const pxShiftY = prefersReducedMotion ? 0 : my * -5;
    const breathZoom = prefersReducedMotion ? 0 : Math.sin(timeSec * 0.85) * 0.012;

    // Try rendering GPU WebGL optical-flow canvas for Scenes 1..4
    const webglRendered =
      typeof window.__renderWalkthroughWebGL === 'function'
        ? window.__renderWalkthroughWebGL(p, mx, my, timeSec, prefersReducedMotion)
        : false;

    // Scene 0: Blue-Hour 3D Doorway Portal (always crisp HTML layer in front for real swinging doors!)
    if (frame0) {
      const enterT = smooth(p, 0.02, 0.21);
      const s0Opacity = 1 - smooth(p, 0.17, 0.23);
      const zoom = 1 + enterT * 2.55 + (1 - enterT) * breathZoom;
      const doorCenterShift = enterT * (coverMetrics.vw < 960 ? -coverMetrics.w * 0.05 : 0);

      frame0.style.opacity = s0Opacity.toFixed(3);
      frame0.style.transform = prefersReducedMotion
        ? 'none'
        : `translate3d(${(pxShiftX + doorCenterShift).toFixed(2)}px, ${pxShiftY.toFixed(2)}px, 0) scale(${zoom.toFixed(4)})`;
    }

    if (doorLeft && doorRight) {
      const swingT = smooth(p, 0.015, 0.15);
      // Subtle idle inviting door breath at p=0 + full 84deg inward swing on scroll
      const idleSwing = prefersReducedMotion || p > 0.015 ? 0 : Math.max(0, Math.sin(timeSec * 1.1)) * 2.5;
      const angle = prefersReducedMotion ? 0 : swingT * 84 + idleSwing;
      const shade = 1 - swingT * 0.22;
      doorLeft.style.transform = `rotateY(${angle.toFixed(2)}deg)`;
      doorRight.style.transform = `rotateY(-${angle.toFixed(2)}deg)`;
      doorLeft.style.filter = `brightness(${shade.toFixed(2)})`;
      doorRight.style.filter = `brightness(${shade.toFixed(2)})`;
    }

    if (heroScrim) {
      heroScrim.style.opacity = (1 - smooth(p, 0.07, 0.16)).toFixed(3);
    }

    if (scrollCue) {
      const cueOpacity = 1 - smooth(p, 0.04, 0.1);
      scrollCue.style.opacity = cueOpacity.toFixed(3);
      scrollCue.style.pointerEvents = cueOpacity > 0.2 ? 'auto' : 'none';
    }

    // CSS Layer Fallback when WebGL isn't active (e.g., direct file:// opening)
    if (!webglRendered) {
      if (frame1) {
        const enter1 = smooth(p, 0.02, 0.22);
        const exit1 = smooth(p, 0.34, 0.44);
        const s1Opacity = p < 0.35 ? 1 : 1 - smooth(p, 0.37, 0.45);
        const s1Scale = 0.88 + enter1 * 0.12 + exit1 * 0.56 + breathZoom;
        frame1.style.opacity = s1Opacity.toFixed(3);
        frame1.style.filter = `brightness(${(0.84 + enter1 * 0.16).toFixed(3)})`;
        frame1.style.transform = prefersReducedMotion
          ? 'none'
          : `translate3d(${(pxShiftX * 0.8).toFixed(2)}px, ${(pxShiftY * 0.8).toFixed(2)}px, 0) scale(${s1Scale.toFixed(4)})`;
      }
      if (frame2) {
        const s2Opacity = bandOpacity(p, 0.36, 0.44, 0.59, 0.67);
        const s2Scale = 0.94 + smooth(p, 0.36, 0.46) * 0.06 + smooth(p, 0.57, 0.67) * 0.42 + breathZoom;
        frame2.style.opacity = s2Opacity.toFixed(3);
        frame2.style.transform = prefersReducedMotion
          ? 'none'
          : `translate3d(${(pxShiftX * 0.8).toFixed(2)}px, ${(pxShiftY * 0.8).toFixed(2)}px, 0) scale(${s2Scale.toFixed(4)})`;
      }
      if (frame3) {
        const s3Opacity = bandOpacity(p, 0.58, 0.66, 0.8, 0.88);
        const s3Scale = 0.95 + smooth(p, 0.58, 0.68) * 0.05 + smooth(p, 0.78, 0.88) * 0.24 + breathZoom;
        frame3.style.opacity = s3Opacity.toFixed(3);
        frame3.style.transform = prefersReducedMotion
          ? 'none'
          : `translate3d(${(pxShiftX * 0.75).toFixed(2)}px, ${(pxShiftY * 0.75).toFixed(2)}px, 0) scale(${s3Scale.toFixed(4)})`;
      }
      if (frame4) {
        const s4Opacity = smooth(p, 0.79, 0.87);
        const s4Scale = 1.06 - smooth(p, 0.79, 0.95) * 0.06 + breathZoom;
        frame4.style.opacity = s4Opacity.toFixed(3);
        frame4.style.transform = prefersReducedMotion
          ? 'none'
          : `translate3d(${(pxShiftX * 0.5).toFixed(2)}px, ${(pxShiftY * 0.5).toFixed(2)}px, 0) scale(${s4Scale.toFixed(4)})`;
      }
    }

    if (frostedScrim) {
      frostedScrim.style.opacity = smooth(p, 0.85, 0.92).toFixed(3);
    }

    // Stage Card Overlays
    const stageOpacities = [
      1 - smooth(p, 0.07, 0.14),
      bandOpacity(p, 0.18, 0.23, 0.34, 0.39),
      bandOpacity(p, 0.42, 0.47, 0.56, 0.61),
      bandOpacity(p, 0.64, 0.69, 0.78, 0.83),
      smooth(p, 0.87, 0.92),
    ];

    stages.forEach((stageEl, idx) => {
      const op = stageOpacities[idx] || 0;
      stageEl.style.opacity = op.toFixed(3);
      stageEl.classList.toggle('is-active', op > 0.35);

      if (!prefersReducedMotion) {
        const yOffset = idx === 0 ? -(1 - op) * 16 : (1 - op) * 16;
        const cardX = idx > 0 ? mx * 5 : 0;
        const cardY = idx > 0 ? my * 4 : 0;
        stageEl.style.transform = `translate3d(${cardX.toFixed(2)}px, ${(yOffset + cardY).toFixed(2)}px, 0)`;
      }
    });

    // Bottom Dock Active Step
    let activeIdx = 0;
    if (p >= 0.85) activeIdx = 4;
    else if (p >= 0.63) activeIdx = 3;
    else if (p >= 0.4) activeIdx = 2;
    else if (p >= 0.16) activeIdx = 1;

    stepButtons.forEach((btn) => {
      btn.classList.toggle('is-current', Number(btn.getAttribute('data-wt-goto')) === activeIdx);
    });
  }

  function animateLoop(now) {
    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    const timeSec = now / 1000;

    // Advance Cinema AutoPlay if active
    if (isAutoPlaying && track) {
      autoPlayProg += dt / 19.5; // ~19.5s full guided cinema journey
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const trackTop = track.offsetTop;

      if (autoPlayProg >= 1) {
        window.scrollTo({ top: trackTop + scrollable * 0.94, behavior: 'instant' });
        setAutoPlay(false);
      } else {
        const targetS = getTourScrollAtTime(autoPlayProg);
        window.scrollTo({ top: trackTop + scrollable * targetS, behavior: 'instant' });
      }
    }

    targetP = getScrollProgress();
    currentP += (targetP - currentP) * (prefersReducedMotion ? 1 : 0.16);
    curMouseX += (targetMouseX - curMouseX) * 0.1;
    curMouseY += (targetMouseY - curMouseY) * 0.1;

    // Only redraw WebGL & Particles heavily while viewport is near the walkthrough track
    const rect = track ? track.getBoundingClientRect() : null;
    const trackInView = !rect || (rect.bottom > -200 && rect.top < window.innerHeight + 200);

    if (trackInView) {
      renderFrame(currentP, curMouseX, curMouseY, timeSec);
      drawParticles(dt, timeSec, currentP);
    } else if (progressBar) {
      const docMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      progressBar.style.width = `${(clamp01(window.scrollY / docMax) * 100).toFixed(2)}%`;
    }

    if (!_destroyed) { _rafId = requestAnimationFrame(animateLoop); }
  }

  window.addEventListener('resize', computeCoverMetrics, { passive: true });

  function scrollToStage(stageNum) {
    if (!track) return;
    setAutoPlay(false);
    const pTarget = STAGE_TARGETS[stageNum] ?? 0;
    const trackTop = track.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: trackTop + scrollable * pTarget,
      behavior: 'smooth',
    });
  }

  stepButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      scrollToStage(Number(btn.getAttribute('data-wt-goto')));
    });
  });

  document.querySelectorAll('[data-wt-next]').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      scrollToStage(Number(btn.getAttribute('data-wt-next')));
    });
  });

  if (scrollCue) {
    scrollCue.addEventListener('click', () => scrollToStage(1));
  }

  /* ------------------------------------------------------------------------
     5. Scroll-Triggered Staggered Reveals & Counter Animations Below Hero
     ------------------------------------------------------------------------ */
  const revealTargets = document.querySelectorAll(
    '.trust-item, .problem-card, .solution-card, .speciality-photo-card, .approach-card, .why-card, .partner-logo-card, .faq-item, .lead-offer-card, .form-card, .visual-showcase-frame'
  );

  revealTargets.forEach((el) => {
    el.classList.add('reveal-up');
    const siblingIdx = Array.from(el.parentElement ? el.parentElement.children : []).indexOf(el);
    el.style.transitionDelay = `${Math.min(siblingIdx * 65, 340)}ms`;
  });

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-revealed');
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
    );

    revealTargets.forEach((el) => revealObs.observe(el));

    const countElements = document.querySelectorAll('[data-count-target]');
    const countObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = Number(el.getAttribute('data-count-target')) || 0;
          const suffix = el.getAttribute('data-count-suffix') || '';
          const duration = 950;
          const start = performance.now();

          function step(now) {
            const elapsed = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - elapsed, 3);
            el.textContent = `${Math.round(eased * target)}${suffix}`;
            if (elapsed < 1) requestAnimationFrame(step);
          }

          requestAnimationFrame(step);
          obs.unobserve(el);
        });
      },
      { threshold: 0.35 }
    );

    countElements.forEach((el) => countObs.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-revealed'));
  }

  computeCoverMetrics();
  renderFrame(currentP, 0, 0, 0);
  if (!_destroyed) { _rafId = requestAnimationFrame(animateLoop); }
  return function cleanupWalkthrough() {
    _destroyed = true;
    if (_rafId) cancelAnimationFrame(_rafId);
    window.removeEventListener("resize", computeCoverMetrics);
    document.body.classList.remove("is-cinema-playing");
  };
}

