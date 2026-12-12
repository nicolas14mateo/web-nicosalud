import {db} from '../../data'
import {z} from 'zod'
const input=z.object({person:z.string().trim().min(2).max(80),mobile:z.string().transform(v=>v.replace(/[ +()-]/g,'').replace(/^9(\d{8})$/,'569$1')).pipe(z.string().regex(/^569\d{8}$/)),mail:z.union([z.literal(''),z.email().max(150)]),agreed:z.literal('on'),website:z.literal('')})
export async function POST(req:Request){
 if(req.headers.get('origin')!==new URL(req.url).origin || !req.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded'))return new Response(null,{status:403})
 if(Number(req.headers.get('content-length')??Infinity)>4096)return new Response(null,{status:413})
 const result=input.safeParse(Object.fromEntries(new URLSearchParams(await req.text())))
 if(!result.success)return new Response(null,{status:422})
 const {person,mobile,mail}=result.data
 const {error}=await db().rpc('contact',{person,mobile,mail,agreed:true})
 return new Response(null,{status:error?503:204})
}
