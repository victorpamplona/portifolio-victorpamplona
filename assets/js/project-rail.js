const rail = document.querySelector('#studio-project-rail');
if (rail) mountProjectRail(rail);

function mountProjectRail(viewport) {
  const section = viewport.closest('.studio-more');
  const cards = [...viewport.children];
  const controls = section.querySelector('[data-project-controls]');
  const previous = controls.querySelector('[data-project-prev]');
  const next = controls.querySelector('[data-project-next]');
  const count = controls.querySelector('[data-project-count]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hoverPointer = window.matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const quickContact = document.querySelector('.studio-quick-contact');
  const tones = ['paper', 'mist', 'blue', 'steel'];
  const buffer = 2;
  let active = -1;
  let requested = null;
  let settleTimer = 0;
  let depthFrame = 0;

  function duplicate(card) {
    const copy = card.cloneNode(true);
    copy.inert = true;
    copy.setAttribute('aria-hidden', 'true');
    copy.setAttribute('data-duplicate', '');
    return copy;
  }

  viewport.prepend(...cards.slice(-buffer).map(duplicate));
  viewport.append(...cards.slice(0, buffer).map(duplicate));
  const slides = [...viewport.children];
  viewport.setAttribute('data-ready', '');
  viewport.tabIndex = 0;
  viewport.setAttribute('role', 'region');
  viewport.setAttribute('aria-label', 'Carrossel de projetos');

  function logical(index) {
    return (index - buffer + cards.length) % cards.length;
  }

  function midpoint(element) {
    const bounds = element.getBoundingClientRect();
    return bounds.left + bounds.width / 2;
  }

  function center(index, smooth = false) {
    viewport.scrollTo({
      left: viewport.scrollLeft + midpoint(slides[index]) - midpoint(viewport),
      behavior: smooth && !reducedMotion.matches ? 'smooth' : 'instant',
    });
  }

  function nearest() {
    const centerPoint = midpoint(viewport);
    let index = 0;
    let shortest = Infinity;
    slides.forEach((slide, candidate) => {
      const distance = Math.abs(centerPoint - midpoint(slide));
      if (distance < shortest) {
        shortest = distance;
        index = candidate;
      }
    });
    return index;
  }

  function paintDepth() {
    depthFrame = 0;
    const centerPoint = midpoint(viewport);
    const spacing = Math.max(1, midpoint(slides[1]) - midpoint(slides[0]));
    // Measure the untransformed cards so the visual depth cannot shift a snap point.
    const offsets = slides.map((slide) =>
      Math.max(-1, Math.min(1, (midpoint(slide) - centerPoint) / spacing)),
    );

    slides.forEach((slide, index) => {
      const offset = offsets[index];
      slide.style.setProperty('--project-offset', offset.toFixed(3));
      slide.style.setProperty('--project-distance', Math.abs(offset).toFixed(3));
    });
  }

  function requestDepth() {
    if (!reducedMotion.matches && !depthFrame) depthFrame = window.requestAnimationFrame(paintDepth);
  }

  function resetPrint(media) {
    media.removeAttribute('data-tilting');
    for (const property of ['--print-tilt-x', '--print-tilt-y', '--print-light-x', '--print-light-y']) {
      media.style.removeProperty(property);
    }
  }

  function tiltPrint(event) {
    const media = event.currentTarget;
    if (!hoverPointer.matches || reducedMotion.matches || event.pointerType === 'touch'
      || !media.parentElement.hasAttribute('data-project-active')) return;

    const rect = media.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
    media.style.setProperty('--print-tilt-x', `${((.5 - y) * 10).toFixed(1)}deg`);
    media.style.setProperty('--print-tilt-y', `${((x - .5) * 14).toFixed(1)}deg`);
    media.style.setProperty('--print-light-x', `${(x * 100).toFixed(1)}%`);
    media.style.setProperty('--print-light-y', `${(y * 100).toFixed(1)}%`);
    media.setAttribute('data-tilting', '');
  }

  function updateCount(index) {
    if (index === active) return;
    if (active !== -1) resetPrint(cards[active].querySelector('.studio-media'));
    active = index;
    count.textContent = `${index + 1} de ${cards.length}`;
    section.dataset.tone = tones[index] ?? 'paper';
    slides.forEach((slide, position) => {
      slide.toggleAttribute('data-project-active', logical(position) === index);
    });
  }

  function settle() {
    window.clearTimeout(settleTimer);
    requested = null;
    const index = nearest();
    const position = logical(index);
    updateCount(position);
    if (slides[index].hasAttribute('data-duplicate')) center(position + buffer);
  }

  function deferSettle() {
    window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(settle, 150);
  }

  function move(direction) {
    let index = requested ?? nearest();
    if (index + direction < 0 || index + direction >= slides.length) {
      index = logical(index) + buffer;
      center(index);
    }
    requested = index + direction;
    updateCount(logical(requested));
    center(requested, true);
    deferSettle();
  }

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  viewport.addEventListener('scroll', () => {
    requestDepth();
    deferSettle();
  }, { passive: true });
  viewport.addEventListener('scrollend', settle);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) resetPrint(cards[active].querySelector('.studio-media'));
    else requestDepth();
  });
  viewport.addEventListener('pointerdown', () => { requested = null; }, { passive: true });
  viewport.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  });
  viewport.addEventListener('focusin', (event) => {
    const index = cards.indexOf(event.target.closest('article'));
    if (index < 0) return;
    requested = null;
    updateCount(index);
    center(index + buffer);
  });

  cards.forEach(card => {
    const media = card.querySelector('.studio-media');
    media.addEventListener('pointermove', tiltPrint);
    media.addEventListener('pointerleave', () => resetPrint(media));
  });

  if ('ResizeObserver' in window) {
    let width = viewport.clientWidth;
    new ResizeObserver(() => {
      if (viewport.clientWidth === width) return;
      width = viewport.clientWidth;
      requested = null;
      center(active + buffer);
      requestDepth();
    }).observe(viewport);
  }

  if (quickContact && 'IntersectionObserver' in window) {
    const contactObserver = new IntersectionObserver(([entry]) => {
      quickContact.hidden = entry.isIntersecting;
    });
    contactObserver.observe(section);
  }

  updateCount(0);
  center(buffer);
  requestDepth();
  controls.hidden = false;
}
