const {webkit,chromium}=require('playwright')
const {spawn}=require('node:child_process')
const assert=require('node:assert/strict')
const server=spawn(process.env.COLONY_PYTHON,['tool/private_preview.py',process.argv[2],'--test'])
async function run(){
 const login=await new Promise(r=>server.stdout.once('data',d=>r(d.toString().trim())))
 const base=new URL(login).origin
 for(const browser of [webkit,chromium]){
  const b=await browser.launch()
  try{
   const p=await b.newPage({viewport:{width:430,height:750},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.setDefaultTimeout(10000)
   await p.goto(login)
   let checked=0
   for(const prefix of ['/','/ru/','/zh/']){
    if(prefix!='/')await p.goto(base+prefix)
    await p.locator('#app-stage[data-ready] #play').waitFor()
    for(const [width,height] of [[430,750],[393,659],[375,635],[320,548]]){
     await p.setViewportSize({width,height})
     for(let i=0;i<6;i++){
      await p.locator('.pick').nth(i).click()
      await p.locator('.pick').nth(i).and(p.locator('[aria-pressed=true]')).waitFor()
      const state=await p.locator('footer').evaluate(f=>{
       const bounds=[...f.children].map(c=>c.getBoundingClientRect())
       const m=f.parentElement.querySelector('main')
       const labels=[...f.querySelectorAll('.pick-name')].map(c=>c.getBoundingClientRect())
       const readable=labels.length===6 && labels.every((r,i)=>r.width>0 && r.left>=0 && r.right<=innerWidth && r.bottom<=innerHeight+1 && (!i||labels[i-1].right<r.left))
       return [readable,bounds.length===6 && !/ПРО\s+ВЕРЬ|РАЗ\s+БОР/.test(f.parentElement.querySelector('.seal').innerText) && bounds.every(r=>r.bottom<=innerHeight+1&&r.top>0&&r.left>=0&&r.right<=innerWidth+1&&r.width>28),m.scrollWidth<=m.clientWidth+1,document.documentElement.scrollWidth<=innerWidth+1,window.scrollY===0]
      })
      assert.ok(state.every(Boolean),JSON.stringify({prefix,width,i,state}))
      checked++
     }
    }
    await p.setViewportSize({width:430,height:750})
    await p.goto(base+prefix+'frontiers.html')
    await p.locator('.terra-hero__actions a[href="#neocortex"]').click()
    await p.waitForURL('**/frontiers.html#neocortex')
    const room=p.locator('#neocortex .neo-room')
    for(const i of [1,0,2,0]){
     await room.locator('.neo-step').click()
     assert.equal(await room.getAttribute('data-lights'),String(i))
     assert.ok(await p.locator('#neocortex').evaluate(n=>n.scrollWidth<=n.clientWidth))
    }
    for(const side of [1,2])await room.locator('[data-side="'+side+'"]').click()
    assert.equal(await room.getAttribute('data-lights'),'3')
    await room.locator('.neo-reset').click()
    assert.equal(await room.getAttribute('data-lights'),'0')
    await p.locator('#neocortex summary').first().click()
    await p.locator('#neocortex details[open] p').waitFor()
    for(const path of ['thought.html','workshop.html','gabi.html']){
     console.log(browser.name(),prefix+path)
     await p.goto(base+prefix+path)
     assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
     if(path==='gabi.html'){
      await p.locator('.moment').nth(1).click()
      assert.equal(await p.locator('.clock b').textContent(),'05:44')
      await p.locator('header a[href="#review"]').click()
      await p.locator('#match').fill('bad link')
      await p.locator('#request button').click()
      assert.ok(await p.locator('#status').textContent())
     }else if(path==='thought.html'){
      await p.locator('#question').waitFor()
     }else{
      await p.locator('.book-actions a').first().click()
      await p.waitForFunction(()=>Math.abs(document.querySelector(location.hash).getBoundingClientRect().top)<150)
      await p.locator('[data-cycle-index="3"]').first().click()
      await p.locator('[data-cycle-index="3"][aria-current=step]').first().waitFor()
     }
    }
   }
   console.log(browser.name(),checked,'scenes and nine chapters and three research demos',errors)
   assert.deepEqual(errors,[])
  }finally{await b.close()}
 }
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill())
