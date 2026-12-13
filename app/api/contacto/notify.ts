import {createHmac} from 'node:crypto'
export async function notify(mobile:string) {
  const { RESEND_API_KEY: key, RESEND_FROM: from, RESEND_TO: to } = process.env
  if (!key || !from || !to) return
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + key,
        'Idempotency-Key':createHmac('sha256',key).update(mobile+'-'+Math.floor(Date.now()/900000)).digest('hex'),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: 'Nueva solicitud de asesoría en Nico Salud',
        text: 'Recibiste una nueva solicitud. Ingresa a https://www.nicosalud.cl/admin y abre Solicitudes para revisar los datos y contactar a la persona.',
      }),
      signal: AbortSignal.timeout(5000),
      cache: 'no-store',
    })
    if (!response.ok) console.error('Resend rechazó el aviso', response.status)
  } catch {
    console.error('No se pudo enviar el aviso de nueva solicitud')
  }
}
