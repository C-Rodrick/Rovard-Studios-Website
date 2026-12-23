"""Homepage art direction. Preserve the studio's signature headline verbatim."""
import re


def generate(out):
    page = out / 'index.html'
    text = page.read_text(encoding='utf-8')
    old = re.search(r'<section class="hero hero-st".*?</section>', text, re.S)
    if not old:
        raise ValueError('Homepage hero not found; inspect the source before changing the layout')
    headline = re.search(r'<h1 class="d1">.*?</h1>', old.group(), re.S).group()
    locations = re.search(r'<div class="wrap"><div class="hero-loc">.*', old.group(), re.S).group()
    # Keep the verified location information and the existing enquiry choices.
    hero = '''<section class="hero hero-st home-hero" id="top" aria-labelledby="hero-title">
<div class="wrap"><div class="home-hero-grid"><div class="home-hero-copy">
<p class="eyebrow"><span class="sq" aria-hidden="true"></span>Branding, Design, Websites and Video Services</p>
HEADLINE
<p class="lede">Big brand or one flyer, video or website, every project gets the same care.</p>
<div class="hero-act"><a class="btn" href="contact/index.html">Start your project <span class="arr" aria-hidden="true">↗</span></a><a class="link" href="#featured">See the work <span class="arr" aria-hidden="true">↓</span></a></div>
<div class="preview-choices"><a class="preview-link" href="contact/index.html?service=single">I need one design →</a><a class="preview-link" href="contact/index.html?service=larger">I’m planning a bigger project →</a></div>
<p class="hero-promise"><span class="dot" aria-hidden="true"></span>We reply within 8 hours with next steps.</p>
</div><figure class="hero-art"><div class="hero-art-meta"><span>A ROVARD PERSPECTIVE</span><span aria-hidden="true">↗</span></div><img src="/img/rovard-perspective.svg" width="600" height="620" alt="Sculptural interpretation of ROVARD’s R symbol in blue and silver" fetchpriority="high" decoding="async"><figcaption><span>Ideas. Given dimension.</span><span class="hero-art-index" aria-hidden="true">R / 01</span></figcaption></figure></div></div>
LOCATIONS'''
    text = text[:old.start()] + hero.replace('HEADLINE', headline.replace('class="d1"', 'class="d1" id="hero-title"')).replace('LOCATIONS', locations) + text[old.end():]
    text = text.replace('<body>', '<body class="home-refined">', 1)
    text = text.replace('</head>', '<link rel="stylesheet" href="/home-design.css"><script src="/home-design.js" defer></script></head>', 1)
    text = text.replace('<h2 class="d2" id="featured-title">Featured work</h2>', '<div><p class="kicker">Selected work / A closer look</p><h2 class="d2" id="featured-title">Different ideas.<br>Same attention to detail.</h2></div>', 1)
    notes = {
        'The Flyer Wall': 'Graphic communication with something to say. Explore the studio’s collection of promotional and event designs.',
        'Green Blueprint': 'From a mark to a visual language. Take a closer look at the identity and its applications.',
        'Royalty 2026': 'An event, brought online. Explore the website design and the thinking behind the digital experience.'
    }
    for name, note in notes.items():
        text = text.replace(f'<h3>{name}</h3>', f'<h3>{name}</h3><p class="project-note">{note}</p>', 1)
    # These image links are now named, keyboard-accessible project entry points.
    featured = re.search(r'<section class="sec featured".*?</section>', text, re.S)
    block = featured.group()
    for name, slug in [('The Flyer Wall', 'flyer-wall'), ('Green Blueprint', 'green-blueprint'), ('Royalty 2026', 'royalty-2026')]:
        block = block.replace(f'<a href="work/{slug}/index.html" tabindex="-1" aria-hidden="true">', f'<a class="project-image" href="work/{slug}/index.html" aria-label="Explore {name}">')
    text = text[:featured.start()] + block + text[featured.end():]
    page.write_text(text, encoding='utf-8')
