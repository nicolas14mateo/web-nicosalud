import {db} from '../../data'
import {z} from 'zod'
export async function POST(req:Request){
 const origin=process.env.SITE_ORIGIN
 if(!origin||origin!==req.headers.get('origin')||req.headers.get('content-type')!=='application/json'||Number(req.headers.get('content-length')??Infinity)>8192)return new Response(null,{status:403})
 const parsed=z.object({token:z.string().max(6000),value:z.string().max(150)}).safeParse(await req.json().catch(()=>null))
 if(!parsed.success)return new Response(null,{status:400})
 const {token,value}=parsed.data
 if(!token){
 if(z.email().safeParse(value).success&&value.toLowerCase()===process.env.ADMIN_EMAIL?.toLowerCase()){
 await db().auth.resetPasswordForEmail(value,{redirectTo:origin+'/admin'})
 }
 return new Response(null,{status:202})
 }
 if(value.length<14)return new Response(null,{status:400})
 const {data:{user}}=await db().auth.getUser(token)
 if(!user?.app_metadata.nico_role)return new Response(null,{status:403})
 const response=await fetch('https://tjwabwasapwbqaejjjqz.supabase.co/auth/v1/user',{method:'PUT',headers:{apikey:process.env.SUPABASE_PUBLISHABLE_KEY!,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({password:value})})
 return new Response(null,{status:response.ok?204:400})
}
