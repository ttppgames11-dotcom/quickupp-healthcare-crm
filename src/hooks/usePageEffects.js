import { useEffect } from 'react';

export function usePageEffects(depKey) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const revealTargets = Array.from(
      document.querySelectorAll(
        '.reveal-up, .trust-item, .problem-card, .solution-card, .speciality-photo-card, .approach-card, .why-card, .partner-logo-card, .faq-item, .lead-offer-card, .form-card, .visual-showcase-frame, .service-overview-card, .industry-card, .case-card, .resource-card'
      )
    );

    revealTargets.forEach((el) => {
      el.classList.add('reveal-up');
      if (prefersReducedMotion) el.classList.add('is-revealed');
    });

    let revObs = null;
    let cntObs = null;
    if ('IntersectionObserver' in window && !prefersReducedMotion) {
      revObs = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-revealed');
            obs.unobserve(entry.target);
          });
        },
        { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
      );
      revealTargets.forEach((el) => revObs.observe(el));

      const countEls = Array.from(document.querySelectorAll('[data-count-target]'));
      cntObs = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const target = Number(el.getAttribute('data-count-target')) || 0;
            const suffix = el.getAttribute('data-count-suffix') || '';
            const duration = 900;
            const start = performance.now();
            function tick(now) {
              const p = Math.min(1, (now - start) / duration);
              const eased = 1 - Math.pow(1 - p, 3);
              el.textContent = `${Math.round(eased * target)}${suffix}`;
              if (p < 1) requestAnimationFrame(tick);
            }
            requestAnimationFrame(tick);
            obs.unobserve(el);
          });
        },
        { threshold: 0.35 }
      );
      countEls.forEach((el) => cntObs.observe(el));
    } else {
      revealTargets.forEach((el) => el.classList.add('is-revealed'));
    }

    // 3D Tilt Cards
    const tiltEls = prefersReducedMotion ? [] : Array.from(document.querySelectorAll('[data-tilt]'));
    const cleanups = [];
    tiltEls.forEach((card) => {
      const onMove = (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
        const y = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) translateY(-4px)`;
      };
      const onLeave = () => {
        card.style.transform = '';
      };
      card.addEventListener('mousemove', onMove);
      card.addEventListener('mouseleave', onLeave);
      cleanups.push(() => {
        card.removeEventListener('mousemove', onMove);
        card.removeEventListener('mouseleave', onLeave);
      });
    });

    return () => {
      revObs?.disconnect();
      cntObs?.disconnect();
      cleanups.forEach((fn) => fn());
    };
  }, [depKey]);
}
