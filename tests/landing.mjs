import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH})
try{
 for(const width of [375,810,1440]){
 const page=await browser.newPage({viewport:{width,height:860}})
 const base=process.env.BASE_URL||'http://localhost:3200'
 if(process.env.MOCK_TURNSTILE){
  await page.route('https://challenges.cloudflare.com/**',route=>route.fulfill({
   contentType:'application/javascript',
   body:`window.turnstile={render(el,opts){
    el.innerHTML='<input type="hidden" name="cf-turnstile-response" value="simulated">'
    el.dataset.size=opts.size
    opts.callback('simulated')
    return 'test'
   },remove(){}}`
  }))
 }
 await page.goto(base)
 assert.equal(await page.locator('footer a[target="_blank"][href^="/"]').count(),0)
 assert.equal(await page.getByText(/Marcas de referencia/).count(),0)
 await page.waitForLoadState('networkidle')

 await page.locator('.advisor img').scrollIntoViewIfNeeded()
 await page.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode())))
 await page.route('**/api/contacto',route=>route.fulfill({status:204}))
 for(const form of await page.locator('form').all()){
  if(process.env.MOCK_TURNSTILE){
   await form.locator('[name="cf-turnstile-response"]').waitFor({state:'attached',timeout:5000})
   assert.equal(await form.getByText(/Verificación (pendiente|completada)/).count(),0)
   const host=form.locator('.security>div')
   const field=await form.locator('[name=affiliation]').boundingBox()
   assert(Math.abs((await host.boundingBox()).width-field.width)<1)
   assert.equal(await host.getAttribute('data-size'),'flexible')
  }
  await form.locator('[name=affiliation]').selectOption('Fonasa')
  await form.locator('[name=age]').fill('29')
  await form.locator('[name=dependents]').selectOption('2 cargas')
  await form.locator('[name=income]').selectOption({index:2})
  await form.getByText('Continuar mi cotización').click()
  await form.getByText('Editar perfil').click()
  assert.equal(await form.locator('[name=age]').inputValue(),'29')
  await form.getByText('Continuar mi cotización').click()
  await form.locator('[name=person]:focus').waitFor()
  await form.locator('[name=person]').fill('Prueba')
  await form.locator('[name=mobile]').fill('912345678')
  assert.equal(await form.locator('.requiredMark:visible').count(),3)
  assert.equal(await form.locator('[name=website]').count(),0)
  assert.equal(await form.locator('[name=mail]').evaluate(el=>el.validity.valueMissing),true)
  await form.locator('[name=mail]').fill('prueba@example.com')
  await form.locator('[name=agreed]').check()
  assert.deepEqual(await form.locator(':invalid').evaluateAll(nodes=>nodes.map(n=>n.name)),[])
  if(process.env.MOCK_TURNSTILE)await form.locator('[name="cf-turnstile-response"]').waitFor({state:'attached'})
  await form.locator('button.button:visible').click()
  await form.getByText(/Recibimos tu solicitud/).waitFor({timeout:6000}).catch(async err=>{console.log(await form.innerText(),await page.url());throw err})
 }
 assert(await page.locator('.advisor img').evaluate(i=>i.naturalWidth===1167&&i.naturalHeight===1348&&Math.abs(i.width/i.height-1167/1348)<0.01))
 console.log(width,await page.evaluate(()=>[document.documentElement.scrollWidth,Array.from(document.images,i=>i.naturalWidth)]))
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth && document.images.length===17 && Array.from(document.images).every(i=>i.naturalWidth)))
 assert(await page.evaluate(()=>Array.from(document.links).every(a=>a.matches('header .brand, form a[href="/privacidad"]')||a.protocol==='mailto:'||a.hash||a.closest('footer')&&a.pathname.startsWith('/')&&a.hostname===location.hostname||a.hostname==='wa.me'?!a.target:a.target==='_blank'&&a.relList.contains('noopener'))))
 const track=page.locator('.track')
 const x=(await track.boundingBox()).x
 await page.waitForTimeout(250)
 assert((await track.boundingBox()).x<x)
 assert.equal(await page.getByText('Pausar carrusel').count(),0)
 assert.equal(await page.locator('.urgency img').getAttribute('src'),'/urgencias.jpg')
 await page.locator('.carousel').hover()
 assert.equal(await track.evaluate(el=>getComputedStyle(el).animationPlayState),'paused')
 assert.equal(await page.locator('footer a[href="https://renediaz.cl/"]').innerText(),'Desarrollada por Rene Diaz')
 await page.locator('summary').first().click()
 assert(await page.locator('details p').first().isVisible())
 for(const slug of ['terminos','privacidad','cookies']){
 assert.equal((await page.goto(base+'/'+slug)).status(),200)
 assert.equal(await page.locator('a[href="/"]').getAttribute('target'),null)
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 await page.close()
 }
}finally{await browser.close()}
