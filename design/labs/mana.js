// Inputs are illustrative, never forwarded to the replay or live services.
{
 const pool=get('pool'), pause=get('pause'), unknown=get('unknown')
 function updateCue(){
   pool.disabled=unknown.checked
   get('amount').textContent=unknown.checked?'—':pool.value+' / 600'
   const short=110-Number(pool.value)
   get('advice').textContent=pause.checked?
     L('No cue while the game is paused.|Игра на паузе. Габи молчит.|游戏暂停，Gabi 保持安静。'):
     unknown.checked?L('No cue. Gabi can’t see your mana.|Габи молчит. Запас маны неизвестен.|魔法值未知，Gabi 保持安静。'):
     short<=0?L('Enough mana for Telekinesis. No warning.|Маны на Телекинез хватает. Предупреждения нет.|魔法足够使用隔空取物，无需提醒。'):
     L('Gabi · You need {n} more mana for Telekinesis.|Габи · На Телекинез не хватает {n} маны.|Gabi · 施放隔空取物还差 {n} 点魔法。').replace('{n}',short)
 }
 for(const el of [pool,pause,unknown])el.addEventListener('input',updateCue)
 updateCue()
}
