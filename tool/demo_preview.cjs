// node tool/demo_preview.cjs RELEASE OUTPUT
const fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const {spawn}=require('node:child_process')
const assert=require('node:assert/strict')
const {webkit,chromium}=require('playwright')
const [root,out]=process.argv.slice(2).map(p=>path.resolve(p))
fs.mkdirSync(out,{recursive:true})
const slugs=['thought','colony','factory','gabi','glass-mind','maker']
const file=name=>path.join(out,name)
const url=name=>pathToFileURL(file(name)).href
const save=(name,data)=>fs.writeFileSync(file(name),data)
const read=name=>fs.readFileSync(path.join(root,name),'utf8')
// File previews run the same early HTML interaction layer without a server.
for(const lang of ['en','ru','zh']){
 const page=read((lang==='en'?'':lang+'/')+'index.html')
 const rel=path.relative(out,root)+'/'
 let html=page.split('// The release gallery is usable')[0]+'</script></body></html>'
 html=html.replaceAll("new URL('/',document.baseURI).href+name",JSON.stringify(rel)+'+name')
 html=html.replace('const hero=',()=>read('shared/thought-mirror.v1.js').replaceAll('/assets/illustrations/',rel+'assets/illustrations/')+'\nconst hero=')
 html=html.replace(/<link[^>]*>/g,'').replace(/url\(\/(.*?)\)/g,(_,name)=>'url('+rel+name+')')
 html=html.replace(/href="\/(ru\/|zh\/)?"/g,(_,l)=>'href="'+(l?l.slice(0,-1):'en')+'.html?demo"')
 html=html.replaceAll('href="/','href="'+rel).replaceAll('"/ru/','"'+rel+'ru/').replaceAll('"/zh/','"'+rel+'zh/')
 html=html.replace(/"\/([\w-]+\.html)/g,'"'+rel+'$1')
 html=html.replace('if(new URLSearchParams(location.search).has("demo"))openLab()', 'if(!location.search.includes("overview"))openLab()')
 save(lang+'.html',html)
}
save('gabi.html',fs.readFileSync(file('ru.html'),'utf8').replace('\nroute()\n','\nif(!location.hash)history.replaceState(null,"","#gabi")\nroute()\n'))
const server=spawn(process.env.COLONY_PYTHON,['tool/private_preview.py',root,'--test'])
async function capture(){
 const login=await new Promise(r=>server.stdout.once('data',d=>r(d.toString().trim())))
 const browser=await webkit.launch()
 const errors=[]
 try{
  const p=await browser.newPage({viewport:{width:430,height:750},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(10000)
  await p.goto(login)
  await p.goto(new URL('/ru/?demo#gabi',login).href)
  await p.locator('#app-stage[data-ready] #lab').waitFor()
  const shots=[]
  for(const i of [3,0,1,2,4,5]){
   if(i!==3){
    await p.locator('.pick').nth(i).click()
    await p.locator('#play').click()
   }
   const lab=p.locator('#lab')
   const readout=lab.locator('.readout')
   const slider=lab.locator('input').first()
   if(i===3){
    await lab.locator('.run').click()
    await lab.locator('.clock b').filter({hasText:'05:44'}).waitFor()
    await lab.locator('.run').click()
    assert.match(await lab.locator('.voice').textContent(),/руна/)
    await lab.locator('.moment').first().click()
   }else if(i===0){
    await lab.locator('.run').click()
    assert.match(await readout.innerText(),/остаётесь/)
    await lab.locator('.run').click()
    assert.match(await readout.innerText(),/пешком/)
    await lab.locator('.run').click()
   }else if(i===1){
    await lab.locator('.run').click()
    assert.match(await readout.innerText(),/B — без дубля/)
   }else if(i===2){
    await lab.locator('.run').click()
    assert.match(await lab.locator('svg').textContent(),/Сборки\s+1/)
   }else if(i===4){
    await lab.locator('.steps button').nth(6).click()
   }else{
    await lab.locator('[aria-pressed=false]').click()
    assert.match(await readout.innerText(),/Первой/)
   }
   assert.ok(await p.locator('main').evaluate(el=>el.clientWidth>=el.scrollWidth-1))
   await p.locator('main').evaluate(el=>{
    el.getRootNode().activeElement?.blur()
    el.scrollTop=0
   })
   await p.waitForTimeout(140)
   const image=slugs[i]+'.png'
   await p.screenshot({path:file(image)})
   shots[i]='<a href="ru.html#'+slugs[i]+'"><img src="'+image+'" alt="'+slugs[i]+'"></a>'
   if(i===2){
    await lab.locator('[aria-pressed=false]').click()
    await lab.locator('.run').click()
    assert.match(await lab.locator('svg').textContent(),/Дубли\s+4/)
   }
   if(i===4){
    await lab.locator('.row:not(.steps) [aria-pressed=false]').click()
    await lab.locator('.run').click()
    assert.match(await readout.innerText(),/Обе гипотезы/)
   }
   if(i===5){
    await slider.press('End')
    assert.match(await readout.innerText(),/ни одной/)
   }
   await lab.locator('#leave').click()
  }
  save('index.html','<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>mind.glass · Шесть опытов</title><style>*{box-sizing:border-box}body{max-width:1390px;padding:24px;margin:auto;background:#fff9ed;color:#28184a;font:600 19px Arial}header{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;padding:0 6px 22px}strong{font:italic 1000 40px Arial;letter-spacing:-.08em}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(345px,100%),1fr));gap:24px}img{border:2px solid;display:block;width:100%;border-radius:26px}a{color:inherit;text-underline-offset:5px}a:hover img{box-shadow:4px 5px}</style><header><strong>mind.glass</strong><span>Выберите эксперимент</span><a href="ru.html?overview#thought">На главную</a></header><main>'+shots.join('')+'</main>')
  await p.setViewportSize({width:1390,height:950})
  await p.goto(url('index.html'))
  await p.screenshot({path:file('all.png'),fullPage:true})
  await p.locator('a[href="ru.html#gabi"]').click()
  await p.locator('#labtitle').waitFor()
  assert.match(await p.locator('#labtitle').innerText(),/матче/i)
  await p.screenshot({path:file('desktop.png')})
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
async function checkFiles(){
 const b=await chromium.launch()
 try{
  const p=await b.newPage({viewport:{width:375,height:635}})
  p.setDefaultTimeout(5000)
  await p.goto(url('gabi.html'))
  assert.match(await p.locator('#labtitle').textContent(),/матче/)
  for(const l of ['ru','zh','en']){
   for(const slug of slugs){
    await p.goto('about:blank')
    await p.goto(url(l+'.html')+'#'+slug)
    await p.locator('#lab svg,#lab .voice').waitFor()
    assert.ok(await p.locator('#lab').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
    assert.ok(await p.locator('footer').evaluate(f=>f.getBoundingClientRect().bottom<=innerHeight+1))
   }
  }
  console.log('Six interactive scenarios and 18 offline routes passed')
 }finally{await b.close()}
}
capture().then(checkFiles).catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill())
