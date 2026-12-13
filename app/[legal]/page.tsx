import {home} from '../data'
import {notFound} from 'next/navigation'
const pages={
 terminos:{title:'Términos y condiciones',items:[
 ['Objeto del sitio','Nico Salud ofrece orientación sobre planes de Isapre en Chile. Nicolás atiende las solicitudes. La información es general y no constituye consejo médico ni una oferta contractual.'],
 ['Cotización y contratación','Solicitar contacto no modifica tu afiliación ni formaliza un contrato. Antes de contratar, verifica con la Isapre los precios vigentes, aranceles, redes, exclusiones, requisitos y fechas. Los ejemplos no garantizan ahorro ni aceptación.'],
 ['Uso responsable','Entrega datos propios y correctos. No ingreses datos de terceros, información clínica ni documentos de identidad. No uses el formulario para urgencias ni envíos automatizados.'],
 ['Marcas y enlaces','Las marcas pertenecen a sus titulares y se presentan para identificar entidades. Los enlaces externos se rigen por sus propias condiciones.'],
 ['Derechos','Estas condiciones se rigen por la legislación chilena y respetan los derechos irrenunciables de los consumidores. Puedes solicitar aclaraciones o presentar reclamos por correo.']]},
 privacidad:{title:'Política de privacidad',items:[
 ['Responsable y finalidad','Nicolás Delgado (Nico Salud) usa tu afiliación, edad, cantidad de cargas, rango de renta imponible mensual, nombre, teléfono y correo electrónico para evaluar alternativas de planes y responder tu solicitud y dar seguimiento a la cotización con tu autorización. No necesitamos antecedentes médicos.'],
 ['Información almacenada','Se registra también la fecha, constancia del consentimiento, estado de atención y notas comerciales. El consentimiento de contacto no autoriza campañas publicitarias.'],
 ['Proveedores','Cuando está activo, Cloudflare Turnstile procesa señales técnicas del navegador para prevenir envíos automatizados. Resend envía avisos internos sin los datos de tu solicitud. Si das permiso por separado, Meta o LinkedIn pueden recibir información de la visita, como la dirección IP y datos del navegador, para medir campañas. Vercel aloja el sitio y Supabase proporciona almacenamiento y autenticación. Pueden procesar información fuera de Chile. Los proveedores pueden tratar datos técnicos como la dirección IP para operar y proteger el servicio. WhatsApp recibe información cuando decides usar su enlace.'],
 ['Conservación y derechos','Los datos deberían conservarse únicamente mientras sean necesarios para la consulta o para cumplir obligaciones legales. Puedes solicitar acceso, rectificación, eliminación, oposición o retiro de tu consentimiento escribiendo al correo de contacto. Podremos pedirte verificar tu identidad antes de responder.']]},
 cookies:{title:'Política de cookies',items:[
 ['Navegación pública','Si aceptas la medición de campañas, los píxeles habilitados de Meta o LinkedIn pueden registrar visitas y usar cookies de terceros. Guardamos tu elección en el navegador. La infraestructura puede usar mecanismos técnicos de seguridad.'],
 ['Sesión de administración','Al iniciar sesión, la cookie ns_session mantiene tu acceso al panel durante la vigencia de la sesión. Se elimina al cerrar sesión. Bloquearla impide utilizar el panel.'],
 ['Tus preferencias','Cuando hay medición disponible, puedes aceptar o retirar el permiso para futuras visitas en Preferencias de privacidad al pie de la portada. Puedes eliminar o bloquear cookies desde la configuración de privacidad del navegador. Los sitios externos que visites aplican sus propias políticas.']]}
}
type Props={params:Promise<{legal:string}>}
async function getPage({params}:Props){
 const {legal}=await params
 if(!Object.hasOwn(pages,legal))notFound()
 return pages[legal as keyof typeof pages]
}
export async function generateMetadata(props:Props){return {title:(await getPage(props)).title+' | Nico Salud'}}
export default async function Legal(props:Props){
 const page=await getPage(props),c=await home()
 return <main className="legal"><a href="/">← Nico Salud</a><h1>{page.title}</h1><small>Actualización · 12 de diciembre de 2026</small>
 {page.items.map(([title,body])=><article key={title}><h2>{title}</h2><p>{body}</p></article>)}
 <h2>Contacto</h2><a target="_blank" rel="noopener noreferrer" href={'mailto:'+c.email}>{c.email}</a>
 <p><a target="_blank" rel="noopener noreferrer" href="/terminos">Términos</a> · <a target="_blank" rel="noopener noreferrer" href="/privacidad">Privacidad</a> · <a target="_blank" rel="noopener noreferrer" href="/cookies">Cookies</a></p></main>
}
