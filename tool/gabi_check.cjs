// Exercise replay metadata extraction with both raw and Snappy-encoded fixtures.
const {chromium,webkit}=require('playwright')
const {spawn}=require('node:child_process')
const assert=require('node:assert/strict')
const target=process.argv[2]
const server=target.startsWith('http')?null:spawn(process.env.COLONY_PYTHON,['tool/private_preview.py',target,'--test'])
const id='9047679789'
function fixture(compressed){
 const header=Buffer.alloc(16)
 header.write('PBDEMS2');header.writeUInt32LE(16,8)
 let n=Number(id),bytes=[]
 while(n>=128){bytes.push(128+(n%128));n=Math.floor(n/128)}
 bytes.push(n)
 let data=[34,bytes.length+3,34,bytes.length+1,8,...bytes]
 if(compressed)data=[data.length,(data.length-1)*4,...data]
 return Buffer.concat([header,Buffer.from([compressed?66:2,0,data.length,...data])])
}
async function run(){
 const login=server?await new Promise(r=>server.stdout.once('data',d=>r(d.toString().trim()))):target
 for(const browser of [webkit,chromium]){
  const b=await browser.launch()
  try{
   const p=await b.newPage({viewport:{width:390,height:670},isMobile:true,hasTouch:true})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('requestfailed',r=>console.log('failure',r.url().slice(0,42),r.failure()?.errorText))
   p.setDefaultTimeout(20000)
   if(server)await p.goto(login)
   await p.goto(new URL('/ru/gabi.html#review',login).href)
   assert.ok(await p.evaluate(()=>document.querySelector('.battle').clientWidth<=document.querySelector('#coach').clientWidth))
   assert.equal(await p.evaluate(()=>matchNumber('https://www.dotabuff.com/matches/12345')), '12345')
   assert.equal(await p.evaluate(()=>matchNumber('https://stratz.com/matches/12345/overview')), '12345')
   for(const buffer of [Buffer.from('bad'),fixture(false),fixture(true)]){
    await p.locator('#replay').setInputFiles({name:'sample.dem',mimeType:'application/octet-stream',buffer})
    await p.waitForFunction(()=>document.getElementById('status').textContent!=='')
    assert.equal(await p.locator('#match').inputValue(),buffer.length===3?'':id)
   }
   await p.locator('#match').fill('https://www.opendota.com/matches/'+id)
   await p.locator('#request button').click()
   await p.waitForFunction(()=>document.querySelector('#report select')||document.getElementById('status').textContent.includes('недоступна'))
   console.log(browser.name(),await p.locator('#status').textContent())
   assert.equal(await p.locator('#report option').count(),10)
   await p.locator('#report select').selectOption({index:2})
   assert.match(await p.locator('#report strong').textContent(),/K \/ D \/ A/)
   assert.deepEqual(errors,[])
  }finally{await b.close()}
 }
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server?.kill())
