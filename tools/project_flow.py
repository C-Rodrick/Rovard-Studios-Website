"""Keep every case study complete before its next-project navigation."""
import re

NEXT = re.compile(r'<nav\b[^>]*\bclass="[^"]*\bnext\b[^"]*"[^>]*>.*?</nav>', re.S)
CLOSE = re.compile(r'</article>\s*</main>')
BAND = re.compile(r'<section\b[^>]*\bclass="[^"]*\bband\b[^"]*"')
MEDIA = re.compile(r'<(?:img|video|source)\b[^>]*>', re.S)


def validate(text, label):
    links = list(NEXT.finditer(text))
    if not links:
        return
    if len(links) != 1:
        raise ValueError(f'{label}: expected one next-project navigation')
    tail = text[links[0].end():]
    closing = CLOSE.match(tail.lstrip())
    if not closing:
        raise ValueError(f'{label}: project content follows next-project navigation')
    if not BAND.match(tail.lstrip()[closing.end():].lstrip()):
        raise ValueError(f'{label}: project continuation follows the end of the case study')


def generate(out):
    count = 0
    for page in sorted((out / 'work').glob('*/index.html')):
        text = page.read_text(encoding='utf-8')
        links = list(NEXT.finditer(text))
        if not links:
            continue
        label = page.relative_to(out).as_posix()
        if len(links) != 1:
            raise ValueError(f'{label}: duplicate next-project navigation')
        link = links[0]
        navigation = link.group()
        without = text[:link.start()] + text[link.end():]
        closing = CLOSE.search(without)
        if not closing:
            raise ValueError(f'{label}: case-study article/main boundary is missing')
        band = BAND.search(without, closing.end())
        if not band:
            raise ValueError(f'{label}: case-study closing CTA is missing')
        # Older pages and generated notes can continue after </main>. Bring all
        # of that project material into the article, then end with navigation.
        continuation = without[closing.end():band.start()].strip()
        result = (without[:closing.start()].rstrip() + '\n' +
                  (continuation + '\n' if continuation else '') + navigation +
                  '\n</article>\n</main>\n' + without[band.start():])
        if MEDIA.findall(without) != MEDIA.findall(NEXT.sub('', result)):
            raise ValueError(f'{label}: project media changed while arranging navigation')
        validate(result, label)
        page.write_text(result, encoding='utf-8')
        count += 1
    print(f'Kept next-project navigation after all content on {count} case studies.')
