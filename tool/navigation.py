"""Review edition. Keep deep links and use one chapter navigation."""
import mirror
from pathlib import Path
import re
from research import research
from localize import switch, CSS, SYNC, ROOT

DESIGN=Path(__file__).resolve().parents[1]/'design/mobile'
COPY={
'en':('Thought','Frontiers','Inside a thought','Prediction','Test the team','Follow a thought','How does an agent notice a mistake? Compare its prediction with the result, then trace the decision that changes.','Explore the cycle','Open the board','What could you see before the fight? Rewind one Dota 2 match with Gabi and choose a decision to practise next time.','Review the match','Get started','Research','Match review'),
'ru':('Мысль','Фронтиры','Как рождается мысль','Прогноз','Проверить команду','Ход мысли','Как агент замечает ошибку? Сравните прогноз с результатом и проследите, как меняется следующее решение.','Пройти цикл','Открыть доску','Что было видно до начала боя? Вместе с Gabi разберите матч Dota 2 и выберите решение, которое отработаете в следующей игре.','Разобрать матч','Как начать','Исследование','Разбор матча'),
'zh':('思想','前沿','追踪一个念头','预测','测试团队','思考过程','智能体如何发现错误？把预测与结果进行比较，看看新的证据如何改变下一次决策。','探索循环','打开画板','团战开始前，你看到了什么？跟 Gabi 一起复盘一场 Dota 2 比赛，选一个下局要练习的决策。','复盘比赛','开始使用','研究','比赛复盘')
}

def chapter(text,lang,name):
    text=re.sub(r' (?:<span aria-hidden="true">)?[→↗↘↓](?:</span>)?(?=</(?:a|button)>)','',text)
    text=text.replace('>Ментат английского</a>', '>Gabi · Dota 2</a>')
    c=COPY[lang]
    prefix=ROOT[lang]
    links=[('thought',c[0]),('colony','Colony'),('gabi','Gabi'),('glass-mind','Glass Mind'),('frontiers',c[1])]
    nav=''.join('<a href="'+prefix+key+'.html"'+(' aria-current="page"' if key==name else '')+'>'+label+'</a>' for key,label in links)
    bar=f'<header class="book-head"><a class="wordmark" href="{prefix}">mind.glass</a><nav>{nav}</nav>{switch(lang,name+".html")}</header>'
    text=re.sub(r'<header class="site-header">.*?</header>',lambda _:bar+SYNC,text,count=1,flags=re.S)
    text=re.sub(r'<script src="[^"]*shared/site-shell.js[^"]*"></script>','',text)
    text=text.replace('shared/locale.js?v=4','shared/locale.js?v=5')
    text=text.replace('<body class="','<body class="book ',1)
    text=text.replace('</head>','<link rel="stylesheet" href="/chapters.css"/><style>'+CSS+'</style></head>')
    if name!='thought':
        return text.replace('<body class="book ', '<body class="book notes ')
    text=text.replace('/index.html"/>','/thought.html"/>')
    text=re.sub(r'<script>\s*if \(!window.matchMedia.*?</script>','',text,flags=re.S)
    text=re.sub('<script src="[^"]*film-opening.js"></script>','',text)
    title={'en':'A single<br>thought','ru':'Одна<br>мысль','zh':'一个<br>念头'}[lang]
    seal={'en':'TEST<br>IT!','ru':'ПРОВЕРЬ!','zh':'来<br>验证'}[lang]
    intro,one,two,tag=c[6],c[7],c[8],c[12]
    a,b='#greet','#inside'
    text=text.replace('<h1','<h2',1).replace('</h1>','</h2>',1)
    hero=f"""<section class="book-hero"><div><p class="eyebrow">✳ &nbsp; {tag} ━━━ 01</p>
<h1>{title}<span>{seal}</span></h1><p class="lead">{intro}</p>
<div class="book-actions"><a href="{a}">{one}</a><a href="{b}">{two}</a></div></div>
<a class="artwork" aria-label="{one}" href="{a}"></a></section>"""
    return text.replace('<main>', '<main>'+hero,1)

LABS=DESIGN.parent/'labs'

def gabi(lang,prefix):
    i=['en','ru','zh'].index(lang)
    template=(LABS/'gabi.html').read_text()
    template=re.sub(r'\[\[(.*?)\]\]',lambda m:m[1].split('|')[i],template)
    report='ru' if lang=='ru' else 'en'
    report_path=f'/assets/dota-copilot/premium-examples/crystal-maiden-{report}.html'
    app='\n'.join((LABS/f).read_text() for f in ('coach.js','replay.js','review.js','mana.js'))
    app=app.replace('LANG_INDEX',str(i)).replace('HEROES',(LABS/'heroes.json').read_text().strip())
    css='\n'.join((LABS/f).read_text() for f in ('gabi.css','coach.css'))
    return (template.replace('LANGUAGES',switch(lang,'gabi.html')).replace('lang="LANG"',f'lang="{lang}"')
            .replace('PREFIX#gabi',prefix+'#gabi').replace('REPORT',report_path).replace('STYLING',css)
            .replace('APP_SOURCE',app).replace('</header>','</header>'+SYNC))

