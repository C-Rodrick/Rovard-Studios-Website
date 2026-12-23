"""Temporary Christmas decoration, separate from the permanent brand identity."""
from datetime import datetime, timezone
import re

ENABLED = True
START = '2026-11-15T00:00:00Z'
END = '2027-01-07T00:00:00Z'  # January 6 inclusive, UTC.
HAT = '''<g class="christmas-hat" data-seasonal-decoration="" aria-hidden="true"><path d="M40 36C47 9 66-2 91 5c20 6 24 23 49 24-9 13-27 7-41-2l-4 13Z" fill="#BC2C3A"/><path d="M48 28C56 12 67 9 80 10" fill="none" stroke="#E95D63" stroke-width="4" stroke-linecap="round"/><rect x="35" y="31" width="71" height="16" rx="8" fill="#FFFAEE"/><circle cx="139" cy="29" r="11" fill="#FFFAEE"/></g>'''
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
