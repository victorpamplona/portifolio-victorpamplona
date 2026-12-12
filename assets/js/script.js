const menu = document.querySelector('#menu');
const toggle = document.querySelector('.burger');
toggle.onclick = () => {
  menu.showModal();
  toggle.setAttribute('aria-expanded','true');
};
menu.addEventListener('click', event => {
  if (event.target.closest('a,button')) menu.close();
});
menu.addEventListener('close', () => toggle.setAttribute('aria-expanded','false'));
matchMedia('(min-width:1061px)').onchange = () => menu.close();

const motion = matchMedia('(prefers-reduced-motion:no-preference)');
if (motion.matches && 'IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('shown');
      reveal.unobserve(entry.target);
    }
  }, {rootMargin:'0px 0px -4%'});
  document.querySelectorAll('.enter').forEach(el => {
    el.classList.add('ready');
    reveal.observe(el);
  });
}

// Keep the same section when switching language.
function syncLanguageLinks(){
  document.querySelectorAll('.langs a').forEach(link => link.hash = location.hash);
}
syncLanguageLinks();
window.addEventListener('hashchange',syncLanguageLinks);

const gallery = document.querySelector('.gallery');
if (gallery) {
  const layout = document.querySelector('.layout');
  layout.hidden = false;
  const buttons = [...layout.children];
  for (const button of buttons) {
    button.onclick = () => {
      gallery.className = button.dataset.layout;
      for (const choice of buttons) choice.setAttribute('aria-pressed',String(choice === button));
      if (motion.matches) gallery.animate([{opacity:.2,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:360,easing:'ease-out'});
    };
  }
  if (matchMedia('(hover:hover) and (pointer:fine)').matches){
    for (const card of gallery.children){
      card.onpointermove = event => {
        if (!motion.matches || gallery.className === 'list') return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--rx', (0.5 - (event.clientY-rect.top)/rect.height)*8+'deg');
        card.style.setProperty('--ry', ((event.clientX-rect.left)/rect.width-0.5)*10+'deg');
      };
    }
  }

  const clock = document.querySelector('time');
  const format = new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',hour:'2-digit',minute:'2-digit'});
  function tick(){ clock.textContent = format.format(new Date()); }
  tick();
  setInterval(tick,30000);
  // The poster stays visible until the first WebGL frame.
  const animate = () => import('./sculpture.js').catch(() => {});
  if (motion.matches && !navigator.connection?.saveData) {
    if ('requestIdleCallback' in window) requestIdleCallback(animate,{timeout:1200});
    else setTimeout(animate,600);
  } else {
    // Keep the poster and offer an explicit opt-in without compiling WebGL on load.
    const play = document.querySelector('.pause');
    play.setAttribute('aria-label',play.dataset.play);
    play.setAttribute('aria-pressed','true');
    play.hidden=false;
    play.addEventListener('click',()=>{
      play.hidden=true;
      animate();
    },{once:true});
  }
}

// Skip the curtain on interaction; an expired intro must not replay on history restore.
const signature = document.querySelector('.signature');
if (document.documentElement.classList.contains('opening')) {
  const events = new AbortController();
  function skip(){
    events.abort();
    document.documentElement.classList.remove('opening');
    signature.remove();
  }
  for (const type of ['pointerdown','keydown','wheel','touchstart','pagehide']) {
    window.addEventListener(type,skip,{passive:true,signal:events.signal});
  }
  signature.addEventListener('animationend',event=>{
    if(event.animationName==='curtain') signature.remove();
  });
  setTimeout(skip,2800);
}

// Assign a single shared image only during a matching gallery / case navigation.
function shareCover(transition,other,leaving){
  if (!transition) return;
  // Cancellation is expected on fast back/forward navigation.
  transition.ready.catch(()=>{});
  if (!motion.matches) return transition.skipTransition();
  // Only share the bitmap on the return trip. On entry the cover stays
  // inside the browser frame, even when the case heading wraps after font load.
  if (!other || Boolean(gallery) === leaving) return;
  const path = new URL(other).pathname;
  const image = gallery
    ? [...gallery.children].find(link => link.pathname===path)?.querySelector('.shot')
    : path===document.querySelector('.back')?.pathname && document.querySelector('.story figure img');
  if (!image || !image.getClientRects().length) return;
  image.style.viewTransitionName='cover';
  const clear=()=>image.style.removeProperty('view-transition-name');
  transition.finished.then(clear,clear);
}
window.addEventListener('pageswap',event=>shareCover(event.viewTransition,event.activation?.entry?.url,true));
window.addEventListener('pagereveal',event=>shareCover(event.viewTransition,window.navigation?.activation?.from?.url,false));

if (gallery) {
  // Custom pointer only over the project image, never over text or controls.
  const fine = matchMedia('(hover:hover) and (pointer:fine)');
  const cursor = document.createElement('span');
  cursor.className = 'lens';
  cursor.setAttribute('aria-hidden','true');
  cursor.append(gallery.querySelector('.arrow').cloneNode(true));
  document.body.append(cursor);
  function resetPointer(){
    document.querySelector('.tracking')?.classList.remove('tracking');
    cursor.classList.remove('active');
  }
  gallery.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || !motion.matches || !fine.matches) return;
    const shot = e.target.closest('.shot');
    if (!shot) return resetPointer();
    if (!shot.classList.contains('tracking')) {
      resetPointer();
      shot.classList.add('tracking');
    }
    cursor.style.transform = 'translate3d('+e.clientX+'px,'+e.clientY+'px,0)';
    cursor.classList.add('active');
  });
  gallery.addEventListener('pointerleave',resetPointer);
  window.addEventListener('scroll',()=>{
    if (!gallery.querySelector('.tracking:hover')) resetPointer();
  },{passive:true});
  for (const type of ['pageswap','blur','keydown','pointerdown']) {
    window.addEventListener(type,resetPointer,{passive:true});
  }
  motion.addEventListener('change',resetPointer);
  fine.addEventListener('change',resetPointer);
} else {
  const viewer = document.querySelector('.viewer');
  const stage = viewer.querySelector('.preview-stage');
  viewer.querySelector('.close').onclick = () => viewer.close();
  viewer.onclick = event => {
    if (event.target === viewer) viewer.close();
  };
  viewer.onclose = () => stage.replaceChildren();
  window.addEventListener('pagehide', () => viewer.close());

  const tools = document.querySelector('.preview-tools');
  tools.hidden = false;
  tools.querySelector('[data-zoom]').onclick = () => {
    const image = document.querySelector('.screen img').cloneNode();
    image.removeAttribute('srcset');
    stage.replaceChildren(image);
    viewer.showModal();
    stage.scrollLeft = 0;
  };
  tools.querySelector('[data-phone]').onclick = () => {
    const phone = document.createElement('iframe');
    phone.title = document.querySelector('h1').textContent;
    phone.referrerPolicy = 'no-referrer';
    phone.sandbox = 'allow-scripts allow-same-origin';
    phone.src = viewer.querySelector('a').href;
    stage.replaceChildren(phone);
    viewer.showModal();
  };
}
