const motionPreference = '(prefers-reduced-motion: no-preference)';
export const motion = window.matchMedia(motionPreference);
const cdn = 'https://cdn.jsdelivr.net/npm/';
export function loadScript(path) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = cdn + path;
    script.addEventListener('load', resolve, { once: true });
    script.addEventListener('error', reject, { once: true });
    document.head.append(script);
  });
}

function setupMenu() {
  const burger = document.querySelector('.navbar__burger');
  const mobileMenu = document.querySelector('.mobile-menu');
  if (!burger || !mobileMenu) return;
  mobileMenu.setAttribute('data-lenis-prevent', '');
  const desktopNavigation = window.matchMedia('(min-width: 901px)');
  const menuLinks = Array.from(mobileMenu.querySelectorAll('a[href]'));
  const focusOrder = [burger, ...menuLinks];
  let previousOverflow = '';

  function setMenuOpen(isOpen, restoreFocus = false) {
    if (mobileMenu.classList.contains('is-open') === isOpen) return;
    if (isOpen) previousOverflow = document.body.style.overflow;
    mobileMenu.classList.toggle('is-open', isOpen);
    mobileMenu.inert = !isOpen;
    burger.setAttribute('aria-expanded', String(isOpen));
    burger.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
    document.body.style.overflow = isOpen ? 'hidden' : previousOverflow;
    if (isOpen) menuLinks[0]?.focus();
    else if (restoreFocus) burger.focus();
  }

  burger.addEventListener('click', () => {
    setMenuOpen(!mobileMenu.classList.contains('is-open'));
  });

  menuLinks.forEach(link => link.addEventListener('click', () => {
    const href = link.getAttribute('href');
    const destination = href.startsWith('#') && document.getElementById(href.slice(1));
    setMenuOpen(false, !destination);
    if (destination) {
      destination.setAttribute('tabindex', '-1');
      destination.focus({ preventScroll: true });
    }
  }));

  desktopNavigation.addEventListener('change', () => {
    if (desktopNavigation.matches) setMenuOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (!mobileMenu.classList.contains('is-open')) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      setMenuOpen(false, true);
    } else if (event.key === 'Tab') {
      const focusIndex = focusOrder.indexOf(document.activeElement);
      if (focusIndex === -1 || (event.shiftKey ? focusIndex === 0 : focusIndex === focusOrder.length - 1)) {
        event.preventDefault();
        focusOrder[event.shiftKey ? focusOrder.length - 1 : 0].focus();
      }
    }
  });
}

function setupCaseEffects() {
  if (!motion.matches) return;

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  if (finePointer.matches) {
    const magnets = document.querySelectorAll('.navbar__cta .btn');
    magnets.forEach(button => {
      let raf = 0;
      let x = 0, y = 0;
      const update = () => {
        raf = 0;
        button.style.setProperty('--vx-magnet-x', x.toFixed(1) + 'px');
        button.style.setProperty('--vx-magnet-y', y.toFixed(1) + 'px');
      };
      const schedule = () => { if (!raf) raf = window.requestAnimationFrame(update); };
      button.classList.add('vx-magnetic');
      button.addEventListener('pointermove', event => {
        const rect = button.getBoundingClientRect();
        x = Math.max(-5, Math.min(5, (event.clientX - rect.left - rect.width / 2) * .09));
        y = Math.max(-5, Math.min(5, (event.clientY - rect.top - rect.height / 2) * .11));
        schedule();
      }, { passive:true });
      const reset = () => { x=0; y=0; schedule(); };
      button.addEventListener('pointerleave', reset);
      button.addEventListener('blur', reset);
      document.addEventListener('visibilitychange', () => {
        if (document.hidden && raf) { window.cancelAnimationFrame(raf); raf=0; reset(); }
      });
    });
  }

  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });
    document.documentElement.classList.add('vx-reveal');
    revealEls.forEach(el => io.observe(el));
  }
}

setupMenu();
if (document.body.classList.contains('studio-case')) setupCaseEffects();

let lenis;
let lenisLoad;

function scrollToAnchor(event) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const link = event.target.closest?.('a[href^="#"]');
  const hash = link?.getAttribute('href');
  if (!hash || hash === '#' || link.target || link.hasAttribute('download')) return;

  const target = document.getElementById(hash.slice(1));
  if (!target) return;

  // Own the click so the native fragment jump does not compete with Lenis.
  event.preventDefault();
  if (location.hash !== hash) history.pushState(null, '', hash);
  if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
  target.focus({ preventScroll: true });
  lenis.scrollTo(target);
}

function loadLenis() {
  const stylesheet = document.createElement('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.href = cdn + 'lenis@1.3.27/dist/lenis.css';
  document.head.append(stylesheet);
  return loadScript('lenis@1.3.27/dist/lenis.min.js');
}

async function syncScroll() {
  if (!motion.matches) {
    document.removeEventListener('click', scrollToAnchor);
    lenis?.destroy();
    lenis = undefined;
    return;
  }

  try {
    await (lenisLoad ??= loadLenis());
    if (!motion.matches || lenis || !window.Lenis) return;
    lenis = new window.Lenis({ autoRaf: true, lerp: 0.1 });
    document.addEventListener('click', scrollToAnchor);
  } catch {
    // The browser handles scrolling and anchor links if the CDN fails.
  }
}

motion.addEventListener('change', syncScroll);
syncScroll();
