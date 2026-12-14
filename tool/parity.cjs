const { chromium } = require('playwright')
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const assert = require('node:assert/strict')
const sections = require('../assets/sections.json')
const server = spawn(process.env.COLONY_PYTHON || 'python3', ['tool/private_preview.py','build/candidate','--test'])
server.stderr.pipe(process.stderr)
async function run() {
  const login = await new Promise(resolve=>server.stdout.once('data',d=>resolve(d.toString().trim())))
  const browser = await chromium.launch()
  try {
    for(const width of [390,1440]) {
      const ctx = await browser.newContext({viewport:{width,height:width===390?844:900},reducedMotion:'reduce',hasTouch:true})
      const page = await ctx.newPage(), ref = await ctx.newPage()
      page.setDefaultTimeout(5000)
      page.on('pageerror',e=>console.error(e.message))
      await page.goto(login)
      await page.locator('#hero').waitFor({timeout:15000})
      await ref.goto(new URL('/studio.html', login).href)
      await Promise.all([page,ref].map(p=>p.evaluate(()=>document.fonts.ready)))
      for(const [i,s] of sections.entries()) {
        for(const p of [ref,page]) {
          await p.locator('#count').filter({hasText:'0'+(i+1)+' / 06'}).waitFor()
          await p.mouse.move(1,1)
        }
        const [a,b]=await Promise.all([page,ref].map(p=>p.screenshot({path:'build/screens/'+width+'-'+s.id+(p===ref?'-ref':'')+'.png'})))
        const delta = a.equals(b) ? 0 : await ref.evaluate(async images => {
          const [a,b] = await Promise.all(images.map(async url => {
            const img = new Image()
            img.src = url
            await img.decode()
            const ctx = new OffscreenCanvas(img.width,img.height).getContext('2d')
            ctx.drawImage(img,0,0)
            return ctx.getImageData(0,0,img.width,img.height).data
          }))
          let max = 0
          for(let j=0;j<a.length;j++) max=Math.max(max,Math.abs(a[j]-b[j]))
          return max
        },[a,b].map(img=>'data:image/png;base64,'+img.toString('base64')))
        console.log(width,s.id,'max channel delta',delta)
        assert.ok(delta<=1)
        for(const p of [ref,page]) await p.keyboard.press('ArrowRight')
      }
      for(const [i,s] of sections.entries()) {
        await page.locator('.pick').nth(i).click()
        await page.locator('#more').click()
        await page.locator('dialog[open]').waitFor()
        await page.keyboard.press('Escape')
        await page.locator('#play').click()
        if(s.quiz) {
          await page.locator('#answers button').nth(s.quiz.answer).click()
          assert.match(await page.locator('#result').textContent(),/^Exactly/)
        } else if(s.steps.length) {
          for(const [j,step] of s.steps.entries()) {
            await page.locator('#steps button').nth(j).click()
            assert.equal(await page.locator('#heading').textContent(),step[0])
          }
        } else await page.locator('#sketch').waitFor()
        await page.keyboard.press('Escape')
      }
      console.log(width,'dialogs passed')
      await ctx.close()
    }
  } finally {await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill())
