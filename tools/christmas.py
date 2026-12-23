"""Temporary Christmas decoration, separate from the permanent brand identity."""
from datetime import datetime, timezone
import re

ENABLED = True
START = '2026-11-15T00:00:00Z'
END = '2027-01-07T00:00:00Z'  # January 6 inclusive, UTC.
HAT = '''<g class="christmas-hat" data-seasonal-decoration="" aria-hidden="true"><defs>
<linearGradient id="rovard-hat-fabric" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#F45A5E"/><stop offset=".44" stop-color="#CE263F"/><stop offset="1" stop-color="#8F1730"/></linearGradient>
<linearGradient id="rovard-hat-trim" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#FFFEF8"/><stop offset=".55" stop-color="#F7F2E8"/><stop offset="1" stop-color="#D8D5D1"/></linearGradient>
<radialGradient id="rovard-hat-pom" cx=".35" cy=".28" r=".8"><stop stop-color="#FFFFFF"/><stop offset=".65" stop-color="#F3EEE5"/><stop offset="1" stop-color="#C8CDD5"/></radialGradient>
</defs><g transform="rotate(-9 78 8)">
<path d="M2 11C11-11 26-34 56-37c29-3 43 7 64 25 17 15 27 21 43 18l12 15c-24 13-43-1-57-10L119 18Z" fill="url(#rovard-hat-fabric)"/>
<path d="M61-31C84-30 91-9 103 3c10 10 23 14 35 14-16 2-31-4-44-16C85-11 80-25 61-31Z" fill="#7E142C" opacity=".45"/>
<path d="M14 4C24-18 35-27 52-30" stroke="#FF8581" stroke-width="4" stroke-linecap="round" fill="none" opacity=".65"/>
<path d="M-6 10C-2 4 4 3 10 5c7-5 13-4 19-1 7-4 14-4 20-1 8-4 15-3 21-1 8-3 16-2 21 1 8-3 16-1 21 3 6-1 13 2 16 7l-1 13c-3 6-10 8-16 6-7 4-15 2-20 0-7 3-14 1-20-1-7 3-14 2-20 0-7 3-14 2-20-1-7 2-14 0-18-3-8 1-15-2-18-7Z" fill="#071737" opacity=".2" transform="translate(2 3)"/>
<path d="M-6 7C-2 1 4 0 10 2c7-5 13-4 19-1 7-4 14-4 20-1 8-4 15-3 21-1 8-3 16-2 21 1 8-3 16-1 21 3 6-1 13 2 16 7l-1 13c-3 6-10 8-16 6-7 4-15 2-20 0-7 3-14 1-20-1-7 3-14 2-20 0-7 3-14 2-20-1-7 2-14 0-18-3-8 1-15-2-18-7Z" fill="url(#rovard-hat-trim)"/>
<path d="M6 7C30 3 81 1 113 9" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" fill="none" opacity=".8"/>
<path d="M160 7c2-5 8-7 12-4 5-2 10 1 11 5 5 2 7 8 4 12 1 5-3 10-8 10-3 5-9 6-13 3-6 0-10-4-10-9-4-4-2-11 4-12Z" fill="url(#rovard-hat-pom)"/>
</g></g>'''

STAR = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m12 1 2.7 8.3L23 12l-8.3 2.7L12 23l-2.7-8.3L1 12l8.3-2.7Z" fill="currentColor"/></svg>'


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
        text = re.sub(r'<body\b', f'<body data-seasonal="christmas" data-season-start="{START}" data-season-end="{END}"', text, count=1)
        # Use the real SVG logo as-is and layer a small hat over the R symbol.
        text = re.sub(r'(<a class="logo"[^>]*>.*?)(</svg>)', lambda m: m[1] + HAT + m[2], text, count=1, flags=re.S)
        ribbon = f'''<aside class="christmas-ribbon" data-seasonal-decoration="" aria-label="Christmas greeting"><div class="wrap">{STAR}<p>Merry Christmas from ROVARD STUDIOS</p><span class="christmas-ribbon-note">A little festive spirit. The same creative care.</span>{STAR}</div></aside>'''
        text = text.replace('</header>', '</header>' + ribbon, 1)
        greeting = f'''<div class="christmas-wishes" data-seasonal-decoration=""><div class="wrap">{STAR}<div><p class="christmas-wishes-title">Good ideas. Warm wishes.</p><p>Wishing you a joyful Christmas, from all of us at ROVARD STUDIOS.</p></div>{STAR}</div></div>'''
        text = re.sub(r'(<footer\b)', lambda m: greeting + m[0], text, count=1)
        text = text.replace('</head>', '<link rel="stylesheet" href="/christmas.css"><script src="/christmas.js" defer></script></head>', 1)
        page.write_text(text, encoding='utf-8')
