"""Original service guides and a practical project-planning experience.

Portfolio evidence is drawn from the existing published case studies. No client
relationships, performance results, prices or testimonials are added here.
"""
from pathlib import Path
import html
import json
import re

SITE = 'https://rovardstudio.com'
SERVICES = [
    {
        'slug': 'brand-identity', 'key': 'branding', 'name': 'Brand identity & logo design',
        'title': 'Brand Identity & Logo Design | ROVARD STUDIOS',
        'description': 'Build a visual identity that works beyond your logo. Explore ROVARD’s branding approach, real applications, scope questions and a free project brief builder.',
        'headline': 'A brand identity that works beyond the logo.',
        'intro': 'For a new business finding its look, or an existing one whose materials no longer belong together. We connect the mark, type, colour and applications around one clear idea.',
        'project': 'green-blueprint', 'project_name': 'Green Blueprint',
        'image': '/img/green-blueprint/01.webp', 'alt': 'Green Blueprint visual identity presented in the ROVARD portfolio',
        'fit': [('You are starting something new.', 'Decide what people should recognise before commissioning separate logos, posts and print pieces.'), ('You have outgrown the current look.', 'Identify what remains recognisable and what needs to change, rather than replacing everything by default.'), ('Your materials do not feel related.', 'Bring the everyday applications into the brief so the identity becomes a usable system.')],
        'scope': [('The direction', 'Your audience, message, references and the impression the brand needs to make.'), ('The identity', 'Logo development, a colour palette and typography considered as one visual language.'), ('The applications', 'The specific places the identity must appear: for example social templates, stationery or packaging.'), ('The handover', 'Agree the file formats and usage guidance your team needs before the project is quoted.')],
        'proof': 'Green Blueprint shows the same identity across a billboard, hard hats, ID cards, banners and a shipping container. It is a useful way to judge a brand system: look at how it behaves on different surfaces, not only on a logo presentation.',
        'prepare': ['What does the business do, and who is it for?', 'Which existing elements should be kept, if any?', 'Where will the identity appear first?', 'Which files and applications will your team need to use itself?'],
        'faqs': [('Do I need a logo or a complete identity?', 'Start with the places the design has to work. A single mark may be enough for a focused need. If you are launching across a website, packaging and social channels, agreeing a wider system can prevent each item from becoming a separate design decision.'), ('Can you work with an existing logo?', 'Yes. Tell us what is already recognised, what you like and what is causing difficulty. The brief can focus on a refresh, supporting materials or a wider identity, depending on what is useful.'), ('What will the project cost?', 'The number of applications, level of development and handover requirements affect the scope. We agree those requirements and provide a written quotation; the brief builder helps make the first conversation more specific.')],
        'next': 'graphic-design', 'next_label': 'Already have an identity? Explore graphic design.'
    },
    {
        'slug': 'graphic-design', 'key': 'graphic', 'name': 'Graphic design, flyers & print',
        'title': 'Graphic Design, Flyers & Print | ROVARD STUDIOS',
        'description': 'Flyers, posters, social graphics and packaging with a clear message. See ROVARD’s actual work, prepare the right details and build a focused design brief.',
        'headline': 'Graphic design built around one clear message.',
        'intro': 'A single flyer deserves a clear idea, just as a larger campaign does. We design visual communication for businesses, events and people, using the format and audience to shape the work.',
        'project': 'flyer-wall', 'project_name': 'The Flyer Wall',
        'image': '/img/flyer-wall/01-800.webp', 'alt': 'Black Tie Gala event design from ROVARD’s Flyer Wall',
        'fit': [('You need one piece of design.', 'A flyer, poster, book cover or promotional graphic can be a complete assignment. You do not need to commission a full brand.'), ('An event needs a consistent look.', 'Decide which information matters first, then carry the design across the formats the event actually needs.'), ('One message must work in several places.', 'A print layout and a phone-sized graphic have different constraints. List both uses before the design starts.')],
        'scope': [('The message', 'A main point, a clear next action and the information the audience must not miss.'), ('The layout', 'Hierarchy, imagery and typography built around the audience and viewing conditions.'), ('The formats', 'The agreed print sizes, social dimensions or packaging layout, rather than unspecified “all formats”.'), ('The production details', 'Printer specifications, editable-file needs and supplied content confirmed as part of the brief.')],
        'proof': 'The Flyer Wall brings together event, business and promotional designs. Compare how a headline, date, offer and contact detail are prioritised. For a different format, the JoJo Foods case study shows packaging work rather than another event poster.',
        'extra_project': ('jojo-foods', 'See the packaging example'),
        'prepare': ['Final wording, including names, dates and contact details.', 'Where the design will appear and the required dimensions.', 'Your logo, brand colours and any photographs you have permission to use.', 'The printer’s specifications if it will be printed.'],
        'faqs': [('Can I request just one flyer?', 'Yes. The studio’s published Flyer Wall includes individual designs for events, businesses and personal occasions. Tell us the purpose, size and deadline so the request can be scoped.'), ('Can the same design be used for print and social media?', 'The visual direction can carry across both, but the layout may need to change to remain readable. Agree the required versions at the start rather than assuming one file will fit every channel.'), ('What if my text or images are not ready?', 'Tell us what is final and what is still missing. Draft wording and image references can help define the direction, but production-ready content and usage permissions need to be resolved before the final artwork.')],
        'next': 'brand-identity', 'next_label': 'Need a consistent starting point? Explore brand identity.'
    },
    {
        'slug': 'website-design', 'key': 'website', 'name': 'Website design & digital experiences',
        'title': 'Website Design & Digital Experiences | ROVARD STUDIOS',
        'description': 'Websites shaped around a clear visitor journey. Explore ROVARD’s website and interface work, bilingual project example, scope checklist and project brief builder.',
        'headline': 'Websites with a clear purpose. And a clear next step.',
        'intro': 'For a business explaining its offer, a focused launch or a digital experience with a specific job. We connect the content, visual identity and visitor journey before treating the website as a set of screens.',
        'project': 'royalty-2026-website', 'project_name': 'Royalty 2026 website',
        'image': '/img/royalty-2026-website/03.webp', 'alt': 'Phone layouts from the Royalty 2026 website case study',
        'fit': [('You need a useful first website.', 'Start with what visitors need to understand and do, then choose the pages and functions that support it.'), ('An existing site is difficult to use.', 'Bring examples of confusing content, awkward navigation or an unclear enquiry process to the brief.'), ('Your project needs more than a brochure.', 'Language options, forms and interface flows should be agreed as functional requirements, not left until the final visual review.')],
        'scope': [('The visitor journey', 'Audience, page structure, content priorities and the primary action on each key page.'), ('The experience', 'Responsive website or interface design connected to your identity and real content.'), ('The functions', 'The forms, content updates and external integrations that the project actually requires.'), ('The launch', 'Agree testing, hosting responsibilities, search basics and handover before the build is quoted.')],
        'proof': 'The Royalty 2026 case study documents an English–French wedding website with event information, directions, calendar links and RSVP. Its useful lesson is specific: organise the experience around what a visitor is trying to do. It is an event project, not a claim of business sales results.',
        'prepare': ['The most important action a visitor should take.', 'The pages, content and languages you need at launch.', 'Any existing domain, hosting or systems that must be kept.', 'Who will update the content and manage incoming enquiries.'],
        'faqs': [('Can the website work in English and French?', 'ROVARD’s Royalty 2026 project includes both languages. If your website needs them, include translation ownership, the pages in each language and how language switching should work in the brief.'), ('Will a new website guarantee more sales or first place on Google?', 'No. Clear content, usable design and technical search foundations can support discovery and enquiries, but results also depend on the offer, competition, traffic and ongoing work. We do not promise a ranking or a commercial result that has not been measured.'), ('Can you improve an existing website?', 'Share the current address, what is useful and what is causing problems. That gives us a basis to assess whether a focused improvement, a redesign or a new build is the appropriate scope.')],
        'next': 'brand-identity', 'next_label': 'Launching the brand as well? Explore identity design.'
    },
    {
        'slug': 'motion-design', 'key': 'motion', 'name': 'Motion design & video editing',
        'title': 'Motion Design & Video Editing | ROVARD STUDIOS',
        'description': 'Brand films, motion graphics and video editing with a focused story. Watch ROVARD’s studio film, compare project needs and prepare a useful motion brief.',
        'headline': 'Motion and video that carry your story.',
        'intro': 'For a brand introduction, a promotional piece or an idea that needs more than a static image. We work with type, visual identity, editing and sound to give the piece a clear purpose.',
        'project': 'rovard-studios-brand-film', 'project_name': 'The ROVARD studio film',
        'image': '/img/rovard-studios-brand-film/01.webp', 'alt': 'A still from the ROVARD STUDIOS brand film',
        'fit': [('You need to introduce a brand.', 'Choose what the audience should remember, then build the story and visual sequence around that point.'), ('You have footage that needs direction.', 'Explain the story, audience and intended use alongside the files. Editing decisions become clearer when the destination is known.'), ('Your identity needs to work in motion.', 'Animation can carry the same typography, colours and visual character already used in the rest of the brand.')],
        'scope': [('The story', 'A focused message, structure and a clear idea of the viewer’s next step.'), ('The visual language', 'The supplied identity, imagery, type and motion direction appropriate to the piece.'), ('The edit', 'The agreed animation, video editing and sound requirements, including any supplied footage or audio.'), ('The versions', 'Duration, orientation, captions and delivery formats agreed for the actual publishing channels.')],
        'proof': 'ROVARD’s own 90-second studio film uses its typography, colours and portfolio work as the material of the story. The case study explains the brief and shows the complete film. It is a studio project, so you can judge the execution without an invented client testimonial or performance claim.',
        'prepare': ['What the viewer should understand or do after watching.', 'Where the film will appear, its orientation and target length.', 'The available footage, brand files, script and image or music permissions.', 'Any caption, language, voiceover or sound requirements.'],
        'faqs': [('Do I need finished footage before enquiring?', 'No. Explain what you have and what you want to make. The brief should distinguish editing supplied footage from a motion graphics piece built from brand assets. Any additional production requirements need to be discussed.'), ('Should we choose a horizontal or vertical video?', 'Start with the publishing channel and viewing situation. A website film, presentation and phone-first social piece may need different compositions. Agree the versions before production begins.'), ('Can I request a shorter version of a film?', 'Include the required durations and destinations in the brief. A short cut may need a different opening, pacing or final message; it is worth planning rather than simply trimming the end.')],
        'next': 'graphic-design', 'next_label': 'Need still assets alongside the film? Explore graphic design.'
    }
]


