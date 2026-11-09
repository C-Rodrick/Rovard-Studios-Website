// Generates the Motion Edition (motion-edition/index.html + motion-edition/work/<slug>/index.html)
// from caseData in script.js. Run: node tools/motion-edition/build.js
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const OUT = path.join(ROOT, 'motion-edition');
const src = fs.readFileSync(path.join(ROOT, 'script.js'), 'utf8');
const data = eval(src.match(/const caseData = (\[[\s\S]*?\n\]);/)[1]);

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slugify = s => s.toLowerCase().replace(/&/g, 'and').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const projects = data.map((d, i) => ({ d, i, slug: slugify(d.title) }));
const FONTS = 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Syne:wght@500;700;800&display=swap';

// Title split into mask lines (max ~14 chars per line) so each word group wipes in.
function lines(title, max = 13) {
  const words = title.toUpperCase().split(' '); const out = []; let cur = '';
  words.forEach(w => { if (cur && (cur + ' ' + w).length > max) { out.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; });
  if (cur) out.push(cur);
  return out;
}
const maskLines = (ls, extra = '') => ls.map((l, k) => `<span class="mask"><span style="--i:${k}">${extra ? extra(l) : esc(l)}</span></span>`).join('');

const head = (title, desc, rel) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#162DAF"><meta name="robots" content="noindex, follow">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="icon" href="${rel}favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="32x32" href="${rel}assets/favicon-32.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}"><link rel="stylesheet" href="${rel}motion-edition/me.css"></head>`;

const header = (rel, home, dk) => `<header class="hd${dk ? ' dk' : ''}"><a class="logo" href="${home}" aria-label="Rovard Studios home">ROVARD<b>.</b></a>
<nav aria-label="Main"><a href="${home}#work">Work</a><a href="${home}#services">Services</a><a href="${home}#process">Process</a><a href="${home}#contact">Contact</a></nav>
<a class="cta" href="mailto:hello@rovardstudio.com">Start a project ↗</a></header>`;

const footer = rel => `<footer class="ft"><div><b>ROVARD<i>.</i></b><p>Design that moves businesses forward.</p></div>
<div><a href="mailto:hello@rovardstudio.com">hello@rovardstudio.com</a><br>Canada · Worldwide</div>
<div><a href="${rel}">Original site ↗</a></div></footer><script src="${rel}motion-edition/me.js"></script></body></html>`;

/* ---------------- project pages ---------------- */
projects.forEach((p, idx) => {
  const { d } = p, rel = '../../../', next = projects[(idx + 1) % projects.length];
  const light = idx % 2 === 1, pv = idx % 6;
  const vid = d.video || (d.videos && d.videos[0] && d.videos[0].src);
  const poster = d.poster || (d.videos && d.videos[0] && d.videos[0].poster) || d.coverImage;
  const g = (d.galleryImages || []);
  const slitMedia = vid
    ? `<video class="a" src="${rel}${vid}" poster="${rel}${poster}" autoplay muted loop playsinline preload="metadata"></video>`
    : `<img class="a" src="${rel}${d.coverImage}" alt="${esc(d.title)} — cover">${g[0] ? `<img class="b" src="${rel}${g[0]}" alt="" loading="lazy">` : ''}`;
  const facts = [['Client', d.client || d.title], ['Category', d.category], ['Year', d.year], ['Deliverables', d.services]];
  const videos = (d.videos || (d.video ? [{ src: d.video, poster: d.poster, title: d.title }] : []));
  const media = videos.map(v => `<figure class="wipe"><video src="${rel}${v.src}" poster="${rel}${v.poster}" controls playsinline preload="none"></video></figure>`).join('')
    + g.map(u => `<figure class="wipe"><img src="${rel}${u}" alt="${esc(d.title)} — project detail" loading="lazy"></figure>`).join('');
  const html = `${head(`${d.title} — Rovard Studios (Motion Edition)`, d.summary, rel)}
<body>${header(rel, rel + 'motion-edition/', light)}
<main>
<section class="stage film ${light ? 'light' : ''}" aria-label="${esc(d.title)} hero">
  <div class="pat p${pv}" aria-hidden="true"></div>
  <div class="s-name"><p class="s-kick">${esc(d.category)} · ${esc(d.year)}</p><h1>${maskLines(lines(d.title))}</h1></div>
  <div class="s-slit" aria-hidden="${vid ? 'false' : 'true'}">${slitMedia}</div>
  <div class="s-bar one" aria-hidden="true"></div><div class="s-bar two" aria-hidden="true"></div>
  <div class="s-meta"><span>${esc(d.title)}</span><span>${esc(d.services)}</span></div>
  <div class="s-progress" aria-hidden="true"><i></i></div>
</section>
<section class="pad wrap">
  <dl class="facts rv">${facts.map(f => `<div><dt>${f[0]}</dt><dd>${esc(f[1])}</dd></div>`).join('')}</dl>
  ${d.type ? `<span class="concept rv">${esc(d.type)}</span>` : ''}
  <p class="lead rv" style="margin-top:40px">${esc(d.summary)}</p>
</section>
<section class="wrap" style="padding-bottom:clamp(72px,10vw,150px)"><div class="qa">
  <article class="rv"><h2><small>01</small>Project question</h2><p>${esc(d.challenge)}</p></article>
  <article class="rv"><h2><small>02</small>How we answered</h2><p>${esc(d.approach)}</p></article>
  <article class="rv"><h2><small>03</small>Result</h2><p>${esc(d.outcome)}</p></article>
</div>
${d.colours ? `<div class="chips rv" aria-label="Project colours">${d.colours.map(c => `<i style="background:${esc(c)}" title="${esc(c)}"></i>`).join('')}</div>` : ''}
${d.liveUrl ? `<a class="live rv" href="${esc(d.liveUrl)}" target="_blank" rel="noopener">${esc(d.liveLabel || 'View live site')} ↗</a>` : ''}
</section>
<section class="wrap" style="padding-bottom:clamp(72px,10vw,150px)"><div class="gallery">${media}</div></section>
<a class="next" href="../${next.slug}/"><div class="pat p${(idx + 1) % 6}" aria-hidden="true"></div>
  <div class="in2"><div><small>Next project</small><h2>${esc(next.d.title)}</h2></div><img src="${rel}${next.d.coverImage}" alt="" loading="lazy"></div></a>
</main>${footer(rel)}`;
  const dir = path.join(OUT, 'work', p.slug); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
});

/* ---------------- home ---------------- */
const rel = '../';
const cats = [...new Set(projects.map(p => p.d.category))];
const covers = projects.map(p => `<img src="${rel}${p.d.coverImage}" alt="" loading="lazy">`).join('');
const services = [
  ['Brand Identity', 'brand-identity-design', 'Distinctive identity systems that clarify what you stand for and create consistency wherever your brand appears.'],
  ['Social Media Design', 'social-media-design', 'Campaigns and content systems built to keep your brand recognizable while giving every post a reason to exist.'],
  ['UI Design', 'ui-design', 'Clear, high-quality interfaces that turn complex products and services into confident digital experiences.'],
  ['Packaging', 'packaging-design', 'Physical experiences designed to make products feel considered, desirable and unmistakably yours.'],
  ['Motion Design', 'motion-design', 'Movement systems, campaign animation and digital storytelling that give identity a pulse.']
];
const steps = [
  ['01', 'DISCOVER', 'Start with the real problem.', 'We learn the business, audience, context and objective before we decide what the design should look like.'],
  ['02', 'DEFINE', 'Turn context into direction.', 'We clarify the opportunity, positioning, audience and creative direction so the project has a clear north star.'],
  ['03', 'DESIGN', 'Make the idea visible.', 'We explore, develop and execute the visual solution across the places it needs to live.'],
  ['04', 'REFINE', 'Make good work better.', 'We review, test, remove what is not working and sharpen what is until the system feels inevitable.'],
  ['05', 'DELIVER', 'Leave you with a system.', 'You receive organized, production-ready files and the guidance needed to use the work confidently.']
];
const band = ['Brand identity', 'Social systems', 'UI design', 'Packaging', 'Motion', 'Web design'].map(s => `<span>${s}</span><i>✦</i>`).join('');
const home = `${head('Rovard Studios — Design that moves businesses forward (Motion Edition)', 'Canadian branding and design studio working worldwide. Motion Edition preview.', rel)}
<body>${header(rel, './')}
<main>
<section class="stage home" aria-label="Introduction">
  <div class="pat p0" aria-hidden="true"></div>
  <div class="s-name"><p class="s-kick">Canada · Worldwide · Independent design studio</p>
    <h1>${maskLines(['Design', 'that moves'])}<span class="mask"><span style="--i:2"><em>businesses</em></span></span><span class="mask"><span style="--i:3">forward.</span></span></h1>
    <p class="s-sub rv in">We build visual identities and digital experiences designed to make ambitious businesses clearer, more credible and more memorable.</p></div>
  <div class="strip" aria-hidden="true"><div class="track">${covers}${covers}</div></div>
</section>
<section class="pad wrap" id="work">
  <div class="meta rv">01 / Selected work</div>
  <h2 class="h2"><span class="mask"><span>Built to be</span></span><span class="mask"><span style="--i:1"><em>remembered.</em></span></span></h2>
  <div class="filters" role="group" aria-label="Filter projects"><button class="on" data-cat="all">All</button>${cats.map(c => `<button data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
  <div class="grid">${projects.map(p => `<a class="card rv" data-cat="${esc(p.d.category)}" href="work/${p.slug}/">
    <div class="fr"><img src="${rel}${p.d.coverImage}" alt="${esc(p.d.title)}" loading="lazy">${p.d.type ? '<span class="tag">Concept</span>' : ''}<span class="go">View<br>project ↗</span></div>
    <div class="tx"><h3>${esc(p.d.title)}</h3><span>${esc(p.d.category)}</span></div></a>`).join('')}</div>
</section>
<section class="band" aria-hidden="true"><div class="m">${band}${band}${band}${band}</div></section>
<section class="pad wrap" id="services">
  <div class="meta rv">02 / Services</div>
  <h2 class="h2" style="margin-bottom:56px"><span class="mask"><span>One studio.</span></span><span class="mask"><span style="--i:1"><em>Many ways to move.</em></span></span></h2>
  ${services.map((s, k) => `<a class="svc rv" href="${rel}services/${s[1]}/"><span class="n">0${k + 1}</span><div><h3>${s[0]}</h3><p>${s[2]}</p></div><span class="ar">↗</span></a>`).join('')}
</section>
<section class="pad proc" id="process"><div class="wrap">
  <div class="meta rv">03 / Process</div>
  <h2 class="h2"><span class="mask"><span>A clear process.</span></span><span class="mask"><span style="--i:1"><em>Better creative work.</em></span></span></h2>
  <div class="steps">${steps.map((s, k) => `<div class="step rv" style="--i:${k}"><b>${s[0]}</b><span>${s[1]}</span><h3>${s[2]}</h3><p>${s[3]}</p></div>`).join('')}</div>
</div></section>
<section class="pad wrap contact" id="contact">
  <div class="meta rv">04 / Start a project</div>
  <h2 class="h2"><span class="mask"><span>Have a business</span></span><span class="mask"><span style="--i:1">worth <em>building?</em></span></span></h2>
  <p class="lead rv" style="margin-top:28px">Tell us what you're building, where you want to take it and what needs to change. We'll take it from there.</p>
  <a class="big rv" href="mailto:hello@rovardstudio.com">Start a project <span>↗</span></a>
</section>
</main>${footer(rel)}`;
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'index.html'), home);
console.log('built', projects.length, 'project pages + home');
