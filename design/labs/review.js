const get=id=>document.getElementById(id)
const L=s=>s.split('|')[LANG_INDEX]
coach(get('coach'),L)
const heroes=HEROES
const input=get('match'),file=get('replay'),result=get('report'),statusLine=get('status')
let sequence=0,controller
function reset(){
 sequence++;controller?.abort()
 result.replaceChildren();statusLine.textContent=''
 return sequence
}
input.oninput=()=>{reset();file.value=''}
file.onchange=async()=>{
 if(!file.files[0])return
 const id=reset()
 input.value=''
 try{
  const match=await replayId(file.files[0])
  if(sequence!==id)return
  input.value=match
  statusLine.textContent=L('ID found. Select Review to request public match stats.|ID найден. Нажмите «Разобрать», чтобы получить статистику матча.|已找到编号。点击复盘获取公开统计。')
 }catch{
  if(sequence===id)statusLine.textContent=L('Cannot read the ID. Use an unpacked Dota 2 .dem file or enter the match ID.|Не удалось прочитать ID. Нужен распакованный .dem из Dota 2. Можно также ввести номер матча.|无法读取编号。请选择已解压的 .dem 文件或输入比赛编号。')
 }
}
function add(parent,tag,body){
 const el=document.createElement(tag);el.textContent=body;parent.append(el);return el
}
get('request').onsubmit=async e=>{
 e.preventDefault()
 const seq=reset(),id=matchNumber(input.value)
 if(!id){statusLine.textContent=L('Check the link or ID.|Проверьте ссылку или номер матча.|请检查链接或比赛编号。');return}
 const source=add(result,'a','OpenDota · '+id)
 source.href='https://www.opendota.com/matches/'+id
 controller=new AbortController()
 const abort=controller
 const timer=setTimeout(()=>abort.abort(),15000)
 statusLine.textContent=L('Loading public stats…|Загружаю статистику…|正在获取公开数据…')
 try{
  const response=await fetch('https://api.opendota.com/api/matches/'+id,{signal:abort.signal,credentials:'omit',referrerPolicy:'no-referrer'})
  if(!response.ok)throw Error()
  const data=await response.json()
  if(seq!==sequence)return
  const players=data.players?.filter(p=>p.hero_id&&[p.kills,p.deaths,p.assists].every(Number.isFinite))
  if(String(data.match_id)!==id||!players?.length)throw Error()
  statusLine.textContent=L('Public stats · Choose your hero|Публичная статистика · Выберите своего героя|公开统计 · 选择你的英雄')
  const sel=add(result,'select','')
  sel.setAttribute('aria-label',L('Hero|Герой|英雄'))
  const details=add(result,'div','')
  players.forEach(p=>add(sel,'option',(p.player_slot<128?'Radiant':'Dire')+' · '+(heroes[p.hero_id]||'#'+p.hero_id)))
  sel.onchange=()=>{
   const p=players[sel.selectedIndex]
   details.replaceChildren()
   add(details,'strong','K / D / A　'+[p.kills,p.deaths,p.assists].join(' / '))
   const kills=p.player_slot<128?data.radiant_score:data.dire_score
   if(kills>0&&p.kills+p.assists<=kills)add(details,'p',L('Kill participation|Участие в убийствах команды|参杀率')+' · '+Math.round(100*(p.kills+p.assists)/kills)+'%')
   const deaths=Array.isArray(p.deaths_log)?p.deaths_log.filter(d=>Number.isFinite(d.time)):[]
   const first=deaths[0]?.time
   if(first>=0)add(details,'p',L('First death|Первая гибель|首次阵亡')+' · '+Math.floor(first/60)+':'+String(first%60).padStart(2,'0'))
   add(details,'p',p.deaths>0?L('Replay the 15 seconds before your first death. When did your last safe retreat disappear?|Просмотрите 15 секунд перед первой гибелью. В какой момент исчезла возможность отойти?|回看首次阵亡前 15 秒。何时失去了安全撤退的机会？'):L('No deaths. Compare the first two team fights. Where did your position let you help?|Ни одной гибели. Сравните первые две драки. В какой из них позиция позволила помочь команде?|零阵亡。比较前两次团战，哪次站位更利于支援？'))
   add(details,'a',L('Ask Gabi in the beta|Задать вопрос Габи в бете|在测试版中询问 Gabi')).href='https://mind.glass/gabi/'
  }
  sel.onchange()
 }catch{
  if(seq===sequence)statusLine.textContent=L('No public stats available now. Check the ID or open OpenDota.|Статистика сейчас недоступна. Проверьте номер матча или откройте OpenDota.|目前无法获取公开统计。请检查比赛编号或打开 OpenDota。')
 }finally{clearTimeout(timer)}
}
