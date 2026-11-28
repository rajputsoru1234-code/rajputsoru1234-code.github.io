import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import './style.css';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

import { profile, filters, projects, skills, training } from './data.js';
import { partNotes } from './parts.js';
import { measureBaseline } from './perf.js';

const BENCH = new URLSearchParams(location.search).has('bench');
measureBaseline(); // sample the display's frame cadence while the loader is up

gsap.registerPlugin(ScrollTrigger);

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/* ------------------------------------------------------------------ */
/* Render content from data                                            */
/* ------------------------------------------------------------------ */

const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>';

function projectCard(p, i) {
  return `
  <article class="card" data-id="${p.id}" data-category="${esc(p.category)}">
    <div class="card__tilt" data-tilt>
      <span class="card__glare" aria-hidden="true"></span>
      <div class="card__media">
        <img src="${p.image}" alt="${esc(p.alt)}" loading="lazy" decoding="async" width="${p.size[0]}" height="${p.size[1]}" />
      </div>
      <div class="card__body">
        <div class="card__meta">
          <span class="card__index">${String(i + 1).padStart(2, '0')}</span>
          <span class="card__badge">${esc(p.badge)}</span>
          <span class="card__3d" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3zM4 7.5l8 4.5 8-4.5M12 12v9" /></svg>3D</span>
        </div>
        <p class="card__cat">${esc(p.category)}</p>
        <h3 class="card__title">${esc(p.title)}</h3>
        <p class="card__sub">${esc(p.subtitle)}</p>
        <p class="card__result"><i></i>${esc(p.result)}</p>
        <ul class="tags">${p.protocols.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        <div class="card__actions">
          <button class="text-btn" type="button" data-open="${p.id}">Explore in 3D ${arrow}</button>
          <a class="text-btn text-btn--dim" href="${p.github}" target="_blank" rel="noreferrer">GitHub ${arrow}</a>
        </div>
      </div>
    </div>
  </article>`;
}

