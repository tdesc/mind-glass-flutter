// Run from the project root with a release directory or public origin.
const {webkit,chromium}=require('playwright')
const {spawn}=require('node:child_process')
const assert=require('node:assert/strict')
const target=process.argv[2]
const server=target.startsWith('http')?null:spawn(process.env.COLONY_PYTHON,['tool/private_preview.py',target,'--test'])
// Landmarks measured on the 960 × 720 paper. Check the rendered targets, not the CSS constants.
const centers=[[483,88],[686,130],[799,293],[770,468],[581,593],[369,578],[191,447],[198,251]]
async function verifyTarget(scope,i){
 const b=scope.locator('.glass-object').nth(i)
 await b.tap()
 const offset=await b.evaluate((el,[x,y])=>{
  const plate=el.closest('.glass-instrument__plate')
  const art=plate.querySelector('[data-puzzle-image]').getBoundingClientRect()
  const box=el.getBoundingClientRect()
  return {x:box.x+box.width/2-art.x-art.width*x/960,
          y:box.y+box.height/2-art.y-art.height*y/720,
          ring:getComputedStyle(el).boxShadow!=='none',
          ghost:getComputedStyle(el.querySelector('img')).display!=='none',
          pointer:getComputedStyle(plate.querySelector('.glass-instrument__pointer')).display!=='none'}
 },centers[i])
 assert.ok(Math.hypot(offset.x,offset.y)<1 && offset.ring && !offset.ghost && !offset.pointer,
           'phase '+i+' '+JSON.stringify(offset))
 assert.equal(await b.getAttribute('aria-pressed'),'true')
 assert.equal(await scope.locator('.glass-object[data-cycle-active=true]').count(),1)
}
async function run(){
 const login=server?await new Promise(r=>server.stdout.once('data',d=>r(d.toString().trim()))):target
 for(const engine of [webkit,chromium]){
  const browser=await engine.launch()
  try{
   const page=await browser.newPage({viewport:{width:430,height:750},hasTouch:true,isMobile:true})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.setDefaultTimeout(13000)
   await page.route(/\/(atlas|crew)\.webp$/,route=>route.abort())
   await page.goto(login)
   await page.goto(new URL('/ru/',login).href)
   await page.locator('#app-stage[data-ready] #mirror').waitFor()
   const mirror=page.locator('#mirror')
   await mirror.locator('[data-cycle-phase="1"]').waitFor()
   const reflections=new Set()
   for(let i=0;i<8;i++){
    await verifyTarget(mirror,i)
    reflections.add(await mirror.locator('[data-cycle-reflection-image]').getAttribute('src'))
   }
   assert.equal(reflections.size,8)
   for(const i of [1,3,4,5,2,0,2]){
    await page.locator('.pick').nth(i).tap()
    if(!i)continue
    const img=page.locator('#hero .portrait[data-index="'+i+'"] img')
    await img.waitFor()
    await img.evaluate(el=>el.decode())
    assert.ok(await img.evaluate(el=>el.naturalWidth>0&&el.checkVisibility({opacityProperty:true})))
   }
   await page.setViewportSize({width:1440,height:900})
   await page.locator('.pick').first().click()
   await mirror.locator('[data-puzzle-image]').waitFor()
   for(let i=0;i<8;i++)await verifyTarget(mirror,i)
   await page.setViewportSize({width:393,height:687})
   await page.emulateMedia({reducedMotion:'reduce'})
   await page.goto(new URL('/ru/workshop.html#greet',login).href)
   const workshop=page.locator('#greet')
   await workshop.locator('[data-board-mode=board]').waitFor()
   for(let i=0;i<8;i++)await verifyTarget(workshop,i)
   await workshop.locator('[data-cycle-details-trigger]').click()
   await workshop.locator('[data-cycle-details-close]').click()
   assert.ok(await workshop.locator('[data-cycle-details]').isHidden())
   assert.deepEqual(errors,[])
   console.log(engine.name(),'auto, eight distinct reflections, portrait fallback OK')
  }finally{await browser.close()}
 }
}
run().finally(()=>server?.kill())
