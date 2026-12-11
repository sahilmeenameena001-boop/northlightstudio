import '@fontsource-variable/bricolage-grotesque/standard.css';
import '@fontsource-variable/instrument-sans/standard.css';
import '@fontsource-variable/bodoni-moda/index.css';
import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import Lenis from 'lenis';
import { MARKS } from './marks.js';

gsap.registerPlugin(ScrollTrigger, SplitText, MorphSVGPlugin);

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const desktop = matchMedia('(min-width: 901px)');
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const EASE = 'expo.out';

/* ---------- Smooth scroll */
let lenis = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ---------- Lights up, lights down: the page takes the lighting of the section in view */
function lighting() {
  const zones = $$('main [data-theme], .foot');
  let current = document.body.dataset.theme;
  const read = () => {
    const line = innerHeight * 0.55;
    let theme = current;
    for (const el of zones) {
      const r = el.getBoundingClientRect();
      if (r.top <= line && r.bottom > line) { theme = el.dataset.theme; break; }
    }
    if (theme !== current) document.body.dataset.theme = current = theme;
  };
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: read, onRefresh: read });
  read();
}

/* ---------- Logo morphs */
function morphLoop(path, shapes, { hold = 1.1, dur = 0.9 } = {}) {
  const tl = gsap.timeline({ repeat: -1, defaults: { duration: dur, ease: 'power3.inOut' } });
  shapes.forEach((s) => tl.to(path, { morphSVG: MARKS[s] }, `+=${hold}`));
  return tl;
}

function brandMark() {
  const brand = $('.brand');
  const path = $('.brand .mark__shape');
  if (!path || reduce) return;
  const tl = gsap.timeline({ paused: true, defaults: { duration: 0.6, ease: 'power3.inOut' } }).to(path, { morphSVG: MARKS.circle });
  brand.addEventListener('pointerenter', () => tl.play());
  brand.addEventListener('pointerleave', () => tl.reverse());
}

function footMark() {
  const path = $('.foot .mark__shape');
  if (!path || reduce) return;
  const tl = morphLoop(path, ['circle', 'square'], { hold: 1.4 });
  ScrollTrigger.create({ trigger: '.foot', start: 'top bottom', onToggle: (s) => (s.isActive ? tl.play() : tl.pause()) });
  $$('.founder .mark__shape').forEach((p, i) => {
    const t = morphLoop(p, ['circle', 'square'], { hold: 1.6 + i * 0.5 });
    ScrollTrigger.create({ trigger: p, start: 'top bottom', end: 'bottom top', onToggle: (s) => (s.isActive ? t.play() : t.pause()) });
  });
}

/* ---------- Loader (first visit) and iris (between pages) */
function opening(done) {
  const loader = $('.loader');
  const iris = $('.iris');
  iris.style.animation = 'none';
  const seen = root.classList.contains('seen');
  try { sessionStorage.setItem('nl-seen', '1'); } catch (e) { /* private mode */ }

  if (reduce) {
    loader.remove();
    gsap.set(iris, { clipPath: 'circle(0% at 50% 50%)' });
    return done();
  }
  if (seen) {
    loader.remove();
    gsap.fromTo(iris, { clipPath: 'circle(150% at 50% 50%)' }, { clipPath: 'circle(0% at 50% 50%)', duration: 0.9, ease: 'power3.inOut' });
    return gsap.delayedCall(0.25, done);
  }
  lenis?.stop();
  const path = $('.mark__shape', loader);
  const word = $('.loader__word', loader);
  gsap.timeline({ defaults: { ease: 'power3.inOut' } })
    .from(path, { scale: 0, transformOrigin: '50% 50%', duration: 0.5, ease: 'back.out(2)' })
    .to(path, { morphSVG: MARKS.circle, duration: 0.9 }, '+=0.15')
    .to(path, { morphSVG: MARKS.square, duration: 0.9 }, '+=0.5')
    .to(word, { width: 'auto', duration: 0.9, ease: 'expo.inOut' }, '-=0.25')
    .to(loader, { clipPath: 'circle(0% at 50% 50%)', duration: 0.9, onStart: () => { lenis?.start(); done(); } }, '+=0.5')
    .set(loader, { display: 'none' });
  gsap.set(loader, { clipPath: 'circle(150% at 50% 50%)' });
}

