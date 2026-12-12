'use client'
import {affiliation,dependents,income} from './profile'
import Script from 'next/script'
import {useState,useRef,useEffect} from 'react'
type WidgetAPI={
 render:(el:HTMLElement,options:Record<string,unknown>)=>string
 remove:(id:string)=>void
}
function Challenge({siteKey}:{siteKey:string}){
 const host=useRef<HTMLDivElement>(null)
 const [ready,setReady]=useState(false)
 const [failed,setFailed]=useState(false)
 useEffect(()=>{
  if(!ready||!host.current)return
  const api=(window as Window & {turnstile?:WidgetAPI}).turnstile
  if(!api){setFailed(true);return}
  const id=api.render(host.current,{
   sitekey:siteKey,action:'cotizacion',size:'compact',language:'es',
   callback:()=>setFailed(false),'error-callback':()=>setFailed(true),
   'refresh-expired':'auto'
  })
  return ()=>api.remove(id)
 },[ready,siteKey])
 return <>
  <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={()=>setReady(true)} onError={()=>setFailed(true)}/>
  <div ref={host}/>
  {failed&&<span role="alert">No se pudo cargar la verificación. Recarga la página o usa WhatsApp.</span>}
 </>
}
export default function Contact({cta,siteKey}:{cta:string,siteKey?:string}){
 const [attempt,retry]=useState(0)
 const [second,showContact]=useState(false)
 const [status,set]=useState('')
 return <form onSubmit={async e=>{
 e.preventDefault()
 const form=e.currentTarget
 if(!second){
  set('')
  showContact(true)
  requestAnimationFrame(()=>form.querySelector<HTMLInputElement>('[name=person]')?.focus())
  return
 }
 const data=new FormData(form)
 if(siteKey&&!data.get('cf-turnstile-response')){set('Completa la verificación de seguridad antes de enviar.');return}
 set('Enviando…')
 try{
 const response=await fetch('/api/contacto',{method:'POST',body:new URLSearchParams(data as unknown as Record<string,string>)})
 if(!response.ok){set(response.status===403?'Repite la verificación de seguridad.':response.status===422?'Revisa tus datos.':'No se pudo enviar. Usa WhatsApp o vuelve a intentar.');return}
 form.reset()
 showContact(false)
 set('¡Gracias! Recibimos tu solicitud.')
 }catch{set('Verifica tu conexión e intenta nuevamente.')}finally{retry(n=>n+1)}
 }}>
 <b className="progress" aria-live="polite">Paso {second?2:1} de 2 · {second?'Contacto':'Tu perfil'}</b>
 <fieldset hidden={second}>
 <label>¿Dónde estás actualmente?
 <select name="affiliation" required><option value="">Selecciona una opción</option>{affiliation.map(v=><option key={v}>{v}</option>)}</select></label>
 <div className="pair">
 <label>Edad<input type="number" name="age" min="18" max="99" placeholder="Ej. 29" inputMode="numeric" required/></label>
 <label>Cargas<select name="dependents" required><option value="">Selecciona</option>{dependents.map(v=><option key={v}>{v}</option>)}</select></label>
 </div>
 <label>Renta imponible mensual aproximada
 <select name="income" required><option value="">Selecciona tu rango de renta</option>{income.map(v=><option key={v}>{v}</option>)}</select></label>
 <button className="button">Continuar mi cotización →</button>
 <span className="hint">Cotizar no te obliga a contratar.</span>
 </fieldset>
 <fieldset disabled={!second} hidden={!second}>
 <label>Nombre<input name="person" autoComplete="name" minLength={2} maxLength={80} required/></label>
 <label>WhatsApp<input name="mobile" type="tel" autoComplete="tel" placeholder="+56 9 1234 5678" pattern="([+]?56 *)?9( *[0-9]){8}" required/></label>
 <label>Correo opcional<input name="mail" type="email" autoComplete="email" maxLength={150}/></label>
 <input name="website" hidden autoComplete="off"/>
 <label><input type="checkbox" name="agreed" required/> Autorizo a Nicolás a usar mi perfil, rango de renta y datos de contacto para orientarme y contactarme sobre esta cotización. <a target="_blank" rel="noopener" href="/privacidad">Privacidad</a></label>
 {second&&siteKey&&<Challenge key={attempt} siteKey={siteKey}/>}
 <button className="button" disabled={status==='Enviando…'}>{cta}</button>
 <button type="button" className="back" disabled={status==='Enviando…'} onClick={()=>{showContact(false);set('')}}>← Editar perfil</button>
 </fieldset><output aria-live="polite">{status}</output></form>
}
