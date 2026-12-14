from pathlib import Path
from hashlib import sha1
from html import escape
from markdown_it import MarkdownIt

root = Path(__file__).resolve().parents[1] / 'web'
md = MarkdownIt('commonmark', {'html':False}).enable('table')
counts = []
for ru, expected in enumerate(['a972c63a18aec5badcec0546d2cebd9a3e34ad53','e54e9ba716c9b246dcb5bcfc57f2d96d1d4ab154']):
    source = 'papers/glass-mind-v0.1-draft' + ('-ru' if ru else '') + '.md'
    data = (root / source).read_bytes()
    assert sha1(('blob %d\0' % len(data)).encode()+data).hexdigest()==expected
    tokens = md.parse(data.decode())
    toc, n = [], 0
    for i,t in enumerate(tokens):
        if t.type != 'heading_open':
            continue
        n += 1
        t.attrSet('id', f's{n}')
        if t.tag == 'h2':
            toc.append(f'<a href="#s{n}">{escape(tokens[i+1].content)}</a>')
    counts.append(n)
    body = md.renderer.render(tokens,md.options,{})
    base = '../' if ru else './'
    dest = 'ru/glass-mind.html' if ru else 'glass-mind.html'
    other = '../glass-mind.html' if ru else 'ru/glass-mind.html'
    lang = 'ru' if ru else 'en'
    menu = 'Содержание' if ru else 'Contents'
    switch = 'English' if ru else 'Русский'
    title = escape(tokens[1].content)
    page = f'''<!doctype html><html lang="{lang}"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>{title}</title>
<link rel="stylesheet" href="{base}reading.css">
<header><a href="{base}index.html#glass-mind">mind.glass</a><a href="{other}" id="edition">{switch}</a>
<a href="{base}{source}">Markdown</a><a href="https://github.com/tdesc/glass-mind/blob/main/{source}">GitHub</a></header>
<main><details><summary>{menu}</summary><nav>{''.join(toc)}</nav></details>
<article>{body}</article><a href="#s1">Glass Mind · v0.1</a></main>
<script>const edition=document.querySelector('#edition'), path=edition.href;
function sync(){{let id='s1';for(const h of document.querySelectorAll('article [id]')){{if(h.getBoundingClientRect().top>150)break;id=h.id}}edition.href=path+'#'+id}}
addEventListener('scroll',sync,{{passive:true}});addEventListener('load',sync);sync()</script></html>'''
    (root/dest).write_text(page)
    print(dest,n,'headings',body.count('<table>'),'tables',expected)
assert counts == [73,73]
