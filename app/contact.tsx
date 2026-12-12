'use client'
import {affiliation,dependents,income} from './profile'
import {useState} from 'react'
export default function Contact({cta}:{cta:string}){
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
 set('Enviando…')
 try{
 const response=await fetch('/api/contacto',{method:'POST',body:new URLSearchParams(new FormData(form) as unknown as Record<string,string>)})
 if(!response.ok){set(response.status===422?'Revisa tus datos.':'No se pudo enviar. Usa WhatsApp o vuelve a intentar.');return}
 form.reset()
 showContact(false)
 set('¡Gracias! Recibimos tu solicitud.')
 }catch{set('Verifica tu conexión e intenta nuevamente.')}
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
 <button className="button" disabled={status==='Enviando…'}>{cta}</button>
 <button type="button" className="back" disabled={status==='Enviando…'} onClick={()=>{showContact(false);set('')}}>← Editar perfil</button>
 </fieldset><output aria-live="polite">{status}</output></form>
}
