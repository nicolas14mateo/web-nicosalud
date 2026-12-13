import { Password } from './password'
import { Dashboard } from './dashboard'
import { base } from '../catalog'
import './dashboard.css'
import { HeartPulse, LockKeyhole } from 'lucide-react'
import { Challenge } from '../contact'
import './login.css'
import { cookies } from 'next/headers'
import { Recovery } from './recovery'
import { redirect } from 'next/navigation'
import { db, defaults, schema } from '../data'
export const metadata = {
  robots: { index: false, follow: false },
  title: 'Administración',
}
async function session() {
  const token = (await cookies()).get('ns_session')?.value
  if (!token) return null
  const client = db(token)
  const {
    data: { user },
  } = await client.auth.getUser(token)
  const role = user?.app_metadata.nico_role
  return ['owner', 'admin', 'sales', 'editor'].includes(role)
    ? { client, role, email: user?.email }
    : null
}
async function login(form: FormData) {
  'use server'
  const token = form.get('cf-turnstile-response')
  const secret = process.env.TURNSTILE_SECRET_KEY
  const origin = process.env.SITE_ORIGIN
  if (
    !secret ||
    !origin ||
    typeof token !== 'string' ||
    !token ||
    token.length > 2048
  )
    redirect('/admin?error=verification&retry=' + Date.now())
  const check = await fetch(
    'https://challenges.cloudflare.com/turnstile/v0/siteverify',
    {
      method: 'POST',
      body: new URLSearchParams({ secret, response: token }),
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    },
  )
    .then((res) => (res.ok ? res.json() : null))
    .catch(() => null)
  if (
    check?.success !== true ||
    check.action !== 'admin_login' ||
    check.hostname !== new URL(origin).hostname
  )
    redirect('/admin?error=verification&retry=' + Date.now())
  const { data } = await db().auth.signInWithPassword({
    email: String(form.get('email')),
    password: String(form.get('password')),
  })
  if (!data.session || !data.user.app_metadata.nico_role)
    redirect('/admin?error=1&retry=' + Date.now())
  ;(await cookies()).set('ns_session', data.session.access_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/admin',
    maxAge: data.session.expires_in,
  })
  redirect('/admin')
}
async function logout() {
  'use server'
  ;(await cookies()).delete({ name: 'ns_session', path: '/admin' })
  redirect('/admin')
}
async function save(content: unknown, version: string) {
  'use server'
  const s = await session()
  if (!s || s.role === 'sales')
    return 'Vuelve a iniciar sesión con permisos de edición.'
  if (content === null && !['owner', 'admin'].includes(s.role))
    return 'Necesitas permisos de administrador.'
  const parsed = schema.safeParse(content === null ? defaults : content)
  if (
    !parsed.success &&
    parsed.error.issues.some((i) =>
      ['meta', 'linkedin'].includes(String(i.path[0])),
    )
  )
    return 'En Marketing, usa solo identificadores numéricos válidos o deja los campos vacíos.'
  if (!parsed.success)
    return 'Revisa los campos, el correo y el número de WhatsApp.'
  const latest = await s.client
    .from('editions')
    .select('id')
    .order('id', { ascending: false })
    .limit(1)
  if (latest.error || String(latest.data?.[0]?.id ?? '') !== version)
    return 'Actualiza la página para revisar la última publicación.'
  const { error } = await s.client
    .from('editions')
    .insert({ content: parsed.data })
  return error ? 'No se pudo publicar. Inténtalo nuevamente.' : ''
}
async function upload(file: File) {
  'use server'
  const s = await session()
  if (!s || s.role === 'sales' || !(file instanceof File) || file.size > 900000)
    return ''
  const bytes = Buffer.from(await file.arrayBuffer())
  if (
    bytes.toString('ascii', 0, 4) !== 'RIFF' ||
    bytes.toString('ascii', 8, 12) !== 'WEBP'
  )
    return ''
  const path = crypto.randomUUID() + '.webp'
  const { error } = await s.client.storage
    .from('site-images')
    .upload(path, bytes, { contentType: 'image/webp' })
  return error ? '' : base + path
}
async function update(form: FormData) {
  'use server'
  const s = await session()
  if (!s || s.role === 'editor') return false
  const { error } = await s.client
    .from('requests')
    .update({ status: form.get('status'), notes: form.get('notes') })
    .eq('id', form.get('id'))
    .select('id')
    .single()
  return !error
}
export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; ok?: string; retry?: string }>
}) {
  const s = await session()
  const params = await searchParams
  if (!s)
    return (
      <main className="access">
        <section className="loginCard">
          <a className="brand" href="/">
            <HeartPulse size={34} /> Nico Salud
          </a>
          <h1>Administración web</h1>
          <div className="loginTag">
            <LockKeyhole size={16} /> Acceso seguro
          </div>
          <form action={login}>
            <label>
              Correo electrónico
              <input
                name="email"
                type="email"
                autoComplete="username"
                placeholder="nombre@correo.cl"
                required
              />
            </label>
            <Password />
            {process.env.TURNSTILE_SITE_KEY ? (
              <Challenge
                key={params.retry}
                siteKey={process.env.TURNSTILE_SITE_KEY}
                action="admin_login"
              />
            ) : (
              <p role="alert">Verificación no disponible.</p>
            )}
            {params.error && (
              <span role="alert">
                {params.error === 'verification'
                  ? 'Repite la verificación de seguridad.'
                  : 'Revisa tu correo y contraseña.'}
              </span>
            )}
            <button type="submit">Ingresar al panel</button>
          </form>
          <Recovery />
          <a className="backHome" href="/">
            Volver al sitio ↗
          </a>
        </section>
      </main>
    )

  const [leads, history, library] = await Promise.all([
    s.role === 'editor'
      ? null
      : s.client
          .from('requests')
          .select(
            'id,name,phone,email,affiliation,age,dependents,income,status,notes,created_at',
            { count: 'exact' },
          )
          .order('created_at', { ascending: false })
          .limit(100),
    s.role === 'sales'
      ? null
      : s.client
          .from('editions')
          .select('id,created_at,content')
          .order('id', { ascending: false })
          .limit(1),
    s.role === 'sales'
      ? null
      : s.client.storage.from('site-images').list('', {
          limit: 1000,
          sortBy: { column: 'created_at', order: 'desc' },
        }),
  ])
  const versions = history?.data?.map((row) => ({
    id: String(row.id),
    date: row.created_at,
    content: schema.safeParse(row.content).data,
  }))
  return (
    <Dashboard
      email={s.email || ''}
      logout={logout}
      update={update}
      save={save}
      canReset={['owner', 'admin'].includes(s.role)}
      mailReady={Boolean(
        process.env.RESEND_API_KEY &&
        process.env.RESEND_FROM &&
        process.env.RESEND_TO,
      )}
      upload={upload}
      leads={leads?.data ?? undefined}
      count={leads?.count ?? 0}
      versions={versions}
      initial={versions?.[0]?.content ?? defaults}
      library={library?.data?.map((f) => base + f.name) ?? []}
      warning={[
        leads?.error && 'solicitudes',
        history?.error && 'publicaciones',
        library?.error && 'biblioteca',
        versions?.length && !versions[0].content && 'versión actual',
      ]
        .filter(Boolean)
        .join(', ')}
    />
  )
}
