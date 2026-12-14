// Exercise the complete paths, including old bookmarks and the Flutter handoff.
const {webkit,chromium}=require('playwright')
const {spawn}=require('node:child_process')
const fs=require('node:fs')
const assert=require('node:assert/strict')
const [target,out]=process.argv.slice(2)
const server=target.startsWith('http')?null:spawn(process.env.COLONY_PYTHON,['tool/private_preview.py',target,'--test'])
async function run(){
 const login=server?await new Promise(r=>server.stdout.once('data',d=>r(d.toString().trim()))):target
 fs.mkdirSync(out,{recursive:true})
 for(const browser of [webkit,chromium]){
  const b=await browser.launch()
  try{
   const width=browser===webkit?393:1280
   const p=await b.newPage({viewport:{width,height:width===393?687:840},isMobile:width===393,hasTouch:true,reducedMotion:'reduce'})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.setDefaultTimeout(15000)
   if(server)await p.goto(login)
   for(const prefix of ['/ru/','/','/zh/']){
    const goto=path=>p.goto(new URL(prefix+path,login).href)
    const shot=async n=>{if(prefix==='/ru/')await p.screenshot({path:out+'/'+width+'-'+n+'.png'})}
    const within=async selector=>{
     const ok=await p.locator(selector).evaluate(el=>{
      const r=el.getBoundingClientRect()
      const bottom=document.querySelector('#mg-tabs')?.getBoundingClientRect()
      return r.left>=0 && r.right<=innerWidth+1 && r.top>=0 && r.bottom<=(bottom?.top>200?bottom.top:innerHeight)+1
     })
     assert.ok(ok,selector+' outside viewport')
    }
    await goto('?demo#thought')
    await p.locator('#app-stage[data-ready] #lab .run').waitFor()
    await within('#lab .run')
    await shot('stop')
    const body=()=>p.locator('#lab .readout').innerText()
    const first=await body()
    await p.locator('#lab .run').click()
    await within('#lab .links a')
    await shot('checked')
    const second=await body()
    await p.locator('#lab .run').click()
    assert.equal(new Set([first,second,await body()]).size,3)
    await p.locator('#lab .controls button:not(.run)').click()
    assert.equal(await body(),first)
    await p.locator('#lab .links a').click()
    await p.locator('#stop dl').waitFor()
    await shot('thought')
    await p.locator('#mg-local a[href="#method"]').click()
    await p.locator('#method a').click()
    await p.locator('article #s5').waitFor()
    await within('#s5')
    await goto('thought.html#inside')
    await p.waitForURL('**/workshop.html#inside')
    await p.locator('.blackboard-toolbar').waitFor()
    await goto('gabi.html')
    await shot('gabi')
    await within('.moment:first-child')
    await p.locator('#mg-local a[href="#mana"]').click()
    await within('#advice')
    await shot('mana')
    assert.match(await p.locator('#advice').innerText(),/30/)
    const cue=()=>p.locator('#advice').innerText()
    const missing=await cue()
    await p.locator('#pool').press('End')
    const enough=await cue()
    await p.check('#unknown')
    assert.equal(await p.isDisabled('#pool'),true)
    const unknown=await cue()
    await p.check('#pause')
    assert.equal(new Set([missing,enough,unknown,await cue()]).size,4)
    await p.locator('#mg-local a[href="#connect"]').click()
    await shot('connect')
    for(const link of ['https://dota-beta.mind.glass/app','https://dota-beta.mind.glass/#beta','https://mind.glass/gabi/','https://dota-relay.mind.glass/live','https://dota-relay.mind.glass/downloads/dota-copilot.dmg?v=0.4.18']){
     assert.equal(await p.locator('a[href="'+link+'"]').count(),1)
    }
    for(const [suffix,anchor] of [['&view=demo','mana'],['&view=privacy','privacy'],['#how','coach'],['#beta','connect'],['#setup','setup'],['#mentor-example','mana']]){
     await goto('dota-copilot.html?ref=bookmark'+suffix)
     await p.waitForURL(u=>u.pathname===(prefix==='/'?'/ru/':prefix)+'gabi.html'&&u.hash==='#'+anchor&&u.searchParams.get('ref')==='bookmark')
     await p.locator('#'+anchor).waitFor()
     await p.waitForTimeout(100)
     const top=await p.locator('#'+anchor).evaluate(el=>el.getBoundingClientRect().top)
     assert.ok(top>=92 && top<(width===393?606:840),anchor+' y='+top)
    }
    console.log(browser.name(),prefix,'ok')
   }
   assert.deepEqual(errors,[])
  }finally{await b.close()}
 }
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server?.kill())
