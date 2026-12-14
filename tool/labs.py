"""Generate identical controls for the initial HTML and Flutter's embedded view."""
import json
import re
from pathlib import Path

DESIGN=Path(__file__).resolve().parents[1]/'design/labs'
# Each entry has one experience and one secondary destination.
SCENES=[
('thought.html',
 'How a thought takes shape|Как рождается мысль|想法如何形成',
 'How to check a guess|Как проверить догадку|如何验证猜测',
 'Is the bus late, or did you miss it? See how one look at a map changes your next move.|Автобус задержался или вы опоздали? Посмотрите, как одна отметка на карте меняет ваше решение.|公交车晚点了，还是你错过了？看看地图上的一个标记如何改变决定。'),
('colony.html',
 'Experiment with Nova|Эксперимент с Nova|与 Nova 一起实验',
 'Inside Colony|Устройство Colony|了解 Colony',
 'Nova sends one order to two teams. A retries immediately. B checks the log. Which team avoids a duplicate?|Nova даёт командам один заказ. Если ответ пропал, A повторяет запрос, а B проверяет журнал. Кто избежит дубля?|Nova 给两队相同的订单。其中一队记得过去的错误。看看回复丢失时两队如何行动。'),
('factory.html',
 'Build a product|Создать продукт|打造产品',
 'Inside the factory|Как устроена фабрика|工厂如何运作',
 'Choose an idea and watch Nova turn it into an app. Test a double tap, fix the bug and launch the demo.|Выберите идею и проследите, как Нова превращает её в приложение. Проверьте двойное нажатие, исправьте ошибку и запустите демо.|选择一个创意，看 Nova 如何把它变成应用。测试重复点击，修复问题并发布演示。'),
('gabi.html#review',
 'Try live cues|Подсказки в матче|体验实时提示',
 'Review a match|Разобрать матч|复盘比赛',
 'Gabi is your Dota 2 coach. See how short cues can help with mana, timing and positioning while you play.|Габи — ваш тренер в Dota 2. Во время матча она подсказывает, когда поберечь ману, отойти или подготовиться к руне.|Gabi 是你的 Dota 2 教练，在对局中提醒你管理法力、把握时机、及时撤退。'),
('glass-mind.html',
 'Follow a thought|Проследить ход мысли|追踪思考过程',
 'Read the paper|Читать статью|阅读论文',
 'Follow eight stages of a decision. Change what the agent observes and see which parts of its reasoning must change.|Проследите восемь этапов решения. Измените наблюдение агента и сравните, какие выводы ему придётся пересмотреть.|跟随决策的八个阶段。改变观察，看看智能体需要修正哪些判断。'),
('frontiers.html#neocortex',
 'My research|Мои исследования|我的研究',
 'NeoCortex|NeoCortex|NeoCortex',
 'I’m Valentin Kalinin. I study how an agent recognises its own mistakes. Explore how memory and explicit rules interact in a small model inspired by NeoCortex and NS-IR.|Я Валентин Калинин. Исследую, как агент замечает собственные ошибки. Попробуйте модель по мотивам NeoCortex и NS-IR, где память можно сверить с явным правилом.|我是 Valentin Kalinin。我研究智能体如何识别自身错误。通过受 NeoCortex 和 NS-IR 启发的模型，探索记忆与明确规则的关系。')
]

def integrate(text, lang, prefix, adapter):
    index=['en','ru','zh'].index(lang)
    worlds=json.loads(re.search('const worlds=(.*)',text)[1])
    sources=[]
    for i,(path,*labels) in enumerate(SCENES):
        play,link,intro=[s.split('|')[index] for s in labels]
        worlds[i]=worlds[i][:8]+[intro,play]
        sources.append([[link,prefix+path]])
    worlds[3][3]=['LIVE','В ИГРЕ','实时'][index]
    if lang=='ru':worlds[1][1]='КОМАНДА'
    for key,data in [('worlds',worlds),('sources',sources)]:
        text=re.sub('const '+key+'=.*',lambda m:'const '+key+'='+json.dumps(data,ensure_ascii=False),text,count=1)
    css='\n'.join((DESIGN/f).read_text() for f in ['labs.css','coach.css','studio.css'])
    def markup(html):
        html=re.sub('<button [^>]*id="more".*?</button>','',html,count=1)
        return html.replace('</style>',css+'</style>',1)
    if adapter:
        text=re.sub('root.innerHTML = (.*)',lambda m:'root.innerHTML = '+json.dumps(markup(json.loads(m[1]))),text,count=1)
    else:
        text=markup(text)
    text=re.sub(r"^.*\$\('#more'\).*\n",'',text,flags=re.M)
    text=text[:text.index('function step(')]+text[text.index('function sketch()'):]
    script=(DESIGN/'coach.js').read_text()+'\n'+(DESIGN/'labs.js').read_text().replace('LANG_INDEX',str(index))
    text=re.sub(r"^\$\('#play'\).onclick=.*",lambda m:script,text,count=1,flags=re.M)
    text=text.replace("current=(i+6)%6;", "leaveLab(false);current=(i+6)%6;")
    text=text.replace("if(!dialog.open&&['ArrowLeft'", "if(!dialog.open && lab.isConnected){if(e.key==='Escape')leaveLab(true);return}if(!dialog.open&&['ArrowLeft'")
    text=text.replace("ontouchend=e=>{let p=", "ontouchend=e=>{if(lab.isConnected)return;let p=")
    return text
