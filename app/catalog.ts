export const base =
  'https://tjwabwasapwbqaejjjqz.supabase.co/storage/v1/object/public/site-images/'
export const originals: Record<string, { src: string; alt: string }> = {
  Portada: { src: '/familia.jpg', alt: 'Familia al aire libre' },
  Urgencias: {
    src: '/urgencias.jpg',
    alt: 'Recepción de un centro hospitalario',
  },
  Asesor: { src: '/Nico.png', alt: 'Nicolás, asesor de Isapres' },
  Compartir: {
    src: '/nico-salud-og.png',
    alt: 'Nico Salud. Cotiza y compara planes de Isapre en Chile con Nicolás.',
  },
}
export const logos: Record<string, string> = {
  Colmena: 'colmena.png',
  Banmédica: 'ban.png',
  'Vida Tres': 'vida.png',
  'Cruz Blanca': 'cruz.svg',
  'Nueva Masvida': 'mas.png',
  Consalud: 'consalud.png',
  Esencial: 'esencial.png',
}
for (const [name, file] of Object.entries(logos))
  originals[name] = { src: '/' + file, alt: 'Isapre ' + name }
export const labels = {
  benefits: 'Beneficios',
  process: 'Proceso',
  about: 'Asesor',
  bio: 'Presentación del asesor',
  final: 'Cierre',
  faq: 'Título de preguntas',
  title: 'Título principal',
  description: 'Presentación',
  phone: 'WhatsApp (569 y ocho dígitos)',
  email: 'Correo',
  seo: 'Título en Google',
  searchText: 'Descripción en Google',
  socialTitle: 'Título al compartir',
  socialDescription: 'Descripción al compartir',
  brands: 'Isapres, separadas por coma',
  cta: 'Botón del formulario',
}
export const discovery = {
  searchText:
    'Compara precios, coberturas y copagos en tus clínicas preferidas. Solicita una cotización de Isapre con Nicolás para ti y tu familia en Chile.',
  socialTitle: '¿Qué plan de Isapre te conviene? | Nico Salud',
  socialDescription:
    'Revisa con Nicolás cuánto pagarías al mes y al atenderte en tus clínicas favoritas. Cotiza opciones para ti y tu familia.',
}
export type Content = Record<keyof typeof labels, string> & {
  meta: string
  linkedin: string
  pictures: typeof originals
}
