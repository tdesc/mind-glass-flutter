"""Optimize the localized release without changing the Flutter build inputs."""
from pathlib import Path
from html import escape
import json
import re
import subprocess

DESCRIPTIONS = {
    'en': 'Explore how AI agents test predictions, remember mistakes and revise decisions in Glass Mind, Colony and interactive experiments by Valentin Kalinin.',
    'ru': 'Как ИИ-агенты проверяют прогнозы, запоминают ошибки и меняют решения? Исследования Валентина Калинина, Glass Mind, Colony и интерактивные эксперименты.',
    'zh': '探索智能体如何检验预测、记住错误并调整决策。阅读 Valentin Kalinin 的 Glass Mind 论文，了解 Colony，并参与互动实验。',
}


def images(out):
    for name, source, width in [('atlas','atlas.png',320),('crew','crew.webp',480)]:
        subprocess.run(['cwebp','-quiet','-q','80','-m','4','-resize',str(width),'0',
                        str(out/source),'-o',str(out/f'{name}-thumb.webp')],check=True)
    subprocess.run(['cwebp','-quiet','-q','88','-m','4',str(out/'atlas.png'),
                    '-o',str(out/'atlas.webp')],check=True)


def optimize(out):
    images(out)
    loader, marker, _ = (out/'flutter_bootstrap.js').read_text().rpartition('_flutter.loader.load({')
    assert marker and 'main.dart.js' in loader
    loader = loader.replace('//# sourceMappingURL=flutter.js.map','')
    (out/'embedded-flutter.js').write_text(loader + """_flutter.loader.load({
  config: {hostElement: document.getElementById('app-stage'), entrypointBaseUrl: location.origin+'/',
           assetBase: location.origin+'/', canvasKitBaseUrl: location.origin+'/canvaskit/'}
});
""")
    guide = out/'skills/read-glass-mind/SKILL.md'
    guide.parent.mkdir(parents=True,exist_ok=True)
    guide.write_bytes(Path(__file__).with_name('research-guide.md').read_bytes())
    with (out/'_headers').open('a') as f:
        f.write('/skills/read-glass-mind/SKILL.md\n  Content-Type: text/markdown; profile="urn:air:agent-skills"; charset=utf-8\n')
    manifest = {'specVersion':'1.0','entries':[{
        'identifier':'urn:air:mind.glass:read-glass-mind',
        'displayName':'Read Glass Mind in English, Russian or Chinese',
        'type':'text/markdown; profile="urn:air:agent-skills"',
        'url':'https://mind.glass/skills/read-glass-mind/SKILL.md',
        'representativeQueries':['What evidence supports the Glass Mind self-model?',
                                 'Как Glass Mind проверяет прогнозы?', '如何验证智能体的自我观察？']
    }]}
    for lang, desc in DESCRIPTIONS.items():
        prefix = '/' if lang=='en' else f'/{lang}/'
        dest = out / prefix.strip('/')
        md = 'glass-mind-v0.1-draft' + ('' if lang=='en' else '-'+lang) + '.md'
        assert (out/'papers'/md).is_file()
        entry = dest/'index.html'
        flutter = entry.read_text()
        redirects = re.search(r'<script>\s+if \(location.hash.*?</script>',flutter,re.S)[0]
        colony = dest/'colony.html'
        colony.write_text(colony.read_text().replace('atlas.png','atlas.webp'))
        for name in ['index.html','gallery.html','studio.html']:
            page = dest/name
            html = (dest/'gallery.html').read_text() if name=='index.html' else page.read_text()
            if name=='index.html':
                html = html.replace('/gallery.html"', '/"')
                html = html.replace('<script>\nconst worlds=',redirects+'\n<script>\nconst worlds=')
                assert redirects in html
            meta = f"""<meta name="description" content="{desc}">
<link rel="canonical" href="https://mind.glass{prefix}">
<link rel="ard" href="/.well-known/ard.json">
<link rel="preload" as="image" href="/thought-loop.webp" fetchpriority="high">"""
            html = html.replace('</title>', '</title>'+meta)
            html = html.replace('/atlas.png','/atlas.webp')
            html = html.replace('</style>',"""
body.mounted:after{content:none}
/* Keep the opening artwork's bounds stable across the platform view transfer. */
@keyframes drift{50%{transform:translateY(-2%)}}
#hero[data-tile="0"]{animation-name:drift}
.pick.bot:not([data-tile]){background-image:url(/crew-thumb.webp)}
.pick.bot[data-tile]:not([data-tile="0"]):before{background-image:url(/atlas-thumb.webp)}
</style>""")
            html = html.replace('function show(i){', 'let initial=true;\nfunction show(i){')
            html = html.replace("if(!matchMedia(", "if(!initial&&!matchMedia(")
            html = html.replace('route()\n</script>', 'route()\nif(new URLSearchParams(location.search).has("demo"))openLab()\ninitial=false\n</script>')
            html = html.replace('--paper:#ffe456;--ink:#22165e;--accent:#ff8baa','--paper:#ffdc94;--ink:#301951;--accent:#ff91b1')
            page.write_text(progressive(first_scene(html,prefix)))
        # Keep old bookmarks on the same progressive entry point.
        (dest/'flutter.html').write_text(entry.read_text())
    well_known = out/'.well-known'
    well_known.mkdir(exist_ok=True)
    (well_known/'ard.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')