function specMarkup(p) {
  const notes = partNotes[p.id] || [];
  const block = (label, body, cls = '') => `<section class="spec__block ${cls}"><h4>${label}</h4>${body}</section>`;
  return `
    <button class="spec__close" type="button" data-close aria-label="Close">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
    </button>
    <div class="lab">
      <div class="lab__stage" id="lab-stage">
        <div class="lab__top">
          <p class="eyebrow"><span>${esc(p.badge)}</span>${esc(p.category)}</p>
          <h3 id="spec-title">${esc(p.title)}</h3>
          <p class="spec__sub">${esc(p.subtitle)}</p>
        </div>
        <p class="lab__hint" id="lab-hint">Drag to orbit · scroll to zoom · click any part</p>
        <div class="lab__pad" id="lab-pad" hidden>
          <button type="button" data-drive="f" aria-label="Forward">▲</button>
          <button type="button" data-drive="l" aria-label="Turn left">◀</button>
          <button type="button" data-drive="r" aria-label="Turn right">▶</button>
          <button type="button" data-drive="b" aria-label="Reverse">▼</button>
          <p>Drive it — or use arrow keys / WASD</p>
        </div>
        <div class="lab__bar">
          <button class="lab__btn lab__btn--main" type="button" data-act="explode">Explode</button>
          <input class="lab__range" id="lab-explode" type="range" min="0" max="100" value="0" aria-label="Exploded view amount" />
          <span class="lab__actions" id="lab-actions"></span>
          <button class="lab__btn" type="button" data-act="rotate" aria-pressed="true">Auto-rotate</button>
          <button class="lab__btn" type="button" data-act="reset">Reset</button>
        </div>
      </div>
      <div class="lab__info" data-lenis-prevent>
        <p class="lab__kicker">Components <em>${p.components.length} parts · select to isolate</em></p>
        <ol class="comps" id="lab-comps">
          ${p.components
            .map(
              (c, i) => `
            <li>
              <button class="comp" type="button" data-i="${i}" aria-expanded="false">
                <b>${i + 1}</b>
                <span class="comp__name">${esc(c)}</span>
                <span class="comp__spec">${esc(notes[i]?.spec || '')}</span>
                <span class="comp__role">${esc(notes[i]?.role || '')}</span>
              </button>
            </li>`,
            )
            .join('')}
        </ol>
        <div class="spec__grid">
          ${block('How it works', `<p>${esc(p.working)}</p>`, 'is-wide')}
          ${block('My contribution', `<p>${esc(p.contribution)}</p>`, 'is-accent is-wide')}
          ${block('Result / telemetry', `<p class="ok">${esc(p.result)}</p>`, 'is-wide')}
          ${block('Protocols', `<ul class="tags tags--cy">${p.protocols.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`, 'is-wide')}
        </div>
        <details class="lab__more">
          <summary>Full write-up &amp; reference image</summary>
          <p class="spec__desc">${esc(p.description)}</p>
          <img src="${p.image}" alt="${esc(p.alt)}" loading="lazy" />
        </details>
        <div class="spec__actions">
          <a class="btn btn--solid" href="${p.github}" target="_blank" rel="noreferrer"><span>View on GitHub</span></a>
          ${p.video ? `<a class="btn btn--line" href="${p.video}" target="_blank" rel="noreferrer"><span>Watch demo</span></a>` : ''}
        </div>
      </div>
    </div>`;
}

function renderContent() {
  $('#filters').innerHTML = filters
    .map(
      (f, i) =>
        `<button class="filter${i ? '' : ' is-active'}" role="tab" aria-selected="${!i}" data-filter="${esc(f)}">${esc(f)}</button>`,
    )
    .join('');

  $('#project-grid').innerHTML = projects.map(projectCard).join('');

  $('#skill-stack').innerHTML = skills
    .map(
      (s, i) => `
      <div class="layer" data-reveal>
        <div class="layer__head"><span>L${i + 1}</span><b>${esc(s.group)}</b><em>${esc(s.layer)}</em></div>
        <ul class="layer__items">${s.items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      </div>`,
    )
    .join('');

  $('#timeline').innerHTML = training
    .map(
      (t, i) => `
      <li class="tl" data-reveal>
        <span class="tl__dot"></span>
        <p class="tl__type"><span>${esc(t.type)}</span><em>/ 0${i + 1}</em></p>
        <h3>${esc(t.title)}</h3>
        <p class="tl__inst">${esc(t.institution)}</p>
        <p class="tl__copy">${esc(t.copy)}</p>
      </li>`,
    )
    .join('');

  $('#email-text').textContent = profile.email;
}

/* ------------------------------------------------------------------ */
/* Text splitting (keeps inline <em>/<b> accents)                      */
/* ------------------------------------------------------------------ */

function splitWords(el) {
  const label = el.textContent.replace(/\s+/g, ' ').trim();
  const wrap = (text, cls) =>
    text
      .split(/(\s+)/)
      .map((w) => (w.trim() ? `<span class="w"><span class="wi${cls ? ` ${cls}` : ''}">${esc(w)}</span></span>` : ' '))
      .join('');
  let html = '';
  el.childNodes.forEach((n) => {
    if (n.nodeType === 3) html += wrap(n.textContent, '');
    else if (n.nodeType === 1) html += wrap(n.textContent, `acc acc--${n.tagName.toLowerCase()} ${n.className}`);
  });
  el.innerHTML = html;
  el.setAttribute('aria-label', label);
  return $$('.wi', el);
}

/* ------------------------------------------------------------------ */
/* Boot                                                                */
/* ------------------------------------------------------------------ */

renderContent();

const lenis = reducedMotion ? null : new Lenis({ duration: 1.15, smoothWheel: true });
if (lenis) {
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const scrollTo = (target) => {
  if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.4 });
  else (typeof target === 'number' ? document.documentElement : $(target))?.scrollIntoView?.({ behavior: 'auto' });
};

// anchor links
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute('href');
  if (id.length < 2 || !$(id)) return;
  e.preventDefault();
  closeMenu();
  if (id === '#top') lenis ? lenis.scrollTo(0, { duration: 1.4 }) : window.scrollTo(0, 0);
  else scrollTo(id);
});

