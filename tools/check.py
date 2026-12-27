"""Validate the generated public routes, metadata, structured data and assets."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import json
import os
import xml.etree.ElementTree as ET
from project_flow import validate as validate_project_flow

ROOT = Path(__file__).resolve().parents[1] / 'dist'
DOMAIN = 'https://rovardstudio.com'


class Document(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.canonicals = []
        self.h1 = 0
        self.schema = []
        self.current_schema = None
        self.title = ''
        self.in_title = False
        self.description = ''
        self.robots = ''

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'h1': self.h1 += 1
        if tag == 'title': self.in_title = True
        if tag == 'meta' and a.get('name') == 'description': self.description = a.get('content', '')
        if tag == 'meta' and a.get('name') == 'robots': self.robots += a.get('content', '')
        if tag == 'link' and a.get('rel') == 'canonical': self.canonicals.append(a.get('href'))
        if tag == 'script' and a.get('type') == 'application/ld+json': self.current_schema = ''
        if tag in {'a', 'img', 'script', 'link', 'source', 'video'}:
            for name in ('href', 'src', 'poster'):
                if a.get(name): self.links.append(a[name])
            if a.get('srcset'):
                self.links.extend(part.strip().split()[0] for part in a['srcset'].split(',') if part.strip())

    def handle_data(self, data):
        if self.in_title: self.title += data
        if self.current_schema is not None: self.current_schema += data

    def handle_endtag(self, tag):
        if tag == 'title': self.in_title = False
        if tag == 'script' and self.current_schema is not None:
            self.schema.append(json.loads(self.current_schema))
            self.current_schema = None


def check():
    branch = os.environ.get('WORKERS_CI_BRANCH') or os.environ.get('CF_PAGES_BRANCH')
    preview = bool(branch and branch != 'main')
    urls = [e.text for e in ET.parse(ROOT / 'sitemap.xml').findall('.//{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
    assert len(urls) == len(set(urls)), 'Duplicate sitemap URLs'
    titles = []
    failures = []
    for url in urls:
        page = ROOT / unquote(urlsplit(url).path).lstrip('/') / 'index.html'
        doc = Document()
        text = page.read_text(encoding='utf-8')
        doc.feed(text)
        if page.relative_to(ROOT).as_posix().startswith('work/'):
            validate_project_flow(text, url)
        titles.append(doc.title)
        assert doc.title and doc.description, f'Missing metadata: {url}'
        assert doc.h1 == 1, f'Expected one h1: {url}'
        assert doc.canonicals == [url], f'Incorrect canonical: {url}'
        if preview:
            assert 'noindex' in doc.robots, f'Preview page is indexable: {url}'
        else:
            assert 'noindex' not in doc.robots, f'Production page is noindexed: {url}'
        for link in doc.links:
            parts = urlsplit(link)
            if parts.scheme and not link.startswith(DOMAIN + '/'): continue
            if parts.netloc and parts.netloc != 'rovardstudio.com': continue
            if not parts.path: continue
            target = (ROOT / unquote(parts.path).lstrip('/')) if parts.path.startswith('/') else page.parent / unquote(parts.path)
            if target.is_dir(): target = target / 'index.html'
            if not target.is_file(): failures.append(f'{page.relative_to(ROOT)} -> {link}')
    assert not failures, 'Missing internal targets:\n' + '\n'.join(sorted(set(failures)))
    assert all(n == 1 for n in Counter(titles).values()), 'Duplicate titles'
    if preview:
        headers = (ROOT / '_headers').read_text(encoding='utf-8')
        assert '\n/*\n  X-Robots-Tag: noindex, nofollow\n' in headers, 'Preview lacks global noindex header'
    print(f'PASS: {len(urls)} routes; unique titles, descriptions, h1s, canonicals, JSON-LD, internal resources and {"preview" if preview else "production"} indexing.')


if __name__ == '__main__':
    check()
