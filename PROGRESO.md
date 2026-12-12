# Nico Salud
Referencia consultada el 12 de diciembre de 2026. La página presenta presupuesto y clínicas, seis marcas, explicaciones de copagos y un formulario con consentimiento. Pendiente revisión visual móvil.
Primera entrega local: portada, criterios de comparación y consultas por WhatsApp. Los mensajes se preparan en el dispositivo del visitante.
## Backend en desarrollo
Migración 001 aplicada a Supabase. El formulario registra nombre, teléfono chileno, correo opcional y consentimiento. Repeticiones por teléfono en 15 minutos se ignoran. El panel muestra las últimas 100 solicitudes y permite editar estados y notas. El CMS publica texto, SEO básico, marcas y contacto con historial de 20 versiones visibles.

Configurar SUPABASE_PUBLISHABLE_KEY (clave publicable del proyecto), SITE_ORIGIN (origen HTTPS sin barra final) y ADMIN_EMAIL (propietario verificado). No usar claves de administración en la aplicación. En Supabase Auth configurar Site URL y autorizar únicamente el destino exacto de recuperación /admin en el dominio verificado. Probar entrega SMTP antes de habilitar la recuperación. Registro público desactivado. La cuenta inicial requiere verificación y establecer contraseña en /admin mediante el enlace de recuperación. El rol se asigna exclusivamente vía app_metadata.nico_role desde administración de Supabase. owner y admin gestionan contenidos y solicitudes, editor solo contenidos, sales solo solicitudes.

Ejecutar pnpm build, pnpm start -p 3100 y en otra terminal node --test tests/site.test.mjs. Comprobación manual con datos ficticios en Supabase: duplicado ignorado y visibilidad según rol. Registro de prueba eliminado.

Pendientes antes del lanzamiento: alojamiento comercial habilitado, dominio y TLS, verificación de correo y acceso real, limitación de abuso por origen, revisión de privacidad, pruebas móviles y de edición. Alcance pendiente adicional: identidad visual y multimedia, gestión avanzada de marcas, usuarios y formularios, auditoría, notificaciones, CRM, analítica con consentimiento y SEO avanzado.
Para desarrollo usa Node 24 y pnpm 11. Ejecuta pnpm install --frozen-lockfile y pnpm dev.
