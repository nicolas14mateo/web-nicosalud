import { useState, useRef, useEffect } from 'react'
import { Crop } from 'lucide-react'

export function CropImage({
  slot,
  src,
  save,
  busy,
}: {
  slot: string
  src: string
  save: (f: File) => Promise<void>
  busy: boolean
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [image, load] = useState<HTMLImageElement>()
  const [zoom, scale] = useState(100)
  const [x, left] = useState(50)
  const [y, top] = useState(50)
  const [error, report] = useState('')
  const [width, height] = (
    {
      Portada: [1440, 600],
      Urgencias: [1200, 818],
      Asesor: [1000, 1155],
      Compartir: [1200, 630],
    } as Record<string, number[]>
  )[slot] ?? [900, 450]
  useEffect(() => {
    const el = canvas.current
    if (!image || !el) return
    const factor =
      (Math.max(width / image.naturalWidth, height / image.naturalHeight) *
        zoom) /
      100
    const w = width / factor,
      h = height / factor
    const context = el.getContext('2d')!
    context.clearRect(0, 0, width, height)
    context.drawImage(
      image,
      ((image.naturalWidth - w) * x) / 100,
      ((image.naturalHeight - h) * y) / 100,
      w,
      h,
      0,
      0,
      width,
      height,
    )
  }, [image, width, height, x, y, zoom])
  function open() {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => load(img)
    img.onerror = () => report('No se pudo abrir esta imagen.')
    img.src = src
    report('')
    dialog.current?.showModal()
  }
  return (
    <>
      <button disabled={busy} onClick={open}>
        <Crop />
        Ajustar encuadre
      </button>
      <dialog ref={dialog} aria-label="Ajustar encuadre">
        <h2>Encuadre · {slot}</h2>
        <canvas width={width} height={height} ref={canvas} />
        <label>
          Acercamiento · {zoom}%
          <input
            type="range"
            min={100}
            max={300}
            value={zoom}
            onChange={(e) => scale(Number(e.target.value))}
          />
        </label>
        <label>
          Posición horizontal
          <input
            type="range"
            value={x}
            onChange={(e) => left(Number(e.target.value))}
          />
        </label>
        <label>
          Posición vertical
          <input
            type="range"
            value={y}
            onChange={(e) => top(Number(e.target.value))}
          />
        </label>
        {error && <p role="alert">{error}</p>}
        <button onClick={() => dialog.current?.close()}>Cancelar</button>
        <button
          className="primary"
          disabled={busy || !image}
          onClick={() =>
            canvas.current?.toBlob(
              async (blob) => {
                if (!blob) {
                  report('No se pudo guardar el recorte.')
                  return
                }
                dialog.current?.close()
                await save(
                  new File([blob], 'recorte.webp', { type: 'image/webp' }),
                )
              },
              'image/webp',
              0.95,
            )
          }
        >
          Usar recorte
        </button>
      </dialog>
    </>
  )
}
