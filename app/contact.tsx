'use client'
import {affiliation,dependents,income} from './profile'
import {useState,useRef,useEffect} from 'react'
type WidgetAPI={
 render:(el:HTMLElement,options:Record<string,unknown>)=>string
 remove:(id:string)=>void
}
let loading:Promise<WidgetAPI>|undefined
function loadTurnstile(){
 return loading??=new Promise<WidgetAPI>((resolve,reject)=>{
  const script=document.createElement('script')
  script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
  script.async=true
  script.onload=()=>{
   const api=(window as Window & {turnstile?:WidgetAPI}).turnstile
   if(api)resolve(api)
   else reject()
  }
  script.onerror=()=>reject()
  document.head.appendChild(script)
 })
}
export function Challenge({siteKey,action="cotizacion"}:{siteKey:string,action?:string}){
 const host=useRef<HTMLDivElement>(null)
 const [size,setSize]=useState<'compact'|'flexible'>()
 useEffect(()=>{
  const observer=new ResizeObserver(([entry])=>{
   const width=entry.contentRect.width
   if(!width||!host.current)return
   // Turnstile flexible exige al menos 300 px internos.
   host.current.style.zoom=width<300?String(width/300):''
   setSize('flexible')
  })
  if(host.current?.parentElement)observer.observe(host.current.parentElement)
  return ()=>observer.disconnect()
 },[])
 const [state,setState]=useState('Cargando…')
 useEffect(()=>{
  if(!size)return
  let active=true
  let cleanup:()=>void
  loadTurnstile().then(api=>{
  if(!active||!host.current)return
  setState('')
  const id=api.render(host.current,{
   sitekey:siteKey,action,appearance:'always',size,language:'es',
   callback:()=>setState(''),'expired-callback':()=>setState('Renovando verificación…'),'error-callback':()=>setState('Error'),
   'refresh-expired':'auto'
  })
  cleanup=()=>api.remove(id)
  }).catch(()=>{if(active)setState('Error')})
  return ()=>{active=false;cleanup?.()}
 },[siteKey,size,action])
 return <>
  <div className="security">{state&&<span aria-live="polite">Cloudflare Turnstile · {state}</span>}<div ref={host}/></div>
  {state==="Error"&&<span role="alert">No se pudo cargar la verificación. Recarga la página o usa WhatsApp.</span>}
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
 </fieldset>
 <fieldset disabled={!second} hidden={!second}>
 <label>Nombre <span aria-hidden="true" className="requiredMark">*</span><input name="person" autoComplete="name" minLength={2} maxLength={80} required/></label>
 <label>WhatsApp <span aria-hidden="true" className="requiredMark">*</span><input name="mobile" type="tel" autoComplete="tel" placeholder="+56 9 1234 5678" pattern="([+]?56 *)?9( *[0-9]){8}" required/></label>
 <label>Correo <span aria-hidden="true" className="requiredMark">*</span><input name="mail" type="email" autoComplete="email" maxLength={150} required/></label>
 <label><input type="checkbox" name="agreed" required/> Autorizo a Nicolás a usar mi perfil, rango de renta y datos de contacto para orientarme y contactarme sobre esta cotización. <a href="/privacidad">Privacidad</a></label>
 </fieldset>
 {siteKey&&<Challenge key={attempt} siteKey={siteKey}/>}
 {!second?<><button className="button">Continuar mi cotización →</button>
 <span className="hint">Cotizar no te obliga a contratar.</span></>:<>
 <button className="button" disabled={status==='Enviando…'}>{cta}</button>
 <button type="button" className="back" disabled={status==='Enviando…'} onClick={()=>{showContact(false);set('')}}>← Editar perfil</button>
 </>}<output aria-live="polite">{status}</output></form>
}
