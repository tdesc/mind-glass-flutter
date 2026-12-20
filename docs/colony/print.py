"""Run in docs/colony. Requires ReportLab, Pillow with WebP, Open Sans and Noto Serif."""
import csv,json,os
from pathlib import Path
from io import BytesIO
from subprocess import check_output
from functools import lru_cache
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import ImageReader
root=Path(os.getenv('FONT_ROOT','/usr/share/fonts/truetype'))
for f,path in [('body','open-sans/OpenSans-Regular'),('bold','open-sans/OpenSans-Bold'),('serif','noto/NotoSerif-Bold'),('ital','noto/NotoSerif-Italic')]:
    fm.registerFont(TTFont(f,str(root/(path+'.ttf'))))
W,H=580,778
paper='#fcfaf2'; ink='#102d3a'; sea='#056c65'; rust='#a63c23'; orange='#ffae57'; white='#ffffff'; gray='#425966'
story=json.loads(Path('story.json').read_text())
arc=list(csv.DictReader(open('arc25.csv')))
assert len(arc)==25 and all(r['result']=='WIN' for r in arc) and sum(int(r['commands']) for r in arc)==7177
repo='https://github.com/tdesc/mind-glass-flutter/tree/main/docs/colony'
def box(x,y,w,h,fill):
    c.setFillColor(HexColor(fill));c.rect(x,H-y-h,w,h,fill=1,stroke=0)
def text(x,y,s,size=12,f='body',color=ink,right=False):
    c.setFillColor(HexColor(color));c.setFont(f,size)
    (c.drawRightString if right else c.drawString)(x,H-y,s)
def link(x,y,label,url,color=sea,size=11):
    text(x,y,label,size,'bold',color)
    end=x+fm.stringWidth(label,'bold',size)
    box(x,y+3,end-x,.65,color)
    c.linkURL(url,(x,H-y-5,end,H-y+size),relative=0)
def para(s,y,fs=14.1,f='body',color=ink,x=42,w=496):
    a=''
    for word in s.split():
        trial=(a+' '+word).strip()
        if fm.stringWidth(trial,f,fs)>w:
            text(x,y,a,fs,f,color); y+=fs*1.46; a=word
        else:a=trial
    text(x,y,a,fs,f,color)
    return y
@lru_cache(maxsize=3)
def photo(key):
    return ImageReader(BytesIO(check_output(['convert','images/'+key+'.webp','-quality','90','jpg:-'])))
def pic(key,x,y,w):
    reader=photo(key);a,b=reader.getSize()
    h=w*b/a
    c.drawImage(reader,x,H-y-h,w,h,mask='auto')
    return y+h
def start(title,num):
    c.bookmarkPage('p'+str(num));c.addOutlineEntry(title,'p'+str(num))
    box(0,0,W,H,paper)
    text(42,36,'MIND.GLASS     /     COLONY',10,'bold',sea)
    text(538,36,title if num==11 else (story[num-2][1] if num!=10 else 'Valentin Kalinin'),10,'bold',gray,True)
    box(42,50,496,1,'#c6d5ce')
    box(42,732,496,1,'#c6d5ce')
    text(42,755,'Valentin Kalinin    /    2025 – 2026',10,'body',gray)
    link(256,755,t('Источники','Sources'),repo,sea,10)
    text(538,755,'%02d   /   11'%num,10,'bold',sea,True)
def stats(y,vals):
    box(42,y,496,105,ink)
    for i,(number,hint) in enumerate(vals):
        x=60+i*162
        text(x,y+49,number,25,'serif',orange)
        text(x,y+79,hint,10.6,'bold',white)
def memory(y):
    box(42,y,496,105,ink)
    for i,(name,meaning) in enumerate([
        ('Hippocampus',t('Эпизоды','Episodes')),
        ('Qdrant',t('Поиск по сходству','Similarity search')),
        ('PostgreSQL',t('Граф знаний','Knowledge graph')),
    ]):
        x=60+i*162
        text(x,y+47,name,16,'bold',orange)
        text(x,y+76,meaning,11,'body',white)

def chart(y):
    box(42,y,496,143,'#e4efea')
    for i,(label,a,b) in enumerate([(t('Стабильно','Stable'),110,144),(t('Смена правила','Rule shift'),100,72),(t('Без связи','Uninformative'),95,96)]):
        pos=y+i*37+21
        text(54,pos+9,label,11,'bold')
        for k,v in enumerate([a,b]):
            box(180,pos+12*k-6,v*2,8,[gray,sea][k])
            text(188+v*2,pos+12*k+1,str(v),10,'bold')
    text(54,y+133,t('Верхняя полоса — без прогноза. Нижняя — с прогнозом. Из 144.','Top bar without forecasting, bottom with forecasting. Out of 144.'),10)
