import argparse
import html
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import quote, unquote, urlsplit


class Contents(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = []
        self.levels = [self.root]
        self.item = None
        self.active = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'ul':
            if self.item is not None and self.item in self.levels[-1]:
                self.levels.append(self.item['children'])
            else:
                self.levels.append(self.levels[-1])
            self.item = None
        elif tag == 'object':
            self.active = attrs.get('type', '').lower() == 'text/sitemap'
            if self.active:
                self.item = {'name': '', 'local': '', 'children': []}
                self.levels[-1].append(self.item)
        elif tag == 'param' and self.active and self.item is not None:
            name = attrs.get('name', '').lower()
            if name in ('name', 'local'):
                self.item[name] = attrs.get('value', '')

    def handle_endtag(self, tag):
        if tag == 'object':
            self.active = False
        elif tag == 'ul' and len(self.levels) > 1:
            self.levels.pop()
            self.item = None

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag != 'param':
            self.handle_endtag(tag)


def local_href(root, toc, value):
    value = value.replace('\\', '/')
    parts = urlsplit(value)
    if parts.scheme or parts.netloc or not parts.path or parts.query:
        raise ValueError(f'Unsupported target: {value}')
    raw = unquote(parts.path)
    if '\\' in raw or any(ord(c) < 32 for c in raw):
        raise ValueError(f'Invalid target: {value}')
    candidate = (root / raw.lstrip('/') if raw.startswith('/') else toc.parent / raw).resolve(strict=True)
    relative = candidate.relative_to(root)
    if not candidate.is_file() or candidate.suffix.lower() not in ('.html', '.htm'):
        raise ValueError(f'Not an HTML target: {value}')
    return 'content/' + quote(relative.as_posix(), safe='/') + ('#' + quote(unquote(parts.fragment), safe='') if parts.fragment else '')


def render(items, root, toc):
    parts = ['<ul>']
    for item in items:
        name = html.escape(item['name'])
        if item['local']:
            url = html.escape(local_href(root, toc, item['local']), quote=True)
            label = f'<a href="{url}" target="page">{name}</a>'
        else:
            label = name
        parts.append('<li>' + label)
        if item['children']:
            parts.append(render(item['children'], root, toc))
        parts.append('</li>')
    parts.append('</ul>')
    return '\n'.join(parts)


def main():
    p = argparse.ArgumentParser()
    p.add_argument('root', type=Path)
    p.add_argument('toc', type=Path)
    p.add_argument('output', type=Path)
    p.add_argument('--encoding', required=True)
    args = p.parse_args()
    root = args.root.resolve(strict=True)
    toc = args.toc.resolve(strict=True)
    toc.relative_to(root)
    output = args.output.resolve()
    if output.is_relative_to(root):
        p.error('Output must be outside original extracted tree')
    parser = Contents()
    parser.feed(toc.read_text(encoding=args.encoding, errors='strict'))
    parser.close()
    if not parser.root:
        p.error('No sitemap items found')
    nav = render(parser.root, root, toc)
    document = '<!doctype html><html lang="ru"><meta charset="utf-8"><title>Оглавление</title><style>body{display:grid;grid-template-columns:minmax(12rem,27%) 1fr;height:100dvh;margin:0}nav{overflow:auto;padding:.5rem}iframe{width:100%;height:100%;border:0}ul{padding-left:1.2rem}@media(max-width:600px){body{grid-template-columns:1fr;grid-template-rows:35% 65%}}</style><nav>' + nav + '</nav><iframe name="page" title="Страница книги" sandbox></iframe></html>'
    with output.open('x', encoding='utf-8') as f:
        f.write(document)


if __name__ == '__main__':
    main()
