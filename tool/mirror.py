"""Reuse the paper instrument, including its state machine, in both gallery hosts."""
import json
import re
from pathlib import Path

DESIGN=Path(__file__).resolve().parents[1]/'design/mobile'
FIGURE=r'<figure class="greet-mark greet-mark--loop".*?</figure>'

def prepare(out):
    shared=out/'shared'
    script=(shared/'glass-mind-instrument.js').read_text()
    script=script.replace("object.toggleAttribute('data-cycle-active', active);",
        "if (active) object.setAttribute('data-cycle-active','true'); else object.removeAttribute('data-cycle-active');")
    assert "setAttribute('data-cycle-active','true')" in script
    # Selection stays on the diagram. The centre and the explicit trigger open the notes.
    script=script.replace('selectPhase(index, true)', 'selectPhase(index)').replace(' ↗','')
    (shared/'glass-mind-instrument.js').write_text(script)
    sheet=shared/'glass-mind-instrument.css'
    targets=sheet.read_text()+'\n'+(DESIGN/'mirror-targets.css').read_text()
    sheet.write_text(targets)
    css=targets+'\n'+(DESIGN/'mirror.css').read_text()
    page=(out/'thought.html').read_text()
    figure=re.search(FIGURE,page,re.S)[0]
    plate=figure[figure.index('<div class="glass-instrument__plate"'):figure.index('<div class="glass-instrument__statusbar"')]
    plate=re.sub(' style="--image-preview:[^"]*"','',plate)
    plate=plate.replace('assets/illustrations/','/assets/illustrations/').replace('//assets/','/assets/')
    labels=json.loads((shared/'zh.json').read_text())
    zh={key:labels[key] for key in ['Boundary','Observe','Model','Remember','Reflect','Select','Act','Afterstate']}
    content='<style>'+css+'</style><figure class="greet-mark--loop" data-glass-instrument><div class="sheet">'+plate+'''</div>
      <div class="transport"><button type="button" data-cycle-next></button>
      <div class="track" aria-hidden="true"><span data-cycle-progress-bar></span></div>
      <button type="button" data-cycle-toggle></button></div></figure>'''
    script=script.replace("document.querySelector('[data-glass-instrument]')","root.querySelector('[data-glass-instrument]')")
    script=script.replace('const field = instrument.querySelector',"""const zh = document.documentElement.lang === 'zh'
  const translated = """+json.dumps(zh,ensure_ascii=False)+"""
  if (zh) states.forEach(s=>s.label[0]=translated[s.label[0]])
  const field = instrument.querySelector""",1)
    script=script.replace('const boardLaneLabels =',"""if (zh) Object.values(stageLabels).forEach(pair=>pair[0]=translated[pair[0]])
  const boardLaneLabels =""")
    script=script.replace('if (revealDetails) openDetails();','')
    script=script.replace("if (status) status.textContent", """next.textContent = (isRussian?'Этап ':zh?'阶段 ':'Step ') + counter.textContent;
    next.setAttribute('aria-label', state.label[languageIndex] + ' · ' + (isRussian?'Следующий этап':zh?'下一阶段':'Next stage'));
    if (status) status.textContent""")
    script=script.replace("toggle.setAttribute('aria-pressed', String(paused));","""toggle.setAttribute('aria-pressed', String(paused));
    if (zh) {toggle.textContent=reduced?'下一阶段':paused?'继续':'暂停'; return}""")
    (shared/'thought-mirror.v1.js').write_text("""window.mountThoughtMirror=function(host){
 const root=host.attachShadow({mode:'open'})
 root.innerHTML="""+json.dumps(content,ensure_ascii=False)+""";
 host.classList.add('mounted');
 """+script+'\n}\n')

def chapter(text):
    figure=re.search(FIGURE,text,re.S)[0]
    # Keep explanations reachable without laying them over the illustrated buttons.
    summary=re.search(r'<p data-cycle-statement>.*?</p>',figure,re.S)[0]
    trigger=re.search(r'<button [^>]*data-cycle-details-trigger.*?</button>',figure,re.S)[0]
    details=re.search(r'<div class="glass-instrument__details" .*?</div>',figure,re.S)[0]
    text=text.replace(figure,'').replace('id="greet"', 'id="thought-notes"',1)
    for block in (summary,trigger,details):
        figure=figure.replace(block,'',1)
    figure=figure.replace('<figcaption',summary+trigger+details+'<figcaption',1)
    text=re.sub(r'<a class="artwork".*?</a>',lambda _:figure.replace('<figure ','<figure id="greet" ',1),text,count=1)
    text=re.sub(r'glass-mind-instrument.css\?v=[\w-]+','glass-mind-instrument.css?v=targets-1',text)
    return text.replace('glass-mind-instrument.js?v=20261001-responsive-images-1','glass-mind-instrument.js?v=targets-1')

def gallery(text,adapter):
    style=(DESIGN/'portraits.css').read_text()
    def fix(html):
        html=re.sub(r'(<div class="tag">)([^<]*)(<i>)',lambda m:m[1]+{'Исследование':'Раздел','研究':'栏目'}.get(m[2],'Section')+m[3],html, count=1)
        html=re.sub(r'#hero\[data-tile="0"\]:after\{content:"MAKE THE.*?\}', '',html,count=1)
        return html.replace('</style>',style+'</style>',1)
    if adapter:
        text=re.sub('root.innerHTML = (.*)',lambda m:'root.innerHTML = '+json.dumps(fix(json.loads(m[1]))),text,count=1)
    else:
        text=fix(text)
    text=text.replace("$('footer').append(t)", """const caption=document.createElement('span')
caption.className='pick-name'
caption.textContent=({2:'Factory',4:'Mind'})[i]||w[0]
t.append(caption)
$('footer').append(t)""")
    text=text.replace('let current=0', (DESIGN/'portraits.js').read_text()+'\nlet current=0',1)
    text=re.sub(r"^if\(.*?\)\$\('#hero'\)\.animate\(.*$", 'presentScene(current)',text,flags=re.M)
    assert 'presentScene(current)' in text and 'const portraits=' in text
    return text
