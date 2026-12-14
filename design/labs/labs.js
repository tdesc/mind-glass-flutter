// All examples run locally. Controls persist through Flutter's DOM transfer.
const lab=document.createElement('section')
lab.id='lab'
lab.setAttribute('aria-labelledby','labtitle')
const L=s=>s.split('|')[LANG_INDEX]
let stopLab=()=>{}
function leaveLab(focus){
 if(!lab.isConnected)return
 stopLab()
 stopLab=()=>{}
 lab.remove()
 $('main').classList.remove('experiment')
 $('main').scrollTop=0
 if(focus)$('#play').focus({preventScroll:true})
}
function openLab(){
 leaveLab(false)
 const main=$('main')
 main.classList.add('experiment')
 lab.style.setProperty('--cover',worlds[current][4])
 lab.dataset.scene=current
 main.append(lab)
 lab.innerHTML=`<div class="topline"><strong>${worlds[current][0]}　/　${L('Interactive demo|Демонстрация|互动演示')}</strong><button id="leave">${L('Overview|К обзору|返回概览')}</button></div>
 <div class="intro"><h2 id="labtitle" tabindex="-1"></h2><p></p></div>
 <div class="plot"><svg viewBox="0 0 480 252" role="img"></svg><div class="readout" role="status"></div></div>
 <div class="controls"></div>`
 const q=s=>lab.querySelector(s), controls=q('.controls')
 if(current!==3){
   const emblem=$('#hero').cloneNode(false)
   emblem.removeAttribute('id')
   emblem.hidden=false
   emblem.classList.add('emblem')
   emblem.setAttribute('aria-hidden','true')
   q('.intro').prepend(emblem)
 }
 q('#leave').onclick=()=>leaveLab(true)
 const ink='var(--ink)',pink='#ff9cb8',mint='#84e7be',gold='#ffd464',blue='#a3d8ff'
 const text=(x,y,s,size=16,align='middle',color=ink)=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="${align}" fill="${color}">${s}</text>`
 const line=(x,y,a,b,w=2,c=ink,dash='')=>`<path d="M${x} ${y}L${a} ${b}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${dash}"/>`
 const box=(x,y,w,h,c,r=12,stroke=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${ink}" stroke-width="${stroke}"/>`
 const dot=(x,y,r,c,stroke=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${ink}" stroke-width="${stroke}"/>`
 function intro(title,desc){q('h2').textContent=L(title);q('p').textContent=L(desc)}
 function draw(svg,label,body){
   q('svg').innerHTML=svg
   q('svg').setAttribute('aria-label',q('svg').textContent+' '+body)
   q('.readout').innerHTML=`<span class="stamp">${label}</span>${body}`
 }
 function row(cls=''){
   const el=document.createElement('div')
   el.className='row '+cls
   controls.append(el)
   return el
 }
 function btn(el,label,fn,cls=''){
   const b=document.createElement('button')
   b.textContent=label;b.onclick=fn;b.className=cls;el.append(b)
   return b
 }
 function choices(labels,start,fn,cls=''){
   const el=row(cls)
   const select=i=>Array.from(el.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))
   labels.forEach((s,i)=>btn(el,s,()=>{select(i);fn(i)}))
   select(start)
   return select
 }
 function range(label,min,max,value,fn,format=String){
   const el=document.createElement('label')
   el.innerHTML=`${L(label)}<output></output><input type="range" min="${min}" max="${max}" value="${value}" aria-label="${L(label)}">`
   const input=el.querySelector('input')
   const update=v=>{input.value=v;el.querySelector('output').value=format(v);input.setAttribute('aria-valuetext',format(v))}
   input.oninput=()=>{update(+input.value);fn(+input.value)}
   update(value);controls.append(el)
   return update
 }
 const seconds=n=>n+L(' s| с| 秒')
 function thought(){
   intro('Missed the bus?|Автобус уже ушёл?|错过公交了吗？','It’s 8:05. The bus was due at 8:03. The stop is empty.|Сейчас 8:05. По расписанию автобус должен был прийти в 8:03. На остановке никого.|现在是 8:05。公交车原定 8:03 到站，站台上空无一人。')
   q('.emblem')?.remove()
   const svg=q('svg')
   svg.setAttribute('viewBox','0 0 480 196')
   let state=0
   const actions=row()
   const check=btn(actions,'',()=>{state=state===1?2:1;paint()},'run')
   const restart=btn(actions,L('Restart|Сначала|重新开始'),()=>{state=0;paint()})
   function paint(){
     const ahead=state===2
     restart.hidden=!state
     check.textContent=!state?L('Track the bus|Посмотреть, где автобус|查看公交位置'):ahead?L('If it’s running late|Если он задержался|如果晚点了'):L('What if it passed?|А если уже ушёл?|如果已经开走了呢？')
     const x=ahead?394:86
     const vehicle='<g transform="translate('+x+' 78)"><rect x="-32" y="-19" width="64" height="31" fill="#ffdb92"/><path fill="#20333a" d="M-26 -13h11v12h-11zM-11 -13H0v12h-11zM4 -13h10v12H4zM18 -13h10v12H18z"/><circle cx="-19" cy="12" r="6" fill="#101d22" stroke="#ffdb92"/><circle cx="19" cy="12" r="6" fill="#101d22" stroke="#ffdb92"/></g>'
     const track=text(26,35,L('Bus 12|Автобус № 12|12 路公交车'),19,'start')+text(454,35,'08:05',20,'end','#ffda90')+
       line(24,118,456,118,2,'#90ccbc')+'<path d="M446 110l10 8-10 8" fill="none" stroke="#90ccbc"/>'+
       [86,163,240,317,394].map(n=>dot(n,118,n===240?10:5,n===240?'#ffda90':'#90ccbc',0)).join('')+
       text(240,159,L('Your stop|Вы здесь|你在这里'),18)+
       '<path fill="none" stroke="#ffdb92" d="M220 100V74h40v26M213 70h54M227 92h26M230 92v8M250 92v8"/>'
     const caption=!state?L('A guess|Догадка|猜测'):ahead?L('Two stops past you|На две остановки дальше|已驶过两站'):L('Two stops away|Автобус ещё в пути|还差两站')
     const body=!state?L('“I missed it. I’ll walk.” Before you leave, check the map.|«Я опоздал. Пойду пешком». Но прежде чем уйти, посмотрите на карту.|“错过了，走路吧。” 离开之前，先看看地图。'):ahead?
       L('Now the same guess holds up. The bus has passed. Time to walk.|Теперь догадка подтвердилась. Автобус проехал, можно идти пешком.|这次猜对了。车已经开过，可以步行了。'):
       L('The bus is late. You still have time to catch it, so you stay.|Автобусу до вас ещё две остановки. Вы успеваете и остаётесь ждать.|晚点的是公交车。还赶得上，留下来等吧。')
     draw(track+(state?vehicle:''),caption,body)
   }
   paint()
 }
 function colony(){
   intro('Two teams, one log|Две команды Nova|两支团队','A reply is missing. Team A retries immediately. Team B can remember to check the log first.|Ответ потерялся. Команда A сразу повторяет запрос. Команда B может вспомнить правило «сначала проверь журнал».|回复丢失。A 队直接重试，B 队可记住先查日志的规则。')
   let memory=1,scene=0,history=[],ran=false
   const cases=[L('Started|Запущен|已启动'),L('Lost|Потерян|已丢失'),L('Log late|Журнал отстаёт|日志延迟')]
   choices(cases,0,i=>{scene=i;ran=false;paint()})
   choices([L('B · No memory|B · Без памяти|B · 无记忆'),L('B · Memory|B · С памятью|B · 有记忆')],1,i=>{memory=i;ran=false;paint()})
   const r=row()
   const run=btn(r,'',()=>{history.push(compare());ran=true;paint()},'run')
   btn(r,L('Reset|Сбросить|重置'),()=>{history=[];ran=false;paint()})
   function compare(){return [+(scene!==1),+(scene!==1&&!memory),+(scene===2&&memory)]}
   function paint(){
     const [a,b,wait]=compare(),total=i=>history.reduce((s,h)=>s+h[i],0)
     run.textContent=L('Run order |Выполнить заказ № |执行订单 ')+(17+history.length)
     let svg=box(174,14,132,46,gold,23)+text(240,44,'NOVA',23)
     const retry=L('Retry|Повтор|重试')
     for(let k=0;k<2;k++){
       const x=125+230*k
       svg+=line(240,60,x,88)+box(x-99,88,198,84,(k?b:a)?pink:k&&wait?gold:mint)
       svg+=text(x,115,k?'B':'A',22)+text(x,147,k&&memory?(scene===0?L('Wait|Ждать|等待'):wait?L('Check later|Перепроверить|稍后检查'):retry):retry,19)
       svg+=text(x,207,L('Duplicates |Дубли |重复 ')+total(k),19)
     }
     svg+=text(240,237,L('Orders · |Заказы · |订单 · ')+history.length+'   /   '+L('Pending · |На проверке · |待核实 · ')+total(2),15)
     if(ran){
       const outcome=([duplicate,again,pending])=>[
         duplicate?L('duplicate|дубль|重复'):L('recovered|запуск восстановлен|已恢复'),
         again?L('duplicate|дубль|重复'):pending?L('on hold|на проверке|待核实'):duplicate?L('no duplicate|без дубля|未重复'):L('recovered|запуск восстановлен|已恢复')
       ]
       const [A,B]=outcome(history[history.length-1])
       draw(svg,'№ '+(16+history.length)+' · '+cases[scene],'A — '+A+'. B — '+B+'. '+L('Change the next order to compare.|Измените условия следующего заказа.|更改下个订单的条件。'))
       return
     }
     draw(svg,L('Next order · |Следующий заказ · |下个订单 · ')+cases[scene],!memory?L('Both retry. An existing launch will be duplicated.|Обе команды повторят запрос. Если запуск уже был, появится дубль.|两队都会重试。如果已启动，就会重复。'):scene===0?L('B sees the existing launch and waits. Only A creates a duplicate.|B видит запуск в журнале и ждёт результат. Только A создаст дубль.|B 看到启动记录后等待，只有 A 会重复。'):scene===1?L('The complete log is empty. Both retries recover the lost request.|Полный журнал пуст. Обе команды восстановят потерянный запрос.|完整日志为空。两队都能恢复丢失的请求。'):L('B defers until the log catches up. Fewer duplicates cost time.|B отложит решение до обновления журнала. Экономия на дублях стоит времени.|B 等待日志更新。避免重复需要时间。'))
   }
   paint()
 }
 function factory(){
   intro('One order, many clicks|Один заказ, много кликов|一个订单，多次点击','Each click requests a build. Send four clicks for one order. How many builds start?|Каждый клик запрашивает сборку. Отправьте четыре клика для одного заказа. Сколько сборок запустится?|每次点击都请求构建。同一订单点击四次，会启动几次构建？')
   let count=4,guard=1,order=17,log=[]
   range('Clicks per batch|Кликов за раз|每批点击次数',1,8,count,v=>{count=v;paint()})
   choices([L('Every click|Каждый клик|每次点击'),L('One per ID|Один на заказ|按编号去重')],1,i=>{guard=i;paint()})
   const r=row()
   btn(r,L('Send batch|Отправить|发送'),()=>{
     for(let i=0;i<count;i++)log.push({order,ok:!guard||!log.some(x=>x.order===order&&x.ok)})
     paint()
   },'run')
   btn(r,L('New ID|Новый заказ|新订单'),()=>{order++;paint()})
   btn(r,L('Reset|Сбросить|重置'),()=>{log=[];order=17;paint()})
   function paint(){
     const jobs=log.filter(x=>x.ok),doubles=jobs.length-new Set(jobs.map(x=>x.order)).size
     let svg=text(22,31,'ID '+order,20,'start')+text(458,31,L('Batch × |Пакет × |批次 × ')+count,17,'end')
     svg+=box(20,103,440,40,'#d7c9f8',20)
     svg+=text(240,129,L('✓ Build     × Blocked repeat|✓ Сборка     × Повтор отсечён|✓ 已构建     × 拦截重复请求'),16)
     const items=log.length?log.slice(-8):Array.from({length:count},()=>({order}))
     items.forEach((x,i)=>{
       const left=28+i*54
       svg+=box(left,55,43,48,x.ok===undefined?'#fff':x.ok?mint:pink,6)+text(left+21,84,x.order,16)
       svg+=text(left+21,170,x.ok===undefined?'·':x.ok?'✓':'×',22)
     })
     svg+=text(25,210,L('Clicks|Клики|点击')+'  '+log.length,17,'start')+text(240,210,L('Builds|Сборки|构建')+'  '+jobs.length,17)+text(454,210,L('Duplicates|Дубли|重复')+'  '+doubles,17,'end')
     draw(svg,L('Line log · |Журнал линии · |生产记录 · ')+L('Blocked |Отсечено |拦截 ')+(log.length-jobs.length),log.length?
       L('Recent requests. Green started a build. Pink marks a blocked repeat.|Лента последних запросов. Зелёный означает запуск, розовый — заблокированный повтор.|最近的请求。绿色表示已启动，粉色表示已拦截。'):
       L('Send a batch twice, then change the ID. Watch which clicks reach the line.|Отправьте пакет дважды, затем смените номер заказа. Посмотрите, какие клики дойдут до линии.|发送两批，然后更换编号。观察哪些点击会触发构建。'))
   }
   paint()
 }
 function gabi(){
   intro('In-match cues|Подсказки в матче|比赛实时提示','Four moments from a demo match. Pick a time to see the advice Gabi gives as you play.|Четыре эпизода демоматча. Выберите время и посмотрите, что подскажет Габи.|选择演示对局中的四个时刻之一，查看 Gabi 的实时提示。')
   stopLab=coach(q('.plot'),L)
 }
 function mind(){
   intro('Eight stages|Восемь этапов|八个阶段','Change the evidence. Steps 7 and 8 show how the agent revises its decision.|Меняйте данные журнала. На шагах 7 и 8 видно, как агент пересматривает решение.|更改日志证据。在第 7 和第 8 步观察智能体如何修正决策。')
   let phase=0,mode=0
   choices([L('Launch found|Есть запуск|已启动'),L('Log offline|Нет доступа|日志离线')],0,i=>{mode=i;phase=6;paint()},'evidence')
   const select=choices(phases.map((_,i)=>i+1),0,i=>{phase=i;paint()},'steps')
   const r=row()
   const back=btn(r,L('Back|Назад|上一步'),()=>{phase--;paint()})
   const next=btn(r,'',()=>{phase=(phase+1)%8;paint()},'run')
   function paint(){
     select(phase);back.disabled=phase===0
     next.textContent=phase===7?L('Restart|Сначала|重新开始'):L('Next|Дальше|下一步')
     let svg=''
     for(let i=0;i<8;i++){
       const a=i*Math.PI/4-Math.PI/2,x=240+188*Math.cos(a),y=126+96*Math.sin(a)
       svg+=line(x,y,240,126,i===phase?5:1,ink)+dot(x,y,21,i===phase?gold:i<phase?mint:'#fffaf0')+text(x,y+6,i+1,19)
     }
     svg+=box(130,91,220,70,'#fffaf0',35)+text(240,134,phases[phase][0],20)
     let body=phases[phase][1]
     if(mode&&phase===6)body=L('The log is unavailable. The agent cannot tell whether order 17 started.|Журнал недоступен. Агент пока не знает, был ли запущен заказ № 17.|日志不可用。智能体还不知道订单 17 是否启动。')
     if(mode&&phase===7)body=L('Keep both hypotheses. Ask for the order status without starting another build.|Обе гипотезы остаются в силе. Агент запросит статус заказа, не запуская вторую сборку.|保留两种假设。查询订单状态，避免再次构建。')
     draw(svg,'0'+(phase+1)+' / 08 · '+phases[phase][0],body)
   }
   paint()
 }
 function maker(){
   intro('Memory and rules|Память и правила|记忆与规则','NS-IR compares descriptions. Order 17 has two notes, A and B. Try matching the ID too.|NS-IR сравнивает описания. У заказа № 17 две записи, A и B. Попробуйте сверить ещё и номер.|NS-IR 比较描述。订单 17 有两条记录 A 和 B。再试试核对编号。')
   let threshold=75,strict=0
   const records=[[16,96],[17,84],[18,68],[17,47]]
   range('Similarity threshold|Порог сходства|相似度阈值',40,100,threshold,v=>{threshold=v;paint()},v=>v+'%')
   choices([L('Similarity|По сходству|相似度'),L('Also match ID|Сверять номер|核对编号')],0,i=>{strict=i;paint()})
   function paint(){
     let svg=text(24,30,L('DESCRIPTION SIMILARITY|СХОДСТВО ОПИСАНИЙ|描述相似度'),15,'start')+text(456,30,L('Cutoff |Порог |阈值 ')+threshold+'%',15,'end')
     let first=null,n=0
     records.forEach(([id,score],i)=>{
       const y=49+i*46,ok=score>=threshold&&(!strict||id===17)
       if(ok){n++;if(first===null)first=id}
       svg+=text(24,y+22,'#'+id+(id===17?(i===1?' A':' B'):''),15,'start')+box(83,y,292,30,'#eee9df',9,0)+box(83,y,score*2.92,30,ok?(id===17?mint:pink):'#c9c4c0',9,0)
       svg+=text(391,y+22,score+'%',17,'start')+text(450,y+22,ok?'✓':'–',18)
     })
     svg+=line(83+2.92*threshold,40,83+2.92*threshold,231,3,ink,'4 4')
     draw(svg,L('Matches · |Совпадения · |匹配 · ')+n,first===null?L('Nothing passed the filter. Lower the threshold or gather more evidence.|Фильтр не пропустил ни одной записи. Снизьте порог или соберите больше данных.|没有记录通过筛选。降低阈值或收集更多证据。'):first!==17?L('The best match is order 16. Turn on ID checking to exclude this misleading memory.|Самая похожая запись относится к заказу № 16. Включите сверку номера, чтобы отсечь ложное совпадение.|最相似的记录属于订单 16。打开编号核对，排除错误匹配。'):L('Order 17 now ranks first. A matching ID lets us check the original evidence.|Первой стала запись № 17. Теперь можно обратиться к исходным данным именно этого заказа.|订单 17 排在首位。现在可以核对该订单的原始证据。'))
   }
   paint()
 }
 ;[thought,colony,factory,gabi,mind,maker][current]()
 const links=row('links')
 const [label,href]=sources[current][0]
 const link=document.createElement('a')
 link.href=href;link.textContent=label;links.append(link)
 if(current===3||current===5){
   const extra=document.createElement('a')
   extra.href=href.split('#')[0].replace('frontiers.html','maker.html')+(current===3?'#connect':'')
   extra.textContent=current===3?L('Live setup|Как подключить|连接方法'):L('About the author|Об авторе|关于作者')
   links.append(extra)
 }
 if(current===5)btn(links,L('Notebook|Блокнот|画板'),sketch,'notebook')
 main.scrollTop=0
 q('#labtitle').focus({preventScroll:true})
}
$('#play').onclick=openLab
