const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
$('#year').textContent = new Date().getFullYear();

const menuToggle = $('#menuToggle');
const nav = $('#nav');
menuToggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
});
$$('#nav a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
}));

// Scroll reveal animations; falls back to visible content when unsupported.
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  $$('.reveal').forEach(el => observer.observe(el));
} else {
  $$('.reveal').forEach(el => el.classList.add('visible'));
}

let toastTimer;
function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3600);
}

// Contact form is intentionally a demo: it does not send or store messages.
$('#contactForm').addEventListener('submit', event => {
  event.preventDefault();
  $('#contactStatus').textContent = 'Demo submitted locally. Connect a backend or form service to receive messages.';
  toast('Demo only — no message was sent. Connect a form service to enable delivery.');
});

// Demo authentication UI. Never use localStorage/password storage for real authentication.
const tabs = $$('.auth-tab');
tabs.forEach(tab => tab.addEventListener('click', () => {
  tabs.forEach(t => t.classList.toggle('active', t === tab));
  $('#loginForm').classList.toggle('hidden', tab.dataset.tab !== 'login');
  $('#registerForm').classList.toggle('hidden', tab.dataset.tab !== 'register');
}));
$('#registerForm').addEventListener('submit', event => {
  event.preventDefault();
  $('#registerStatus').textContent = 'Demo only: registration is not connected to a secure authentication service.';
  toast('Registration preview only. No account was created.');
});
$('#loginForm').addEventListener('submit', event => {
  event.preventDefault();
  $('#loginStatus').textContent = 'Demo only: sign-in is not connected to an authentication service.';
  toast('Sign-in preview only. No login was performed.');
});

// Premium micro-interactions: reading progress, back-to-top, ambient pointer glow.
const progressBar = $('#scrollProgress');
const backTop = $('#backTop');
const cursorGlow = $('#cursorGlow');
let scrollTicking = false;
function updateScrollUI(){
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
  if(progressBar) progressBar.style.width = `${progress}%`;
  if(backTop) backTop.classList.toggle('visible', window.scrollY > 520);
  scrollTicking = false;
}
window.addEventListener('scroll', () => {
  if(!scrollTicking){ window.requestAnimationFrame(updateScrollUI); scrollTicking = true; }
}, {passive:true});
updateScrollUI();
backTop?.addEventListener('click', () => window.scrollTo({top:0,behavior:'smooth'}));
window.addEventListener('pointermove', event => {
  if(cursorGlow && matchMedia('(hover: hover) and (pointer: fine)').matches){
    cursorGlow.style.left = `${event.clientX}px`;
    cursorGlow.style.top = `${event.clientY}px`;
  }
}, {passive:true});

// Gentle rotating role copy; respects reduced-motion preferences.
const typedRole = $('#typedRole');
const rolePhrases = ['an aspiring ethical hacker','a cybersecurity student','a hands-on lab learner'];
if(typedRole && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  let phraseIndex = 0;
  window.setInterval(() => {
    phraseIndex = (phraseIndex + 1) % rolePhrases.length;
    typedRole.classList.add('role-changing');
    window.setTimeout(() => { typedRole.textContent = rolePhrases[phraseIndex]; typedRole.classList.remove('role-changing'); }, 180);
  }, 3600);
}

// Subtle 3D tilt for the profile card on mouse devices only.
const tiltCard = $('[data-tilt]');
if(tiltCard && matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  tiltCard.addEventListener('pointermove', event => {
    const rect = tiltCard.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    tiltCard.style.animationPlayState = 'paused';
    tiltCard.style.transform = `perspective(700px) rotateY(${x*7}deg) rotateX(${-y*6}deg) translateY(-2px)`;
  });
  tiltCard.addEventListener('pointerleave', () => { tiltCard.style.transform = ''; tiltCard.style.animationPlayState = ''; });
}

const localClock = $('#localClock');
if(localClock){
  const updateClock = () => { localClock.textContent = `LOCAL LAB · ${new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}`; };
  updateClock();
  window.setInterval(updateClock, 30000);
}
