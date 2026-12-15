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

// Short, locally synthesised notes. No audio context until the user opts in.
const sound=document.querySelector('.sound');
let audio;
function note(step=0){
  if (!audio || sound.getAttribute('aria-pressed')!=='true') return;
  if (audio.state==='suspended') audio.resume().catch(()=>{});
  const now=audio.currentTime, gain=audio.createGain(), oscillator=audio.createOscillator();
  oscillator.frequency.value=[294,370,440,494,554,659][step%6];
  gain.gain.setValueAtTime(0,now);
  gain.gain.linearRampToValueAtTime(.035,now+.014);
  gain.gain.exponentialRampToValueAtTime(.0001,now+.28);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start(now);
  oscillator.stop(now+.29);
}
if (window.AudioContext){
  sound.hidden=false;
  sound.title=sound.dataset.off;
  sound.onclick=()=>{
    const on=sound.getAttribute('aria-pressed')!=='true';
    try {
      if(on)audio??=new AudioContext();
      sound.setAttribute('aria-pressed',String(on));
      sound.title=on?sound.dataset.on:sound.dataset.off;
      if(on)note(2);
      else { audio?.close().catch(()=>{}); audio=undefined; }
    } catch { sound.hidden=true; }
  };
  document.addEventListener('click',e=>{
    if(e.target.closest('summary,.layout button,.preview-tools button,.burger,.palette button'))note(1);
  });
}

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

const locales = document.querySelector('.langs');
locales.addEventListener('change', () => {
  const slug = locales.querySelector('[name=lang]').value+'-'+locales.querySelector('[name=currency]').value;
  document.cookie = 'vx_pref='+slug+'; Path=/; Max-Age=15552000; SameSite=Lax; Secure';
  const next = new URL(location.href);
  next.pathname = '/'+slug+'/'+next.pathname.split('/').pop();
  location.assign(next);
});
function carryCampaign(){
  const params = new URLSearchParams(location.search)
  if (!params.size) return
  for (const link of document.querySelectorAll('a[href*="vercel.app/"], a[href^="/"]:not([href^="//"])')) {
    const url = new URL(link.href)
    if (url.origin !== location.origin && !url.hostname.startsWith('vxcreative') && !url.hostname.includes('-git-vx-intl-')) continue
    for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']) {
      const value = params.get(key)
      if (value) url.searchParams.set(key, value.slice(0, 128))
    }
    link.href = url.href
  }
}
carryCampaign();

const mast = document.querySelector('header');
const quick = document.querySelector('.quick');
const footer = document.querySelector('footer');
let compact=false, pastIntro=false, atEnd=false;
const covered=new Set();
function showContact(){ quick.hidden=!pastIntro||atEnd||covered.size>0; }
function updateChrome(){
  const next=scrollY>96;
  if(next!==compact){
    compact=next;
    mast.classList.toggle('compact',compact);
  }
}
updateChrome();
window.addEventListener('scroll',updateChrome,{passive:true});
if ('IntersectionObserver' in window){
  const intro=document.querySelector('.hero, .storyhead');
  const watch=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.target===intro) pastIntro=entry.boundingClientRect.bottom<=0;
      else atEnd=entry.isIntersecting;
    }
    showContact();
  });
  watch.observe(intro);
  watch.observe(footer);
  let collision;
  function checkCorner(){
    collision?.disconnect();
    covered.clear();
    showContact();
    const {clientWidth:w,clientHeight:h}=document.documentElement;
    collision=new IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries){
        if(isIntersecting)covered.add(target);
        else covered.delete(target);
      }
      showContact();
    },{rootMargin:Math.min(0,85-h)+'px 0px 0px '+Math.min(0,85-w)+'px'});
    document.querySelectorAll('main :is(p,summary,.next,h2,h3,.pill,.project,.drive,.preview-tools)').forEach(el=>collision.observe(el));
  }
  checkCorner();
  window.addEventListener('resize',checkCorner);
}