def esc(value):
    return html.escape(value, quote=True)


def root_links(fragment):
    def replace(m):
        key, value = m.groups()
        if value.startswith(('/', '#', 'https:', 'http:', 'mailto:', 'tel:', 'data:')):
            return m.group(0)
        value = '/' + value.removeprefix('./')
        if value.startswith('/index.html'):
            value = '/' + value[len('/index.html'):]
        return f'{key}="{value}"'
    return re.sub(r'(href|src|poster)="([^"]+)"', replace, fragment)


def shell(source):
    return (root_links(re.search(r'<header class="hdr">.*?</header>', source, re.S).group()),
            root_links(re.search(r'<footer class="ftr">.*?</footer>', source, re.S).group()))


def page(title, description, body, header, footer, schema=None, tool=False):
    structured = '' if schema is None else '<script type="application/ld+json">' + json.dumps(schema).replace('<', '\\u003c') + '</script>'
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title><meta name="description" content="{esc(description)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="ROVARD STUDIOS">
<meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(description)}">
<meta property="og:image" content="{SITE}/img/og.jpg"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#162DAF"><link rel="icon" href="/img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/bricolage-grotesque.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site.css"><link rel="stylesheet" href="/growth.css">
{structured}<script src="/site.js" defer></script>{'<script src="/project-planner.js" defer></script>' if tool else ''}</head>
<body class="growth"><a class="skip" href="#main">Skip to content</a>{header}<main id="main">{body}</main>{footer}</body></html>'''


def crumbs(label, service=False):
    return '<nav class="g-crumb wrap" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li>' + ('<li><a href="/services/">Services</a></li>' if service else '') + f'<li aria-current="page">{esc(label)}</li></ol></nav>'


def closing(key=''):
    return f'''<section class="g-close"><div class="wrap"><span class="kicker">The next useful step</span><h2 class="d2">Get the brief clear.<br>Then get the right quote.</h2><p>No need for a perfect brief. Start with what you know and make the open questions visible.</p><div class="g-actions"><a class="btn btn-y" href="/resources/project-planner/?service={esc(key)}">Build my project brief <span aria-hidden="true">→</span></a><a href="/contact/?service={esc(key)}">Talk to the studio instead →</a></div></div></section>'''


def service_body(s):
    rows = ''.join(f'<li><span class="num">0{i}</span><div><h3 class="d3">{esc(h)}</h3><p>{esc(p)}</p></div></li>' for i, (h,p) in enumerate(s['scope'],1))
    fit = ''.join(f'<li><h3>{esc(h)}</h3><p>{esc(p)}</p></li>' for h,p in s['fit'])
    prepare = ''.join(f'<li>{esc(p)}</li>' for p in s['prepare'])
    faq = ''.join(f'<details><summary>{esc(q)}</summary><p>{esc(a)}</p></details>' for q,a in s['faqs'])
    extra = ''
    if s.get('extra_project'):
        slug,label=s['extra_project']; extra=f'<a class="link" href="/work/{slug}/">{esc(label)} →</a>'
    return f'''{crumbs(s['name'],True)}
