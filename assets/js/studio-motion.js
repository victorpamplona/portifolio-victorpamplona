const root = document.documentElement;
const motionPreference = '(prefers-reduced-motion: no-preference)';
const motion = window.matchMedia(motionPreference);
const cdn = 'https://cdn.jsdelivr.net/npm/';

const pendingScripts = new Map();

function loadScript(path) {
  if (pendingScripts.has(path)) return pendingScripts.get(path);

  const pending = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = cdn + path;
    script.addEventListener('load', resolve, { once: true });
    script.addEventListener('error', reject, { once: true });
    document.head.append(script);
  });
  pendingScripts.set(path, pending);
  return pending;
}

async function playHeroIntro(heading) {
  try {
    if (!motion.matches || root.classList.contains('pronto')) return;
    const opening = root.classList.contains('vx-opening');

    await Promise.all([
      loadScript('gsap@3.15.1/dist/gsap.min.js'),
      loadScript('gsap@3.15.1/dist/SplitText.min.js'),
    ]);

    const { gsap, SplitText } = window;
    if (!gsap || !SplitText) return;

    if (opening) {
      if (root.classList.contains('vx-opening-reveal')) return;
      await new Promise(resolve => window.addEventListener('vx:opening-reveal', resolve, { once: true }));
    }

    gsap.registerPlugin(SplitText);
    const support = heading.parentElement.querySelectorAll('[data-hero-intro]:not(h1)');
    const media = gsap.matchMedia();

    media.add(motionPreference, () => {
      if (root.classList.contains('pronto')) return;

      const split = SplitText.create(heading, {
        type: 'lines',
        mask: 'lines',
        linesClass: 'studio-hero__line',
        autoSplit: true,
        onSplit(self) {
          const intro = gsap.timeline({ onComplete: () => self.revert() });
          intro.from(self.lines, {
            yPercent: 110,
            duration: 1.05,
            ease: 'expo.out',
            stagger: 0.12,
            willChange: 'transform',
          });
          intro.from(support, {
            y: opening ? 24 : 18,
            autoAlpha: 0,
            duration: 0.55,
            ease: 'power2.out',
            stagger: opening ? 0.06 : 0.08,
            willChange: 'transform, opacity',
          }, opening ? 0 : '-=0.8');
          return intro;
        },
      });

      return () => split.revert();
    });
  } catch {
    // Keep the original hero visible when the animation libraries are unavailable.
  } finally {
    root.classList.add('pronto');
  }
}

const heading = document.querySelector('.studio-hero h1[data-hero-intro]');

if (heading) playHeroIntro(heading);

async function setupProcessTimeline() {
  const timeline = document.querySelector('[data-process-timeline]');
  if (!timeline || !motion.matches) return;

  try {
    if (!window.gsap) await loadScript('gsap@3.15.1/dist/gsap.min.js');
    if (!window.ScrollTrigger) await loadScript('gsap@3.15.1/dist/ScrollTrigger.min.js');
    if (!window.gsap || !window.ScrollTrigger) return;

    const { gsap, ScrollTrigger } = window;
    gsap.registerPlugin(ScrollTrigger);
    timeline.dataset.processMotion = '';

    gsap.to(timeline.querySelector('.progresso'), {
      scaleY: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: timeline,
        start: 'top 62%',
        end: 'bottom 62%',
        scrub: 0.5,
      },
    });

    timeline.querySelectorAll('.passo').forEach(passo => {
      ScrollTrigger.create({
        trigger: passo,
        start: 'top 64%',
        end: 'max',
        toggleClass: { targets: passo, className: 'ativo' },
      });
    });

    ScrollTrigger.refresh();
  } catch {
    // Sem a biblioteca, a linha e todas as etapas permanecem visíveis.
    timeline.removeAttribute('data-process-motion');
  }
}

setupProcessTimeline();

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
