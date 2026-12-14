const {webkit,chromium}=require('playwright')
const {spawn}=require('node:child_process'),fs=require('fs')
const assert=require('node:assert/strict')
const [dir,out]=process.argv.slice(2)
fs.mkdirSync(out,{recursive:true})
const live=dir.startsWith('https://')
const server=live?null:spawn(process.env.COLONY_PYTHON,['tool/private_preview.py',dir,'--test'])
async function run(){
 const login=live?dir:await new Promise(r=>server.stdout.once('data',d=>r(d.toString().trim())))
 for(const [browser,width,height] of [[webkit,393,687],[chromium,1440,900],[webkit,320,568]]){
  const b=await browser.launch()
  try{
   const p=await b.newPage({viewport:{width,height},isMobile:width<500,hasTouch:width<500,reducedMotion:'reduce'})
   p.setDefaultTimeout(12000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   if(!live)await p.goto(login)
   for(const lang of ['ru','en','zh']){
    const prefix=lang==='en'?'/':'/'+lang+'/'
    const path=out+'/'+width+'-'+lang
    await p.goto(new URL(prefix+'frontiers.html#neocortex',login).href)
    await p.evaluate(()=>document.fonts.ready)
    await p.waitForTimeout(360)
    const neo=p.locator('#neocortex'),room=neo.locator('.neo-room')
    const snap=async suffix=>p.screenshot({path:path+suffix+'.png'})
    await snap('')
    assert.equal(await neo.count(),1)
    if(width===393){
     const edge=await p.locator('#mg-tabs').evaluate(e=>e.getBoundingClientRect().top)
     const end=await room.locator('.neo-step').evaluate(e=>e.getBoundingClientRect().bottom)
     assert.ok(end<=edge,lang+' controls touch dock '+end+'/'+edge)
    }
    assert.ok(await neo.evaluate(e=>e.scrollWidth<=e.clientWidth&&!e.textContent.includes('[[')))
    const check=async i=>{
     assert.equal(await room.getAttribute('data-lights'),String(i))
     for(const [side,cls] of [[1,'.neo-overhead'],[2,'.neo-reading']]){
      assert.equal(await room.locator('[data-side="'+side+'"]').getAttribute('aria-pressed'),String(!!(i&side)))
      assert.equal(await room.locator(cls).first().evaluate(e=>getComputedStyle(e).opacity),i&side?'1':'0')
     }
     return room.locator('output').innerText()
    }
    const first=await check(0)
    assert.ok(first.length>10)
    const seen=new Set([first])
    for(const [n,i] of [1,0,2,0].entries()){
     await room.locator('.neo-step').click()
     seen.add(await check(i))
     if(n===0||n===2)await snap('-'+i)
    }
    assert.equal(seen.size,4)
    for(const [side,i] of [[2,2],[1,3],[2,1],[1,0]]){
     await room.locator('[data-side="'+side+'"]').click()
     await check(i)
    }
    await room.locator('.neo-reset').click()
    assert.equal(await check(0),first)
    for(const s of await neo.locator('summary').all())await s.click()
    assert.equal(await neo.locator('details[open]').count(),2)
    await neo.locator('.neo-evidence').scrollIntoViewIfNeeded()
    await snap('-lab')
    await neo.locator('.neo-evidence a').click()
    await p.waitForURL('**/'+prefix.slice(1)+'glass-mind.html#s41')
    await p.waitForLoadState()
    await p.waitForTimeout(400)
    const y=await p.locator('#s41').evaluate(e=>e.getBoundingClientRect().top)
    const header=await p.locator('#mg-head').evaluate(e=>e.getBoundingClientRect().bottom)
    console.log(width,lang,'article',Math.round(y),'header',Math.round(header),errors)
    await snap('-paper')
    assert.ok(y>=header-1&&y<height-90)
    assert.deepEqual(errors,[])
   }
  }finally{await b.close()}
 }
}
run().finally(()=>server?.kill())
