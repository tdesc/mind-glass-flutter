"""Generate parallel static routes and localized Flutter gallery adapters."""
import ast
import json
from html import escape
from pathlib import Path
from labs import integrate
import re
from markdown_it import MarkdownIt

DATA = Path(__file__).resolve().parents[1] / 'locales'
ROOT = {'en': '/', 'ru': '/ru/', 'zh': '/zh/'}
LABEL = {'en': 'EN', 'ru': 'RU', 'zh': '中文'}
NAME = {'en': 'English', 'ru': 'Русский', 'zh': '简体中文'}
CSS = """
.languages{display:inline-flex;align-items:center;gap:2px;white-space:nowrap;border:1.5px solid currentColor;border-radius:32px;padding:3px}
.languages a[lang]{display:block;font:750 13px/1.2 system-ui,sans-serif;letter-spacing:normal;color:inherit;text-decoration:none;padding:7px 8px;border-radius:24px;transform:none;margin:0}
.languages a[aria-current]{background:var(--ink,#211c49);color:var(--paper,#fffdf7)}
.languages a:hover,.languages a:focus-visible{outline:2px solid currentColor;outline-offset:1px}
"""
SYNC = """<script>
function updateLanguages(){
  let hash=location.hash
  for(const heading of document.querySelectorAll('article [id^="s"]')){
    if(!/^s[0-9]+$/.test(heading.id))continue
    if(heading.getBoundingClientRect().top>150)break
    hash='#'+heading.id
  }
  for(const link of document.querySelectorAll('.languages a'))link.hash=hash
}
addEventListener('hashchange',updateLanguages)
addEventListener('load',()=>{
  updateLanguages()
  if(document.querySelector('article #s1'))addEventListener('scroll',updateLanguages,{passive:true})
})
document.querySelector('.languages').addEventListener('click',updateLanguages)
updateLanguages()
</script>"""


def switch(lang, page):
    label = dict(en='Language', ru='Язык', zh='语言')[lang]
    links = []
    for key, path in ROOT.items():
        current = ' aria-current="page"' if key == lang else ''
        links.append(f'<a lang="{key}" hreflang="{key}" title="{NAME[key]}" href="{path}{page}"{current}>{LABEL[key]}</a>')
    return f'<span class="languages" role="group" aria-label="{label}">{"".join(links)}</span>'


def gallery(text, lang, page, words):
    adapter = page == 'gallery.js'
    prefix = ROOT[lang]
    scope = 'root' if adapter else 'document'
    def translate(value):
        if isinstance(value, list):
            return [translate(v) for v in value]
        return words.get(value, value)

    def convert(match):
        name, raw = match.groups()
        data = ast.literal_eval(raw)
        if name == 'sources':
            data = [[[translate(label).removesuffix(" →"), prefix + path] for label, path in group] for group in data]
            data[4] = [['Read the paper · EN','/glass-mind.html'],['Статья · RU','/ru/glass-mind.html'],['论文 · 中文','/zh/glass-mind.html']]
            data[4].sort(key=lambda row: row[1] != prefix+'glass-mind.html')
            data[3][0][1] = prefix + 'gabi.html'
        else:
            data = translate(data)
            if name == 'worlds' and lang == 'en':
                data[3][3] = 'REPLAY'
        return 'const '+name+'='+json.dumps(data, ensure_ascii=False)

    text = re.sub(r'const (worlds|sources|phases)=(\[.*?\])(?=\n(?:const |function action))', convert, text, flags=re.S)
    def markup(s):
        s = re.sub(r'(<footer[^>]*>).*?</footer>',r'\1</footer>',s,flags=re.S)
        s = s.replace('lang="en"',f'lang="{lang}"')
        for key in ['Worlds','About me','Research','How it works','Choose a chapter','Previous chapter','Next chapter','Close','Meet the Colony']:
            s = s.replace(key,translate(key))
        s = s.replace('</nav>', '</nav>'+switch(lang,'' if adapter else page))
        s = re.sub(r'url\((crew.webp|atlas.png|thought-loop.webp)\)',r'url(/\1)',s)
        return s.replace('</style>',CSS+"""
header{gap:10px;flex-wrap:wrap}
@media(max-width:1180px){header nav{width:100%;order:4;justify-content:center;flex-wrap:wrap;column-gap:16px;margin-top:3px}}
@media(max-width:540px){header{gap:6px}.logo{font-size:25px}header #about{padding:9px 10px;font-size:13px}#about span{display:none}.languages a[lang]{padding:7px 6px}header nav{column-gap:12px;row-gap:0}}
@media(max-width:360px){.logo{font-size:21px}.languages a[lang]{padding:6px 4px}header #about{padding:7px}}
</style>""")
    if adapter:
        text = text.replace("const root = host", f"document.getElementById('loading')?.remove();document.documentElement.lang='{lang}';host.lang='{lang}';const root = host")
        text = re.sub(r'root.innerHTML = (.*)',lambda m:'root.innerHTML = '+json.dumps(markup(json.loads(m[1]))),text,count=1)
    else:
        html,script = text.split('<script>',1)
        text = markup(html)+'<script>'+script
    text = text.replace("frontier.href='frontiers.html'",f"frontier.href='{prefix}frontiers.html'")
    text = text.replace("path.startsWith('colony.html')||path==='maker.html'", "/[/](colony|maker)[.]html/.test(path)")
    text = text.replace('current=(i+6)%6;', 'current=(i+6)%6;\nfor(const link of '+scope+".querySelectorAll('.languages a'))link.hash=slugs[current];")
    # Translate only UI literals, leaving identifiers and selectors unchanged.
    def literal(m):
        value = m[1]
        for key in ['How it works','My story','Glass Mind · Example','Interactive example']:
            if value.startswith(key):
                return json.dumps(translate(key)+value[len(key):],ensure_ascii=False)
        return json.dumps(words[value],ensure_ascii=False) if value in words else m[0]
    text = text.replace("$('#next').before(t)", "$('footer').append(t)")
    text = text.replace("$('#prev').onclick=()=>show(current-1);$('#next').onclick=()=>show(current+1)", "")
    text = text.replace("$('#play').innerHTML=w[9]+' <span>▷</span>'", "$('#play').textContent=w[9]")
    start, body = text.split('const slugs=',1)
    return integrate(start+'const slugs='+re.sub(r"'([^'\n]*)'",literal,body),lang,prefix,adapter)