/* loader ----------------------------------------------------------- */

const loader = { el: $('#loader'), bar: $('#loader-bar'), pct: $('#loader-pct'), log: $('#loader-log'), v: 0 };
const bootLog = ['Powering rails', 'Flashing firmware', 'Probing I²C bus', 'Calibrating sensors', 'Link established'];
function setProgress(to) {
  gsap.to(loader, {
    v: to,
    duration: 0.6,
    ease: 'power2.out',
    onUpdate: () => {
      loader.bar.style.transform = `scaleX(${loader.v / 100})`;
      loader.pct.textContent = String(Math.round(loader.v)).padStart(3, '0');
      loader.log.textContent = bootLog[Math.min(bootLog.length - 1, Math.floor(loader.v / 22))];
    },
  });
}

async function boot() {
  setProgress(25);
  let scene = null;
  try {
    await Promise.race([
      Promise.all([
        document.fonts.load('600 16px "JetBrains Mono Variable"'),
        document.fonts.load('700 16px "Space Grotesk Variable"'),
      ]),
      new Promise((r) => setTimeout(r, 2500)),
    ]);
    setProgress(55);
    const { createScene } = await import('./scene.js');
    setProgress(80);
    scene = createScene($('#stage'), { reducedMotion });
    scene.start();
    if (BENCH) window.__scene = scene;
  } catch (err) {
    console.warn('[3D] WebGL scene unavailable, using static fallback.', err);
    document.body.classList.add('no-webgl');
  }
  setProgress(100);
  await new Promise((r) => setTimeout(r, reducedMotion ? 0 : 750));
  initInteractions(scene);
  playIntro(scene);
}

/* intro ------------------------------------------------------------- */

function playIntro(scene) {
  document.body.classList.remove('is-loading');
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.to(loader.el, { yPercent: -100, duration: reducedMotion ? 0 : 1.1, ease: 'expo.inOut' })
    .set(loader.el, { display: 'none' })
    .from('#nav', { y: -30, autoAlpha: 0, duration: 1 }, '-=0.5')
    .from('[data-intro-line]', { yPercent: 115, duration: 1.3, stagger: 0.12 }, '-=1')
    .from('[data-intro]', { y: 26, autoAlpha: 0, duration: 1.1, stagger: 0.07 }, '-=1')
    .from('.rail', { autoAlpha: 0, duration: 1 }, '-=0.8');
  if (scene) tl.to(scene.state, { intro: 0, duration: reducedMotion ? 0 : 2.6, ease: 'expo.out' }, 0.35);

  $$('[data-count]').forEach((el) => {
    const o = { v: 0 };
    const pad = +el.dataset.pad || 1;
    gsap.to(o, {
      v: +el.dataset.count,
      duration: 1.6,
      delay: 1.2,
      ease: 'power2.out',
      onUpdate: () => (el.textContent = String(Math.round(o.v)).padStart(pad, '0')),
    });
  });
}

/* interactions ------------------------------------------------------ */

let closeMenu = () => {};

