"""Public research chapter and a browser-only illustration of a prediction error."""
from pathlib import Path
import re

DESIGN = Path(__file__).resolve().parents[1] / 'design/mobile'


def research(text, lang):
    index = ('en', 'ru', 'zh').index(lang)

    def tr(copy):
        en, ru, zh = copy.split('|')
        return (en, ru, zh)[index]

    template = (DESIGN / 'neo.html').read_text()
    section = re.sub(r'\[\[(.*?)\]\]', lambda m: tr(m[1]), template)
    section = section.replace('ROOM_ART', (DESIGN / 'room.svg').read_text())
    text = text.replace('fieldbook.css"', 'fieldbook.css?v=neo-1"')
    lead = tr('In Colony we build AI agents that work together. How can we tell when one of them has spotted a mistake? Try the two light switches below.|В Colony мы учим ИИ-агентов работать вместе. Как понять, что один из них заметил свою ошибку? Начнём с двух выключателей в гостиничном номере.|在 Colony，我们研究如何让多个 AI 智能体协作。怎么知道其中一个发现了自己的错误？先试试酒店房间里的两个开关。')
    text = re.sub(r'<p class="terra-hero__lead">.*?</p>', f'<p class="terra-hero__lead">{lead}</p>', text, count=1, flags=re.S)
    text = re.sub(r'<p class="terra-hero__note">.*?</p>', '', text, count=1, flags=re.S)

    sources = tr('Five influences and our own work at Colony|Пять источников и наша работа в Colony|五项启发与 Colony 自己的研究')
    credit = tr('The first five links lead to work that influenced us. Citing these authors does not imply participation in Colony or endorsement of the project.|Первые пять ссылок ведут к работам, которые повлияли на нас. Упоминание авторов не означает, что они участвуют в Colony или поддерживают проект.|前五个链接指向对我们有启发的研究。引用这些作者的工作并不表示他们参与或认可 Colony。')
    text = re.sub(r'<aside class="field-ledger"[^>]*>\s*<p>.*?</p>', f'<aside class="field-ledger" aria-label="{sources}"><p>{sources}</p>', text, count=1, flags=re.S)
    text = re.sub(r'(<aside class="field-ledger".*?<small>).*?</small>', lambda m: m[1]+credit+'</small>', text, count=1, flags=re.S)
    atlas = tr('Research map|Карта исследований|研究地图')
    lineage = tr('Sources|Источники|研究来源')
    title = tr('Where did our questions come from?|Откуда взялись наши вопросы?|我们的问题从何而来？')
    intro = tr('How can an agent predict what a switch will do? When does experience from another room help? Here are the ideas behind our experiments and what we still need to test.|Как предсказать, что включит клавиша? Когда пригодится опыт из другого номера? Здесь мы собрали идеи, которые подсказали нам, как поставить эксперимент. У каждой есть свой открытый вопрос.|智能体如何预测按下开关会发生什么？在另一个房间积累的经验何时有用？以下研究启发了我们的实验设计，每一项都留下了有待验证的问题。')
    heading = f'<div><p class="frontiers-kicker">{lineage}</p><h2 id="lineage-title">{title}</h2></div><p>{intro}</p>'
    text = re.sub(r'(<section [^>]*id="lineage"[^>]*>\s*<header[^>]*>).*?</header>', lambda m: m[1]+heading+'</header>', text, count=1, flags=re.S)
    links=f"""<div class="terra-hero__actions">
<a class="frontiers-button frontiers-button--primary" href="#neocortex">NeoCortex</a>
<a class="frontiers-button" href="#atlas">{atlas}</a>
<a class="frontiers-button frontiers-button--quiet" href="#lineage">{lineage}</a></div>"""
    text=re.sub('<div class="terra-hero__actions">.*?</div>',links,text,count=1,flags=re.S)
    text=text.replace('<a href="colony.html#nova">Nova</a>','<a href="#neocortex">NeoCortex</a>',1)
    assert '<aside class="field-ledger"' in text
    return text.replace('<aside class="field-ledger"',section+'\n<aside class="field-ledger"',1)
