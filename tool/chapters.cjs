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
      const shot=async label=>{
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth), label+' overflow')
        await page.screenshot({path:'build/screens/'+width+'-'+label+'.png'})
      }
      await page.getByRole('link',{name:/Frontiers/}).click({timeout:15000})
      for(const lang of ['en','ru']){
        assert.equal(await page.locator('html').getAttribute('lang'),lang)
        await page.evaluate(async()=>Promise.all([...document.images].map(img=>{img.loading='eager';return img.decode()})))
        assert.equal(await page.locator('img').count(),7)
        await shot('frontiers-'+lang)
        await page.locator('a[href="#atlas"]').first().click()
        await page.waitForURL('**#atlas')
        await page.locator('#atlas').scrollIntoViewIfNeeded()
        if(lang==='en')await page.getByText(/Русский/).click()
      }
      await page.locator('nav a[href$="colony.html"]').click()
      for(const id of ['colony','nova','test','decision']){
        await page.locator('#'+id).waitFor()
        await shot('slide-'+id)
        await page.keyboard.press('ArrowRight')
      }
      await page.goto(new URL('/index.html#maker',login).href)
      await page.getByRole('link',{name:'My research'}).click()
      for(const text of ['Neocortex','NS-IR','World model','Self-awareness'])await page.locator('h2').filter({hasText:text}).waitFor()
      await shot('research')
      console.log(width,'Frontiers EN/RU, 7 images, 4 slides, research passed')
      await ctx.close()
    }
  } finally {await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill())
