const vxFeature = document.querySelector('[data-vx-feature]');

if (vxFeature && CSS.supports('clip-path', 'polygon(0 0, 100% 0, 100% 100%)')) {
  const stage = vxFeature.querySelector('.vx-feature__stage');
  const desktop = window.matchMedia('(min-width: 901px) and (min-height: 580px) and (prefers-reduced-motion: no-preference)');
  let frame = 0;
  let inView = false;

  function paintReveal() {
    frame = 0;
    if (!desktop.matches) return;

    const feature = vxFeature.getBoundingClientRect();
    const stickyTop = parseFloat(getComputedStyle(stage).top);
    const travel = feature.height - stage.offsetHeight;
    if (travel <= 0) return;

    // Start after the statement has settled, then reveal right to left.
    const progress = Math.max(0, Math.min(1, ((stickyTop - feature.top) / travel - .12) / .88));
    stage.style.setProperty('--vx-cut-top', (132 - progress * 164).toFixed(2) + '%');
    stage.style.setProperty('--vx-cut-bottom', (100 - progress * 100).toFixed(2) + '%');
  }

  function scheduleReveal() {
    if (desktop.matches && inView && !frame) frame = window.requestAnimationFrame(paintReveal);
  }

  function updateMode() {
    vxFeature.classList.toggle('vx-feature--animated', desktop.matches);
    if (desktop.matches) paintReveal();
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      scheduleReveal();
    }, { rootMargin: '100px 0px' }).observe(vxFeature);
  } else {
    inView = true;
  }

  desktop.addEventListener('change', updateMode);
  window.addEventListener('scroll', scheduleReveal, { passive: true });
  window.addEventListener('resize', scheduleReveal, { passive: true });
  window.addEventListener('pageshow', updateMode);
  updateMode();
}

