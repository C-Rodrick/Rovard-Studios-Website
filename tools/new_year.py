"""January greetings and a brief, progressively enhanced confetti celebration."""
from datetime import datetime, timezone
import re

ENABLED = True
START = '2027-01-01T00:00:00Z'
END = '2027-02-01T00:00:00Z'
STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 1 2.7 8.3L23 12l-8.3 2.7L12 23l-2.7-8.3L1 12l8.3-2.7Z" fill="currentColor"/></svg>'


def generate(out):
    now = datetime.now(timezone.utc)
    if not ENABLED or not datetime.fromisoformat(START.replace('Z', '+00:00')) <= now < datetime.fromisoformat(END.replace('Z', '+00:00')):
        return
    excluded = {'afaa-pay', 'northstar-capital', 'vita-house', 'mason-rowe', 'rationale'}
    for page in out.rglob('*.html'):
        rel = page.relative_to(out).as_posix()
        if rel.split('/')[0] in excluded:
            continue
        text = page.read_text(encoding='utf-8')
        if '<header class="hdr">' not in text:
            continue
        text = re.sub(r'<body\b', f'<body data-seasonal="new-year" data-season-start="{START}" data-season-end="{END}"', text, count=1)
        ribbon = f'''<aside class="new-year-ribbon" data-new-year-decoration="" aria-label="New Year greeting"><div class="wrap">{STAR}<p>Happy New Year 2027 from ROVARD STUDIOS</p><span>Creativity Beyond Artificial</span>{STAR}</div></aside>'''
        text = text.replace('</header>', '</header>' + ribbon, 1)
        wishes = '''<section class="new-year-wishes" data-new-year-decoration="" aria-labelledby="new-year-title"><div class="wrap new-year-wishes-in"><div><span class="kicker">Hello, 2027</span><h2 id="new-year-title" class="d2">New year. New ideas.</h2><p>Let’s make them matter.</p><p class="new-year-tagline">Creativity Beyond Artificial</p></div><a class="new-year-art" href="/img/new-year-2027.webp" target="_blank" rel="noopener noreferrer" aria-label="View ROVARD STUDIOS’ Happy New Year 2027 artwork (opens a new tab)"><img src="/img/new-year-2027.webp" width="720" height="900" alt="ROVARD STUDIOS wishes you a happy 2027, with blue and chrome numerals and a yellow ribbon" loading="lazy" decoding="async"></a></div></section>'''
        text = re.sub(r'(<footer\b)', lambda m: wishes + m[0], text, count=1)
        text = text.replace('</head>', '<link rel="stylesheet" href="/new-year.css"><script src="/new-year.js" defer></script></head>', 1)
        page.write_text(text, encoding='utf-8')