for lang in ['ru','en']:
    ru=lang=='ru'; t=lambda a,b:a if ru else b
    c=canvas.Canvas('Colony-'+lang.upper()+'.pdf',pagesize=(W,H),pageCompression=1,invariant=1)
    c.setTitle(t('Колония. Когда ответ не пришёл','Colony. When the reply never came'))
    c.setAuthor('Valentin Kalinin')
    box(0,0,W,H,ink)
    pic('harbor',0,0,W)
    text(40,368,'MIND.GLASS     /     2025 – 2026',12,'bold',orange)
    text(38,443,t('Колония','Colony'),54,'serif',paper)
    text(40,493,t('Когда ответ не пришёл','When the reply never came'),28,'ital',paper)
    para(t('Как цветные клетки, сломанный насос и два одинаковых заказа изменили архитектуру моих агентов.','How coloured squares, a stuck pump and two identical orders changed the way I design agents.'),565,16,'body',paper)
    text(42,702,t('Валентин Калинин','Valentin Kalinin'),17,'bold',paper)
    text(42,728,t('Архитектор систем     /     Rust · Python · AI','Systems architect     /     Rust · Python · AI'),12,'body',orange)
    c.showPage()
    for n,row in enumerate(story,1):
        title,p,q,r=row[2 if ru else 3::3]
        start(title,n+1)
        fs=min(31,490/fm.stringWidth(title,'serif',1))
        text(40,103,title,fs,'serif')
        y=para(p,151,15.2,'ital',sea)+25
        if n in [3,9]:
            y=pic('bench' if n==3 else 'lamp',87,y,406)+27
        if n==6: memory(y);y+=143
        if n in (1,2,4,5,7):
            stats(y,{
              1:[('01',t('Поручение','Dispatch')),('02',t('Тишина','Silence')),('03',t('Повторить?','Try again?'))],
              2:[('10 / 400',t('Учебная серия','Training sample')),('0 / 120',t('Проверочная','Evaluation sample')),('v0.45',t('Ранняя версия','Early solver'))],
              4:[('25 / 25',t('Полные победы','Full wins')),('183',t('Уровня','Levels')),('7 177',t('Команд','Commands'))],
              5:[('52 → 4',t('Общие версии','After sharing')),('4 → 2',t('Первая проба','First probe')),('2 → 1',t('Вторая проба','Second probe'))],
              7:[('01',t('Прогноз','Prediction')),('02',t('Рестарт','Restart')),('03',t('Сверка','Reconciliation'))]
            }[n]);y+=143
        if n==8: chart(y);y+=173
        y=para(q,y,12.9 if n==9 else 14 if n==3 else 15.3)+32
        y=para(r,y,12.9 if n==9 else 14 if n==3 else 15.3)
        print(lang,n,round(y))
        assert y<(678 if n in [4,7] else 695)
        if n==9:link(42,708,'valentin@mind.glass','mailto:valentin@mind.glass')
        if n==4:link(42,700,t('Таблица по 25 играм','Scorecard for all 25 games'),repo+'/arc25.csv')
        if n==7:link(42,700,t('Прочитать Glass Mind','Read Glass Mind'),'https://github.com/tdesc/glass-mind')
        c.showPage()
    start(t('Примечания','Notes'),11)
    text(42,105,t('Как проверить цифры','How to read the numbers'),26,'serif')
    y=149
    for head,desc in [
        ('01  /  ARC-AGI-2',t('Отчёт проекта от 26.11.2025. Учебная и публичная проверочная выборки оценивались раздельно. Это локальные прогоны, не результат соревнования.','Project report of 26 November 2025. Training and public evaluation samples were scored separately. These were local runs, not competition scores.')),
        ('02  /  ARC-AGI-3',t('Короткий прогон 1651f514d ограничен 64 командами и 180 секундами на игру. Полный результат относится к сборке 928736753b. Проверена последовательность действий на известном наборе.','Build 1651f514d was limited to 64 commands and 180 seconds per game. The full runs used 928736753b. The replay verifies action sequences on a known suite.')),
        ('03  /  Neocortex',t('32 мира диалога и 648 сценариев потери сигнала — разные синтетические опыты. Во втором 216 случаев нельзя различить. Считались пять методов. Проверка не доказывает перенос на производство.','The 32 dialogue worlds and 648 signal-loss cases are separate synthetic experiments. In the latter, 216 cases were indistinguishable and five methods were tested. These results do not establish production readiness.')),
        ('04  /  Colony',t('Протоколы работы менторов — проектные решения. Glass Factory на сайте — симулятор. Иллюстрации созданы с помощью ИИ. Часть журналов и кода остаётся закрытой.','Mentor responsibilities are design choices. Glass Factory on the website is a simulation. Illustrations were made with AI. Some logs and code remain private.'))
    ]:
        text(42,y,head,12,'bold',sea);y=para(desc,y+23,12.4)+42
    assert y<665,y
    link(42,672,t('Публичные материалы и данные','Public materials and data'),repo)
    link(42,704,'mind.glass','https://mind.glass/')
    link(360,704,'valentin@mind.glass','mailto:valentin@mind.glass')
    c.showPage();c.save()
