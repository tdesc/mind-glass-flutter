const {webkit,chromium}=require('playwright')
const {spawn}=require('node:child_process')
const assert=require('node:assert/strict')
const target=process.argv[2]
const server=target.startsWith('https:')?null:spawn(process.env.COLONY_PYTHON,['tool/private_preview.py',target,'--test'])
async function run(){
 const login=server?await new Promise(r=>server.stdout.once('data',d=>r(d.toString().trim()))):target
 for(const browser of [webkit,chromium]){
  const b=await browser.launch()
  try{
   const p=await b.newPage({viewport:{width:393,height:687},isMobile:true,hasTouch:true})
   await p.goto(login)
   await p.goto(new URL('/#colony',login).href)
   await p.locator('#app-stage[data-ready] #play').waitFor()
   for(const [index,height] of [[2,687],[0,687],[0,756],[1,670],[2,731],[3,634],[4,700],[5,687]]){
    await p.setViewportSize({width:393,height})
    await p.locator('.pick').nth(index).tap()
    await p.locator('.pick[aria-pressed=true]').and(p.locator('.pick').nth(index)).waitFor()
    await p.waitForTimeout(600)
    const result=await p.locator('footer').evaluate(f=>{
     const root=f.getRootNode(),scene=root.querySelector('.surface')
     const bg=el=>getComputedStyle(el).backgroundColor
     return {gap:f.getBoundingClientRect().top-root.querySelector("#source").getBoundingClientRect().bottom,base:bg(document.body),scene:bg(scene),bottom:f.getBoundingClientRect().bottom,
       visible:[...f.children].every(c=>c.getBoundingClientRect().bottom<=innerHeight+1),
       host:root.host.clientHeight,view:innerHeight}
    })
    assert.equal(result.base,result.scene)
    if(index===0){console.log(browser.name(),height,result.gap);assert.ok(result.gap>=15.5)}
    assert.ok(result.visible && Math.abs(result.view-result.bottom)<=1 && Math.abs(result.host-result.bottom)<=1,JSON.stringify(result))
   }
   console.log(browser.name(),'8 scene and viewport transitions passed')
  }finally{await b.close()}
 }
}
run().finally(()=>server?.kill())