<section class="g-hero wrap"><div><span class="kicker">{esc(s['name'])}</span><h1 class="d1 d1-s">{esc(s['headline'])}</h1><p class="lede">{esc(s['intro'])}</p><div class="g-actions"><a class="btn" href="/resources/project-planner/?service={s['key']}">Plan this project →</a><a class="link" href="#example">See the work</a></div></div><figure class="g-hero-art"><img src="{s['image']}" alt="{esc(s['alt'])}" fetchpriority="high" decoding="async"><figcaption><span>In the work</span><a href="/work/{s['project']}/">{esc(s['project_name'])} ↗</a></figcaption></figure></section>
<section class="g-section"><div class="wrap"><div class="g-section-title"><span class="kicker">Find your starting point</span><h2 class="d2">Is this what you need?</h2></div><ul class="g-fit">{fit}</ul></div></section>
<section class="g-section g-white"><div class="wrap g-split"><div><span class="kicker">Define the assignment</span><h2 class="d2">A useful scope.<br>Not a list of extras.</h2><p>These are the areas we can work through together. The agreed deliverables depend on your project and written quotation.</p></div><ol class="g-scope">{rows}</ol></div></section>
<section class="g-section" id="example"><div class="wrap g-split"><div><span class="kicker">Judge the thinking through the work</span><h2 class="d2">{esc(s['project_name'])}</h2></div><div class="g-proof"><p>{esc(s['proof'])}</p><a class="link" href="/work/{s['project']}/">Read the case study →</a>{extra}</div></div></section>
<section class="g-section g-yellow"><div class="wrap g-split"><div><span class="kicker">Before the first conversation</span><h2 class="d2">Bring these details.<br>Leave the design to us.</h2></div><div><ul class="g-checklist">{prepare}</ul><p class="g-small">Missing something? The brief builder helps you record what is known and what still needs a decision.</p></div></div></section>
<section class="g-section"><div class="wrap g-split"><h2 class="d2">Good questions.</h2><div class="g-faq">{faq}<p><a href="/pricing/">See the current engagement and pricing information →</a></p></div></div></section>
<div class="wrap g-related"><a href="/services/">← Compare all services</a><a href="/services/{s['next']}/">{esc(s['next_label'])} →</a></div>{closing(s['key'])}'''


def hub():
    rows=''.join(f'''<article class="g-service-row"><span class="num">0{i}</span><div><h2 class="d2"><a href="/services/{s['slug']}/">{esc(s['name'])} <span aria-hidden="true">↗</span></a></h2><p>{esc(s['intro'])}</p><a class="link" href="/services/{s['slug']}/">Explore the scope and examples →</a></div><a class="g-service-image" href="/work/{s['project']}/"><img src="{s['image']}" alt="{esc(s['alt'])}" loading="lazy"><span>{esc(s['project_name'])} · Portfolio example</span></a></article>''' for i,s in enumerate(SERVICES,1))
    return f'''{crumbs('Services')}<section class="g-hub-hero wrap"><span class="kicker">The right starting point</span><h1 class="d1">What are you<br>trying to make?</h1><p class="lede">One flyer, a full identity, a website or a film. Choose by the job it needs to do, then see the work and the questions that define a useful brief.</p><a class="link" href="/resources/project-planner/">Not sure? Build a brief first →</a></section><div class="wrap g-service-list">{rows}</div>{closing()}'''


def planner():
    service_options=''.join(f'<option value="{s["key"]}">{esc(s["name"])}</option>' for s in SERVICES)
    return f'''{crumbs('Project brief builder')}
