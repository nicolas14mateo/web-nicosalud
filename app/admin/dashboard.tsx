'use client'
import { CropImage } from './crop'
import { useState, useEffect } from 'react'
import {
  HeartPulse,
  Images,
  Megaphone,
  Settings,
  RotateCcw,
  Search,
  Phone,
  Inbox,
  PanelsTopLeft,
  LogOut,
  ExternalLink,
  Check,
  Upload,
  Menu,
  X,
} from 'lucide-react'
import { labels, originals, type Content } from '../catalog'
type Lead = {
  id: string
  name: string
  phone: string
  email: string
  affiliation: string
  age: number
  dependents: string
  income: string
  status: string
  notes: string
  created_at: string
}
type Props = {
  email: string
  initial: Content
  library: string[]
  warning: string
  leads?: Lead[]
  count: number
  versions?: { id: string; date: string; content?: Content }[]
  logout: () => Promise<void>
  upload: (f: File) => Promise<string>
  canReset: boolean
  mailReady: boolean
  save: (c: Content | null, v: string) => Promise<string>
  update: (f: FormData) => Promise<boolean>
}
const tabs = [
  'Solicitudes',
  'Contacto',
  'Página principal',
  'Imágenes',
  'Google y redes',
  'Marketing',
  'Configuración',
]
const icons = [Inbox, Phone, PanelsTopLeft, Images, Search, Megaphone, Settings]
const hints = [
  'Busca entre las últimas 100 consultas y organiza el seguimiento.',
  'Elige dónde recibir consultas de tus visitantes.',
  'Edita los textos que se muestran en tu sitio.',
  'Selecciona una sección y elige su imagen en la biblioteca.',
  'Revisa cómo podría verse tu sitio en búsquedas y al compartirlo.',
  'Mide las visitas de tus campañas con permiso de cada visitante.',
  'Revisa los avisos y recupera los valores iniciales del sitio.',
]
const states = ['Nueva', 'Contactada', 'Cotizada', 'Cerrada']
const date = (value: string) =>
  new Date(value).toLocaleString('es-CL', {
    timeZone: 'America/Santiago',
    dateStyle: 'medium',
    timeStyle: 'short',
  })
