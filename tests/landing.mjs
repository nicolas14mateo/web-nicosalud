import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH})
try{
 for(const width of [375,810,1440]){
 const page=await browser.newPage({viewport:{width,height:860}})
 const base=process.env.BASE_URL||'http://localhost:3200'
 await page.goto(base)
 await page.waitForLoadState('networkidle')
 await page.fill('.hero [name=mobile]','+56 9 1234 5678')
 assert(await page.locator('.hero [name=mobile]').evaluate(el=>el.checkValidity()))
 await page.locator('.advisor img').scrollIntoViewIfNeeded()
 await page.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode())))
 await page.route('**/api/contacto',route=>route.fulfill({status:204}))
 for(const form of await page.locator('form').all()){
  await form.locator('[name=person]').fill('Prueba')
  await form.locator('[name=mobile]').fill('912345678')
  await form.locator('[name=agreed]').check()
  await form.locator('button').click()
  await form.getByText(/Recibimos tu solicitud/).waitFor({timeout:3000})
 }
 assert(await page.locator('.advisor img').evaluate(i=>i.naturalWidth===1167&&i.naturalHeight===1348&&Math.abs(i.width/i.height-1167/1348)<0.01))
 console.log(width,await page.evaluate(()=>[document.documentElement.scrollWidth,Array.from(document.images,i=>i.naturalWidth)]))
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth && document.images.length===16 && Array.from(document.images).every(i=>i.naturalWidth)))
 assert(await page.evaluate(()=>Array.from(document.links).every(a=>a.target==='_blank'&&a.relList.contains('noopener'))))
 const track=page.locator('.track')
 const x=(await track.boundingBox()).x
 await page.waitForTimeout(250)
 assert((await track.boundingBox()).x<x)
 await page.check('.pause input')
 assert.equal(await track.evaluate(el=>getComputedStyle(el).animationPlayState),'paused')
 assert.equal(await page.locator('footer a[href="https://renediaz.cl/"]').innerText(),'Desarrollada por Rene Diaz')
 await page.locator('summary').first().click()
 assert(await page.locator('details p').first().isVisible())
 for(const slug of ['terminos','privacidad','cookies']){
 assert.equal((await page.goto(base+'/'+slug)).status(),200)
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 await page.close()
 }
}finally{await browser.close()}
