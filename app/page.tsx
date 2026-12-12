import {HeartPulse, ArrowUpRight,MessagesSquare,Hospital,Wallet,ClipboardCheck} from 'lucide-react'
const contact={name:'Nicolás Andres Delgado Martinez',email:'hola@nicosalud.cl',wa:'https://wa.me/56922222166'}
const steps=[
 [Wallet,'Precio mensual','Compara el valor total del plan, incluyendo el GES y las cargas que necesitas incorporar.'],
 [Hospital,'Clínicas y centros','Identifica dónde te atiendes y revisa si esos centros tienen cobertura preferente.'],
 [ClipboardCheck,'Copagos y topes','Calcula cuánto pagarías en una consulta o urgencia después de aplicar los límites del plan.']
] as const
export default function Page(){return <>
<header><strong><HeartPulse/> Nico Salud</strong><a href="#comparar">Cómo comparar</a><a className="button" href="#cotizar">Cotizar <ArrowUpRight/></a></header>
<main><section><article><small>ASESORÍA DE ISAPRES EN CHILE</small>
<h1>Elige tu plan con <em>las cuentas claras.</em></h1>
<p>Te ayudo a comparar lo que pagarías cada mes y lo que saldría de tu bolsillo al atenderte en tus clínicas favoritas.</p>
<a className="button" href="#cotizar">Quiero comparar planes <ArrowUpRight/></a></article>
<aside id="cotizar"><MessagesSquare size={40}/><h2>Conversemos por WhatsApp</h2>
<p>Elige qué necesitas. Podrás revisar el mensaje antes de enviarlo a Nicolás.</p>
{['Cotizar mi primer plan','Revisar mi plan actual','Cambiar de Isapre'].map(t=><a key={t} href={contact.wa+'?text='+encodeURIComponent('Hola Nicolás, me interesa lo siguiente: '+t+'.')}>{t}<ArrowUpRight/></a>)}
<p>Evita enviar datos médicos o documentos personales.</p></aside></section>
<div id="comparar"><h2>¿Qué conviene comparar?</h2><div className="grid">{steps.map(([Icon,title,body])=><article key={title}><Icon/><h3>{title}</h3><p>{body}</p></article>)}</div></div></main>
<footer>{contact.name} · <a href={'mailto:'+contact.email}>{contact.email}</a></footer></>}