async function prepare(file: File) {
  if (
    file.size > 20000000 ||
    !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)
  )
    throw Error()
  const image = await createImageBitmap(file)
  try {
    const canvas = document.createElement('canvas')
    for (const max of [2000, 1600, 1200, 900]) {
      const scale = Math.min(1, max / Math.max(image.width, image.height))
      canvas.width = Math.round(image.width * scale)
      canvas.height = Math.round(image.height * scale)
      canvas
        .getContext('2d')!
        .drawImage(image, 0, 0, canvas.width, canvas.height)
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/webp', 0.88),
      )
      if (blob && blob.size < 900000)
        return new File([blob], 'foto.webp', { type: blob.type })
    }
    throw Error()
  } finally {
    image.close()
  }
}
export function Dashboard({
  email,
  initial,
  library,
  warning,
  leads,
  count,
  versions,
  canReset,
  mailReady,
  logout,
  upload,
  save,
  update,
}: Props) {
  const [tab, go] = useState(leads ? 0 : 2)
  const [open, toggle] = useState(false)
  const [draft, set] = useState(initial)
  const [slot, select] = useState('Portada')
  const [files, store] = useState(library)
  const [busy, wait] = useState(false)
  const [msg, tell] = useState('')
  const [q, query] = useState('')
  const [filter, filterBy] = useState('')
  const [rows, list] = useState(leads ?? [])
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial)
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = true
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
  async function addImage(f: File) {
    wait(true)
    try {
      const url = await upload(await prepare(f))
      if (!url) throw Error()
      store([url, ...files])
      set((current) => ({
        ...current,
        pictures: {
          ...current.pictures,
          [slot]: { ...current.pictures[slot], src: url },
        },
      }))
      tell('Imagen guardada. Revisa la descripción antes de publicar.')
    } catch {
      tell('No se pudo subir la imagen. Revisa el formato, tamaño y conexión.')
    } finally {
      wait(false)
    }
  }
  const picture = draft.pictures[slot]
  const choose = (src: string, alt = picture.alt) =>
    set({ ...draft, pictures: { ...draft.pictures, [slot]: { src, alt } } })
  const change = (i: number) => {
    go(i)
    toggle(false)
    tell('')
  }
  const shown = rows.filter(
    (r) =>
      (!filter || r.status === filter) &&
      [r.name, r.email, r.phone]
        .join(' ')
        .toLowerCase()
        .includes(q.toLowerCase().trim()),
  )
  const fields = (...keys: (keyof typeof labels)[]) =>
    keys.map((k) => (
      <label key={k}>
        {labels[k]}
        <textarea
          rows={
            ['bio', 'description', 'searchText', 'socialDescription'].includes(
              k,
            )
              ? 3
              : 1
          }
          value={draft[k]}
          maxLength={500}
          onChange={(e) => set({ ...draft, [k]: e.target.value })}
        />
      </label>
    ))
  async function publish(reset = false) {
    wait(true)
    try {
      const error = await save(reset ? null : draft, versions?.[0]?.id ?? '')
      if (error) tell(error)
      else {
        set(initial)
        setTimeout(() => location.assign('/admin?ok=1'), 100)
        return
      }
    } catch {
      tell('No se pudo publicar. Revisa tu conexión.')
    }
    wait(false)
  }
  useEffect(() => {
    if (location.search === '?ok=1') {
      tell('Cambios publicados.')
      history.replaceState(null, '', '/admin')
    }
  }, [])
  return (
    <main className="desk">
      <div className="bar">
        <button
          className="toggle"
          aria-label="Menú"
          aria-expanded={open}
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <a className="brand" href="/">
          <HeartPulse />
          Nico Salud
        </a>
        <span>{email}</span>
        <a href="/" target="_blank" rel="noopener">
          <ExternalLink />
          Ver sitio
        </a>
        <form action={logout}>
          <button>
            <LogOut />
            Salir
          </button>
        </form>
      </div>
      <div className={'rail ' + (open ? 'expanded' : '')}>
        <small>Administración</small>
        {tabs.map((t, i) => {
          if (i === 0 ? !leads : !versions) return null
          const Icon = icons[i]
          return (
            <button
              key={t}
              aria-current={i === tab ? 'page' : undefined}
              onClick={() => change(i)}
            >
              <Icon />
              {t}
            </button>
          )
        })}
      </div>
      <div className="workspace">
        <div className="deskTitle">
          <div>
            <h1>
              {tabs[tab]} {tab === 0 && leads && '· ' + count}
            </h1>
            <p>{hints[tab]}</p>
          </div>
          {versions && (
            <button
              className="primary"
              disabled={!dirty || busy}
              onClick={() => publish()}
            >
              <Check />
              {busy ? 'Procesando…' : 'Publicar cambios'}
            </button>
          )}
        </div>
        {warning && (
          <p role="alert">
            No se pudo cargar la información de {warning}. Recarga la página.
          </p>
        )}
        {msg && <output>{msg}</output>}
        {dirty && (
          <div className="pending">
            Cambios sin publicar{' '}
            <button
              onClick={() => {
                if (confirm('¿Descartar los cambios pendientes?')) set(initial)
              }}
            >
              Descartar
            </button>
          </div>
        )}
        {tab === 0 && (
          <>
            <div className="filters">
              <input
                aria-label="Buscar"
                placeholder="Nombre, correo o teléfono"
                value={q}
                onChange={(e) => query(e.target.value)}
              />
              <select
                aria-label="Filtrar por estado"
                value={filter}
                onChange={(e) => filterBy(e.target.value)}
              >
                <option value="">Todos los estados</option>
                {states.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </div>
            {!shown.length && (
              <div className="tile">No hay solicitudes para mostrar.</div>
            )}
            {shown.map((r) => (
              <details className="tile" key={r.id}>
                <summary>
                  {r.name} · {r.status} <time>{date(r.created_at)}</time>
                </summary>
                <p>
                  {r.phone} · {r.email}
                </p>
                {r.affiliation && (
                  <p>
                    {r.affiliation} · {r.age} años · Cargas {r.dependents} ·
                    Renta {r.income}
                  </p>
                )}
                <form
                  onSubmit={async (e) => {
                    e.preventDefault()
                    const f = new FormData(e.currentTarget)
                    wait(true)
                    try {
                      if (!(await update(f))) throw Error()
                      list(
                        rows.map((item) =>
                          item === r
                            ? {
                                ...r,
                                status: String(f.get('status')),
                                notes: String(f.get('notes')),
                              }
                            : item,
                        ),
                      )
                      tell('Solicitud actualizada.')
                    } catch {
                      tell('No se pudo guardar la solicitud.')
                    } finally {
                      wait(false)
                    }
                  }}
                >
                  <input type="hidden" name="id" value={r.id} />
                  <label>
                    Estado
                    <select name="status" defaultValue={r.status}>
                      {states.map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Notas comerciales sin datos de salud
                    <textarea
                      name="notes"
                      maxLength={2000}
                      defaultValue={r.notes}
                    />
                  </label>
                  <button disabled={busy}>Guardar solicitud</button>
                </form>
              </details>
            ))}
          </>
        )}
        {tab === 1 && (
          <div className="tile">
            <h2>Canales de atención</h2>
            {fields('phone', 'email', 'cta')}
          </div>
        )}
        {tab === 2 && (
          <>
            <div className="tile">
              <h2>Portada y carrusel</h2>
              {fields('title', 'description', 'brands')}
            </div>
            <div className="tile">
              <h2>Secciones</h2>
              {fields('benefits', 'process', 'about', 'bio', 'faq', 'final')}
            </div>
          </>
        )}
        {tab === 3 && (
          <>
            <div className="tile duo">
              <img className="feature" src={picture.src} alt={picture.alt} />
              <div>
                <label>
                  Ubicación en el sitio
                  <select value={slot} onChange={(e) => select(e.target.value)}>
                    {Object.keys(originals).map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Descripción de la imagen
                  <input
                    maxLength={500}
                    value={picture.alt}
                    onChange={(e) => choose(picture.src, e.target.value)}
                  />
                </label>
                <CropImage
                  key={slot + picture.src}
                  slot={slot}
                  src={picture.src}
                  busy={busy}
                  save={addImage}
                />
                <button
                  onClick={() =>
                    choose(originals[slot].src, originals[slot].alt)
                  }
                >
                  Restaurar original
                </button>
              </div>
            </div>
            <div className="tile">
              <h2>Biblioteca de imágenes</h2>
              <p>
                Las fotos que subas serán públicas. Usa JPG, PNG o WebP de hasta
                20 MB. Para compartir, te recomendamos 1200 × 630 píxeles.
              </p>
              <label className="pick">
                <Upload />
                Subir y usar en {slot}
                <input
                  type="file"
                  disabled={busy}
                  accept="image/png,image/jpeg,image/webp"
                  onChange={async (e) => {
                    const f = e.target.files?.[0]
                    e.target.value = ''
                    if (!f) return
                    await addImage(f)
                  }}
                />
              </label>
              <div className="gallery">
                {Array.from(
                  new Set([
                    ...files,
                    ...Object.values(originals).map((p) => p.src),
                    ...Object.values(draft.pictures).map((p) => p.src),
                  ]),
                ).map((src, i) => {
                  const title =
                    Object.entries(originals).find(
                      ([, p]) => p.src === src,
                    )?.[0] ?? 'Foto ' + (i + 1)
                  return (
                    <button
                      key={src}
                      aria-pressed={picture.src === src}
                      onClick={() => choose(src)}
                    >
                      <img loading="lazy" src={src} alt="" />
                      {title}
                    </button>
                  )
                })}
              </div>
            </div>
          </>
        )}
        {tab === 4 && (
          <>
            <div className="tile">
              <h2>Búsquedas en Google</h2>
              {fields('seo', 'searchText')}
              <div className="sample">
                www.nicosalud.cl<h3>{draft.seo}</h3>
                {draft.searchText}
              </div>
            </div>
            <div className="tile">
              <h2>Redes sociales y mensajes</h2>
              {fields('socialTitle', 'socialDescription')}
              <div className="sample">
                <img
                  src={draft.pictures.Compartir.src}
                  alt={draft.pictures.Compartir.alt}
                />
                <h3>{draft.socialTitle}</h3>
                {draft.socialDescription}
              </div>
              <button
                onClick={() => {
                  select('Compartir')
                  change(3)
                }}
              >
                Cambiar imagen al compartir
              </button>
            </div>
          </>
        )}

        {tab === 5 && (
          <div className="tile">
            <h2>Píxeles de seguimiento</h2>
            <p>
              Escribe el número que aparece en tu cuenta publicitaria. Deja el
              campo vacío para desactivar la medición de esa plataforma.
            </p>
            <label>
              Identificador del píxel de Meta
              <input
                inputMode="numeric"
                maxLength={25}
                placeholder="Ej. 123456789012345"
                value={draft.meta}
                onChange={(e) => set({ ...draft, meta: e.target.value.trim() })}
              />
            </label>
            <label>
              Identificador de socio de LinkedIn
              <input
                inputMode="numeric"
                maxLength={25}
                placeholder="Ej. 1234567"
                value={draft.linkedin}
                onChange={(e) =>
                  set({ ...draft, linkedin: e.target.value.trim() })
                }
              />
            </label>
            <p>
              Solo se miden visitas a la portada después de aceptar. Los datos
              de las solicitudes quedan fuera de la medición.
            </p>
          </div>
        )}
        {tab === 6 && (
          <>
            <div className="tile">
              <h2>Avisos de nuevas solicitudes</h2>
              <p>
                {mailReady
                  ? 'El envío de avisos por correo está configurado.'
                  : 'Falta completar la conexión de correo. Las solicitudes se siguen guardando en el panel.'}
              </p>
            </div>
            {canReset && (
              <div className="tile">
                <h2>Restablecer el panel y la web</h2>
                <p>
                  Recupera los textos, imágenes, datos de contacto y opciones
                  iniciales. Se desactivará la medición de campañas.
                </p>
                <p>
                  Se conservarán las solicitudes, las cuentas y los archivos de
                  la biblioteca.
                </p>
                <button
                  className="resetSite"
                  disabled={busy}
                  onClick={() => {
                    if (
                      window.confirm(
                        '¿Restablecer el panel y la web ahora? Se reemplazarán los cambios publicados y pendientes por los valores iniciales. La web se actualizará de inmediato.',
                      )
                    )
                      void publish(true)
                  }}
                >
                  <RotateCcw />
                  Restablecer valores iniciales
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  )
}
