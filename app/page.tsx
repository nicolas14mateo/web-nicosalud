import Image from 'next/image'
import {ArrowUpRight, HeartPulse, Wallet, Hospital, Users, ClipboardCheck, MapPin, MessagesSquare, MessageCircle} from 'lucide-react'
import {home} from './data'
import Contact from './contact'

export const dynamic='force-dynamic'
export async function generateMetadata(){
 const c=await home()
 return {title:c.seo,description:c.description}
}
const logos:Record<string,string>={'Colmena':'colmena.png','Banmédica':'ban.png','Vida Tres':'vida.png','Cruz Blanca':'cruz.svg','Nueva Masvida':'mas.png','Consalud':'consalud.png','Esencial':'esencial.png'}
const benefits=[
 [Wallet,'Tu presupuesto','Revisa la cotización legal, el precio del plan y los cargos adicionales para estimar el total mensual.'],
 [Hospital,'Tus clínicas','Compara la cobertura en tus centros habituales y qué cambia si te atiendes fuera de la red preferente.'],
 [Users,'Tu familia','Evalúa cómo cambia el precio al incorporar cargas y qué alternativas tienen para atenderse cerca de casa.'],
 [ClipboardCheck,'Tus copagos','Mira los topes por prestación y por año. Un porcentaje alto puede cubrir menos de lo que imaginas.'],
 [MapPin,'Tu rutina','Considera dónde vives y trabajas, los traslados y qué urgencias tienes cerca.'],
 [MessagesSquare,'Tu situación previsional','Si vienes de Fonasa o ya tienes Isapre, revisa los requisitos, las fechas y la continuidad de tu cobertura.']
] as const
const questions=[
 ['¿Qué necesito para empezar?', 'Indica tu afiliación, edad, cargas y rango de renta. Luego completa tu nombre y teléfono. Puedes tener a mano un presupuesto aproximado y los nombres de las clínicas que prefieres. Evita compartir diagnósticos o documentos médicos.'],
 ['¿Qué significa un tope de cobertura?', 'Es el límite de lo que bonifica el plan. Si una consulta cuesta $50.000, el 80 % equivale a $40.000. Con un tope de $30.000, pagarías $20.000. Es un ejemplo ilustrativo, sujeto al arancel y las condiciones de cada plan.'],
 ['¿Qué diferencia hay entre red preferente y libre elección?', 'La red preferente ofrece condiciones específicas en determinados prestadores. En libre elección puedes atenderte con otros prestadores según el contrato. Compara los topes de ambas modalidades.'],
 ['¿Puedo consultar si estoy en Fonasa?', 'Sí. Podemos revisar tus alternativas y los pasos de afiliación. Antes de hacer cambios, confirma la aceptación y la fecha de inicio de la nueva cobertura.'],
 ['¿Puedo evaluar un plan para mi familia?', 'Sí. Podemos comparar el precio total y las redes para el grupo familiar. La Isapre confirma los requisitos para incorporar a cada beneficiario.'],
 ['¿La solicitud cambia mi plan actual?', 'No. El formulario solicita contacto con Nicolás. La afiliación o modificación de un contrato requiere un trámite separado con la Isapre.']
]
export default async function Page(){
 const c=await home()
 const wa='https://wa.me/'+c.phone
 return <>
 <header><a target="_blank" rel="noopener noreferrer" href="/" className="brand"><HeartPulse/>Nico Salud</a><nav><a href="#isapres">Isapres</a><a href="#comparar">Qué comparar</a><a href="#proceso">Cómo funciona</a><a href="#preguntas">Preguntas</a></nav><a className="button" href="#asesoria">Cotizar <ArrowUpRight/></a></header><div className="mobileNav"><a href="#isapres">Isapres</a><a href="#comparar">Comparar</a><a href="#proceso">Proceso</a><a href="#preguntas">Preguntas</a></div>
 <main>
 <section className="hero split"><article><small>ASESORÍA DE ISAPRES EN CHILE</small><h1>{c.title}</h1><p>{c.description}</p>
 <Image src="/familia.jpg" alt="Familia al aire libre" width={1100} height={733} priority unoptimized/></article><aside id="asesoria"><h2>Solicita asesoría</h2><p>Deja tus datos para que Nicolás te contacte.</p><Contact cta={c.cta}/></aside></section>
 <section id="isapres"><h2>Te ayudo con tu Isapre</h2><div className="carousel"><div className="track">{[0,1].map(n=><div key={n} className="logos" aria-hidden={n===1}>{c.brands.split(',').map(x=>x.trim()).filter(Boolean).map((name,i)=>Object.hasOwn(logos,name)?<img key={i} alt={'Isapre '+name} src={'/'+logos[name]}/>:<span key={i}>{name}</span>)}</div>)}</div></div><label className="pause"><input type="checkbox"/> Pausar carrusel</label>
 <p>Marcas de referencia del <a target="_blank" rel="noopener noreferrer" href="https://www.superdesalud.gob.cl/registro/isapres/">registro de la Superintendencia de Salud</a>. Su presencia no implica representación comercial.</p></section>
 <section className="split review">
 <article><small>REVISA TU COBERTURA</small><h2>¿Tu plan se ajusta a tu vida de hoy?</h2>
 <p>Si cambiaste de trabajo o sumaste una carga, revisemos cómo afecta eso al costo mensual y a tus opciones de atención.</p>
 <a className="button" href="#cotizar">Revisar mi plan →</a></article>
 <ul><li>Tu plan subió de precio.</li><li>Prefieres una clínica más cerca de casa.</li><li>Necesitas cobertura para tu familia.</li><li>Estás en Fonasa y quieres comparar.</li></ul></section>
 <section id="comparar"><small>GUÍA DE COMPARACIÓN</small><h2>{c.benefits}</h2><div className="cards">{benefits.map(([Icon,title,body])=><article key={title}><Icon/><h3>{title}</h3><p>{body}</p></article>)}</div><a className="compare" href="#cotizar">Comparar opciones con Nicolás →</a></section>
 <section className="split urgency"><Image src="/consulta.jpg" width={900} height={600} alt="Consulta de salud" unoptimized/>
 <article><small>URGENCIAS Y COPAGOS</small><h2>¿Cuánto te costaría ir a urgencias?</h2>
 <p>Si tu plan incluye urgencia integral, revisemos en qué clínicas aplica el copago fijo, qué exámenes cubre y si hay diferencias entre adultos y niños.</p>
 <a className="button" href="#cotizar">Comparar mi cobertura →</a></article></section>
 <section id="proceso"><h2>{c.process}</h2><div className="cards">{[['Solicita una cotización','Déjame tus datos o escríbeme directamente por WhatsApp.'],['Conversemos','Revisemos tu presupuesto, tus prestadores y las personas que quieres incluir.'],['Compara y decide','Contrasta los costos y las condiciones por escrito antes de elegir.']].map(([t,b],i)=><article key={t}><b>0{i+1}</b><h3>{t}</h3><p>{b}</p></article>)}</div></section>
 <section className="split advisor"><Image src="/Nico.png" alt="Nicolás Andres Delgado Martinez, asesor de Isapres" width={1167} height={1348} unoptimized/><article><small>ATENCIÓN PERSONALIZADA</small><h2>{c.about}</h2><p>{c.bio}</p><strong>Nicolás Andres Delgado Martinez</strong><a href={wa}><MessageCircle/>Conversar por WhatsApp</a></article></section>
 <section id="preguntas"><h2>{c.faq}</h2>{questions.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>
 <section className="split closing" id="cotizar"><article><small>COTIZA TU PLAN DE ISAPRE</small><h2>{c.final}</h2><p>Completa el formulario o elige un motivo para comenzar por WhatsApp.</p>{['Cotizar mi primer plan','Revisar mi plan actual','Cambiar de Isapre'].map(t=><a key={t} href={wa+'?text='+encodeURIComponent('Hola Nicolás, me interesa lo siguiente: '+t+'.')}>{t}<ArrowUpRight/></a>)}</article>
 <aside><h2>Solicita contacto</h2><Contact cta={c.cta}/></aside></section>
 </main>
 <footer><strong>Nico Salud · Nicolás Andres Delgado Martinez</strong><a href={'mailto:'+c.email}>{c.email}</a> · <a href={wa}>WhatsApp +{c.phone}</a><p><a target="_blank" rel="noopener noreferrer" href="/terminos">Términos y condiciones</a> · <a target="_blank" rel="noopener noreferrer" href="/privacidad">Privacidad</a> · <a target="_blank" rel="noopener noreferrer" href="/cookies">Cookies</a></p>© {new Date().getFullYear()} Nico Salud. Todos los derechos reservados. <a target="_blank" rel="noopener noreferrer" href="https://renediaz.cl/">Desarrollada por Rene Diaz</a></footer>
 <a className="floating" href={wa} aria-label="Abrir WhatsApp"><MessageCircle/></a></>
}
