"""One project switcher and contextual anchors for reading routes."""
from pathlib import Path
import re
from localize import ROOT, switch
D=Path(__file__).resolve().parents[1]/'design/mobile'
SLUGS=['thought','colony','factory','gabi','glass-mind','maker']
LOCAL={
'thought':[('stop','Example|Пример|示例'),('question','Question|Вопрос|问题'),('method','Method|Проверка|验证')],
'workshop':[('greet','Mirror|Зеркало|镜子'),('rabbit-hole','Walk|Маршрут|历程'),('inside','Board|Доска|画板'),('catalog','Studio|Мастерская|工作室')],
'frontiers':[('neocortex','NeoCortex'),('lineage','Origins|Истоки|起源'),('atlas','Map|Карта|地图'),('papers','Papers|Статьи|论文')],
'gabi':[('coach','Live cues|Подсказки|提示'),('mana','Mana|Мана|魔法'),('review','Replay|Разбор|复盘'),('connect','Connect|Подключить|连接')],
'colony':[('colony','Colony'),('nova','Nova'),('test','Trial|Опыт|实验'),('decision','Outcome|Итог|结果')],
'society':[('layers','Layers|Слои|层级'),('colony','Colony'),('mome','MoME')],
'threshold':[('water','Water|Вода|水'),('walk','Walk|Маршрут|历程'),('doors','Doors|Двери|门')],
'arc-agi-3':[('loop','Cycle|Цикл|循环'),('transfer-title','Transfer|Перенос|迁移')]}
def apply(out):
    for asset in ['sections.css','sections.js']:
        (out/asset).write_bytes((D/asset).read_bytes())
    for lang,prefix in ROOT.items():
        def tr(s):return s.split('|')[list(ROOT).index(lang)] if '|' in s else s
        labels=[tr('Thought|Мысль|思想'),'Colony','Factory','Gabi','Mind',tr('About|Обо мне|关于我')]
        for p in (out/prefix.strip('/')).glob('*.html'):
            if p.stem in ('index','gallery','studio','flutter'): continue
            name='gabi' if p.stem=='english-mentat' else p.stem
            parent={'workshop':'thought','arc-agi-3':'factory','threshold':'thought','status':'colony','society':'colony'}.get(name,name)
            html=p.read_text()
            old=re.search('<header[^>]*>.*?</header>',html,re.S)[0]
            current=' aria-current="page"'
            tabs=''.join(f'<a href="{prefix}#{s}"{current if parent==s else ""}><i></i>{label}</a>' for s,label in zip(SLUGS,labels))
            local=''.join(f'<a href="#{key}">{tr(label)}</a>' for key,label in LOCAL.get(name,[]) if f'id="{key}"' in html)
            if name=='glass-mind':
                local=''.join(re.findall('<a href="[^"]+">(?:Markdown|GitHub)</a>',old))
            if name in ['factory','maker','glass-mind']:
                local=f'<a href="{prefix}?demo#{name}">{tr("Open demo|Открыть демо|打开演示")}</a>'+local
            if name=='status': local=f'<a href="{prefix}society.html">{tr("Society|Общество|社会")}</a>'
            if name=='colony':html=html.replace("querySelectorAll('nav a')","querySelectorAll('footer nav a')")
            palette={'thought':'#ffdc94','frontiers':'#ffe456','factory':'#ffe456','maker':'#ffe1b9','glass-mind':'#c5f3ff','colony':'#91edc3','gabi':'#17252c'}
            bg=palette.get(parent,'#fff4dc')
            fg='#fff4dc' if name=='gabi' else '#22165e'
            bar=f'''<link rel="stylesheet" href="/sections.css"><header id="mg-head" class="book-head" style="--bar:{bg};--type:{fg}">
<div id="mg-global"><a href="{prefix}" class="mg-logo">mind.glass</a>
<div id="mg-tabs" role="navigation" aria-label="{tr('Projects|Проекты|项目')}">{tabs}</div>
<a id="mg-front" href="{prefix}frontiers.html"{current if name=='frontiers' else ''}>{tr('Frontiers|Фронтиры|前沿')}</a>
{switch(lang,name+'.html')}</div>
<div id="mg-local" role="navigation" aria-label="{tr('On this page|На странице|本页')}">{local}</div></header><script defer src="/sections.js"></script>'''
            html=html.replace(old,bar,1)
            if name=='workshop':
                html=html.replace('href="#greet">'+tr('Explore the cycle|Пройти цикл|探索循环')+'</a>', 'href="#greet">'+tr('Mirror|Зеркало|镜子')+'</a><a href="#rabbit-hole">'+tr('Enter the thought|Войти в мысль|进入思想')+'</a>')
                html=re.sub(r'<aside (class="backward-receipt"[^>]*>)(.*?)</aside>',
                    lambda m:'<details '+m[1]+'<summary>'+tr("Evidence|Что известно|证据")+'</summary>'+m[2]+'</details>',html,flags=re.S)
            if name=='frontiers':
                html=html.replace('━━━ 01 / 06','').replace('━━━ 01/06','')
            p.write_text(html)
    for p in (out/'assets/dota-copilot/premium-examples').glob('*.html'):
        lang='ru' if p.stem.endswith('-ru') else 'en'
        label='Вернуться к Габи' if lang=='ru' else 'Back to Gabi'
        p.write_text(p.read_text().replace('<title>', '<meta name="viewport" content="width=device-width,initial-scale=1"><title>',1)
            .replace('<h1>',f'''<style>svg,img,canvas{{max-width:100%;height:auto}}body{{overflow-wrap:anywhere}}table,pre{{display:block;overflow:auto}}</style><a style="color:#ffdc94" href="{ROOT[lang]}gabi.html#report">{label}</a><h1>''',1))