const gallery = document.querySelector('.gallery');
if (gallery) {
  const facts=document.querySelector('.facts');
  if (motion.matches && 'IntersectionObserver' in window){
    const counters=[...facts.querySelectorAll('b')].map(el=>[el,Number(el.textContent)]);
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      observer.disconnect();
      const start=performance.now();
      const tick=time=>{
        const t=Math.min(1,Math.max(0,(time-start)/1050));
        for(const [el,end] of counters) el.textContent=Math.round(end*(1-(1-t)**3));
        if(t<1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    },{threshold:.28});
    observer.observe(facts);
  }

  const layout=document.querySelector('.layout');
  const reel=document.querySelector('.reel');
  const cards=[...gallery.children];
  const notes=[...document.querySelector('.notes').children];
  const steps=[...document.querySelectorAll('.drive div button')];
  const work=document.querySelector('#projetos');
  const total=cards.length;
  // Prepare all six images just before visitors reach the carousel.
  if('IntersectionObserver' in window && !navigator.connection?.saveData){
    const prepare=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      prepare.disconnect();
      for(const img of gallery.querySelectorAll('img'))img.loading='eager';
    },{rootMargin:'550px'});
    prepare.observe(work);
  }
  let index=0;
  const saved=history.state?.project;
  const fromCase=cards.findIndex(card=>card.href.split('#')[0]===document.referrer);
  if(Number.isInteger(saved)&&saved>=0&&saved<total) index=saved;
  else if(fromCase>=0) index=fromCase;
  const orbit=()=>gallery.className==='orbit';
  function show(i){
    const previous=index;
    index=(i+total)%total;
    if(index!==previous)note(index);
    const turn=orbit();
    reel.hidden=!turn;
    work.classList.toggle('cinema',turn);
    work.style.setProperty('--tint',cards[index].style.getPropertyValue('--tone'));
    cards.forEach((card,n)=>{
      const dist=(n-index+total)%total;
      const pos=dist>total/2?dist-total:dist;
      card.dataset.pos=pos;
      card.tabIndex=turn&&pos!==0?-1:0;
      if(turn&&pos!==0)card.setAttribute('aria-hidden','true');
      else card.removeAttribute('aria-hidden');
      steps[n].setAttribute('aria-pressed',String(n===index));
      notes[n].hidden=n!==index;
    });
  }
  function setLayout(name){
    gallery.className=name;
    for(const button of layout.children)button.setAttribute('aria-pressed', String(button.dataset.layout===name));
    show(index);
  }
  layout.hidden=false;
  for(const button of layout.children)button.onclick=()=>setLayout(button.dataset.layout);
  setLayout(history.state?.layout==='list'?'list':history.state?.layout==='gallery'?'gallery':'orbit');
  const advance=delta=>show(index+delta);
  document.querySelector('.drive>button:first-child').onclick=()=>advance(-1);
  document.querySelector('.drive>button:last-child').onclick=()=>advance(1);
  steps.forEach((step,i)=>step.onclick=()=>show(i));
  work.addEventListener('keydown',event=>{
    if(!orbit()||!['ArrowLeft','ArrowRight'].includes(event.key))return;
    event.preventDefault();
    advance(event.key==='ArrowLeft'?-1:1);
    if(gallery.contains(event.target)) cards[index].focus({preventScroll:true});
    else if(steps.includes(event.target)) steps[index].focus({preventScroll:true});
  });
  let drag=null, suppress=false;
  gallery.ondragstart=e=>{if(orbit())e.preventDefault()};
  gallery.onpointerdown=e=>{
    if(!orbit()||!e.isPrimary||e.button!==0)return;
    suppress=false;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  };
  gallery.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.x;
    if(!suppress && Math.abs(dx)>9 && Math.abs(dx)>Math.abs(e.clientY-drag.y)){
      gallery.setPointerCapture(e.pointerId);
      suppress=true;
    }
    if(suppress && motion.matches)gallery.style.translate=Math.max(-90,Math.min(90,dx*.45))+'px';
  };
  function release(e){
    if(!drag||e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.x;
    drag=null;
    gallery.style.translate='';
    if(suppress&&e.type==='pointerup'&&Math.abs(dx)>34)advance(dx<0?1:-1);
  }
  gallery.onpointerup=gallery.onpointercancel=release;
  gallery.onlostpointercapture=e=>{if(e.target===gallery)release(e)};
  gallery.onpointerleave=e=>{if(!suppress)release(e)};
  work.addEventListener('click',event=>{
    const link=event.target.closest('.project,.notes a');
    if(!link)return;
    if(suppress&&event.detail&&gallery.contains(link)){event.preventDefault();suppress=false;return}
    const i=cards.indexOf(link);
    if(orbit()&&i>=0&&i!==index){event.preventDefault();show(i);return}
    history.replaceState({...history.state,project:i<0?index:i,layout:gallery.className},'');
  });
  if (matchMedia('(hover:hover) and (pointer:fine)').matches){
    for (const card of gallery.children){
      card.onpointermove = event => {
        if (!motion.matches || gallery.className !== 'gallery') return;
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
  if (!image || !image.getClientRects().length || image.closest?.('[aria-hidden=true]')) return;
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
    if (!shot || (gallery.className==='orbit' && shot.parentElement.dataset.pos!=='0')) return resetPointer();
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
  const scene=document.querySelector('.lab');
  const proof=document.querySelector('.proof');
  const colors=document.querySelectorAll('.palette button');
  for(const swatch of colors)swatch.onclick=()=>{
    proof.style.backgroundColor=swatch.style.getPropertyValue('--paint');
    colors.forEach(button=>button.setAttribute('aria-pressed',String(button===swatch)));
  };

  // Only sample the pointer over the mockups. Keep tilt restrained on touch screens.
  scene.addEventListener('pointermove',event=>{
    if(event.pointerType!=='mouse'||!motion.matches)return;
    const rect=scene.getBoundingClientRect();
    scene.style.setProperty('--yaw',12-20*((event.clientX-rect.left)/rect.width)+'deg');
    scene.style.setProperty('--tilt',12-16*((event.clientY-rect.top)/rect.height)+'deg');
  });
  scene.addEventListener('pointerleave',()=>{
    scene.style.removeProperty('--yaw');
    scene.style.removeProperty('--tilt');
  });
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
