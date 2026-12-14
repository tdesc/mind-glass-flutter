function coach(node,L){
 const phases=[
  ['03:59',104,519,82,L('Lane|Линия|对线'),L('Low mana. Save one spell for the retreat.|Маны мало. Оставь запас на одно заклинание для отхода.|法力不足，留一次施法的蓝量方便撤退。')],
  ['05:44',212,543,68,L('Rune|Руна|神符'),L('The rune is coming. Push the wave before moving to the river.|Скоро руна. Пропушь волну, прежде чем идти к реке.|神符即将刷新。先推线，再去河道。')],
  ['08:17',270,591,24,L('Retreat|Отход|撤退'),L('Quarter health. Fall back to the tower and recover.|Четверть здоровья. Отойди под вышку и восстановись.|只剩四分之一生命。退回塔下恢复。')],
  ['12:32',397,627,91,L('Team fight|Драка|团战'),L('Your teleport is ready. Check where your allies are before joining.|Телепорт готов. Проверь позиции союзников перед влетом.|传送已就绪。先确认队友位置，再参团。')]
 ]
 node.innerHTML=`<div class="battle">
  <div class="clock"><b></b> <span>${L('DEMO|ДЕМО|演示')}</span></div>
  <div class="coachPortrait" aria-hidden="true"></div>
  <div class="voice" role="status"><strong>GABI <i>▂▅▇▃▆▂</i></strong><div></div></div>
  <div class="meters"><div class="health"></div><div class="mana"></div></div></div>
  <div class="moments"></div>`
 const get=s=>node.querySelector(s)
 let pos=0, timer
 function render(i){
  pos=i
  const [stamp,mp,max,hp,,cue]=phases[i]
  get('.clock b').textContent=stamp
  get('.voice div').textContent=cue
  get('.mana').textContent='MP  '+mp+' / '+max
  get('.mana').style.setProperty('--value',mp/max*100+'%')
  get('.health').textContent='HP  '+hp+'%'
  get('.health').style.setProperty('--value',hp+'%')
  node.querySelectorAll('.moment').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 }
 const play=document.createElement('button')
 play.className='run'
 function pause(){
  clearInterval(timer);timer=null
  play.textContent=L('Play|Смотреть|播放')
 }
 phases.forEach((v,i)=>{
  const b=document.createElement('button')
  b.className='moment'
  b.innerHTML=`<small>${v[0]}</small>${v[4]}`
  b.onclick=()=>{pause();render(i)}
  get('.moments').append(b)
 })
 play.onclick=()=>{
  if(timer){pause();return}
  play.textContent=L('Pause|Пауза|暂停')
  if(pos===phases.length-1)render(0)
  else render(pos+1)
  timer=setInterval(()=>{if(pos<phases.length-1)render(pos+1);else pause()},4400)
 }
 get('.moments').append(play)
 pause();render(0)
 return pause
}