function initInteractions(scene) {
  /* headline + block reveals */
  $$('[data-split]').forEach((el) => {
    const words = splitWords(el);
    if (reducedMotion) return;
    gsap.from(words, {
      yPercent: 110,
      duration: 1.1,
      ease: 'expo.out',
      stagger: 0.045,
      scrollTrigger: { trigger: el, start: 'top 86%', once: true },
    });
  });

  if (!reducedMotion) {
    gsap.set('[data-reveal]', { y: 34, autoAlpha: 0 });
    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 90%',
      once: true,
      onEnter: (els) => gsap.to(els, { y: 0, autoAlpha: 1, duration: 1.1, ease: 'expo.out', stagger: 0.08 }),
    });
    gsap.set('.card', { y: 60, autoAlpha: 0 });
    ScrollTrigger.batch('.card', {
      start: 'top 92%',
      once: true,
      onEnter: (els) => gsap.to(els, { y: 0, autoAlpha: 1, duration: 1.2, ease: 'expo.out', stagger: 0.12 }),
    });
  }

  /* progress bar, rail, active nav */
  const sections = $$('[data-scene]');
  const navLinks = $$('[data-nav]');
  const railNum = $('#rail-num');
  const railLabel = $('#rail-label');
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => {
      $('#progress').style.transform = `scaleX(${self.progress})`;
      $('#rail-fill').style.transform = `scaleY(${self.progress})`;
      $('#nav').classList.toggle('is-scrolled', self.scroll() > 40);
    },
  });
  sections.forEach((sec, i) => {
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 55%',
      end: 'bottom 55%',
      onToggle: (self) => {
        if (!self.isActive) return;
        railNum.textContent = String(i).padStart(2, '0');
        railLabel.textContent = sec.dataset.label;
        navLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.nav === sec.id));
      },
    });
  });

  /* mobile menu */
  const burger = $('#burger');
  const menu = $('#menu');
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    document.body.classList.toggle('menu-open', open);
    if (open) {
      menu.hidden = false;
      gsap.fromTo(menu, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 });
      gsap.fromTo('.menu a', { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, ease: 'expo.out', stagger: 0.05 });
      lenis?.stop();
    } else if (!menu.hidden) {
      gsap.to(menu, { autoAlpha: 0, duration: 0.25, onComplete: () => (menu.hidden = true) });
      lenis?.start();
    }
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  closeMenu = () => setMenu(false);

  /* project filter */
  const grid = $('#project-grid');
  $('#filters').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-filter]');
    if (!btn || btn.classList.contains('is-active')) return;
    $$('.filter').forEach((b) => {
      const on = b === btn;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on);
    });
    const f = btn.dataset.filter;
    const cards = $$('.card', grid);
    gsap.killTweensOf(cards);
    gsap.to(cards, {
      autoAlpha: 0,
      y: 20,
      duration: reducedMotion ? 0 : 0.25,
      onComplete: () => {
        cards.forEach((c) => (c.hidden = !(f === 'All Projects' || c.dataset.category === f)));
        const shown = cards.filter((c) => !c.hidden);
        gsap.fromTo(
          shown,
          { autoAlpha: 0, y: 40 },
          { autoAlpha: 1, y: 0, duration: reducedMotion ? 0 : 0.9, ease: 'expo.out', stagger: 0.08 },
        );
        ScrollTrigger.refresh();
        scene?.measure();
      },
    });
  });

  /* spec dialog — 3D lab */
  const dialog = $('#spec');
  const panel = $('#spec-panel');
  const view = document.createElement('div'); // persistent canvas host, re-parented on every open
  view.className = 'lab__view';
  view.innerHTML = '<canvas></canvas><div class="lab__labels"></div>';
  let viewer = null;
  let viewerFailed = false;
  let openId = null;
  let touched = false;
  const keys = new Set();
  const KEYMAP = { ArrowUp: 'f', KeyW: 'f', ArrowDown: 'b', KeyS: 'b', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' };
  const pushInput = () => {
    viewer?.setInput((keys.has('f') ? 1 : 0) - (keys.has('b') ? 1 : 0), (keys.has('l') ? 1 : 0) - (keys.has('r') ? 1 : 0));
    $$('[data-drive]', panel).forEach((b) => b.classList.toggle('is-on', keys.has(b.dataset.drive)));
  };
  const syncExplode = (v) => {
    const range = $('#lab-explode', panel);
    const btn = $('[data-act="explode"]', panel);
    if (range) range.value = Math.round(v * 100);
    if (btn) btn.textContent = v > 0.5 ? 'Assemble' : 'Explode';
  };
  const syncSelect = (i) => {
    $$('.comp', panel).forEach((b) => {
      const on = +b.dataset.i === i;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-expanded', on);
      if (on) b.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    $('#lab-comps', panel)?.classList.toggle('has-active', i !== null);
  };

  async function mountViewer(p) {
    const stage = $('#lab-stage', panel);
    if (!viewer && !viewerFailed) {
      try {
        const { createViewer } = await import('./viewer.js');
        viewer = createViewer(view, { onSelect: syncSelect, onExplode: syncExplode });
        if (BENCH) window.__viewer = viewer;
        view.addEventListener('viewer:interact', () => {
          touched = true;
          $('[data-act="rotate"]', panel)?.setAttribute('aria-pressed', 'false');
        });
      } catch (err) {
        console.warn('[3D] viewer unavailable', err);
        viewerFailed = true;
      }
    }
    if (openId !== p.id || !dialog.open) return;
    if (!viewer) {
      stage.classList.add('is-fallback');
      stage.insertAdjacentHTML('afterbegin', `<img class="lab__fallback" src="${p.image}" alt="${esc(p.alt)}" />`);
      return;
    }
    stage.prepend(view);
    scene?.stop();
    viewer.start();
    const info = viewer.load(p.id);
    $('#lab-actions', panel).innerHTML = (info?.actions || [])
      .map((a) => `<button class="lab__btn lab__btn--accent" type="button" data-trigger="${a.id}" data-label="${esc(a.label)}" data-toggled="${esc(a.toggled || '')}">${esc(a.label)}</button>`)
      .join('');
    $('#lab-pad', panel).hidden = info?.drive !== 'manual';
    // open assembled, then split apart once so the exploded view is discovered
    setTimeout(() => {
      if (openId === p.id && dialog.open && !touched) viewer.setExplode(1);
    }, 1300);
  }

  const openSpec = (id) => {
    const p = projects.find((x) => x.id === id);
    if (!p) return;
    openId = id;
    touched = false;
    keys.clear();
    panel.innerHTML = specMarkup(p);
    dialog.showModal();
    panel.tabIndex = -1;
    panel.focus({ preventScroll: true });
    lenis?.stop();
    if (!reducedMotion) {
      gsap.fromTo(panel, { y: 40, autoAlpha: 0, scale: 0.97 }, { y: 0, autoAlpha: 1, scale: 1, duration: 0.7, ease: 'expo.out' });
      gsap.from($$('.lab__info > *', panel), { y: 20, autoAlpha: 0, duration: 0.8, ease: 'expo.out', stagger: 0.05, delay: 0.15 });
    }
    mountViewer(p);
  };
  const closeSpec = () => {
    if (!dialog.open) return;
    const done = () => dialog.close();
    if (reducedMotion) done();
    else gsap.to(panel, { y: 30, autoAlpha: 0, duration: 0.25, ease: 'power2.in', onComplete: done });
  };
  dialog.addEventListener('close', () => {
    openId = null;
    keys.clear();
    viewer?.stop();
    viewer?.unload();
    view.remove();
    scene?.start();
    lenis?.start();
  });
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeSpec();
  });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target.closest('[data-close]')) return closeSpec();
    const comp = e.target.closest('.comp');
    if (comp) {
      touched = true;
      if (viewer) viewer.select(+comp.dataset.i);
      else syncSelect(comp.classList.contains('is-active') ? null : +comp.dataset.i);
      return;
    }
    if (!viewer) return;
    const act = e.target.closest('[data-act]')?.dataset.act;
    const trig = e.target.closest('[data-trigger]');
    if (act || trig) touched = true;
    if (act === 'explode') viewer.setExplode(+$('#lab-explode', panel).value > 50 ? 0 : 1);
    if (act === 'reset') {
      viewer.setExplode(0);
      viewer.resetView();
    }
    if (act === 'rotate') {
      const on = !viewer.autoRotate;
      viewer.setAutoRotate(on);
      e.target.closest('[data-act]').setAttribute('aria-pressed', on);
    }
    if (trig) {
      const state = viewer.trigger(trig.dataset.trigger);
      if (trig.dataset.toggled) {
        trig.textContent = state ? trig.dataset.toggled : trig.dataset.label;
        trig.classList.toggle('is-on', !!state);
      }
    }
  });
  dialog.addEventListener('input', (e) => {
    if (e.target.id !== 'lab-explode' || !viewer) return;
    touched = true;
    viewer.setExplode(e.target.value / 100);
  });
  // driving: on-screen pad + keyboard
  const padSet = (e, on) => {
    const b = e.target.closest?.('[data-drive]');
    if (!b) return;
    touched = true;
    if (on) {
      keys.add(b.dataset.drive);
      b.setPointerCapture?.(e.pointerId);
    } else keys.delete(b.dataset.drive);
    pushInput();
  };
  dialog.addEventListener('pointerdown', (e) => padSet(e, true));
  dialog.addEventListener('pointerup', (e) => padSet(e, false));
  dialog.addEventListener('pointercancel', (e) => padSet(e, false));
  dialog.addEventListener('contextmenu', (e) => e.target.closest('[data-drive]') && e.preventDefault());
  const onKey = (e, on) => {
    const k = KEYMAP[e.code];
    if (!k || !dialog.open || $('#lab-pad', panel)?.hidden !== false) return;
    if (e.target.closest?.('input, textarea')) return;
    e.preventDefault();
    touched = true;
    on ? keys.add(k) : keys.delete(k);
    pushInput();
  };
  window.addEventListener('keydown', (e) => onKey(e, true));
  window.addEventListener('keyup', (e) => onKey(e, false));
  window.addEventListener('blur', () => {
    keys.clear();
    pushInput();
  });
  grid.addEventListener('click', (e) => {
    const open = e.target.closest('[data-open]');
    if (open) return openSpec(open.dataset.open);
    if (e.target.closest('a')) return;
    const card = e.target.closest('.card');
    if (card) openSpec(card.dataset.id);
  });

  /* contact */
  const toastEl = $('#toast');
  let toastTimer;
  const toast = (msg) => {
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 2600);
  };
  $('#copy-email').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      toast('Email copied to clipboard');
    } catch {
      toast(`Email: ${profile.email}`);
    }
  });
  $('#contact-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const subject = d.get('topic') || `Portfolio enquiry from ${d.get('name')}`;
    const body = `${d.get('message')}\n\n— ${d.get('name')} (${d.get('email')})`;
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    toast('Opening your mail app…');
  });

  /* pointer-driven polish (desktop only) */
  if (finePointer && !reducedMotion) {
    initCursor();
    initTilt();
    initMagnetic();
  }

  ScrollTrigger.refresh();
}

