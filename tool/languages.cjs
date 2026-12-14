const { chromium } = require('playwright')
const { spawn } = require('node:child_process')
const assert = require('node:assert/strict')
const target = process.argv[2]
const server = target.startsWith('https:') ? null : spawn(process.env.COLONY_PYTHON, ['tool/private_preview.py',target,'--test'])
const prefix={en:'/',ru:'/ru/',zh:'/zh/'}
async function run(){
 const login = server ? await new Promise(resolve=>server.stdout.once('data',d=>resolve(d.toString().trim()))) : target
 const base = new URL(login).origin
 const b=await chromium.launch()
 try {
 for(const width of (server?[390,1440]:[390])){
 const p=await b.newPage({viewport:{width,height:900},reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(server && ['/colony/status','/colony/board'].includes(new URL(r.url()).pathname))return;if(r.url().startsWith(base)&&r.status()>=400)errors.push([r.status(),new URL(r.url()).pathname])})
 p.setDefaultTimeout(server?25000:180000)
 const check=async(lang,selector)=>{
  await p.locator(selector).first().waitFor().catch(async e=>{console.error(p.url(),errors,await p.locator('.languages,.locale-switch').count(),await p.locator('header').first().innerText());throw e})
  assert.equal(await p.locator('html').getAttribute('lang'),lang)
  const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
  if(overflow>1)errors.push([p.url(),'overflow',overflow])
 }
 const change=async(lang,selector,hash)=>{
  await p.locator('a[hreflang="'+lang+'"]').first().click()
  await check(lang,selector)
  assert.equal(new URL(p.url()).hash,hash)
 }
 await p.goto(login,{waitUntil:'domcontentloaded'})
 await check('en','#play')
 assert.ok(await p.locator('meta[name=description]').getAttribute('content'))
 assert.equal(await p.locator('link[rel=ard]').getAttribute('href'),'/.well-known/ard.json')
 const ard=await p.request.get(base+'/.well-known/ard.json')
 assert.equal((await ard.json()).specVersion,'1.0')
 await p.waitForLoadState('load')
 const paths=await p.evaluate(()=>performance.getEntriesByType('resource').map(e=>new URL(e.name).pathname))
 for(const path of ['/flutter_bootstrap.js','/atlas.png','/atlas.webp','/crew.webp']){
  assert.ok(!paths.includes(path),'Unexpected initial download '+path)
 }
 for(const path of ['/thought-loop.webp','/atlas-thumb.webp','/crew-thumb.webp'])assert.ok(paths.includes(path),path)
 for(const lang of ['ru','zh','en']){
  await change(lang,'#play','#thought')
  console.log(width,lang,await p.locator('#intro').innerText())
  if(server)await p.screenshot({path:'build/screens/'+width+'-'+lang+'.png'})
  for(let i=0;i<6;i++){
   assert.equal(new URL(p.url()).pathname,prefix[lang])
   if(i===2 && server){
    await p.reload()
    await check(lang,'#play')
    assert.equal(new URL(p.url()).hash,'#factory')
    assert.equal(await p.locator('.flutter-link').count(),0)
   }
   assert.equal(await p.locator('#more').count(),0)
   await p.locator('#play').click()
   await p.locator('#labtitle').waitFor()
   const result=p.locator(i===3?'.voice':'.readout')
   const before=await result.innerText()
   await p.locator(['.run','.run','.run','#lab [aria-pressed=false]','.steps button:nth-child(2)','#lab [aria-pressed=false]'][i]).first().click()
   assert.notEqual(await result.innerText(),before)
   await p.locator('#leave').click()
   await p.locator('.pick').nth((i+1)%6).click()
  }
 }
 await p.locator('.pick').nth(1).click()
 await change('ru','#play','#colony')
 await change('en','#play','#colony')
 await p.locator('#source a').first().click()
 await p.locator('a[href="#nova"]').first().click()
 await change('ru','#nova','#nova')
 assert.equal(await p.locator('#nova a[href*="?demo"]').count(),1)
 await p.locator('#next').click()
 await change('zh','#test','#test')
 await p.locator('header a#mg-front').click()
 await check('zh','.hero-map')
 if(server)await p.screenshot({path:'build/screens/'+width+'-front.png'})
 await p.locator('.hero-map').click()
 await change('ru','#atlas','#atlas')
 await change('en','#atlas','#atlas')
 await p.goto(base+'/glass-mind.html#s37')
 await change('zh','#s37','#s37')
 await change('ru','#s37','#s37')
 for(const lang of Object.keys(prefix)){
  for(const name of ['maker','factory','gabi','society','status','arc-agi-3','thought','threshold','gallery']){
   if(!server&&!['gabi','maker','gallery'].includes(name))continue
   await p.goto(base+prefix[lang]+name+'.html',{waitUntil:server?'load':'domcontentloaded'})
   await check(lang,'.languages,.locale-switch')
  }
 }
 console.log(width,errors)
 assert.deepEqual(errors,[])
 await p.close()
 }
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server?.kill())
