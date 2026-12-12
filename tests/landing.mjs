import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH})
try{
 for(const width of [375,810,1440]){
 const page=await browser.newPage({viewport:{width,height:860}})
 const base=process.env.BASE_URL||'http://localhost:3200'
 await page.goto(base)
 await page.waitForLoadState('networkidle')
 await page.fill('[name=mobile]','+56 9 1234 5678')
 assert(await page.locator('[name=mobile]').evaluate(el=>el.checkValidity()))
 console.log(width,await page.evaluate(()=>[document.documentElement.scrollWidth,Array.from(document.images,i=>i.naturalWidth)]))
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth && document.images.length===9 && Array.from(document.images).every(i=>i.naturalWidth)))
 await page.locator('summary').first().click()
 assert(await page.locator('details p').first().isVisible())
 for(const slug of ['terminos','privacidad','cookies']){
 assert.equal((await page.goto(base+'/'+slug)).status(),200)
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 await page.close()
 }
}finally{await browser.close()}
