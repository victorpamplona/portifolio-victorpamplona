const canvas = document.querySelector('[data-studio-hero-shader]');

if (canvas) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let started = false;

  function startShader() {
    if (started || reducedMotion.matches) return;
    started = true;
    import('./portfolio-shader.js')
      .then(({ mountHeroShader }) => mountHeroShader(canvas, reducedMotion))
      .catch(() => { /* The monogram remains visible without the shader. */ });
  }

  if ('requestIdleCallback' in window) window.requestIdleCallback(startShader, { timeout: 800 });
  else window.setTimeout(startShader, 150);
  reducedMotion.addEventListener('change', startShader);
}