<section class="g-planner-hero wrap"><div><span class="kicker">A free tool from the studio</span><h1 class="d1 d1-s">A better project<br>starts with a<br><em>clearer brief.</em></h1><p class="lede">Turn a few answers into a practical creative brief. Get a suggested starting point, see what needs deciding, and take it into your first conversation.</p></div><aside class="g-tool-note"><span class="g-tool-number" aria-hidden="true">01 → 02</span><h2 class="d3">From “I have an idea”<br>to “here is what I need”.</h2><p>No account. No email gate. Copy it, download it, or add it to an enquiry.</p><p class="g-small">Your answers are used in your browser. They are only sent to the studio if you choose to submit the enquiry form.</p></aside></section>
<section class="g-section g-white"><div class="wrap g-planner-layout"><aside><span class="kicker">The thinking before the making</span><h2 class="d2">Start with<br>what you know.</h2><p>Uncertainty is useful information too. This is a planning aid, not a quotation or an automated assessment of your business.</p><details class="g-offline"><summary>Prefer a simple written checklist?</summary><ol><li>What are you making?</li><li>Who is it for?</li><li>What should it communicate or help someone do?</li><li>Where will it appear?</li><li>What do you already have?</li><li>What timing, languages or budget should be considered?</li></ol><a href="/contact/">Use the regular enquiry form →</a></details></aside>
<div><form id="project-planner" class="g-planner-form" method="dialog"><fieldset><legend><span>01</span> The job to do</legend>
<label for="plan-service">What are you considering?</label><select id="plan-service" name="service"><option value="unsure">Help me find a starting point</option>{service_options}</select>
<label for="plan-goal">What is the main goal?</label><select id="plan-goal" name="goal" required><option value="">Choose your main goal</option><option value="launch">Launch or refresh a brand</option><option value="promote">Promote an event, product or offer</option><option value="website">Explain an offer or improve a website</option><option value="story">Tell a story through motion or video</option><option value="unsure">Still working it out</option></select>
<label for="plan-name">Project or business name <span>(optional)</span></label><input id="plan-name" name="project" maxlength="120" autocomplete="organization">
<label for="plan-audience">Who is it for?</label><textarea id="plan-audience" name="audience" required maxlength="800" rows="2" placeholder="For example: new customers discovering our business on their phones."></textarea>
<label for="plan-message">What should people understand or do?</label><textarea id="plan-message" name="message" required maxlength="1200" rows="3" placeholder="The one thing the design needs to communicate, or the next step someone should take."></textarea></fieldset>
<fieldset><legend><span>02</span> Where it needs to work</legend><p id="plan-channels-hint">Choose the places you know about. You can leave the rest open.</p><div class="g-channel-choices"><label><input type="checkbox" name="channels" value="Print"> Print</label><label><input type="checkbox" name="channels" value="Social media"> Social media</label><label><input type="checkbox" name="channels" value="Website or interface"> Website or interface</label><label><input type="checkbox" name="channels" value="Video or presentation"> Video or presentation</label><label><input type="checkbox" name="channels" value="Packaging"> Packaging</label></div>
<label for="plan-assets">What do you already have? <span>(optional)</span></label><textarea id="plan-assets" name="assets" maxlength="1000" rows="2" placeholder="Logo files, wording, photos, footage, an existing website—or nothing yet."></textarea>
<label for="plan-measure">How would you judge a useful result? <span>(optional)</span></label><input id="plan-measure" name="measure" maxlength="350" placeholder="For example: visitors can find the offer and send an enquiry."></fieldset>
<fieldset><legend><span>03</span> Practical details</legend><div class="g-form-pair"><div><label for="plan-when">Timing</label><select id="plan-when" name="when"><option>Flexible</option><option>This week</option><option>Within a month</option><option>In 1 to 3 months</option></select></div><div><label for="plan-language">Content language</label><select id="plan-language" name="language"><option>English</option><option>French</option><option>English and French</option><option>Not decided</option></select></div></div>
<label for="plan-budget">Budget or limits <span>(optional)</span></label><input id="plan-budget" name="budget" maxlength="250" placeholder="Include a currency if you have a budget in mind, or leave this open."></fieldset>
<button class="btn" type="submit" id="plan-generate" hidden>Build my brief <span aria-hidden="true">→</span></button><noscript><p>You can use the checklist above and take your answers to the <a href="/contact/">enquiry form</a>. The automatic brief generator needs JavaScript.</p></noscript></form>
<section id="plan-result" class="g-result" hidden tabindex="-1" aria-labelledby="plan-result-title"><span class="kicker">Your starting point</span><h2 class="d2" id="plan-result-title">A brief you can use.</h2><p id="plan-recommendation"></p><a id="plan-service-link" class="link" href="/services/">Explore the suggested service →</a><label for="plan-output">Your project brief</label><textarea id="plan-output" rows="18" readonly spellcheck="false"></textarea><div class="g-actions"><button class="btn" type="button" id="plan-copy">Copy brief</button><button class="g-text-button" type="button" id="plan-download">Download .txt</button></div><p id="plan-status" role="status" aria-live="polite"></p><a class="btn btn-y" id="plan-continue" href="/contact/">Add this to an enquiry →</a><p class="g-small">You will review the brief and add contact details on the next page. Nothing is submitted automatically.</p></section></div></div></section>
<section class="g-section"><div class="wrap g-split"><h2 class="d2">A useful brief<br>leaves room<br>for thinking.</h2><div class="g-proof"><p>You do not need to choose the typeface or describe the final layout. A good brief explains the audience, the message and the constraints, so the design can solve the right problem.</p><p>The suggested service comes from the answers you choose. It is a starting point to discuss with the studio, not a fixed package or an AI-generated diagnosis.</p><a class="link" href="/services/">Compare the services and actual work →</a></div></div></section>'''


NOTES = {
    'green-blueprint': ('Look beyond the logo.', 'The published applications make this identity useful to inspect as a system.', [('Change the scale.', 'Compare the billboard with the hard-hat and ID-card applications. Look at what stays recognisable when the amount of space changes.'), ('Change the surface.', 'The container, banners and small printed items show why a brief should include real uses rather than end at the logo file.'), ('Use this in your own brief.', 'List the first three places your identity will appear. That gives the design a practical set of tests.')], 'brand-identity'),
    'royalty-2026-website': ('Follow the guest’s journey.', 'This project can be read as a sequence of practical visitor decisions.', [('Find the information.', 'The case study shows event details, dress code and schedule pages. Judge whether a guest can find the next thing they need.'), ('Move between languages and screens.', 'Compare the English–French access screen and phone layouts shown in the gallery. The content and interface have to work together.'), ('Complete the action.', 'The RSVP screen gives the journey a specific destination. For your project, define its equivalent: an enquiry, a booking request or another clear action.')], 'website-design'),
    'flyer-wall': ('Read it before you zoom in.', 'Use the collection to compare how different design problems change the hierarchy.', [('Find the main point.', 'An event title, a business offer and a personal occasion need different emphasis. Look for the information you notice first.'), ('Check the viewing size.', 'Open a design full size, then view it on your phone. A good brief names both the message and the way it will be encountered.'), ('Make the next step visible.', 'Before commissioning your own piece, confirm the exact date, contact detail, destination or action it must carry.')], 'graphic-design'),
    'rovard-studios-brand-film': ('Watch for the decisions, not only the movement.', 'This is the studio’s own film, built from its identity and published work.', [('Follow the sequence.', 'Notice how typography, portfolio imagery and pacing introduce the studio. Think about the one message your own film needs to carry.'), ('Consider the viewing context.', 'The complete film includes sound. Include sound, captions and the publishing destination in your brief so those requirements can be discussed.'), ('Plan the versions.', 'If your project needs a website film and shorter social edits, record both needs before agreeing the production scope.')], 'motion-design'),
}


def generate(out):
    source = (out / 'index.html').read_text(encoding='utf-8')
    header, footer = shell(source)
    def write(route, text):
        target=out / route / 'index.html';target.parent.mkdir(parents=True,exist_ok=True);target.write_text(text,encoding='utf-8')
    write('services', page('Creative Design Services | ROVARD STUDIOS', 'Explore branding, graphic design, websites and motion with ROVARD. Compare the right starting point, see real project examples and build a free project brief.', hub(), header, footer))
    for s in SERVICES:
        schema={'@context':'https://schema.org','@type':'Service','name':s['name'],'serviceType':s['name'],'description':s['description'],'url':SITE+'/services/'+s['slug']+'/', 'provider':{'@type':'Organization','name':'ROVARD STUDIOS','url':SITE+'/'}}
        write('services/'+s['slug'],page(s['title'],s['description'],service_body(s),header,footer,schema))
    write('resources/project-planner',page('Free Creative Project Brief Builder | ROVARD STUDIOS','Build a useful branding, design, website or video brief for free. Get a suggested starting point, copy or download your plan, and add it to a ROVARD enquiry.',planner(),header,footer,{'@context':'https://schema.org','@type':'WebApplication','name':'ROVARD Project Brief Builder','applicationCategory':'BusinessApplication','operatingSystem':'Any','isAccessibleForFree':True,'url':SITE+'/resources/project-planner/'},True))
    excluded={'afaa-pay','northstar-capital','vita-house','mason-rowe','rationale'}
    for target in out.rglob('*.html'):
        rel=target.relative_to(out).as_posix()
        if rel.split('/')[0] in excluded or rel=='404.html': continue
        text=target.read_text(encoding='utf-8')
        if '<head>' not in text: continue
        def upgrade_header(m):
            h=m.group();h=re.sub(r'<a href="[^"]*">Services</a>','<a href="/services/">Services</a>',h)
            return re.sub(r'<a href="[^"]*">FAQ</a>','<a href="/resources/project-planner/">Plan a project</a>',h)
        text=re.sub(r'<header class="hdr">.*?</header>',upgrade_header,text,flags=re.S)
        def upgrade_footer(m):
            f=m.group()
            for old,new in [('s-brand','brand-identity'),('s-social','graphic-design'),('s-web','website-design'),('s-motion','motion-design')]:
                f=re.sub(r'href="[^"]*#'+old+r'"',f'href="/services/{new}/"',f)
            return re.sub(r'(<a href="[^"]*">Design rationale</a>)',r'<a href="/resources/project-planner/">Project brief builder</a><br>\1',f)
        text=re.sub(r'<footer class="ftr">.*?</footer>',upgrade_footer,text,flags=re.S)
        if rel=='index.html':
            promotion='''<section class="g-home-prompt" aria-labelledby="g-home-title"><div class="wrap"><div><span class="kicker">Make the first conversation count</span><h2 class="d2" id="g-home-title">Bring the idea.<br>Leave with a clearer brief.</h2><p>A free planning tool for one design or a bigger project. Choose the goal, audience and practical details, then copy, download or carry your brief into an enquiry.</p></div><div><a class="btn" href="/resources/project-planner/">Build my brief →</a><a class="link" href="/services/">Compare services and examples →</a><p class="g-small">No account. No email gate. No automatic submission.</p></div></div></section>'''
            text=text.replace('<section class="band"',promotion+'<section class="band"',1)
        if rel=='contact/index.html':
            text=text.replace('<p class="preview-selection"', '<p class="g-contact-invite">Need help shaping the idea? <a href="/resources/project-planner/">Build a project brief first →</a></p><p class="preview-selection"',1)
        slug=rel.split('/')[1] if rel.startswith('work/') and rel.count('/')==2 else ''
        if slug in NOTES:
            title,intro,points,service=NOTES[slug]
            notes='<section class="g-section g-project-notes"><div class="wrap g-split"><div><span class="kicker">A closer look</span><h2 class="d2">'+esc(title)+'</h2><p>'+esc(intro)+'</p></div><div><ol class="g-scope">'+''.join(f'<li><span class="num">0{i}</span><div><h3 class="d3">{esc(h)}</h3><p>{esc(p)}</p></div></li>' for i,(h,p) in enumerate(points,1))+'</ol><a class="link" href="/services/'+service+'/">Explore this service and prepare your brief →</a></div></div></section>'
            text=text.replace('<section class="band"',notes+'<section class="band"',1)
        if 'growth.css' not in text:
            text=text.replace('</head>','<link rel="stylesheet" href="/growth.css"></head>',1)
        target.write_text(text,encoding='utf-8')
    redirect_file=out/'_redirects'
    redirects=redirect_file.read_text(encoding='utf-8')
    redirects='\n'.join(line for line in redirects.splitlines() if not line.startswith(('/services ', '/services/* ')))+'\n'
    legacy={'logo-design':'brand-identity','flyer-design':'graphic-design','social-media-design':'graphic-design','billboard-and-banner-design':'graphic-design','packaging-design':'graphic-design','vehicle-branding':'graphic-design','presentation-design':'graphic-design','website-design':'website-design','photo-and-video-editing':'motion-design'}
    for old,new in legacy.items():
        if old!=new:
            redirects+=f'/services/{old} /services/{new}/ 301\n/services/{old}/* /services/{new}/ 301\n'
    redirect_file.write_text(redirects,encoding='utf-8')
