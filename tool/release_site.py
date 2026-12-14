"""Combine the checked Flutter output and a clean copy of the current public site."""
from pathlib import Path
import shutil, sys, re
from urllib.parse import urlsplit
from html.parser import HTMLParser

base=Path(sys.argv[1]).resolve()
build=Path('build/candidate')
out=Path(sys.argv[2]).resolve()
assert not out.exists() and (base/'index.html').is_file() and (build/'main.dart.js').is_file()
out.mkdir(parents=True)
# Only previously public static content. No Worker or deployment sources.
for path in base.iterdir():
    if path.name in ('assets','ru','zh','shared','papers'):
        shutil.copytree(path,out/path.name,ignore=shutil.ignore_patterns('.*'))
    elif path.suffix in ('.html','.png','.ico','.xml','.txt','.json') and path.name!='package.json' or path.name=='_headers':
        shutil.copyfile(path,out/path.name)
shutil.copyfile(base/'index.html',out/'thought.html')
for lang in ('ru','zh'):
    shutil.copyfile(base/lang/'index.html',out/lang/'thought.html')
# Retain the full original chapters at their public URLs.
keep={'shared','society.html','threshold.html','arc-agi-3.html','dota-copilot.html'}
for path in build.iterdir():
    if path.name in keep or path.name.startswith('.') or path.name.endswith('.map'):continue
    dest=out/path.name
    if path.is_dir():shutil.copytree(path,dest,dirs_exist_ok=True)
    else:shutil.copyfile(path,dest)
shutil.copyfile(out/'studio.html',out/'gallery.html')
index=out/'index.html'
index.write_text(index.read_text().replace("if (['#inside'", "if (location.hash.startsWith('#board=') || ['#inside'"))

for name in ['gallery.html','studio.html','gallery.js']:
    path=out/name
    text=path.read_text()
    assert '["My paper", "glass-mind.html"]' in text
    text=text.replace('["My paper", "glass-mind.html"]','["My paper", "glass-mind.html"], ["Atelier & board", "thought.html#inside"]')
    text=text.replace('["Nova\\u2019s experiment", "colony.html#nova"]','["Nova\\u2019s experiment", "colony.html#nova"], ["Original Thought", "thought.html"]')
    path.write_text(text)
sitemap=out/'sitemap.xml'
urls=['colony','factory','maker','thought','gallery']
sitemap.write_text(sitemap.read_text().replace('</urlset>', ''.join(f'  <url><loc>https://mind.glass/{name}.html</loc></url>\n' for name in urls)+'</urlset>'))
with (out/'_headers').open('a') as f:
    f.write('\n/\n  Cache-Control: no-cache\n/main.dart.js\n  Cache-Control: no-cache\n/gallery.js\n  Cache-Control: no-cache\n/flutter_bootstrap.js\n  Cache-Control: no-cache\n')
# The old site serves its fallback HTML at both of these absent CSS paths.
for page in out.rglob("*.html"):
    text=page.read_text()
    for name in ("layout.css","paper-objects.css"):
        if not (out/"shared"/name).exists():
            text=re.sub(r'<link[^>]*href="(?:../)?shared/'+re.escape(name)+r'(?:\?[^"]*)?"[^>]*>', '',text)
    page.write_text(text)
from localize import localize
localize(out)
from mobile import optimize
optimize(out)
from navigation import apply
apply(out)
class Resources(HTMLParser):
    def handle_starttag(self,tag,attrs):
        attrs=dict(attrs)
        for key in ['src','href','poster','srcset','imagesrcset']:
            raw=attrs.get(key,'')
            if not raw or raw.startswith('data:'):continue
            for value in (raw.split(',') if key.endswith('set') else [raw]):
                url=urlsplit(value.strip().split()[0])
                if not url.path or url.netloc or url.scheme:continue
                dest=(page.parent/url.path).resolve() if not url.path.startswith('/') else out/url.path[1:]
                if not dest.exists():missing.add((str(page.relative_to(out)),url.path))
missing=set()
for page in out.rglob('*.html'):Resources().feed(page.read_text())
for path in sorted(missing):print('missing',path)
print('pages',len(list(out.rglob('*.html'))),'files',sum(f.is_file() for f in out.rglob('*')))
assert not missing
assert all(f.stat().st_size<25*1024*1024 and not f.is_symlink() for f in out.rglob('*'))
