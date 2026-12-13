import { discovery, originals, base } from './catalog'
import { createClient } from '@supabase/supabase-js'
import { cache } from 'react'
import { z } from 'zod'
export function db(token?: string) {
  return createClient(
    'https://tjwabwasapwbqaejjjqz.supabase.co',
    process.env.SUPABASE_PUBLISHABLE_KEY!,
    {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        headers: token ? { Authorization: 'Bearer ' + token } : {},
        fetch: (url, options) =>
          fetch(url, {
            ...options,
            cache: 'no-store',
            signal: AbortSignal.timeout(8000),
          }),
      },
    },
  )
}
const line = z.string().trim().min(2).max(500)
export const copy = {
  benefits: 'Lo que importa al elegir tu plan',
  process: 'De la primera consulta a tu decisión',
  about: 'Soy Nicolás, tu asesor de Isapres',
  bio: 'Cuéntame dónde te atiendes, qué presupuesto tienes y a quiénes quieres incluir. Revisaremos juntos cómo leer una propuesta y qué preguntar antes de firmar.',
  final: '¿Revisamos tus opciones?',
  faq: 'Preguntas frecuentes',
}
const imageSource = z
  .string()
  .refine(
    (v) =>
      Object.values(originals).some((i) => i.src === v) ||
      (v.startsWith(base) &&
        /^[a-f0-9-]{36}\.webp$/.test(v.slice(base.length))),
  )
const pixel = z
  .string()
  .trim()
  .regex(/^(?:[1-9][0-9]{2,24})?$/)
  .default('')
export const schema = z.object({
  meta: pixel,
  linkedin: pixel,
  pictures: z
    .record(z.string(), z.object({ src: imageSource, alt: line }))
    .refine(
      (v) =>
        Object.keys(v).length === Object.keys(originals).length &&
        Object.keys(originals).every((k) => Object.hasOwn(v, k)),
    )
    .default(originals),
  searchText: line.default(discovery.searchText),
  socialTitle: line.default(discovery.socialTitle),
  socialDescription: line.default(discovery.socialDescription),
  title: line,
  description: line,
  phone: z.string().regex(/^569\d{8}$/),
  email: z.email(),
  seo: line,
  brands: line,
  cta: line,
  benefits: line.default(copy.benefits),
  process: line.default(copy.process),
  about: line.default(copy.about),
  bio: line.default(copy.bio),
  final: line.default(copy.final),
  faq: line.default(copy.faq),
})
export const defaults = {
  meta: '',
  linkedin: '',
  ...discovery,
  pictures: originals,
  ...copy,
  title: 'Elige tu plan con las cuentas claras.',
  description:
    'Te ayudo a comparar lo que pagarías cada mes y lo que saldría de tu bolsillo al atenderte en tus clínicas favoritas.',
  phone: '56922222166',
  email: 'hola@nicosalud.cl',
  seo: 'Cotiza y compara planes de Isapre en Chile | Nico Salud',
  brands:
    'Colmena, Banmédica, Consalud, Cruz Blanca, Nueva Masvida, Vida Tres, Esencial',
  cta: 'Solicitar asesoría',
}
export const home = cache(async () => {
  if (!process.env.SUPABASE_PUBLISHABLE_KEY) return defaults
  const { data } = await db().from('homepage').select('content').maybeSingle()
  const parsed = schema.safeParse(data?.content)
  return parsed.success ? parsed.data : defaults
})
