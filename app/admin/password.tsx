'use client'
import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
export function Password({ reset = false }) {
  const [show, toggle] = useState(false)
  const Icon = show ? EyeOff : Eye
  return (
    <div>
      <label htmlFor={reset ? 'newKey' : 'key'}>
        {reset ? 'Nueva contraseña (mínimo 14 caracteres)' : 'Contraseña'}
      </label>
      <div className="passwordBox">
        <input
          id={reset ? 'newKey' : 'key'}
          name={reset ? 'value' : 'password'}
          type={show ? 'text' : 'password'}
          minLength={reset ? 14 : undefined}
          autoComplete={reset ? 'new-password' : 'current-password'}
          required
        />
        <button
          type="button"
          aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          aria-pressed={show}
          onClick={() => toggle(!show)}
        >
          <Icon size={19} />
        </button>
      </div>
    </div>
  )
}
