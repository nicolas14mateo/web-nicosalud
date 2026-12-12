import { createClient } from '@supabase/supabase-js'
import {cache} from 'react'
import {z} from 'zod'
export function db(token?:string){
 return createClient('https://tjwabwasapwbqaejjjqz.supabase.co',process.env.SUPABASE_PUBLISHABLE_KEY!,{
 auth:{persistSession:false,autoRefreshToken:false},global:{headers:token?{Authorization:'Bearer '+token}:{},fetch:(url,options)=>fetch(url,{...options,cache:'no-store',signal:AbortSignal.timeout(8000)})}})
}
const line=z.string().trim().min(2).max(500)
export const schema=z.object({title:line,description:line,phone:z.string().regex(/^569\d{8}$/),email:z.email(),seo:line,brands:line,cta:line})
export const labels={title:'Título',description:'Presentación',phone:'WhatsApp (569 y ocho dígitos)',email:'Correo',seo:'Título SEO',brands:'Isapres, separadas por coma',cta:'Botón del formulario'}
export const defaults={title:'Elige tu plan con las cuentas claras.',description:'Te ayudo a comparar lo que pagarías cada mes y lo que saldría de tu bolsillo al atenderte en tus clínicas favoritas.',phone:'56922222166',email:'hola@nicosalud.cl',seo:'Compara planes de Isapre en Chile | Nico Salud',brands:'Colmena, Banmédica, Consalud, Cruz Blanca, Nueva Masvida, Vida Tres',cta:'Solicitar asesoría'}
export const home=cache(async()=>{
 if(!process.env.SUPABASE_PUBLISHABLE_KEY)return defaults
 const {data}=await db().from('homepage').select('content').maybeSingle()
 const parsed=schema.safeParse(data?.content)
 return parsed.success?parsed.data:defaults
})