def first_scene(html, prefix):
    """Emit the first scene before the browser receives the interaction script."""
    worlds = json.loads(re.search('const worlds=(.*)',html)[1])
    sources = json.loads(re.search('const sources=(.*)',html)[1])
    w = worlds[0]
    nav = ''.join(f'<button>{escape(item[0])}</button>' for item in worlds[:5])
    label = json.loads(re.search('frontier.textContent=(.*?);',html)[1].replace("'",'"'))
    nav += f'<a href="{prefix}frontiers.html">{escape(label)}</a>'
    html = html.replace('</nav>',nav+'</nav>',1)
    html = html.replace('</header>', '''</header><script>
for(const a of document.querySelectorAll('.languages a'))a.hash=location.hash
</script>''',1)
    html = html.replace('worlds.forEach((w,i)=>{', "$('nav').replaceChildren()\nworlds.forEach((w,i)=>{")
    for title in w[1:3]:
        html = html.replace('></text>', '>'+escape(title)+'</text>',1)
    html = html.replace('class="seal" aria-hidden="true">','class="seal" aria-hidden="true">'+w[3])
    html = html.replace('id="hero" role="img"',f'id="hero" role="img" data-tile="0" aria-label="{escape(w[7])}"')
    html = html.replace('id="intro"></p>',f'id="intro">{escape(w[8])}</p>')
    html = html.replace('id="play"></button>',f'id="play">{escape(w[9])}</button>')
    links = []
    for label, path in sources[0]:
        feature = ' class="feature"' if 'colony.html' in path else ''
        links.append(f'<a href="{path}"{feature}>{escape(label)}</a>')
    return html.replace('id="source"></div>', 'id="source">'+''.join(links)+'</div>')


def progressive(html):
    """Reuse the localized UI when the embedded Flutter view mounts."""
    html = html.replace('<style>', '<style id="gallery-style">', 1)
    head, script = html.split('<script>\nconst worlds=',1)
    script = script.replace('document.querySelector', 'scope.querySelector')
    script = script.replace('document.body.style', 'palette.style')
    script = script.replace('function show(i){', '''function show(i){
  if (flutterSelect) flutterSelect(i)
  else renderScene(i)
}
function renderScene(i){''')
    script = script.replace('if(location.hash!==', 'if(!flutterSelect && location.hash!==')
    script = script.replace(' location.hash=slugs[current];', ''' {
  if (initial) history.replaceState(null,'','#'+slugs[current])
  else location.hash=slugs[current]
}''')
    # Dart listens for popstate. Only the early HTML version needs hashchange.
    handoff = Path(__file__).with_name('handoff.js').read_text()
    script = script.replace('initial=false\n</script>', 'initial=false\n'+handoff+'</script>')
    assert 'window.mountColony' in script and 'function renderScene' in script
    return head+'<script>\nlet scope=document, palette=document.body, flutterSelect=null\nconst worlds='+script
