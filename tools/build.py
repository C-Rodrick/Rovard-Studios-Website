"""Build the preserved production site and validate its search metadata."""
from pathlib import Path
import json
import html
import os
import re
import shutil
import xml.etree.ElementTree as ET
from growth import generate
from site_extras import generate as generate_extras
from home_design import generate as generate_home
from christmas import generate as generate_christmas
from project_flow import generate as generate_project_flow

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'public'
OUT = ROOT / 'dist'
DOMAIN = 'https://rovardstudio.com'
NS = 'http://www.sitemaps.org/schemas/sitemap/0.9'
ET.register_namespace('', NS)


def build():
    if OUT.exists():
        if OUT.resolve() != ROOT.resolve() / 'dist' or OUT.is_symlink():
            raise ValueError('Refusing to remove an unexpected output path')
        shutil.rmtree(OUT)
    shutil.copytree(SOURCE, OUT, dirs_exist_ok=True)
    generate(OUT)
    generate_extras(OUT)
    generate_home(OUT)
    generate_christmas(OUT)
    generate_project_flow(OUT)
    branch = os.environ.get('WORKERS_CI_BRANCH') or os.environ.get('CF_PAGES_BRANCH')
    preview = bool(branch and branch != 'main')
    sitemap = ET.Element(f'{{{NS}}}urlset')
    count = 0
    for page in sorted(OUT.rglob('*.html')):
        rel = page.relative_to(OUT).as_posix()
        text = page.read_text(encoding='utf-8')
        if '<head>' not in text:
            continue  # verification files
        excluded = rel == '404.html' or rel.split('/')[0] in {'afaa-pay', 'northstar-capital', 'vita-house', 'mason-rowe', 'rationale'}
        text = re.sub(r'<meta\s+name=[\"\x27]robots[\"\x27][^>]*>', '', text, flags=re.I)
        if excluded:
            text = re.sub(r'<meta\s+name=[\"\x27]robots[\"\x27][^>]*>', '', text, flags=re.I)
            text = text.replace('<head>', '<head>\n<meta name="robots" content="noindex, follow">', 1)
        else:
            path = '/' + rel.removesuffix('index.html')
            url = DOMAIN + path
            if not re.search(r'<title>[^<]+</title>', text):
                raise ValueError(f'Missing title: {rel}')
            if not re.search(r'<meta name="description" content="[^"]+"', text):
                raise ValueError(f'Missing description: {rel}')
            text = re.sub(r'<link\s+rel="canonical"[^>]*>', '', text)
            extra = f'\n<link rel="canonical" href="{url}">\n'
            if rel != 'index.html':
                label = html.unescape(re.search(r'<title>(.*?)</title>', text).group(1).split('|')[0].strip())
                crumbs = [{'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': DOMAIN + '/'}]
                if rel.startswith('work/') and rel != 'work/index.html':
                    crumbs.append({'@type': 'ListItem', 'position': 2, 'name': 'Work', 'item': DOMAIN + '/work/'})
                elif rel.startswith('services/') and rel != 'services/index.html':
                    crumbs.append({'@type': 'ListItem', 'position': 2, 'name': 'Services', 'item': DOMAIN + '/services/'})
                crumbs.append({'@type': 'ListItem', 'position': len(crumbs) + 1, 'name': label, 'item': url})
                data = {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
                    *crumbs]}
                extra += '<script type="application/ld+json">' + json.dumps(data).replace('<', '\\u003c') + '</script>\n'
            else:
                data = {'@context': 'https://schema.org', '@type': 'WebSite', '@id': DOMAIN + '/#website', 'name': 'ROVARD STUDIOS', 'url': DOMAIN + '/', 'inLanguage': 'en'}
                extra += '<script type="application/ld+json">' + json.dumps(data) + '</script>\n'
            text = text.replace('</head>', extra + '</head>', 1)
            ET.SubElement(ET.SubElement(sitemap, f'{{{NS}}}url'), f'{{{NS}}}loc').text = url
            count += 1
        if preview:
            text = text.replace('<head>', '<head>\n<meta name="robots" content="noindex, nofollow">', 1)
        page.write_text(text, encoding='utf-8')
    ET.ElementTree(sitemap).write(OUT / 'sitemap.xml', encoding='utf-8', xml_declaration=True)
    (OUT / 'robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {DOMAIN}/sitemap.xml\n', encoding='utf-8')
    oversized = [p.relative_to(OUT).as_posix() for p in OUT.rglob('*') if p.is_file() and p.stat().st_size > 25 * 1024 * 1024]
    if oversized:
        raise ValueError(f'Files exceed Cloudflare Pages 25 MiB limit: {oversized}')
    if preview:
        with (OUT / '_headers').open('a', encoding='utf-8') as headers:
            headers.write('\n/*\n  X-Robots-Tag: noindex, nofollow\n')
    print(f'Built site; validated titles/descriptions and canonical URLs for {count} indexable pages.')


if __name__ == '__main__':
    build()
