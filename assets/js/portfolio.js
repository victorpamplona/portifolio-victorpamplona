const motionReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const shaderCanvas = document.querySelector('[data-vx-hero-shader]');

if (shaderCanvas) {
  const wideHero = window.matchMedia('(min-width: 661px)');
  let shaderRequested = false;
  const startShader = () => {
    if (!wideHero.matches || motionReduced.matches || shaderRequested) return;
    shaderRequested = true;
    import('./portfolio-shader.js')
      .then(({ mountHeroShader }) => mountHeroShader(shaderCanvas, motionReduced, wideHero))
      .catch(() => { /* The CSS surface also works on its own. */ });
  };

  if ('requestIdleCallback' in window) window.requestIdleCallback(startShader, { timeout: 1000 });
  else window.setTimeout(startShader, 180);
  wideHero.addEventListener('change', startShader);
  motionReduced.addEventListener('change', startShader);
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

/* Carregue as primeiras capturas perto da tela sem esconder as imagens durante a decodificação. */
function prepareProjectImage(image, prioritize = false) {
  if (!image || (image.complete && image.naturalWidth)) return;
  if (prioritize) image.fetchPriority = 'high';
  image.loading = 'eager';
}

const projectMedia = document.querySelectorAll('.vx-case .vx-project-shot, [data-projects-carousel]');
if ('IntersectionObserver' in window) {
  const preloader = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      const images = [...target.querySelectorAll('img[data-project-image]')];
      images.slice(0, 2).forEach(image => prepareProjectImage(image));
      preloader.unobserve(target);
    }
  }, { rootMargin: '600px 0px' });

  projectMedia.forEach(target => preloader.observe(target));

  const quickContact = document.querySelector('.wa-float');
  const projectsSection = document.querySelector('#mais-projetos');
  if (quickContact && projectsSection) {
    const contactVisibility = new IntersectionObserver(([entry]) => {
      quickContact.hidden = entry.isIntersecting;
    });
    contactVisibility.observe(projectsSection);
  }
}

/* Preserve o swipe nativo e sincronize a seleção com botões e teclado. */
const carousel = document.querySelector('[data-projects-carousel]');
if (carousel) {
  const viewport = carousel.querySelector('.projects-carousel__viewport');
  const slides = [...carousel.querySelectorAll('.project-card--carousel')];
  const slideImages = slides.map(slide => slide.querySelector('img[data-project-image]'));
  const picker = carousel.querySelector('[data-project-picker]');
  const choices = [...picker.querySelectorAll('[data-project-jump]')];
  const controls = carousel.querySelector('[data-project-controls]');
  const previous = carousel.querySelector('[data-project-prev]');
  const next = carousel.querySelector('[data-project-next]');
  const current = carousel.querySelector('[data-project-current]');
  let selected = -1;
  let positions = [];
  let destination = null;
  let frame = 0;
  let settleTimer = 0;

  function select(index) {
    if (index === selected) return;
    if (selected !== -1) {
      const direction = index > selected ? 1 : -1;
      prepareProjectImage(slideImages[index], true);
      prepareProjectImage(slideImages[index + direction]);
    }
    slides[selected]?.removeAttribute('data-project-active');
    choices[selected]?.removeAttribute('aria-current');
    selected = index;
    slides[index].setAttribute('data-project-active', '');
    choices[index].setAttribute('aria-current', 'true');
    current.textContent = String(index + 1).padStart(2, '0');
    previous.setAttribute('aria-disabled', String(index === 0));
    next.setAttribute('aria-disabled', String(index === slides.length - 1));
  }

  function selectFromScroll() {
    frame = 0;
    if (destination !== null) return;
    const left = viewport.scrollLeft;
    let nearest = 0;
    for (let index = 1; index < positions.length; index++) {
      if (Math.abs(positions[index] - left) < Math.abs(positions[nearest] - left)) {
        nearest = index;
      }
    }
    select(nearest);
  }

  function settleScroll() {
    window.clearTimeout(settleTimer);
    destination = null;
    selectFromScroll();
  }

  function onScroll() {
    if (destination !== null) {
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(settleScroll, 160);
    } else if (!frame) {
      frame = window.requestAnimationFrame(selectFromScroll);
    }
  }

  function measure() {
    const limit = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    const first = slides[0].offsetLeft;
    positions = slides.map(slide => Math.min(slide.offsetLeft - first, limit));
    if (destination !== null) {
      viewport.scrollTo({ left: positions[destination], behavior: 'instant' });
    }
    settleScroll();
  }

  function navigate(index) {
    if (index < 0 || index >= slides.length || index === selected) return;
    select(index);
    destination = index;
    viewport.scrollTo({
      left: positions[index],
      behavior: motionReduced.matches ? 'instant' : 'smooth',
    });
    window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(settleScroll, 160);
  }

  previous.addEventListener('click', () => navigate(selected - 1));
  next.addEventListener('click', () => navigate(selected + 1));
  choices.forEach((choice, index) => choice.addEventListener('click', () => navigate(index)));
  viewport.addEventListener('scroll', onScroll, { passive: true });
  viewport.addEventListener('pointerdown', settleScroll, { passive: true });
  viewport.addEventListener('wheel', () => {
    if (destination !== null) settleScroll();
  }, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(viewport);
  else window.addEventListener('resize', measure);

  carousel.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const index = selected + (event.key === 'ArrowRight' ? 1 : -1);
    navigate(index);
    if (picker.contains(document.activeElement)) choices[selected].focus({ preventScroll: true });
  });

  measure();
  picker.hidden = false;
  controls.hidden = false;
}
