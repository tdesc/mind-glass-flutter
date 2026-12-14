from pathlib import Path
import shutil,json,sys
root=Path(__file__).resolve().parents[1]
release='--flutter' in sys.argv
out=root/'build'/('candidate' if release else 'preview')
src=root/'build/web' if release else root/'web'
if release: assert (src/'main.dart.js').is_file()
if out.exists(): shutil.rmtree(out)
shutil.copytree(src,out,ignore=None if release else shutil.ignore_patterns('gallery.js'))
# Keep Flutter as the primary release entry point.
shutil.copyfile(root/'assets/crew.webp',out/'crew.webp')
shutil.copyfile(root/'assets/atlas.png',out/'atlas.png')
html=(root/'design/reference.html').read_text().replace('../assets/crew.webp','crew.webp').replace('../assets/atlas.png','atlas.png')
data=json.loads((root/'assets/sections.json').read_text())
a=html.index('const sources=')
b=html.index('const $=',a)
sources=[[[('Case study' if i==2 and j==0 else 'My research' if i==5 and j==0 else d['links'][j]['label']),page] for j,page in enumerate(d['pages'])] for i,d in enumerate(data)]
sources[5].append(['Original atelier & board','thought.html#inside']) if (out/'thought.html').exists() else None

html=html[:a]+'const sources='+json.dumps(sources)+'\nconst slugs='+json.dumps([d['id'] for d in data])+'\n'+html[b:]
html=html.replace("a.href='https://mind.glass/'+path","a.href=path")
html=html.replace('current=(i+6)%6;',"""current=(i+6)%6;
if(location.hash!=='#'+slugs[current]) location.hash=slugs[current];
""")
html=html.replace('show(0)\n</script>',"""function route(){
 const hash=location.hash.slice(1)
 const id=({society:'colony',arc:'factory',nova:'colony',mentors:'gabi'})[hash]||hash
 const i=slugs.indexOf(id)
 if(dialog.open)dialog.close()
 show(id==='sketch'?5:i<0?0:i)
 if(id==='sketch')sketch()
}
window.addEventListener('hashchange',()=>{if(location.hash!=='#'+slugs[current])route()})
route()
</script>""")
html=html.replace("let ctx=c.getContext('2d'),down=false","let ctx=c.getContext('2d'),down=false,history=[]")
html=html.replace('c.onpointerdown=e=>{',"""function remember(){if(history.length>=12)history.shift();history.push(ctx.getImageData(0,0,900,500))}
c.onpointerdown=e=>{remember();""").replace("action('Clear',clear);","action('Undo',()=>{if(history.length)ctx.putImageData(history.pop(),0,0)});action('Clear',()=>{remember();clear()});")
html=html.replace('</style>',':focus-visible{outline:3px dashed currentColor;outline-offset:4px}dialog{max-height:90svh;overflow:auto}</style>')
assert 'function route()' in html
(out/('studio.html' if release else 'index.html')).write_text(html)
from platform_view import platform_view
js = platform_view(html)
if release:
    assert (out/'gallery.js').read_text() == js, 'Regenerate gallery.js before building Flutter'
else:
    (root/'web/gallery.js').write_text(js)
print(out)
if release: shutil.copyfile(root/'design/legacy.html', out/'index.html')
