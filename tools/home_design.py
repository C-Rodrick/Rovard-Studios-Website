"""Selected-work and review styling; the original hero and client section stay intact."""
import re


def generate(out):
    page = out / 'index.html'
    text = page.read_text(encoding='utf-8')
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
