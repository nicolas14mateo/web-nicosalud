import {HeartPulse,LockKeyhole} from 'lucide-react'
import {Challenge} from '../contact'
import './login.css'
import {cookies} from 'next/headers'
import {Recovery} from './recovery'
import {redirect} from 'next/navigation'
import {db,home,labels,schema} from '../data'
export const metadata={robots:{index:false,follow:false},title:'Administración'}
async function session(){
 const token=(await cookies()).get('ns_session')?.value
 if(!token)return null
 const client=db(token)
 const {data:{user}}=await client.auth.getUser(token)
 const role=user?.app_metadata.nico_role
 return ['owner','admin','sales','editor'].includes(role)?{client,role}:null
}
async function login(form:FormData){
 'use server'
 const token=form.get('cf-turnstile-response')
 const secret=process.env.TURNSTILE_SECRET_KEY
 const origin=process.env.SITE_ORIGIN
 if(!secret||!origin||typeof token!=='string'||!token||token.length>2048)redirect('/admin?error=verification&retry='+Date.now())
 const check=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
  method:'POST',body:new URLSearchParams({secret,response:token}),cache:'no-store',signal:AbortSignal.timeout(8000)
 }).then(res=>res.ok?res.json():null).catch(()=>null)
 if(check?.success!==true||check.action!=='admin_login'||check.hostname!==new URL(origin).hostname)
  redirect('/admin?error=verification&retry='+Date.now())
 const {data}=await db().auth.signInWithPassword({email:String(form.get('email')),password:String(form.get('password'))})
 if(!data.session||!data.user.app_metadata.nico_role)redirect('/admin?error=1&retry='+Date.now())
 ;(await cookies()).set('ns_session',data.session.access_token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/admin',maxAge:data.session.expires_in})
 redirect('/admin')
}
async function logout(){
 'use server'
 ;(await cookies()).delete({name:'ns_session',path:'/admin'})
 redirect('/admin')
}
async function save(form:FormData){
 'use server'
 const s=await session()
 if(!s)redirect('/admin')
 const parsed=schema.safeParse(Object.fromEntries(form))
 if(!parsed.success)redirect('/admin?error=1')
 const {error}=await s.client.from('editions').insert({content:parsed.data})
 redirect(error?'/admin?error=1':'/admin?ok=1')
}
async function update(form:FormData){
 'use server'
 const s=await session()
 if(!s)redirect('/admin')
 const {error}=await s.client.from('requests').update({status:form.get('status'),notes:form.get('notes')}).eq('id',form.get('id')).select('id').single()
 redirect(error?'/admin?error=1':'/admin?ok=1')
}
export default async function Admin({searchParams}:{searchParams:Promise<{error?:string,ok?:string,retry?:string}>}){
 const s=await session()
 const params=await searchParams
 const notice=params.error?'Operación fallida. Revisa los datos y permisos.':params.ok?'Cambios guardados.':''
 if(!s)return <main className="access">
  <section className="loginCard">
   <a className="brand" href="/"><HeartPulse size={34}/> Nico Salud</a>
   <div className="loginTag"><LockKeyhole size={16}/> Acceso privado</div>
   <h1>Administración</h1>
   <p>Ingresa para gestionar tus solicitudes y contenidos.</p>
   <form action={login}>
    <label>Correo electrónico<input name="email" type="email" autoComplete="username" placeholder="nombre@correo.cl" required/></label>
    <label>Contraseña<input name="password" type="password" autoComplete="current-password" required/></label>
    {process.env.TURNSTILE_SITE_KEY?<Challenge key={params.retry} siteKey={process.env.TURNSTILE_SITE_KEY} action="admin_login"/>:<p role="alert">Verificación no disponible.</p>}
    {params.error&&<span role="alert">{params.error==='verification'?'Repite la verificación de seguridad.':'Revisa tu correo y contraseña.'}</span>}
    <button type="submit">Ingresar</button>
   </form>
   <Recovery/>
  </section>
 </main>
 const c=await home()
 const keys=Object.keys(labels) as Array<keyof typeof labels>
 const leads=s.role==='editor'?null:await s.client.from('requests').select('*',{count:'exact'}).order('created_at',{ascending:false}).limit(100)
 const history=s.role==='sales'?null:await s.client.from('editions').select('*').order('id',{ascending:false}).limit(20)
 return <main className="panel"><form action={logout}><button>Salir</button></form><output>{notice}</output>
 {history&&<><h2>Portada</h2><form action={save}>{keys.map(k=><label key={k}>{labels[k]}<textarea required name={k} defaultValue={c[k]}/></label>)}<button>Publicar</button></form>
 <details><summary>Historial</summary>{history.data?.map(row=><form action={save} key={row.id}>{keys.map(k=><input key={k} type="hidden" name={k} value={row.content[k]}/>)}<button>Restaurar versión {row.id} · {row.created_at}</button></form>)}</details></>}
 {leads&&<><h2>Solicitudes ({leads.count})</h2>{leads.error?'No se pudo cargar la lista':leads.data?.map(row=><form key={row.id} action={update}><strong>{row.name}</strong>{new Date(row.created_at).toLocaleString('es-CL',{timeZone:'America/Santiago'})} · {row.phone} · {row.email}
 {row.affiliation&&<div>{row.affiliation} · {row.age} años · Cargas: {row.dependents}<br/>Renta imponible mensual aproximada: {row.income}</div>}
 <input type="hidden" name="id" value={row.id}/><label>Estado<select name="status" defaultValue={row.status}>{['Nueva','Contactada','Cotizada','Cerrada'].map(v=><option key={v}>{v}</option>)}</select></label><label>Notas comerciales sin datos de salud<textarea name="notes" maxLength={2000} defaultValue={row.notes}/></label><button>Guardar</button></form>)}</>}</main>
}
