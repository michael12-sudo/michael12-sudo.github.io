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

window.toast = toast;

// Contact form: sends messages through Web3Forms (no custom server required).
$('#contactForm').addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const status = $('#contactStatus');
  const button = $('#contactSubmit');
  const key = form.querySelector('[name="access_key"]').value.trim();
  if (!key || key === '1faacc3d-a7e3-4a80-bb81-62f27a50e736') {
    status.textContent = 'Contact form is not configured yet. Follow README.md to add your Web3Forms access key, or email michealezeray20@gmail.com directly.';
    toast('Add your Web3Forms access key to activate message delivery.');
    return;
  }
  button.disabled = true;
  button.textContent = 'Sending…';
  status.textContent = 'Sending your message securely…';
  try {
    const response = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
    const result = await response.json();
    if (response.ok && result.success) {
      status.textContent = 'Thanks! Your message was sent. Micheale will get back to you.';
      form.reset();
      toast('Message sent successfully.');
    } else {
      throw new Error(result.message || 'The form service could not accept this message.');
    }
  } catch (error) {
    status.textContent = 'Sorry, your message could not be sent. Please email michealezeray20@gmail.com directly and try again later.';
    toast('Message not sent. Please use the direct email link.');
  } finally {
    button.disabled = false;
    button.innerHTML = 'Send message <span>↗</span>';
  }
});

// Real member authentication is implemented in auth.js with Supabase OTP.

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
const rolePhrases = ['ECE × cybersecurity','secure communications','hardware-aware security','ethical hacking & defense'];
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


// Live cybersecurity newsroom. Uses RSS-to-JSON to read public RSS feeds from a static site.
// Refreshes on load and every 15 minutes; if the converter is unavailable, the UI explains this
// and provides direct links to the original publishers instead of inventing headlines.
const newsGrid = $('#newsGrid');
const newsStatus = $('#newsStatus');
const refreshNewsButton = $('#refreshNews');
const newsFeeds = [
  { name: 'The Hacker News', url: 'https://feeds.feedburner.com/TheHackersNews', kind: 'REPORTING' },
  { name: 'CISA Advisories', url: 'https://www.cisa.gov/cybersecurity-advisories/all.xml', kind: 'OFFICIAL ADVISORY' }
];
let newsLoading = false;
const escapeText = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
function cleanSummary(value) {
  const temp = document.createElement('div');
  temp.innerHTML = String(value || '');
  return (temp.textContent || temp.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 190);
}
function formatNewsDate(value) {
  if (!value) return 'Latest update';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Latest update';
  return date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}
function newsCard(item) {
  const title = escapeText(item.title || 'Untitled security update');
  const link = /^https?:\/\//i.test(item.link || '') ? item.link : '#news';
  const summary = escapeText(cleanSummary(item.description || item.content || 'Open the original publisher link for the full report.'));
  const date = escapeText(formatNewsDate(item.pubDate));
  const source = escapeText(item._source || 'Cybersecurity');
  const kind = escapeText(item._kind || 'NEWS');
  return `<article class="news-card reveal visible"><div class="news-card-meta"><span class="news-source">${kind}</span><time>${date}</time></div><h3><a href="${escapeText(link)}" target="_blank" rel="noopener noreferrer">${title} <span aria-hidden="true">↗</span></a></h3><p>${summary || 'Open the original publisher link for the full report.'}</p><div class="news-card-footer"><span>${source}</span><a href="${escapeText(link)}" target="_blank" rel="noopener noreferrer">Read source ↗</a></div></article>`;
}
async function loadCyberNews() {
  if (!newsGrid || newsLoading) return;
  newsLoading = true;
  if (refreshNewsButton) refreshNewsButton.disabled = true;
  if (newsStatus) newsStatus.textContent = 'Updating live headlines…';
  const results = await Promise.all(newsFeeds.map(async feed => {
    const endpoint = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed.url)}`;
    try {
      const response = await fetch(endpoint, { cache: 'no-store' });
      if (!response.ok) throw new Error('Feed request failed');
      const data = await response.json();
      if (data.status !== 'ok' || !Array.isArray(data.items)) throw new Error('Feed unavailable');
      return data.items.slice(0, 5).map(item => ({ ...item, _source: feed.name, _kind: feed.kind }));
    } catch (error) { return []; }
  }));
  const allItems = results.flat().sort((a, b) => new Date(b.pubDate || 0) - new Date(a.pubDate || 0)).slice(0, 6);
  if (allItems.length) {
    newsGrid.innerHTML = allItems.map(newsCard).join('');
    if (newsStatus) newsStatus.textContent = `Live feed updated · ${new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}`;
  } else {
    newsGrid.innerHTML = `<article class="news-card news-fallback"><span class="news-source">FEED TEMPORARILY UNAVAILABLE</span><h3>Open trusted sources directly</h3><p>The news provider or feed converter may be temporarily unavailable, or your browser may be offline. Try refreshing, or visit the original publishers.</p><div class="news-fallback-links"><a href="https://thehackernews.com/" target="_blank" rel="noopener noreferrer">The Hacker News ↗</a><a href="https://www.cisa.gov/cybersecurity-advisories/all.xml" target="_blank" rel="noopener noreferrer">CISA advisories ↗</a></div></article>`;
    if (newsStatus) newsStatus.textContent = 'Could not refresh automatically · use source links';
  }
  newsLoading = false;
  if (refreshNewsButton) refreshNewsButton.disabled = false;
}
refreshNewsButton?.addEventListener('click', loadCyberNews);
loadCyberNews();
window.setInterval(loadCyberNews, 15 * 60 * 1000);
