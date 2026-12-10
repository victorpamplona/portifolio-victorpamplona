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
          const intro = gsap.timeline();
          intro.from(self.lines, {
            yPercent: 72,
            duration: 1.3,
            ease: 'power3.out',
            stagger: 0.16,
            clearProps: 'transform',
          });
          intro.from(support, {
            y: opening ? 20 : 14,
            autoAlpha: 0,
            duration: 0.7,
            ease: 'power2.out',
            stagger: opening ? 0.08 : 0.1,
            clearProps: 'transform,opacity,visibility',
          }, opening ? 0.08 : '-=0.72');
          return intro;
        },
      });

      // Keep SplitText's line wrappers in place after the reveal. Reverting
      // them at the end of the timeline can cause a visible one-frame layout flash.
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

function setupProcessTimeline() {
  const timeline = document.querySelector('[data-process-timeline]');
  if (!timeline || !motion.matches) return;

  const progress = timeline.querySelector('.progresso');
  const steps = [...timeline.querySelectorAll('.passo')];
  if (!progress || !steps.length) return;

  timeline.dataset.processMotion = '';
  let scheduled = false;

  const updateTimeline = () => {
    scheduled = false;
    const rect = timeline.getBoundingClientRect();
    const anchor = window.innerHeight * 0.62;
    const total = Math.max(rect.height, 1);
    const amount = Math.min(1, Math.max(0, (anchor - rect.top) / total));

    progress.style.transform = `scaleY(${amount})`;

    steps.forEach(step => {
      const stepTop = step.getBoundingClientRect().top;
      step.classList.toggle('ativo', stepTop <= window.innerHeight * 0.64);
    });
  };

  const requestUpdate = () => {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(updateTimeline);
  };

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });
  updateTimeline();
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