def apply(out):
    mirror.prepare(out)
    for asset in ['mid.webp','mid-mobile.webp']:
        (out/asset).write_bytes((LABS/asset).read_bytes())
    (out/'chapters.css').write_text((DESIGN/'chapters.css').read_text())
    scene=(DESIGN/'scene.css').read_text()
    field=out/'fieldbook.css'
    field.write_text(field.read_text().replace('underline wavy','underline').replace('text-decoration-style:wavy','text-decoration-style:solid'))
    with field.open('a') as f:
        f.write((DESIGN/'research.css').read_text())
    js=out/'shared/locale.js'
    js.write_text(js.read_text().replace('function mount() {','function mount() {\n    if(document.querySelector(".book-head"))return;'))
    for lang,prefix in ROOT.items():
        dest=out/prefix.strip('/')
        front=dest/'frontiers.html'
        front.write_text(research(front.read_text(),lang))
        maker=dest/'maker.html'
        maker.write_text(maker.read_text().replace('Neocortex','NeoCortex').replace('<h2>NeoCortex','<h2><a href="frontiers.html#neocortex">NeoCortex</a>',1))
        colony=dest/'colony.html'
        content=colony.read_text().replace(' →</a>', '</a>')
        experiment={'ru':'Сравнить команды','en':'Compare teams','zh':'比较两队'}[lang]
        content=re.sub(r'<div class="choices">.*?</div><p id="reply"[^>]*></p>',
                       f'<a href="{prefix}?demo#colony">{experiment}</a>',content,flags=re.S)
        content=re.sub(r"for\(const b of document.querySelectorAll\('button'\)\).*?\nonhashchange=", "\nonhashchange=",content,flags=re.S)
        prev,nxt={'ru':('Назад','Далее'),'en':('Back','Next'),'zh':('上一页','下一页')}[lang]
        content=content.replace('>←</a>',f'>{prev}</a>').replace('>→</a>',f'>{nxt}</a>')
        colony.write_text(content.replace('</style>', 'footer a[id]{background:none;border:none;padding:8px 3px;font-size:14px}footer{flex-wrap:wrap}</style>',1))
        (dest/'gabi.html').write_text(gabi(lang,prefix))
        for name in ['thought','society','threshold','arc-agi-3','status']:
            path=dest/(name+'.html')
            updated=chapter(path.read_text(),lang,name)
            path.write_text(mirror.chapter(updated) if name=="thought" else updated)
        (dest/'thought.html').rename(dest/'workshop.html')
        story=(LABS/'thought.html').read_text()
        story=re.sub(r'\[\[(.*?)\]\]',lambda m:m[1].split('|')[list(ROOT).index(lang)],story)
        (dest/'thought.html').write_text(story.replace('lang="LANG"',f'lang="{lang}"').replace('</header>','</header>'+SYNC))
        (dest/'english-mentat.html').write_bytes((dest/'gabi.html').read_bytes())
        for name in ['index.html','gallery.html','studio.html','flutter.html','gallery.js']:
            path=dest/name
            t=path.read_text().replace('underline wavy','underline').replace(' ↗','').replace('Neocortex','NeoCortex')
            for i,old in enumerate(['Original Thought','Первая версия «Мысли»','思想原版']):
                t=t.replace(old,COPY[['en','ru','zh'][i]][2])
            if name.endswith('.html'):
                t=t.replace('</style>',scene+'</style>',1)
                t=t.replace('const w=worlds[current]', "$('main').scrollTop=0\nconst w=worlds[current]",1)
            path.write_text(mirror.gallery(t,name=="gallery.js"))
    import sections
    sections.apply(out)
    # The unprefixed public portal was Russian. Keep its saved links useful.
    for prefix in ROOT.values():
        dest=out/prefix.strip('/')
        target=('/ru/' if prefix=='/' else prefix)+'gabi.html'
        (dest/'dota-copilot.html').write_text(f'''<!doctype html><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Gabi · mind.glass</title><link rel="canonical" href="{target}">
<script>
const url=new URL(location.href)
url.pathname="{target}"
const view=url.searchParams.get("view")
if(!url.hash && (view==="demo"||view==="privacy"))url.hash=view==="demo"?"mana":"privacy"
if(url.hash==="#beta")url.hash="connect"
if(url.hash==="#how")url.hash="coach"
if(url.hash==="#mentor-example")url.hash="mana"
location.replace(url.href)
</script><a href="{target}">Gabi · Dota 2</a>''')
    for file in ('sitemap.xml','llms.txt','assets/assets/sections.json'):
        path=out/file
        text=path.read_text().replace('dota-copilot.html','gabi.html')
        if file=='llms.txt':
            text=re.sub(r'Dota 2 Copilot: .*', 'Gabi: https://mind.glass/gabi.html — in-match cues, public match review and player beta.',text)
        path.write_text(text)