function pageLinks() {
  const iris = $('.iris');
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname) {
      if (url.hash) { const t = $(url.hash); if (t) { e.preventDefault(); lenis ? lenis.scrollTo(t, { offset: -80 }) : t.scrollIntoView(); } }
      return;
    }
    if (reduce) return;
    e.preventDefault();
    const at = `${(e.clientX / innerWidth) * 100}% ${(e.clientY / innerHeight) * 100}%`;
    gsap.fromTo(iris, { clipPath: `circle(0% at ${at})` }, { clipPath: `circle(150% at ${at})`, duration: 0.7, ease: 'power3.inOut', onComplete: () => (location.href = url.href) });
  });
  addEventListener('pageshow', (e) => e.persisted && gsap.set(iris, { clipPath: 'circle(0% at 50% 50%)' }));
}

/* ---------- Header */
function header() {
  const head = $('.head');
  const burger = $('.burger');
  const nav = $('.nav');
  let last = 0;
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => {
      const y = self.scroll();
      head.classList.toggle('is-solid', y > 80);
      if (!document.body.classList.contains('nav-open')) head.classList.toggle('is-away', y > 400 && y > last);
      last = y;
    },
  });
  burger.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') !== 'true';
    burger.setAttribute('aria-expanded', open);
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
    open ? lenis?.stop() : lenis?.start();
    if (open && !reduce) gsap.from($$('a', nav), { yPercent: 60, opacity: 0, stagger: 0.06, duration: 0.7, ease: EASE, delay: 0.15 });
  });
}

/* ---------- Hero */
function heroSetup() {
  const hero = $('.hero');
  if (!hero) return () => {};
  const slides = $$('.hero__slide', hero);
  const label = $('.hud__label', hero);
  const tc = $('.hud__tc', hero);
  let i = 0;
  const show = (n) => {
    slides[i].classList.remove('is-on');
    i = n % slides.length;
    slides[i].classList.add('is-on');
    label.textContent = slides[i].dataset.label;
  };
  label.textContent = slides[0]?.dataset.label || '';
  const video = $('.hero__video', hero);
  if (video && reduce) { video.removeAttribute('autoplay'); video.pause(); }
  if (video && !reduce) {
    video.play().catch(() => {});
    ScrollTrigger.create({ trigger: hero, start: 'top bottom', end: 'bottom top', onToggle: (s) => (s.isActive ? video.play().catch(() => {}) : video.pause()) });
  }
  if (slides.length > 1 && !reduce) setInterval(() => document.visibilityState === 'visible' && show(i + 1), 4200);

  const t0 = performance.now();
  const two = (n) => String(n).padStart(2, '0');
  if (!reduce) gsap.ticker.add(() => {
    const s = (performance.now() - t0) / 1000;
    tc.textContent = `${two(Math.floor(s / 3600))}:${two(Math.floor(s / 60) % 60)}:${two(Math.floor(s) % 60)}:${two(Math.floor((s % 1) * 25))}`;
  });

  const lines = $$('.hero__title .line > span', hero);
  const rest = [$('.hero__sub', hero), $('.hero__actions', hero)];
  if (reduce) return () => {};
  gsap.set(lines, { yPercent: 110 });
  gsap.set(rest, { opacity: 0, y: 24 });
  gsap.set('.hud', { opacity: 0 });

  const stage = $('.hero__stage', hero);
  const m = desktop.matches;
  gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: '+=90%', pin: true, scrub: 0.6 } })
    .to(stage, { '--it': m ? '13%' : '16%', '--ix': m ? '23%' : '7%', '--ib': m ? '27%' : '34%', '--rad': '10px', '--shade': 0.25, ease: 'power2.inOut' }, 0)
    .to('.hero__copy', { yPercent: -18, opacity: 0, ease: 'power2.in', duration: 0.45 }, 0)
    .to(slides, { scale: 1.08, ease: 'none' }, 0);

  return () => {
    gsap.timeline({ defaults: { ease: EASE } })
      .to(lines, { yPercent: 0, duration: 1.2, stagger: 0.12 })
      .to(rest, { opacity: 1, y: 0, duration: 0.9, stagger: 0.1 }, '-=0.7')
      .to('.hud', { opacity: 1, duration: 0.6 }, '-=0.6');
  };
}

