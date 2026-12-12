'use client'
import {useState} from 'react'
export default function Contact({cta}:{cta:string}){
 const [status,set]=useState('')
 return <form onSubmit={async e=>{
 e.preventDefault()
 const form=e.currentTarget
 set('Enviando…')
 try{
 const response=await fetch('/api/contacto',{method:'POST',body:new URLSearchParams(new FormData(form) as unknown as Record<string,string>)})
 if(!response.ok){set(response.status===422?'Revisa tus datos.':'No se pudo enviar. Usa WhatsApp o vuelve a intentar.');return}
 form.reset()
 set('¡Gracias! Recibimos tu solicitud.')
 }catch{set('Verifica tu conexión e intenta nuevamente.')}
 }}>
 <label>Nombre<input name="person" autoComplete="name" minLength={2} maxLength={80} required/></label>
 <label>WhatsApp<input name="mobile" type="tel" autoComplete="tel" placeholder="+56 9 1234 5678" pattern="([+]?56 *)?9( *[0-9]){8}" required/></label>
 <label>Correo opcional<input name="mail" type="email" autoComplete="email" maxLength={150}/></label>
 <input name="website" hidden autoComplete="off"/>
 <label><input type="checkbox" name="agreed" required/> Autorizo a Nicolás a usar estos datos para contactarme por esta solicitud. <a target="_blank" rel="noopener" href="/privacidad">Privacidad</a></label>
 <button className="button" disabled={status==='Enviando…'}>{cta}</button><output aria-live="polite">{status}</output></form>
}
