// Generates every HTML page from src/content.mjs and src/media.json.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { about, brands, clients, featured, grade, hero, kinds, manifesto, nav, process as steps, services, site } from '../src/content.mjs';
import { MARKS } from '../src/marks.js';

const root = resolve(import.meta.dirname, '..');
const media = JSON.parse(readFileSync(resolve(root, 'src/media.json'), 'utf-8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const pages = [];

const film = (id) => media.films[id] || {};
const hasMedia = (id) => Boolean(film(id).poster);
const time = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
const clientOf = (id) => clients.find((c) => c.films.some((f) => f.id === id));
const photosOf = (c) => (c.photos || []).map((id) => (media.photos[c.photoSet] || []).find((p) => p.id === id)).filter(Boolean);
const cover = (c) => (c.films[0] && film(c.films[0].id).poster ? film(c.films[0].id) : photosOf(c)[0] ? { poster: photosOf(c)[0].src, small: photosOf(c)[0].small, w: photosOf(c)[0].w, h: photosOf(c)[0].h } : {});

const mark = (cls = '', shape = 'square') =>
  `<svg class="mark ${cls}" viewBox="0 0 100 100" aria-hidden="true"><path class="mark__shape" fill-rule="evenodd" d="${MARKS[shape]}"/></svg>`;

function filmCard(f, c, { eager = false } = {}) {
  const m = film(f.id);
  if (!m.poster) return '';
  const port = m.h > m.w;
  const meta = [kinds[f.kind], m.dur ? time(m.full || m.dur) : ''].filter(Boolean);
  return `<button type="button" class="film ${port ? 'film--port' : 'film--land'}" data-cursor="${m.film ? 'Play' : 'View'}" data-poster="${m.poster}" ${m.film ? `data-film="${m.film}"` : ''} ${m.loop ? `data-loop="${m.loop}"` : ''} data-title="${esc(f.title)}" data-client="${esc(c.name)}" data-kind="${f.kind}">
    <span class="film__media" style="aspect-ratio:${m.w}/${m.h}"><img src="${m.small}" alt="${esc(`${c.name}: ${f.title}`)}" width="${m.w}" height="${m.h}" ${eager ? '' : 'loading="lazy"'} decoding="async">${m.film ? '<span class="film__play" aria-hidden="true"></span>' : ''}</span>
    <span class="film__cap"><span class="film__title">${esc(f.title)}</span>${meta.map((x) => `<span class="film__meta">${x}</span>`).join('')}</span>
  </button>`;
}

function photoCard(p, c, i) {
  return `<button type="button" class="shot" data-cursor="View" data-poster="${p.src}" data-title="${esc(c.project)}" data-client="${esc(c.name)}" style="--r:${(p.w / p.h).toFixed(3)}">
    <img src="${p.small}" alt="${esc(`${c.name}, photograph ${i + 1}`)}" width="${p.w}" height="${p.h}" loading="lazy" decoding="async">
  </button>`;
}

const roles = (c) => `<ul class="roles">${c.roles.map((r) => `<li>${r}</li>`).join('')}</ul>`;

function shell({ path, title, desc, body, theme = 'day', cls = '' }) {
  const depth = path.split('/').length - 1;
  const here = '/' + path.replace(/index\.html$/, '');
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#0b0e11">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:image" content="${film(hero.slides[0]).poster || ''}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<script>document.documentElement.classList.add('js');try{if(sessionStorage.getItem('nl-seen'))document.documentElement.classList.add('seen')}catch(e){}</script>
<script type="module" src="/src/main.js"></script>
</head>
<body class="${cls}" data-theme="${theme}">
<a class="skip" href="#main">Skip to content</a>
<div class="loader" aria-hidden="true">
  <div class="loader__inner">${mark('loader__mark', 'dot')}<span class="loader__word"><span>Northlight</span> <em>Studio</em></span></div>
</div>
<div class="iris" aria-hidden="true"></div>
<header class="head">
  <a class="brand" href="/" aria-label="${site.name}, home">${mark('brand__mark')}<span class="brand__word">Northlight <em>Studio</em></span></a>
  <nav class="nav" id="nav" aria-label="Main">
    ${nav.map((n) => `<a href="${n.href}" ${here.startsWith(n.href) ? 'aria-current="page"' : ''}>${n.label}</a>`).join('\n    ')}
  </nav>
  <a class="head__cta" href="tel:${site.people[0].tel}">Call the studio</a>
  <button class="burger" type="button" aria-expanded="false" aria-controls="nav"><span class="sr">Menu</span><i></i><i></i></button>
</header>
<main id="main">
${body}
</main>
<footer class="foot" data-theme="dark">
  <div class="foot__top">
    <div class="foot__mark">${mark('foot__svg')}</div>
    <div class="foot__call">
      <p class="foot__lead">Have a date in the diary?</p>
      <a class="foot__big" href="/contact/">Book the crew</a>
    </div>
  </div>
  <div class="foot__grid">
    <div>
      <p class="foot__h">Pages</p>
      <ul><li><a href="/">Home</a></li>${nav.map((n) => `<li><a href="${n.href}">${n.label}</a></li>`).join('')}</ul>
    </div>
    <div>
      <p class="foot__h">Clients</p>
      <ul>${clients.slice(0, 6).map((c) => `<li><a href="/work/${c.slug}/">${c.name}</a></li>`).join('')}</ul>
    </div>
    <div>
      <p class="foot__h">Talk to us</p>
      <ul>${site.people.map((p) => `<li><a href="tel:${p.tel}">${p.phone}</a><span>${p.name}, ${p.role}</span></li>`).join('')}
      <li><a href="${site.instagram}" target="_blank" rel="noopener">Instagram ${site.instagramHandle}</a></li></ul>
    </div>
  </div>
  <p class="foot__legal">© ${new Date().getFullYear()} ${site.name}. Films and photographs shown belong to the studio and its clients.</p>
</footer>
<div class="cursor" aria-hidden="true"><span></span></div>
<div class="box" role="dialog" aria-modal="true" aria-label="Viewer" hidden>
  <button class="box__close" type="button">Close</button>
  <div class="box__stage"></div>
  <p class="box__cap"><span class="box__client"></span><span class="box__title"></span></p>
</div>
</body>
</html>
`;
  const out = resolve(root, path);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
  pages.push(path);
  void depth;
}

const head = (c) => `<header class="client__head">
    <p class="client__project">${esc(c.project)}</p>
    <h2 class="client__name"><a href="/work/${c.slug}/">${esc(c.name)}</a></h2>
    <div class="client__side"><p>${esc(c.summary)}</p>${roles(c)}<a class="link" href="/work/${c.slug}/">Open the project</a></div>
  </header>`;

function clientSection(c) {
  const dark = c.layout === 'strip' || c.layout === 'sheet';
  let inner = '';
  if (c.layout === 'strip') inner = `<div class="strip"><div class="strip__track">${c.films.map((f) => filmCard(f, c)).join('')}</div></div>`;
  if (c.layout === 'fan') inner = `<div class="fan">${c.films.slice(0, 4).map((f) => filmCard(f, c)).join('')}</div>`;
  if (c.layout === 'wide') inner = `<div class="wide">${c.films.slice(0, 1).map((f) => filmCard(f, c)).join('')}</div>`;
  if (c.layout === 'sheet') inner = `<div class="sheet">${photosOf(c).slice(0, 9).map((p, i) => photoCard(p, c, i)).join('')}</div>`;
  return `<section class="client client--${c.layout}" id="${c.slug}" data-theme="${dark ? 'dark' : 'day'}">
  ${head(c)}
  ${inner}
</section>`;
}

const cta = `<section class="cta" data-theme="day">
  <h2 class="cta__title" data-split>Tell us the date. We’ll bring the crew.</h2>
  <div class="cta__people">${site.people
    .map((p) => `<a class="person" href="tel:${p.tel}"><span class="person__role">${p.role}</span><span class="person__name">${p.name}</span><span class="person__phone">${p.phone}</span></a>`)
    .join('')}</div>
</section>`;

const marquee = `<section class="brands" data-theme="day" aria-label="Brands we have filmed for">
  <p class="brands__label">Who we have shot for</p>
  <div class="marquee"><div class="marquee__row">${[0, 1].map((k) => `<ul ${k ? 'aria-hidden="true"' : ''}>${brands.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`).join('')}</div></div>
</section>`;

// ---------- Home
{
  const slides = hero.slides.filter(hasMedia);
  const g = film(grade.film);
  const body = `<section class="hero" data-theme="dark">
  <div class="hero__stage">
    <div class="hero__frame">
      ${media.reel
        ? `<video class="hero__slide hero__video is-on" src="${media.reel.src}" poster="${film(slides[0]).poster}" autoplay muted loop playsinline preload="auto" data-label="Showreel"></video>`
        : slides.map((id, i) => `<img class="hero__slide${i ? '' : ' is-on'}" src="${film(id).poster}" alt="" data-label="${esc(clientOf(id)?.name || '')}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async">`).join('\n      ')}
    </div>
    <div class="hud" aria-hidden="true">
      <i class="hud__c hud__c--tl"></i><i class="hud__c hud__c--tr"></i><i class="hud__c hud__c--bl"></i><i class="hud__c hud__c--br"></i>
      <span class="hud__rec"><b></b><span class="hud__tc">00:00:00:00</span></span>
      <span class="hud__label"></span>
    </div>
  </div>
  <div class="hero__copy">
    <h1 class="hero__title">${hero.lines.map((l) => `<span class="line"><span>${esc(l)}</span></span>`).join('')}</h1>
    <p class="hero__sub">${esc(hero.sub)}</p>
    <div class="hero__actions"><a class="btn" href="/work/">See the work</a><a class="link link--light" href="/contact/">Book a shoot</a></div>
  </div>
</section>

<section class="manifesto" data-theme="day">
  <p class="manifesto__text" data-words>${esc(manifesto)}</p>
  <ul class="manifesto__list">${services.map((s) => `<li><a href="/services/#${s.id}">${s.name}</a></li>`).join('')}</ul>
</section>

${featured.map((s) => clientSection(clients.find((c) => c.slug === s))).join('\n\n')}

<section class="more" data-theme="day">
  <h2 class="more__title" data-split>More clients, more nights.</h2>
  <ul class="index">${clients
    .filter((c) => !featured.includes(c.slug))
    .map((c) => `<li><a class="index__row" href="/work/${c.slug}/" data-preview="${cover(c).small || ''}"><span class="index__name">${esc(c.name)}</span><span class="index__project">${esc(c.project)}</span></a></li>`)
    .join('')}</ul>
  <a class="btn btn--ink" href="/work/">All work</a>
</section>

<section class="grade" data-theme="dark">
  <div class="grade__copy">
    <h2 data-split>The grade is where it starts to feel like the day.</h2>
    <p>Drag the line. On one side is a flat, ungraded look, the way footage leaves the camera. On the other is the finished grade.</p>
  </div>
  <div class="grade__view" style="aspect-ratio:${g.w}/${g.h}">
    <img class="grade__after" src="${g.poster}" alt="A graded frame from one of our aftermovies" loading="lazy">
    <div class="grade__before"><img src="${g.poster}" alt="" loading="lazy"></div>
    <span class="grade__tag grade__tag--a">Flat</span><span class="grade__tag grade__tag--b">Graded</span>
    <input class="grade__range" type="range" min="0" max="100" value="50" aria-label="Compare flat and graded">
    <i class="grade__line"></i>
  </div>
</section>

<section class="svc" data-theme="day">
  <h2 class="svc__title" data-split>Four crafts, one crew.</h2>
  <ul class="svc__list">${services.map((s) => `<li><a class="svc__row" href="/services/#${s.id}"><span class="svc__name">${s.name}</span><span class="svc__text">${esc(s.short)}</span></a></li>`).join('')}</ul>
</section>

${marquee}
${cta}`;
  shell({ path: 'index.html', title: `${site.name} | ${site.line}`, desc: site.description, body, theme: 'dark', cls: 'home' });
}

// ---------- Work index
{
  const all = clients.flatMap((c) => c.films.filter((f) => hasMedia(f.id)).map((f) => ({ f, c })));
  const used = [...new Set(all.map((x) => x.f.kind))];
  const body = `<section class="top" data-theme="day">
  <h1 class="top__title" data-split>Work</h1>
  <p class="top__sub">${clients.length} clients and projects. ${all.length} films and one photography set, shot, edited and graded by the same crew.</p>
</section>
<section class="more more--page" data-theme="day">
  <ul class="index">${clients
    .map((c) => `<li><a class="index__row" href="/work/${c.slug}/" data-preview="${cover(c).small || ''}"><span class="index__name">${esc(c.name)}</span><span class="index__project">${esc(c.project)}</span></a></li>`)
    .join('')}</ul>
</section>
<section class="all" data-theme="dark">
  <div class="all__head">
    <h2 data-split>Every film</h2>
    <div class="chips" role="group" aria-label="Filter films"><button type="button" class="chip is-on" data-filter="all">All</button>${used.map((k) => `<button type="button" class="chip" data-filter="${k}">${kinds[k]}s</button>`).join('')}</div>
  </div>
  <div class="all__grid">${all.map(({ f, c }) => filmCard(f, c)).join('')}</div>
</section>
${cta}`;
  shell({ path: 'work/index.html', title: `Work | ${site.name}`, desc: `Films and photographs by ${site.name} for ${brands.slice(0, 6).join(', ')} and more.`, body });
}

// ---------- Client pages
clients.forEach((c, i) => {
  const next = clients[(i + 1) % clients.length];
  const cv = cover(c);
  const ph = photosOf(c);
  const body = `<section class="case" data-theme="dark">
  <div class="case__bg">${cv.poster ? `<img src="${cv.poster}" alt="" fetchpriority="high">` : ''}</div>
  <div class="case__copy">
    <p class="case__back"><a class="link link--light" href="/work/">All work</a></p>
    <h1 class="case__name" data-split>${esc(c.name)}</h1>
    <p class="case__project">${esc(c.project)}</p>
  </div>
</section>
<section class="brief" data-theme="day">
  <p class="brief__text" data-words>${esc(c.summary)}</p>
  <div class="brief__side"><p class="brief__h">What we did</p>${roles(c)}</div>
</section>
${c.films.length ? `<section class="reel" data-theme="day">
  <h2 class="reel__title">${c.films.length > 1 ? 'The films' : 'The film'}</h2>
  <div class="reel__grid ${c.films.every((f) => film(f.id).h > film(f.id).w) ? 'reel__grid--port' : ''}">${c.films.map((f, k) => filmCard(f, c, { eager: k < 2 })).join('')}</div>
</section>` : ''}
${ph.length ? `<section class="gallery" data-theme="dark">
  <h2 class="reel__title">The photographs</h2>
  <div class="gallery__grid">${ph.map((p, k) => photoCard(p, c, k)).join('')}</div>
</section>` : ''}
<a class="next" href="/work/${next.slug}/" data-theme="dark" data-cursor="Next">
  <span class="next__bg">${cover(next).small ? `<img src="${cover(next).poster}" alt="" loading="lazy">` : ''}</span>
  <span class="next__label">Next project</span><span class="next__name">${esc(next.name)}</span>
</a>`;
  shell({ path: `work/${c.slug}/index.html`, title: `${c.name} | ${site.name}`, desc: `${c.project}. ${c.summary}`, body, theme: 'dark' });
});

// ---------- Services
{
  const pic = ['iit-delhi-aftermovie', 'smk-ride-helmet', 'iit-delhi-day-2-recap', 'hop-aftermovie'];
  const kphoto = (media.photos.keysight || []).find((p) => p.id === 'dsc-8256');
  const body = `<section class="top" data-theme="day">
  <h1 class="top__title" data-split>Services</h1>
  <p class="top__sub">Book one craft or all four. Most clients have us shoot, edit and grade, because the result is more consistent and there is one team to call.</p>
</section>
<section class="crafts" data-theme="day">
  ${services
    .map((s, i) => {
      const img = i === 0 && kphoto ? { poster: kphoto.src, w: kphoto.w, h: kphoto.h } : film(pic[i]);
      return `<article class="craft" id="${s.id}">
    <div class="craft__media">${img.poster ? `<img src="${img.poster}" alt="" width="${img.w}" height="${img.h}" loading="lazy">` : ''}</div>
    <div class="craft__copy"><h2 data-split>${s.name}</h2><p>${esc(s.long)}</p><ul class="ticks">${s.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>
  </article>`;
    })
    .join('\n  ')}
</section>
<section class="steps" data-theme="dark">
  <h2 data-split>How a project runs</h2>
  <ol class="steps__list">${steps.map((s) => `<li><h3>${s.name}</h3><p>${esc(s.text)}</p></li>`).join('')}</ol>
</section>
${cta}`;
  shell({ path: 'services/index.html', title: `Services | ${site.name}`, desc: `${site.line} by ${site.name}.`, body });
}

// ---------- About
{
  const pic = film('jim-corbett-annual-outing-1-0');
  const body = `<section class="top" data-theme="day">
  <h1 class="top__title" data-split>The studio</h1>
  <p class="top__sub">${esc(about.lead)}</p>
</section>
<section class="story" data-theme="day">
  <div class="story__media">${pic.poster ? `<img src="${pic.poster}" alt="A crew call before sunrise, from one of our films" width="${pic.w}" height="${pic.h}" loading="lazy">` : ''}</div>
  <div class="story__copy">${about.paras.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
</section>
<section class="founders" data-theme="dark">
  <h2 data-split>Who you will be talking to</h2>
  <div class="founders__grid">${site.people
    .map((p) => `<article class="founder">${mark('founder__mark')}<p class="founder__role">${p.role}</p><h3>${p.name}</h3><a class="link link--light" href="tel:${p.tel}">${p.phone}</a></article>`)
    .join('')}</div>
</section>
<section class="values" data-theme="day">
  <h2 data-split>How we work</h2>
  <ul class="values__list">${about.values.map((v) => `<li><h3>${v.name}</h3><p>${esc(v.text)}</p></li>`).join('')}</ul>
</section>
${marquee}
${cta}`;
  shell({ path: 'about/index.html', title: `The studio | ${site.name}`, desc: about.lead, body });
}

// ---------- Contact
{
  const body = `<section class="top" data-theme="day">
  <h1 class="top__title" data-split>Book the crew</h1>
  <p class="top__sub">Call or message either of us. Tell us the date, the city and what you need filmed or photographed, and we will come back with a plan and a quote.</p>
</section>
<section class="contact" data-theme="day">
  <div class="contact__people">${site.people
    .map((p) => `<article class="card"><p class="card__role">${p.role}</p><h2>${p.name}</h2><p class="card__phone">${p.phone}</p><div class="card__actions"><a class="btn btn--ink" href="tel:${p.tel}">Call</a><a class="btn btn--line" href="https://wa.me/${p.tel.slice(1)}" target="_blank" rel="noopener">WhatsApp</a></div></article>`)
    .join('')}
    <article class="card card--ig"><p class="card__role">Instagram</p><h2>${site.instagramHandle}</h2><p class="card__phone">Recent shoots and reels</p><div class="card__actions"><a class="btn btn--line" href="${site.instagram}" target="_blank" rel="noopener">Open Instagram</a></div></article>
  </div>
  <form class="form" data-wa="${site.people[0].tel.slice(1)}">
    <h2>Send the brief on WhatsApp</h2>
    <p class="form__note">Fill this in and we will open WhatsApp with your message ready to send to ${site.people[0].name.split(' ')[0]}.</p>
    <label>Your name<input name="name" autocomplete="name" required></label>
    <label>Company or event<input name="event" required></label>
    <div class="form__two"><label>Date<input name="date" type="date"></label><label>City<input name="city" autocomplete="address-level2"></label></div>
    <fieldset><legend>What do you need?</legend>${services.map((s) => `<label class="tick"><input type="checkbox" name="need" value="${s.name}"><span>${s.name}</span></label>`).join('')}</fieldset>
    <label>Anything else<textarea name="note" rows="3"></textarea></label>
    <button class="btn btn--ink" type="submit">Open WhatsApp</button>
  </form>
</section>`;
  shell({ path: 'contact/index.html', title: `Contact | ${site.name}`, desc: `Call ${site.people.map((p) => `${p.name} on ${p.phone}`).join(' or ')}.`, body });
}

// ---------- 404
shell({
  path: '404.html',
  title: `Page not found | ${site.name}`,
  desc: 'This page is not here.',
  body: `<section class="top top--tall" data-theme="day"><h1 class="top__title" data-split>Out of frame</h1><p class="top__sub">That page is not here. The work is.</p><a class="btn btn--ink" href="/work/">See the work</a></section>`,
});

writeFileSync(resolve(root, 'pages.json'), JSON.stringify(pages, null, 1));
writeFileSync(resolve(root, 'public/favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#f4efe2"/><path transform="translate(10 10) scale(.8)" fill="#0b0e11" fill-rule="evenodd" d="${MARKS.square}"/></svg>`);
console.log(`built ${pages.length} pages`);