def chinese_paper(template, out):
    source = 'glass-mind-v0.1-draft-zh.md'
    raw = (DATA/source).read_text()
    (out/'papers'/source).write_text(raw)
    md = MarkdownIt('commonmark',{'html':False}).enable('table')
    tokens = md.parse(raw)
    toc, tags = [], []
    for i,t in enumerate(tokens):
        if t.type != 'heading_open':
            continue
        tags.append(t.tag)
        t.attrSet('id',f's{len(tags)}')
        if t.tag == 'h2':
            toc.append(f'<a href="#s{len(tags)}">{escape(tokens[i+1].content)}</a>')
    assert tags == re.findall(r'<(h\d) id="s\d+"',template)
    text = template.replace('lang="ru"','lang="zh"').replace('Содержание','目录')
    text = text.replace('href="../papers/glass-mind-v0.1-draft-ru.md"',f'href="../papers/{source}"')
    text = text.replace('main/papers/glass-mind-v0.1-draft-ru.md','main/papers/glass-mind-v0.1-draft.md')
    for tag, content in [('title',escape(tokens[1].content)),('nav',''.join(toc)),('article',md.renderer.render(tokens,md.options,{}))]:
        text = re.sub(f'<{tag}>.*?</{tag}>',lambda m:f'<{tag}>{content}</{tag}>',text,flags=re.S)
    return text


def frontiers(zh, ru):
    head = zh.split('<script',1)[0]
    hero = '<link rel="stylesheet"'+ru.split('<link rel="stylesheet"',1)[1].split('<aside class="field-ledger"')[0]
    translations = {
        'Thought':'思想', 'Атлас':'地图', 'Исследования':'研究',
        'Фронтиры<br>науки':'研究<br>前沿','ПОЛЕВЫЕ<br>ЗАМЕТКИ':'田野<br>笔记',
        'Что заставит агента пересмотреть решение? Проследите путь пяти идей от научных работ до экспериментов в Colony.':'什么会让智能体重新考虑自己的决定？追踪五个想法从学术论文走向 Colony 实验的过程。',
        'Проследить влияние':'追溯影响','Открыть карту территорий':'打开研究地图',
        'Эксперимент с Nova':'与 Nova 一起实验','Открыть карту исследований':'打开研究地图',
        'С благодарностью. Имена обозначают линию идей, а не членство в Колонии, одобрение или воспроизведение результатов.':'感谢这些研究者。列出姓名仅说明思想来源，不代表他们加入了 Colony、认可本项目或其成果已被复现。'
    }
    for key,value in translations.items():
        hero = hero.replace(key,value)
    body = zh[zh.index('<aside class="field-ledger"'):].split('<script')[0]
    body = re.sub(r'</aside>\s*</section>','</aside>',body,count=1)
    return head+hero+body+'</body></html>'


def entry(index, lang):
    loading, fast = {
        'en': ('Loading the gallery…','Open the lightweight gallery'),
        'ru': ('Галерея загружается…','Открыть лёгкую версию'),
        'zh': ('正在加载画廊…','打开轻量版画廊'),
    }[lang]
    splash = f"""<div id="loading" style="position:fixed;inset:0;z-index:10000;display:grid;align-content:center;justify-items:center;gap:22px;background:#ffdc94;color:#301951;font:600 17px system-ui">
    <strong style="font:italic 950 48px Arial;letter-spacing:-.08em;transform:rotate(-4deg)">mind.glass</strong>
    {switch(lang,'')}
    <span role="status">{loading}</span>
    <a style="color:#ffdc94;background:#301951;padding:15px 24px;border-radius:32px;text-decoration:none" href="{ROOT[lang]}gallery.html">{fast} ↗</a>
    </div>
    <script>for(const a of document.querySelectorAll('#loading a'))a.hash=location.hash</script>"""
    return index.replace('<noscript>',splash+'<noscript>').replace('</head>','<style>'+CSS+'</style><noscript><style>#loading{display:none!important}</style></noscript></head>')


