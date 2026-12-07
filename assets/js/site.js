// Safe Aisle site script. No analytics, no cookies, no third-party requests.
// The only thing it saves is your theme choice, in this browser's localStorage.

const CONFIG = {
  // STORE LINKS: the one place to set them. Paste each URL once its store
  // approves the extension, then run `python build.py` and push.
  //   Chrome:  'https://chromewebstore.google.com/detail/<extension-id>'
  //   Firefox: 'https://addons.mozilla.org/firefox/addon/safe-aisle/'
  // While a value is null, its buttons say "Coming soon" and can't be clicked.
  chromeStoreUrl: null,
  firefoxStoreUrl: null,
  repoUrl: 'https://github.com/safeaisle-app/safeaisle-extension',
};

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

/* ---------- Theme: system default, remembered choice, toggle ---------- */
function setTheme(theme, save) {
  root.dataset.theme = theme;
  if (save) {
    try {
      localStorage.setItem('sa-theme', theme);
    } catch {
      /* private mode: fine, it just won't be remembered */
    }
  }
  document.querySelectorAll('.theme-btn').forEach((b) => {
    b.setAttribute('aria-label', theme === 'night' ? 'Switch to day mode' : 'Switch to night mode');
    b.setAttribute('aria-pressed', String(theme === 'night'));
  });
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = theme === 'night' ? '#131209' : '#F6F4EF';
}
setTheme(root.dataset.theme || 'day', false);
document.querySelectorAll('.theme-btn').forEach((b) =>
  b.addEventListener('click', () => setTheme(root.dataset.theme === 'night' ? 'day' : 'night', true)),
);
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
  let saved = null;
  try {
    saved = localStorage.getItem('sa-theme');
  } catch {}
  if (!saved) setTheme(e.matches ? 'night' : 'day', false);
});

/* ---------- Night band: the page eases into night while it's on screen ---------- */
const bands = document.querySelectorAll('[data-band="night"]');
if (bands.length) {
  const visible = new Set();
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          visible.add(e.target);
          e.target.classList.add('band-active');
        } else visible.delete(e.target);
      });
      document.body.classList.toggle('in-night', visible.size > 0);
    },
    { rootMargin: '-45% 0px -45% 0px' },
  );
  bands.forEach((b) => io.observe(b));
}

/* ---------- Smooth scroll (Lenis) ---------- */
let lenis = null;
if (!reduceMotion && window.Lenis) {
  lenis = new window.Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 4) });
  const raf = (time) => {
    lenis.raf(time);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);
}
document.querySelectorAll('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    closeMenu();
    if (lenis) lenis.scrollTo(target, { offset: -80 });
    else target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }),
);

/* ---------- Mobile menu ---------- */
const menuBtn = document.querySelector('.menu-btn');
function closeMenu() {
  if (!document.body.classList.contains('menu-open')) return;
  document.body.classList.remove('menu-open');
  menuBtn?.setAttribute('aria-expanded', 'false');
  lenis?.start();
}
menuBtn?.addEventListener('click', () => {
  const open = document.body.classList.toggle('menu-open');
  menuBtn.setAttribute('aria-expanded', String(open));
  document.querySelectorAll('.mobile-menu li').forEach((li, i) => {
    li.style.transitionDelay = open ? `${Math.min(i * 60, 400)}ms` : '0ms';
  });
  if (open) lenis?.stop();
  else lenis?.start();
});
document.addEventListener('keydown', (e) => e.key === 'Escape' && closeMenu());