/* ---------- Text */
function text() {
  if (reduce) return;
  $$('[data-split]').forEach((el) => {
    SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      autoSplit: true,
      onSplit: (self) => gsap.from(self.lines, { yPercent: 105, duration: 1.1, ease: EASE, stagger: 0.09, scrollTrigger: { trigger: el, start: 'top 88%', once: true } }),
    });
  });
  $$('[data-words]').forEach((el) => {
    const split = SplitText.create(el, { type: 'words', wordsClass: 'w' });
    gsap.to(split.words, { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 55%', scrub: 0.4 } });
  });
}

/* ---------- Scenes */
function scenes() {
  if (reduce) return;
  const mm = gsap.matchMedia();

  mm.add('(min-width: 901px)', () => {
    $$('.strip').forEach((strip) => {
      const track = $('.strip__track', strip);
      const dist = () => Math.max(0, track.scrollWidth - innerWidth);
      gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: strip, start: 'center center', end: () => `+=${dist()}`, pin: true, scrub: 0.5, invalidateOnRefresh: true, anticipatePin: 1 } });
    });
    $$('.fan').forEach((fan) => {
      $$('.film', fan).forEach((f, i) => gsap.fromTo(f, { yPercent: 10 + i * 7 }, { yPercent: -6 - i * 5, ease: 'none', scrollTrigger: { trigger: fan, start: 'top bottom', end: 'bottom top', scrub: 0.6 } }));
    });
    $$('.sheet, .gallery__grid').forEach((g) => {
      $$('.shot', g).forEach((s, i) => gsap.fromTo($('img', s), { yPercent: -5 }, { yPercent: 5, scale: 1.1, ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'bottom top', scrub: true } }) && i);
    });
  });

  $$('.wide .film').forEach((f) => {
    const m = $('.film__media', f);
    gsap.fromTo(m, { '--clip': '14%' }, { '--clip': '0%', ease: 'none', scrollTrigger: { trigger: f, start: 'top 92%', end: 'top 30%', scrub: 0.5 } });
    gsap.fromTo($('img', m), { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  $$('.case__bg img, .craft__media img').forEach((img) => {
    gsap.fromTo(img, { yPercent: 0 }, { yPercent: -13, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // Things that simply arrive
  const arrive = '.fan .film, .all__grid .film, .reel__grid .film, .shot, .index li, .svc__list li, .person, .card, .form, .founder, .values__list li, .steps__list li, .craft__copy p, .ticks li, .story__copy p, .client__side > *, .client__project';
  gsap.set(arrive, { opacity: 0, y: 36 });
  ScrollTrigger.batch(arrive, { start: 'top 92%', once: true, onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1, ease: EASE, stagger: 0.07, overwrite: true }) });

  $$('.client__name').forEach((n) => {
    SplitText.create(n, { type: 'words,chars', mask: 'chars', onSplit: (s) => gsap.from(s.chars, { yPercent: 110, duration: 1, ease: EASE, stagger: 0.035, scrollTrigger: { trigger: n, start: 'top 90%', once: true } }) });
  });

  // Marquee keeps moving, and leans into the scroll
  $$('.marquee__row').forEach((row) => {
    const tw = gsap.to(row, { xPercent: -50, duration: 34, ease: 'none', repeat: -1 });
    ScrollTrigger.create({ trigger: row, start: 'top bottom', end: 'bottom top', onUpdate: (s) => gsap.to(tw, { timeScale: 1 + Math.min(6, Math.abs(s.getVelocity()) / 300), duration: 0.3, overwrite: true }) });
  });
}

/* ---------- Films: hover loop, viewer */
function films() {
  $$('.film[data-loop]').forEach((f) => {
    let v;
    f.addEventListener('pointerenter', () => {
      if (!fine) return;
      if (!v) {
        v = Object.assign(document.createElement('video'), { src: f.dataset.loop, muted: true, loop: true, playsInline: true, preload: 'auto' });
        v.addEventListener('playing', () => v.classList.add('is-on'), { once: true });
        $('.film__media', f).insertBefore(v, $('.film__play', f));
      }
      v.play().catch(() => {});
    });
    f.addEventListener('pointerleave', () => v?.pause());
  });

  const box = $('.box');
  const stage = $('.box__stage');
  let from = null;
  const close = () => {
    if (box.hidden) return;
    gsap.to(box, { opacity: 0, duration: 0.3, onComplete: () => { box.hidden = true; stage.replaceChildren(); lenis?.start(); from?.focus(); } });
  };
  document.addEventListener('click', (e) => {
    const t = e.target.closest('.film, .shot');
    if (!t) return;
    from = t;
    const el = t.dataset.film
      ? Object.assign(document.createElement('video'), { src: t.dataset.film, poster: t.dataset.poster, controls: true, autoplay: true, playsInline: true })
      : Object.assign(document.createElement('img'), { src: t.dataset.poster, alt: `${t.dataset.client}: ${t.dataset.title}` });
    stage.replaceChildren(el);
    $('.box__client').textContent = t.dataset.client;
    $('.box__title').textContent = t.dataset.title;
    box.hidden = false;
    lenis?.stop();
    gsap.fromTo(box, { opacity: 0 }, { opacity: 1, duration: 0.35 });
    if (!reduce) gsap.fromTo(el, { scale: 0.94, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.7, ease: EASE });
    $('.box__close').focus();
  });
  $('.box__close').addEventListener('click', close);
  box.addEventListener('click', (e) => (e.target === box || e.target === stage) && close());
  addEventListener('keydown', (e) => e.key === 'Escape' && close());

  // Filter chips on the work page
  const chips = $$('.chip');
  chips.forEach((c) => c.addEventListener('click', () => {
    chips.forEach((x) => x.classList.toggle('is-on', x === c));
    const cards = $$('.all__grid .film');
    cards.forEach((f) => f.classList.toggle('is-out', c.dataset.filter !== 'all' && f.dataset.kind !== c.dataset.filter));
    if (!reduce) gsap.fromTo(cards.filter((f) => !f.classList.contains('is-out')), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, ease: EASE, stagger: 0.03, overwrite: true });
    ScrollTrigger.refresh();
  }));
}

/* ---------- Grade comparison */
function grade() {
  const view = $('.grade__view');
  if (!view) return;
  const range = $('.grade__range', view);
  const set = (v) => view.style.setProperty('--p', `${v}%`);
  range.addEventListener('input', () => set(range.value));
  if (reduce) return;
  const o = { v: 50 };
  gsap.timeline({ scrollTrigger: { trigger: view, start: 'top 65%', once: true }, onUpdate: () => { set(o.v); range.value = o.v; } })
    .to(o, { v: 82, duration: 0.9, ease: 'power2.inOut' })
    .to(o, { v: 24, duration: 1.2, ease: 'power2.inOut' })
    .to(o, { v: 50, duration: 0.8, ease: 'power2.inOut' });
}

/* ---------- Pointer: cursor label and the client preview */
function pointer() {
  if (!fine || reduce) return;
  const cur = $('.cursor');
  const lab = $('span', cur);
  const x = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3' });
  const y = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3' });
  addEventListener('pointermove', (e) => { x(e.clientX); y(e.clientY); });
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('[data-cursor]');
    cur.classList.toggle('is-label', Boolean(t));
    if (t) lab.textContent = t.dataset.cursor;
  });

  const rows = $$('.index__row[data-preview]').filter((r) => r.dataset.preview);
  if (!rows.length) return;
  const peek = document.createElement('div');
  peek.className = 'peek';
  const img = document.createElement('img');
  img.alt = '';
  peek.append(img);
  document.body.append(peek);
  const px = gsap.quickTo(peek, 'x', { duration: 0.6, ease: 'power3' });
  const py = gsap.quickTo(peek, 'y', { duration: 0.6, ease: 'power3' });
  addEventListener('pointermove', (e) => { px(e.clientX + innerWidth * 0.12); py(e.clientY); });
  const hide = () => gsap.to(peek, { opacity: 0, scale: 0.7, duration: 0.25, overwrite: true });
  rows.forEach((r) => {
    r.addEventListener('pointerenter', () => { img.src = r.dataset.preview; gsap.to(peek, { opacity: 1, scale: 1, rotate: gsap.utils.random(-5, 5), duration: 0.5, ease: EASE, overwrite: true }); });
    r.addEventListener('pointerleave', hide);
  });
  // Scrolling moves the rows out from under the pointer without a pointerleave, so put the preview away.
  addEventListener('scroll', hide, { passive: true });
  addEventListener('wheel', hide, { passive: true });
}

/* ---------- Contact form: opens WhatsApp with the brief written out */
function form() {
  const f = $('.form');
  if (!f) return;
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = new FormData(f);
    const needs = d.getAll('need');
    const lines = [
      `Hi Northlight Studio, this is ${d.get('name')}.`,
      `Event: ${d.get('event')}`,
      d.get('date') && `Date: ${d.get('date')}`,
      d.get('city') && `City: ${d.get('city')}`,
      needs.length && `We need: ${needs.join(', ')}`,
      d.get('note') && `Notes: ${d.get('note')}`,
    ].filter(Boolean);
    open(`https://wa.me/${f.dataset.wa}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
  });
}

/* ---------- Go */
const intro = heroSetup();
lighting();
header();
text();
scenes();
films();
grade();
pointer();
form();
brandMark();
footMark();
pageLinks();
opening(intro);
addEventListener('load', () => ScrollTrigger.refresh());
document.fonts?.ready.then(() => ScrollTrigger.refresh());
