const motionReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const shaderCanvas = document.querySelector('[data-vx-hero-shader]');

if (shaderCanvas && !motionReduced.matches) {
  const startShader = () => {
    if (motionReduced.matches) return;
    import('./portfolio-shader.js')
      .then(({ mountHeroShader }) => mountHeroShader(shaderCanvas, motionReduced))
      .catch(() => { /* The CSS surface also works on its own. */ });
  };

  if ('requestIdleCallback' in window) window.requestIdleCallback(startShader, { timeout: 1000 });
  else window.setTimeout(startShader, 180);
}

if ('IntersectionObserver' in window && !motionReduced.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-entered');
      observer.unobserve(entry.target);
    }
  }, { threshold: .16 });

  document.querySelectorAll('[data-vx-enter]').forEach(element => observer.observe(element));
}
