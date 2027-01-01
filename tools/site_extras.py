"""Shared mobile navigation and a neutral invitation to review the studio."""
import re

REVIEW_URL = 'https://g.page/r/Cf-VTK2b_AP5EBM/review'
ICONS = {
    'Home': '<path d="m3 10 9-7 9 7v10H3Z"/><path d="M9 20v-7h6v7"/>',
    'Services': '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10"/>',
    'Work': '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V3h8v4M3 12h18"/>',
    'About': '<circle cx="12" cy="7" r="4"/><path d="M4 21v-3a8 8 0 0 1 16 0v3"/>',
    'Contact': '<path d="M21 11a9 9 0 0 1-9 9H4l-2 2v-10a10 10 0 0 1 19-1Z"/>'
}


def navigation(rel):
    active = ('Home' if rel == 'index.html' else 'Services' if rel.startswith('services/') else
              'Work' if rel.startswith('work/') else 'About' if rel.startswith('about/') else
              'Contact' if rel.startswith('contact/') else '')
    links=[]
    for name,url in [('Home','/'),('Services','/services/'),('Work','/work/'),('About','/about/'),('Contact','/contact/')]:
        current=' aria-current="page"' if name==active else ''
        links.append(f'<a href="{url}"{current}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">{ICONS[name]}</svg><span>{name}</span></a>')
    return '<nav class="mobile-dock" aria-label="Mobile navigation">'+''.join(links)+'</nav>'


def review_section():
    return f'''<section class="review-invite" id="reviews" aria-labelledby="review-title"><div class="wrap review-layout"><div><span class="kicker">Leave a review</span><h2 class="d2" id="review-title">Worked with us?<br>Tell others how it went.</h2><p>One flyer, a brand identity, a website or a film: share your honest experience, including what could be better.</p><p>Use the form to send feedback privately to the studio. Nothing is published automatically, and we only feature your review with your permission.</p><a class="btn" href="{REVIEW_URL}" target="_blank" rel="noopener noreferrer">Review us on Google ↗<span class="sr"> (opens a new tab)</span></a><p class="g-small">Google reviews are separate from this form and may require a Google sign-in. All honest feedback is welcome.</p></div><form class="review-panel" id="review-form" method="post" action="/api/reviews"><fieldset class="review-rating"><legend>Your rating <span aria-hidden="true">*</span></legend>{''.join(f'<label><input type="radio" name="rating" value="{i}" required><span aria-hidden="true">★</span><span class="sr">{i} star{"s" if i>1 else ""}</span></label>' for i in range(1,6))}</fieldset><div class="review-pair"><div><label for="review-name">Your name *</label><input id="review-name" name="name" required minlength="2" maxlength="100" autocomplete="name"></div><div><label for="review-town">Town or city (optional)</label><input id="review-town" name="town" maxlength="100" autocomplete="address-level2"></div></div><label for="review-service">What did we work on? *</label><select id="review-service" name="service" required><option value="">Choose a service</option><option>Brand identity</option><option>Graphic design</option><option>Website design</option><option>Motion or video</option><option>Something else</option></select><label for="review-text">Your review *</label><textarea id="review-text" name="review" required minlength="20" maxlength="600" rows="5" aria-describedby="review-help review-count"></textarea><p id="review-help" class="g-small">Tell us about the work, communication and your experience. Please leave out private contact details.</p><p id="review-count" class="g-small">0/600</p><label class="review-consent"><input type="checkbox" name="consent" value="yes"> You may feature my name, town, rating and review on this website. (Optional)</label><div class="review-trap" aria-hidden="true"><label for="review-website">Leave this empty</label><input id="review-website" name="website" tabindex="-1" autocomplete="off"></div><button class="btn" type="submit">Submit review</button><p id="review-status" role="status" aria-live="polite"></p></form></div></section>'''


def generate(out):
    excluded={'afaa-pay','northstar-capital','vita-house','mason-rowe','rationale'}
    for target in out.rglob('*.html'):
        rel=target.relative_to(out).as_posix()
        if rel.split('/')[0] in excluded: continue
        text=target.read_text(encoding='utf-8')
        if '<header class="hdr">' not in text: continue
        if rel=='index.html':
            text=text.replace('</main>',review_section()+'</main>',1)
            text=text.replace('</head>','<script src="/reviews.js" defer></script></head>',1)
        text=re.sub(r'(<a href="[^"]*">Design rationale</a>)',r'<a href="/#reviews">Leave a review</a><br>\1',text)
        text=re.sub(r'(<div class="ftr-brand">.*?</a>)',r'\1<p class="brand-tagline">Creativity Beyond Artificial</p>',text,count=1,flags=re.S)
        text=text.replace('</head>','<link rel="stylesheet" href="/site-extras.css"></head>',1)
        text=text.replace('</body>',navigation(rel)+'</body>',1)
        target.write_text(text,encoding='utf-8')
