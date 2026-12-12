import {HeartPulse, ArrowUpRight,MessagesSquare,Hospital,Wallet,ClipboardCheck} from 'lucide-react'
import Contact from './contact'
import {home} from './data'
export const dynamic='force-dynamic'
export async function generateMetadata(){const c=await home();return {title:c.seo,description:c.description}}
const steps=[
 [Wallet,'Precio mensual','Compara el valor total del plan, incluyendo el GES y las cargas que necesitas incorporar.'],
 [Hospital,'Clínicas y centros','Identifica dónde te atiendes y revisa si esos centros tienen cobertura preferente.'],
 [ClipboardCheck,'Copagos y topes','Calcula cuánto pagarías en una consulta o urgencia después de aplicar los límites del plan.']
] as const
export default async function Page(){
const c=await home()
const contact={name:'Nicolás Andres Delgado Martinez',email:c.email,wa:'https://wa.me/'+c.phone}
return <>
<header><strong><HeartPulse/> Nico Salud</strong><a href="#comparar">Cómo comparar</a><a className="button" href="#cotizar">Cotizar <ArrowUpRight/></a></header>
<main><section><article><small>ASESORÍA DE ISAPRES EN CHILE</small>
<h1>{c.title}</h1>
<p>{c.description}</p>
<a className="button" href="#cotizar">Quiero comparar planes <ArrowUpRight/></a>
<h3><MessagesSquare/> ¿Prefieres WhatsApp?</h3>
{['Cotizar mi primer plan','Revisar mi plan actual','Cambiar de Isapre'].map(t=><a key={t} href={contact.wa+'?text='+encodeURIComponent('Hola Nicolás, me interesa lo siguiente: '+t+'.')}>{t}<ArrowUpRight/></a>)}
<p>Evita enviar datos médicos o documentos personales.</p></article>
<aside id="cotizar"><h2>Te contacto para cotizar</h2><Contact cta={c.cta}/></aside></section>
<h3>Isapres del mercado chileno</h3><p>{c.brands}. Su inclusión es informativa y no implica representación comercial.</p>
<div id="comparar"><h2>¿Qué conviene comparar?</h2><div className="grid">{steps.map(([Icon,title,body])=><article key={title}><Icon/><h3>{title}</h3><p>{body}</p></article>)}</div></div></main>
<footer id="privacidad"><h3>Privacidad</h3>Responsable: {contact.name}. Tu nombre, teléfono y correo opcional se guardan en Supabase para responder tu consulta. Puedes retirar tu autorización, acceder, corregir o pedir la eliminación de tus datos escribiendo a <a href={'mailto:'+contact.email}>{contact.email}</a>. Al abrir WhatsApp se aplican las políticas de ese servicio.</footer></>}
