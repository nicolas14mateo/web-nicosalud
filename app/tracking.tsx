'use client'
import { useState, useEffect, useRef } from 'react'

export function Preferences({
  meta,
  linkedin,
}: {
  meta: string
  linkedin: string
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [allowed, setAllowed] = useState(false)
  const key = 'nico-preferencias-v1'
  const selection = meta + '-' + linkedin
  useEffect(() => {
    let value = null
    try {
      value = localStorage.getItem(key)
    } catch {}
    if (value === selection) setAllowed(true)
    else if (value !== 'no') dialog.current?.showModal()
  }, [selection])
  function choose(yes: boolean) {
    try {
      localStorage.setItem(key, yes ? selection : 'no')
    } catch {}
    setAllowed(yes)
    dialog.current?.close()
  }
  return (
    <>
      <button
        type="button"
        className="preferences"
        onClick={() => dialog.current?.showModal()}
      >
        Preferencias de privacidad
      </button>
      <dialog
        className="privacyOptions"
        ref={dialog}
        aria-labelledby="privacyTitle"
      >
        <h2 id="privacyTitle">¿Permites medir las visitas?</h2>
        <p>
          Con tu permiso,{' '}
          {[meta && 'Meta', linkedin && 'LinkedIn'].filter(Boolean).join(' y ')}{' '}
          podrán registrar tu visita, recibir tu dirección IP y usar cookies
          para medir campañas. Los datos del formulario quedan fuera de esta
          medición.
        </p>
        <p>
          Puedes cambiar tu decisión al pie de la página.{' '}
          <a href="/cookies">Política de cookies</a>
        </p>
        <div>
          <button onClick={() => choose(false)}>Rechazar</button>
          <button onClick={() => choose(true)}>Aceptar</button>
        </div>
      </dialog>
      {allowed && meta && (
        <img
          hidden
          alt=""
          width="1"
          height="1"
          referrerPolicy="no-referrer"
          src={
            'https://www.facebook.com/tr?id=' +
            meta +
            '&ev=PageView&dl=https%3A%2F%2Fwww.nicosalud.cl%2F&noscript=1'
          }
        />
      )}
      {allowed && linkedin && (
        <img
          hidden
          alt=""
          width="1"
          height="1"
          referrerPolicy="origin"
          src={
            'https://px.ads.linkedin.com/collect/?pid=' + linkedin + '&fmt=gif'
          }
        />
      )}
    </>
  )
}