/* ---------- Install buttons: match the visitor's browser ---------- */
function detectBrowser() {
  const ua = navigator.userAgent;
  const mobile = /android|iphone|ipad|ipod|mobile/i.test(ua);
  if (/firefox|fxios/i.test(ua)) return { name: 'Firefox', store: 'firefox', mobile };
  if (/edg\//i.test(ua)) return { name: 'Edge', store: 'chrome', mobile };
  if (/opr\//i.test(ua)) return { name: 'Opera', store: 'chrome', mobile };
  const brands = navigator.userAgentData?.brands?.map((b) => b.brand).join(' ') || '';
  if (/brave/i.test(brands) || navigator.brave) return { name: 'Brave', store: 'chrome', mobile };
  if (/chrome|chromium|crios/i.test(ua)) return { name: 'Chrome', store: 'chrome', mobile };
  if (/safari/i.test(ua)) return { name: 'Safari', store: null, mobile };
  return { name: 'your browser', store: null, mobile };
}
const browser = detectBrowser();
document.querySelectorAll('[data-install]').forEach((btn) => {
  const label = btn.querySelector('.lbl');
  const note = btn.parentElement?.parentElement?.querySelector('.install-note');
  const url = browser.store === 'firefox' ? CONFIG.firefoxStoreUrl : CONFIG.chromeStoreUrl;
  const target = browser.store === 'firefox' ? 'Firefox' : browser.name;
  if (btn.dataset.install === 'short') {
    if (url && !browser.mobile) {
      label.textContent = `Add to ${target}`;
      btn.href = url;
    } else {
      label.textContent = 'Get Safe Aisle';
      btn.href = 'downloads.html';
    }
    return;
  }
  if (browser.mobile || !browser.store) {
    label.textContent = 'Get it for Chrome or Firefox';
    btn.href = 'downloads.html';
    if (note)
      note.textContent = browser.mobile
        ? 'Safe Aisle runs in desktop Chrome and Firefox. Mobile is on the roadmap.'
        : `Safe Aisle isn't available for ${browser.name} yet. It works in Chrome, Edge, Brave and Firefox.`;
    return;
  }
  if (url) {
    label.textContent = `Add to ${target}, it's free`;
    btn.href = url;
    if (note) note.textContent = '';
  } else {
    label.textContent = `Coming soon to ${target}`;
    btn.href = CONFIG.repoUrl;
    btn.setAttribute('rel', 'noopener');
    if (note) note.textContent = 'Launching soon. Follow the build on GitHub.';
  }
});

/* ---------- Downloads page: one card per store ---------- */
const storeUrls = { chrome: CONFIG.chromeStoreUrl, firefox: CONFIG.firefoxStoreUrl };
document.querySelectorAll('[data-store-link]').forEach((btn) => {
  const store = btn.dataset.storeLink;
  const url = storeUrls[store];
  const card = btn.closest('[data-store]');
  if (url) {
    btn.href = url;
    btn.removeAttribute('aria-disabled');
    btn.querySelector('.lbl').textContent = store === 'firefox' ? 'Add to Firefox' : 'Add to Chrome';
    btn.querySelector('use')?.setAttribute('href', '#i-download-simple');
  }
  if (browser.store === store && !browser.mobile && card) {
    card.classList.add('is-yours');
    const tag = card.querySelector('.dl-yours');
    if (tag) tag.hidden = false;
  }
});
const dlStatus = document.querySelector('[data-dl-status]');
if (dlStatus) {
  const live = Object.values(storeUrls).filter(Boolean).length;
  if (live === 2) dlStatus.hidden = true;
  else if (live === 1)
    dlStatus.textContent = 'The other store is still reviewing Safe Aisle. Its button switches on once it is approved.';
  if (browser.mobile)
    dlStatus.textContent = 'Safe Aisle runs in desktop Chrome and Firefox. Open this page on your computer to install it.';
}

/* ---------- Scroll reveals: once, on enter ---------- */
const riseIO = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      riseIO.unobserve(e.target);
    }),
  { rootMargin: '0px 0px -10% 0px' },
);
document.querySelectorAll('.rise').forEach((el) => riseIO.observe(el));

/* ---------- Tagline: words light up one at a time as they cross a line ---------- */
document.querySelectorAll('.reveal-tag p').forEach((p) => {
  const red = (p.dataset.red || '').split(',').map((s) => s.trim().toLowerCase());
  const words = p.textContent.trim().split(/\s+/);
  p.textContent = '';
  p.setAttribute('aria-label', words.join(' '));
  words.forEach((w, i) => {
    const s = document.createElement('span');
    s.className = 'w' + (red.includes(w.replace(/[^\w']/g, '').toLowerCase()) ? ' red' : '');
    s.textContent = w;
    s.setAttribute('aria-hidden', 'true');
    p.append(s, i < words.length - 1 ? ' ' : '');
  });
  if (reduceMotion) return p.querySelectorAll('.w').forEach((w) => w.classList.add('on'));
  const spans = [...p.querySelectorAll('.w')];
  let ticking = false;
  const update = () => {
    ticking = false;
    const line = window.innerHeight * 0.62;
    spans.forEach((s) => s.classList.toggle('on', s.getBoundingClientRect().top < line));
  };
  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  update();
});

/* ---------- Dynamic island demo: watch, then warn, then reset ---------- */
document.querySelectorAll('[data-island]').forEach((island) => {
  const title = island.querySelector('.island-title');
  const steps = [
    { cls: 'island-scan', html: 'Checking this product' },
    { cls: 'is-alert', html: '<b>Recalled</b> · Suffocation hazard' },
  ];
  let timer;
  const play = () => {
    island.classList.remove('is-alert');
    island.classList.add('island-scan');
    title.innerHTML = steps[0].html;
    timer = setTimeout(() => {
      island.classList.remove('island-scan');
      island.classList.add('is-alert');
      title.innerHTML = steps[1].html;
    }, 1800);
  };
  if (reduceMotion) {
    island.classList.add('is-alert');
    title.innerHTML = steps[1].html;
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      clearTimeout(timer);
      if (e.isIntersecting) play();
    });
  });
  io.observe(island);
  island.closest('figure')?.querySelector('[data-replay-global]')?.addEventListener('click', () => {
    clearTimeout(timer);
    play();
  });
});

/* ---------- Owl eyes follow the pointer a little ---------- */
const eyes = document.querySelectorAll('.owl-eye');
if (eyes.length && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
  let pending = false;
  let px = 0;
  let py = 0;
  window.addEventListener(
    'pointermove',
    (e) => {
      px = e.clientX;
      py = e.clientY;
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        eyes.forEach((eye) => {
          const r = eye.getBoundingClientRect();
          const dx = px - (r.left + r.width / 2);
          const dy = py - (r.top + r.height / 2);
          const d = Math.hypot(dx, dy) || 1;
          const m = Math.min(6, d / 40);
          eye.style.setProperty('--lx', `${(dx / d) * m}px`);
          eye.style.setProperty('--ly', `${(dy / d) * m}px`);
        });
      });
    },
    { passive: true },
  );
}

/* ---------- Footer year ---------- */
document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));
