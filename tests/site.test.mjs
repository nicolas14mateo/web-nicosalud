import test from 'node:test'
import assert from 'node:assert/strict'
const origin=process.env.BASE_URL||'http://localhost:3100'
test('portada y contacto',async()=>{
 const response=await fetch(origin)
 assert.equal(response.status,200)
 const html=await response.text()
 assert.match(html,/id="cotizar"/)
 assert.match(html,/name="agreed"/)
 assert.match(html,/wa.me\//)
})
test('panel privado',async()=>{
 const html=await (await fetch(origin+'/admin')).text()
 assert.match(html,/Ingresar/)
 assert.doesNotMatch(html,/Notas comerciales/)
})
for(const [label,changes] of [['sin nombre',{person:''}],['sin teléfono',{mobile:''}],['sin correo',{mail:''}],['correo inválido',{mail:'invalido'}],['edad inválida',{age:'17'}],['renta inválida',{income:'x'}],['sin consentimiento',{agreed:''}],['teléfono inválido',{mobile:'1'}],['trampa antispam',{website:'spam'}]]){
 test(label,async()=>{
 const response=await fetch(origin+'/api/contacto',{method:'POST',headers:{origin},body:new URLSearchParams({age:'29',affiliation:'Fonasa',dependents:'Sin cargas',income:'$2.500.000 o más',person:'Prueba',mobile:'56900000000',mail:'prueba@example.com',agreed:'on',...changes})})
 assert.equal(response.status,422)
 })
}
test('rechaza origen ajeno',async()=>{
 const response=await fetch(origin+'/api/contacto',{method:'POST',headers:{origin:'https://example.org'},body:new URLSearchParams()})
 assert.equal(response.status,403)
})
