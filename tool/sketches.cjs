// node tool/sketches.cjs RELEASE OUTPUT
const fs=require('node:fs'),path=require('node:path')
const {webkit}=require('playwright')
const [root,out]=process.argv.slice(2)
fs.mkdirSync(out,{recursive:true})
const read=file=>fs.readFileSync(file,'utf8')
function preview(mode){
  document.addEventListener('click',e=>{
    const a=e.target.closest('a')
    if(!a)return
    e.preventDefault()
    parent.postMessage(a.hreflang?{lang:a.hreflang}:{map:true,research:a.href.includes('frontiers.html')},'*')
  })
  const bar=$('footer')
  if(!mode)return
  const add=fn=>{
    const b=document.createElement('button')
    b.onclick=fn
    b.style.cssText='font-size:15px;min-height:46px;font-weight:800;border-radius:26px;padding:0 12px'
    bar.append(b)
    return b
  }
  bar.replaceChildren()
  if(mode===1){
    const back=add(()=>show(current-1))
    const list=add(()=>{
      openPanel('mind.glass','01 — 06','')
      worlds.forEach((w,i)=>action(w[0],()=>{dialog.close();show(i)}))
    })
    const next=add(()=>show(current+1))
    list.style.cssText+=';background:var(--ink);color:var(--paper);min-width:106px'
    const original=renderScene
    renderScene=i=>{
      original(i)
      back.textContent=worlds[(current+5)%6][0]
      list.textContent='0'+(current+1)+' / 06'
      next.textContent=worlds[(current+1)%6][0]
    }
    show(3)
    return
  }
  const feed=document.createElement('div')
  feed.style.cssText='overflow-y:auto;position:relative;scroll-snap-type:y proximity'
  const main=$('main')
  main.after(feed)
  const cards=worlds.map((w,i)=>{
    renderScene(i)
    const card=main.cloneNode(true)
    card.style.cssText='--paper:'+w[4]+';--ink:'+w[5]+';--accent:'+w[6]+';background:var(--paper);color:var(--ink);padding:28px 5%;scroll-snap-align:start;overflow:visible;border-top:2px solid'
    card.querySelector('#source').remove()
    for(const id of ['#more','#play'])card.querySelector(id).onclick=()=>{renderScene(i);main.querySelector(id).click()}
    feed.append(card)
    return card
  })
  main.style.display='none'
  const jump=i=>feed.scrollTo({top:cards[(i+6)%6].offsetTop,behavior:'smooth'})
  const buttons=worlds.map((w,i)=>{
    const b=add(()=>jump(i))
    b.textContent='0'+(i+1)
    b.title=w[0]
    return b
  })
  feed.onscroll=()=>{
    const active=cards.filter(c=>c.offsetTop<=feed.scrollTop+feed.clientHeight*.46).length-1
    if(active!==current)renderScene(active)
    buttons.forEach((b,i)=>{
      b.style.background=i===active?'var(--ink)':'transparent'
      b.style.color=i===active?'var(--paper)':'var(--ink)'
      b.style.border='2px solid var(--ink)'
    })
  }
  show=jump
  feed.onscroll()
}
const images={},examples={},research={}
for(const lang of ['ru','en','zh']){
  const chapter=read(path.join(root,lang==='en'?'':lang,'frontiers.html'))
  const sample=chapter.match(/<section id="neocortex"[^]*?<\/script>/)[0]
  research[lang]='<!doctype html><html lang="'+lang+'"><meta charset="utf-8"><style>'+read(path.join(root,'fieldbook.css'))+'</style><body>'+sample.replace('href="colony.html#nova"', 'href="#" onclick="parent.postMessage({map:true}, &quot;*&quot;);return false"')
  const html=read(path.join(root,lang==='en'?'':lang,'index.html'))
    .split('// The release gallery is usable')[0]
    .replace(/<link[^>]*>/g,'')
    .replace("scope.querySelectorAll('text')","$('main').querySelectorAll('text')")
    .replaceAll('location.hash','demoHash')
    .replace("history.replaceState(null,'','#'+slugs[current])","demoHash='#'+slugs[current]")
    .replace('<script>','<script>var demoHash="#colony";</script><script>')
  for(const [,file] of html.matchAll(/url\(\/([\w.-]+\.webp)\)/g))
    images[file]='data:image/webp;base64,'+fs.readFileSync(path.join(root,file)).toString('base64')
  examples[lang]=[0,1,2].map(n=>html+'\n;('+preview+')('+n+')</script></body></html>')
}
async function generate(){
  const browser=await webkit.launch()
  try{
    const p=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'})
    p.setDefaultTimeout(5000)
    const errors=[]
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,120))})
    await p.route('https://preview.test/**',r=>{
      const file=path.join(root,new URL(r.request().url()).pathname)
      return fs.existsSync(file)?r.fulfill({path:file}):r.abort()
    })
    await p.setViewportSize({width:430,height:750})
    let board=read('design/mobile/compare.html')
    for(const chapter of ['thought','gabi']){
      await p.goto('https://preview.test/ru/'+chapter+'.html')
      await p.waitForTimeout(360)
      board=board.replace(chapter.toUpperCase()+'_IMAGE','data:image/png;base64,'+(await p.screenshot()).toString('base64'))
    }
    const file=path.resolve(out,'index.html')
    fs.writeFileSync(file,board.replace('EXAMPLES',()=>JSON.stringify(examples).replaceAll('<','\\u003c')+',images='+JSON.stringify(images)+',research='+JSON.stringify(research).replaceAll('<','\\u003c')))
    await p.setViewportSize({width:1440,height:1000})
    await p.goto(require('node:url').pathToFileURL(file).href)
    await p.waitForTimeout(700)
    for(const [id,name] of [['compare','options'],['map','sitemap'],['chapters','chapters'],['neo','research']])
      await p.locator('#'+id).screenshot({path:path.join(out,name+'.png')})
    const [,a,b,c,neo]=p.frames()
    await neo.locator('.neo-step').click()
    await neo.locator('.neo-room[data-lights="1"]').waitFor()
    await a.locator('.pick').nth(2).click()
    await b.locator('footer button').nth(1).click()
    await b.locator('#answers button').nth(2).click()
    await c.locator('footer button').nth(3).click()
    await c.waitForFunction(()=>current===3)
    if(errors.length||await a.evaluate(()=>current)!==2||await b.evaluate(()=>current)!==2)throw Error('Check previews')
    console.log('Three navigation previews passed')
  }finally{await browser.close()}
}
generate()
