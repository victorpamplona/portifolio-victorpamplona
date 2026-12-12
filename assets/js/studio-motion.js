import { motion, loadScript } from './script.js';

const root = document.documentElement;
const motionPreference = motion.media;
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
    const threshold = window.innerHeight * 0.64;
    const active = steps.map(step => step.getBoundingClientRect().top <= threshold);
    progress.style.transform = `scaleY(${amount})`;
    steps.forEach((step, index) => step.classList.toggle('ativo', active[index]));
  };

  const requestUpdate = () => {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(updateTimeline);
  };

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        window.addEventListener('scroll', requestUpdate, { passive: true });
      } else {
        window.removeEventListener('scroll', requestUpdate);
      }
      requestUpdate();
    }, { rootMargin: '150px 0px' });
    observer.observe(timeline);
  } else {
    window.addEventListener('scroll', requestUpdate, { passive: true });
  }
  window.addEventListener('resize', requestUpdate, { passive: true });
  updateTimeline();
}
setupProcessTimeline();

function setupNavigation() {
  const navigationLinks = document.querySelectorAll('.navbar__links a[href^="#"]');
  if (!('IntersectionObserver' in window)) return;
  const sections = Array.from(navigationLinks, link => document.getElementById(link.hash.slice(1))).filter(Boolean);
  const updateActive = id => navigationLinks.forEach(link => {
    const active = link.getAttribute('href') === '#' + id;
    link.classList.toggle('is-active', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  const sectionObserver = new IntersectionObserver(entries => {
    const candidates = entries.filter(entry => entry.isIntersecting).sort((a,b) => b.intersectionRatio - a.intersectionRatio);
    if (candidates.length) updateActive(candidates[0].target.id);
  }, { rootMargin: '-20% 0px -54% 0px', threshold: [0,.15,.4] });
  sections.forEach(section => sectionObserver.observe(section));
}

function setupQuestions() {
  const questions = document.querySelector('.studio-questions');
  const studioQuestions = questions?.querySelectorAll('.studio-questions__button');
  if (studioQuestions?.length && document.documentElement.classList.contains('js')) {
    let openQuestion = studioQuestions[0];

    function setQuestionOpen(button, open) {
      button.closest('.studio-questions__item').classList.toggle('aberto', open);
      button.setAttribute('aria-expanded', String(open));
      document.getElementById(button.getAttribute('aria-controls')).inert = !open;
    }

    studioQuestions.forEach(button => {
      setQuestionOpen(button, button === openQuestion);
      button.addEventListener('click', () => {
        const nextQuestion = button === openQuestion ? null : button;
        if (openQuestion) setQuestionOpen(openQuestion, false);
        if (nextQuestion) setQuestionOpen(nextQuestion, true);
        openQuestion = nextQuestion;
      });
      button.disabled = false;
    });
    questions.setAttribute('data-accordion-ready', '');
  }
}

setupNavigation();
setupQuestions();
