from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import json,sys
root=Path(sys.argv[1]).resolve()
class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links=[]
        self.ids=set()
    def handle_starttag(self,tag,attrs):
        attrs=dict(attrs)
        if 'id' in attrs:self.ids.add(attrs['id'])
        if 'href' in attrs and tag!='base':self.links.append(attrs['href'])
        if 'src' in attrs:self.links.append(attrs['src'])
pages={}
for p in root.rglob('*.html'):
    parser=Links()
    parser.feed(p.read_text())
    pages[p]=parser
sections=json.loads(Path('assets/sections.json').read_text())
slugs={s['id'] for s in sections}
for s in sections:
    for dest in s['pages']:
        link=urlsplit(dest)
        assert root/link.path in pages,dest
        if link.fragment: assert link.fragment in (slugs if link.path=='index.html' else pages[root/link.path].ids),dest
    if 'quiz' in s: assert s['quiz']['answer'] in [0,1]
n=0
for p,parser in pages.items():
    for href in parser.links:
        url=urlsplit(href)
        if url.scheme:continue
        dest=(p.parent/url.path).resolve() if url.path else p
        assert root in dest.parents and dest.is_file(),(p,href)
        if url.fragment:
            assert url.fragment in (slugs if dest==root/'index.html' else pages[dest].ids),(p,href)
        n+=1
for f in ['glass-mind.html','ru/glass-mind.html']:
    assert all('s'+str(i) in pages[root/f].ids for i in range(1,74))
print(len(pages),'pages,',n,'local references verified, 146 article headings')
