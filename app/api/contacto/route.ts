import {notify} from './notify'
import {affiliation,dependents,income} from '../../profile'
import {db} from '../../data'
import {z} from 'zod'
const input=z.object({affiliation:z.enum(affiliation),age:z.string().regex(/^[0-9]{2}$/).transform(Number).pipe(z.number().min(18).max(99)),dependents:z.enum(dependents),income:z.enum(income),person:z.string().trim().min(2).max(80),mobile:z.string().transform(v=>v.replace(/[ +()-]/g,'').replace(/^9(\d{8})$/,'569$1')).pipe(z.string().regex(/^569\d{8}$/)),mail:z.email().max(150),agreed:z.literal('on'),website:z.literal('').optional()})
export async function POST(req:Request){
 if(req.headers.get('origin')!==new URL(req.url).origin || !req.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded'))return new Response(null,{status:403})
 if(Number(req.headers.get('content-length')??Infinity)>8192)return new Response(null,{status:413})
 const fields=new URLSearchParams(await req.text())
 const result=input.safeParse(Object.fromEntries(fields))
 if(!result.success)return new Response(null,{status:422})
 const secret=process.env.TURNSTILE_SECRET_KEY
 if(secret || process.env.TURNSTILE_SITE_KEY){
  if(!secret || !process.env.TURNSTILE_SITE_KEY)return new Response(null,{status:503})
  const token=fields.get('cf-turnstile-response')
  if(!token || token.length>2048)return new Response(null,{status:403})
  try{
   const response=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
    method:'POST',body:new URLSearchParams({secret,response:token}),
    cache:'no-store',signal:AbortSignal.timeout(8000)
   })
   if(!response.ok)return new Response(null,{status:503})
   const check=await response.json()
   if(check.success!==true||check.action!=='cotizacion'||check.hostname!==new URL(req.url).hostname)
    return new Response(null,{status:403})
  }catch{return new Response(null,{status:503})}
 }
 const {website,...profile}=result.data
 const {error}=await db().rpc('quote_request',{...profile,agreed:true})
 if(!error)await notify(profile.mobile)
 return new Response(null,{status:error?503:204})
}
