'use client'
import {useState,useEffect} from 'react'
export function Recovery(){
 const [token,setToken]=useState('')
 const [message,setMessage]=useState('')
 useEffect(()=>{
 const params=new URLSearchParams(location.hash.slice(1))
 if(['recovery','signup','invite'].includes(params.get('type')||'')){
 setToken(params.get('access_token')||'')
 history.replaceState(null,'',location.pathname)
 }
 },[])
 return <details open={!!token||!!message}><summary>Activar cuenta o recuperar contraseña</summary>
 <form onSubmit={async e=>{
 e.preventDefault()
 const form=e.currentTarget
 const value=new FormData(form).get('value')
 try{
 const res=await fetch('/api/recovery',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,value})})
 if(!res.ok)throw Error()
 form.reset()
 setMessage(token?'Contraseña actualizada. Ingresa con tu correo.':'Si tu cuenta está habilitada, revisa tu correo.')
 setToken('')
 }catch{setMessage('No se pudo completar la operación. Solicita otro enlace o consulta al administrador.')}
 }}>
 <label>{token?'Nueva contraseña (mínimo 14 caracteres)':'Correo de administración'}<input key={token?"reset":"request"} required name="value" type={token?'password':'email'} minLength={token?14:5} autoComplete={token?'new-password':'email'}/></label>
 <button>{token?'Guardar contraseña':'Solicitar enlace'}</button>
 <output>{message}</output></form></details>
}
