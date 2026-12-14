const {webkit,chromium}=require('playwright')
const {spawn}=require('node:child_process'),fs=require('fs'),path=require('path')
const [dir,out,live]=process.argv.slice(2)
fs.mkdirSync(out,{recursive:true})
const server=live?null:spawn(process.env.COLONY_PYTHON,['tool/private_preview.py',dir,'--test'])
const routes=fs.readdirSync(dir,{recursive:true}).filter(x=>x.endsWith('.html')).sort()
async function run(){
 const login=live||await new Promise(r=>server.stdout.once('data',d=>r(d.toString().trim())))
 const results=[]
 for(const browser of live?[webkit]:[webkit,chromium]){
 const b=await browser.launch()
 try{
 const width=browser===webkit?393:1440
 const ctx=await b.newContext({viewport:{width,height:width===393?687:900},isMobile:width===393,hasTouch:true,reducedMotion:'reduce'})
 const start=await ctx.newPage()
 if(!live)await start.goto(login)
 await start.close()
 const queue=routes.slice()
 async function scan(){
 while(queue.length){
 const f=queue.shift()
 const p=await ctx.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(String(e.stack||e.name||e.message).slice(0,160)))
 p.setDefaultTimeout(11000)
 const name=path.basename(f,'.html'),gallery=['index','studio','gallery','flutter'].includes(name)
 const row={browser:browser.name(),width,f}
 results.push(row)
 const shot=async n=>{if(f.startsWith('ru/')||f.includes('maiden-ru'))await p.screenshot({path:out+'/'+width+'-'+n+'.png'})}
 try{
 const response=await p.goto(new URL('/'+f,login).href,{waitUntil:'domcontentloaded',timeout:33000})
 if(!response.ok())throw Error('HTTP '+response.status())
 if(gallery)await p.locator('#app-stage[data-ready] #play').waitFor({timeout:30000})
 else await p.waitForLoadState('load',{timeout:30000})
 await p.evaluate(()=>document.fonts.ready)
 await p.waitForTimeout(170)
 Object.assign(row,await p.evaluate(()=>{
 const el=document.querySelector('#mg-head'),tabs=[...document.querySelectorAll('#mg-tabs a')]
 const issues=[]
 if(document.documentElement.scrollWidth>innerWidth+1)issues.push('overflow '+document.documentElement.scrollWidth)
 if(el){
 for(const a of el.querySelectorAll('a')){
 const range=document.createRange()
 range.selectNodeContents(a)
 const r=range.getBoundingClientRect()
 if(r.left< -1||r.right>innerWidth+1||r.bottom>innerHeight+1)issues.push('text bounds '+a.innerText)
 }
 if(tabs.length!==6||!tabs.every(a=>a.getBoundingClientRect().right<=innerWidth+1&&a.getBoundingClientRect().bottom<=innerHeight+1))issues.push('tabs')
 for(const a of document.querySelectorAll('#mg-local a[href^="#"]'))if(!document.getElementById(a.hash.slice(1)))issues.push(a.hash)
 }
 return {title:document.title,issues,nav:!!el}
 }))
 if(!gallery&&!f.startsWith('assets/')&&!row.nav)row.issues.push('missing header')
 await shot(name)
 if(name==='thought'){
 if(await p.locator('#inside,#rabbit-hole,canvas').count())row.issues.push('workshop in article')
 await p.locator('#mg-local a[href="#method"]').click()
 await p.locator('#method a[href="glass-mind.html#s5"]').waitFor()
 }
 if(name==='workshop'){
 await p.locator('[data-enter-walk]').click()
 await p.waitForTimeout(220)
 await shot('walk')
 for(let i=0;i<6;i++){
 await p.locator('[data-gate-index="'+i+'"]').click()
 await p.locator('[data-backward-walk][data-step="'+i+'"]').waitFor({timeout:2400})
 const state=await p.evaluate(()=>[document.querySelector('#mg-head').getBoundingClientRect().top,document.querySelector('.gate-index').getBoundingClientRect().bottom,document.querySelector('#mg-tabs').getBoundingClientRect().top])
 if(Math.abs(state[0])>1||width===393&&state[1]>state[2]+2)row.issues.push('walk '+state)
 }
 await shot('last')
 await p.locator('#mg-local a[href="#inside"]').click()
 await p.waitForTimeout(200)
 await shot('board')
 row.boardBounds=await p.locator('.colony-board__intro :is(h2,p)').evaluateAll(els=>els.map(el=>{
 const range=document.createRange()
 range.selectNodeContents(el)
 const r=range.getBoundingClientRect()
 return [Math.floor(r.left),Math.ceil(r.right)]
 }))
 if(row.boardBounds.some(([x,r])=>x< -1||r>width+1))row.issues.push('board clip')
 await p.locator('[data-chalk]').nth(1).click()
 await p.locator('[data-chalk][aria-pressed=true]').nth(0).waitFor()
 const box=await p.locator('.blackboard-toolbar').boundingBox()
 row.toolbar=[Math.round(box.y),Math.round(box.y+box.height)]
 if(box.y<95||box.y+box.height>(width===393?608:900))row.issues.push('toolbar outside content '+row.toolbar)
 await p.locator('#mg-tabs a').nth(2).click()
 await p.locator('.pick:nth-child(3)[aria-pressed=true]').waitFor()
 row.walk=6
 }
 if(name==='frontiers'){
 for(const id of ['neocortex','atlas','papers']){
 await p.locator('#mg-local a[href="#'+id+'"]').click()
 await p.waitForTimeout(280)
 await shot(id)
 }
 await p.locator('#mg-tabs a').first().click()
 await p.locator('.pick[aria-pressed=true]').first().waitFor()
 row.frontiers=true
 }
 }catch(e){row.error=e.message.slice(0,220)}
 await p.close()
 row.errors=errors
 if(row.error||errors.length||row.issues?.length)console.log(JSON.stringify(row).slice(0,480))
 fs.writeFileSync(out+'/audit.json',JSON.stringify(results,null,2))
 }
 }
 await Promise.all(Array.from({length:3},scan))
 console.log(browser.name(),routes.length,'routes')
 }finally{await b.close()}
 }
 if(results.some(r=>r.error||r.errors.length||r.issues.length))process.exitCode=1
}
run().finally(()=>server?.kill())