function initCursor() {
  const cursor = $('#cursor');
  const dot = $('i', cursor);
  const ring = $('b', cursor);
  document.body.classList.add('has-cursor');
  const dx = gsap.quickTo(dot, 'x', { duration: 0.08 });
  const dy = gsap.quickTo(dot, 'y', { duration: 0.08 });
  const rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' });
  const ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });
  window.addEventListener('pointermove', (e) => {
    dx(e.clientX);
    dy(e.clientY);
    rx(e.clientX);
    ry(e.clientY);
    cursor.classList.add('is-ready');
  });
  document.addEventListener('pointerover', (e) => {
    const t = e.target;
    cursor.classList.toggle('is-link', !!t.closest('a, button, .card, .filter, input, textarea'));
    cursor.classList.toggle('is-grab', !!t.closest('#hero') && !t.closest('a, button'));
  });
  document.addEventListener('pointerleave', () => cursor.classList.remove('is-ready'));
}

function initTilt() {
  $$('[data-tilt]').forEach((el) => {
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3' });
    gsap.set(el, { transformPerspective: 1100, transformStyle: 'preserve-3d' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      ry((px - 0.5) * 9);
      rx((0.5 - py) * 7);
      el.style.setProperty('--gx', `${px * 100}%`);
      el.style.setProperty('--gy', `${py * 100}%`);
    });
    el.addEventListener('pointerleave', () => {
      rx(0);
      ry(0);
    });
  });
}

function initMagnetic() {
  $$('[data-magnetic]').forEach((el) => {
    const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' });
    const y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.22);
      y((e.clientY - r.top - r.height / 2) * 0.3);
    });
    el.addEventListener('pointerleave', () => {
      x(0);
      y(0);
    });
  });
}

boot();