def localize(out):
    files = {f.name:f.read_text() for f in out.iterdir() if f.suffix in ('.html','.js') and f.name not in ['main.dart.js','flutter.js']}
    ru = (out/'ru/frontiers.html').read_text()
    paper = (out/'ru/glass-mind.html').read_text()
    for lang,prefix in ROOT.items():
        dest = out/prefix.strip('/')
        words = json.loads((DATA/(lang+'.json')).read_text()) if lang!='en' else {}
        index = files['index.html'].replace('src="flutter_bootstrap.js"','src="/flutter_bootstrap.js"').replace('lang="en"',f'lang="{lang}"')
        for key in ['Read Glass Mind','Thought · Visual Honesty']:
            index = index.replace(key,words.get(key,key))
        for path in ['gallery.js','glass-mind.html','colony.html','thought.html']:
            index = index.replace(path,prefix+path)
        index = index.replace('/gallery.js"', '/gallery.js?v=4"')
        (dest/'index.html').write_text(entry(index,lang))
        for name in ['gallery.js','gallery.html','studio.html']:
            (dest/name).write_text(gallery(files[name],lang,name,words))
        for name in ['maker.html','factory.html','colony.html','glass-mind.html','frontiers.html']:
            text = files[name]
            if name == 'glass-mind.html':
                if lang == 'ru':
                    text = paper
                if lang == 'zh':
                    text = chinese_paper(paper,out)
                text = re.sub(r'<a [^>]+id="edition".*?</a>','',text)
                text = re.sub('<script>.*?</script>','',text,flags=re.S)
            elif name == 'frontiers.html':
                if lang == 'ru':
                    text = ru.replace('>Thought<','>Мысль<')
                if lang == 'zh':
                    text = frontiers((dest/name).read_text(),ru)
                text = re.sub(r'<a class="lang".*?</a>','',text)
                text = text.replace('href="../colony.html','href="colony.html')
            elif lang!='en':
                text = text.replace('lang="en"',f'lang="{lang}"').replace('href="reading.css"','href="../reading.css"')
                text = re.sub(r'url\((atlas.png|crew.webp)\)',r'url(../\1)',text)
                for key in sorted(words,key=len,reverse=True):
                    for left,right in [('>','<'),('> ','<'),('="','"')]:
                        text = text.replace(left+key+right,left+words[key]+right)
            text = text.replace('href="../index.html','href="index.html')
            text = text.replace('</header>',switch(lang,name)+'</header>',1)
            text = text.replace('</title>','</title><style>'+CSS+'</style>',1)
            (dest/name).write_text(text.replace('</header>', '</header>'+SYNC, 1))
        for name in ['arc-agi-3','society','status','threshold','thought','dota-copilot','english-mentat']:
            path = dest/(name+'.html')
            text = path.read_text().replace('href="dota-copilot.html"','href="gabi.html"')
            relative = '' if lang=='en' else '../'
            if 'shared/locale.js' not in text:
                text = text.replace('</body>',f'<script src="{relative}shared/locale.js" data-locale="{lang}"></script></body>')
            text = text.replace('shared/locale.js"', 'shared/locale.js?v=4"').replace('site-shell.js?v=20261001-dota','site-shell.js?v=3')
            path.write_text(text)
            if name == 'dota-copilot':
                (dest/'gabi.html').write_text(text.replace('dota-copilot.html','gabi.html'))
    shell = out/'shared/site-shell.js'
    shell.write_text(shell.read_text().replace("'dota-copilot.html'","'gabi.html'"))
    script = out/'shared/locale.js'
    code = script.read_text().replace("'РУ'","'RU'").replace('<a href=', '<a hreflang="${lang}" lang="${lang}" href=')
    code = code.replace('function mount() {',"""function mount() {
    function sync() { for (const link of switcher.querySelectorAll('a')) link.hash = location.hash; }
    addEventListener('hashchange', sync);
    sync();""")
    # Identical dictionary entries must not retrigger the mutation observer.
    code = code.replace('dictionary[match[2]]) {','dictionary[match[2]] && dictionary[match[2]] !== match[2]) {')
    code = code.replace('dictionary[value]) node.setAttribute','dictionary[value] && dictionary[value] !== value) node.setAttribute')
    script.write_text(code)
    with (out/'_headers').open('a') as f:
        for folder in ['/ru/','/zh/']:
            for file in ['','gallery.js']:
                f.write(folder+file+'\n  Cache-Control: no-cache\n')
