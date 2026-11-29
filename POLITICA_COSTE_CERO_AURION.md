# Política de coste cero — AURION

**Presupuesto inicial autorizado: 0 COP.**

## Permitido ahora
- Desarrollo local y ejecución de la web/PWA.
- Tecnologías y empaquetadores de código abierto.
- Hosting gratuito con URL temporal, dentro de las cuotas vigentes.
- Supabase Free, si se decide conectarlo, dentro de los límites del plan.
- Instalación PWA desde navegador; distribución directa de archivos de escritorio cuando se complete el empaquetado.

## Deshabilitado o aplazado
- API de OpenAI y cualquier otro proveedor facturable.
- Recargas automáticas, método de pago o cambio automático a planes de pago.
- Dominio personalizado.
- Hosting/almacenamiento premium.
- Publicación en App Store o Google Play.
- Certificados/firma comercial de paquetes que impliquen compra.

## Bloqueo técnico de IA
La Edge Function de revisión externa contiene `paidAiFeatureEnabled = false` y además exige `AI_SPENDING_ENABLED=true` y `AI_BUDGET_COP>0`. Con la compilación actual la condición de código permanece falsa; la función no llega a llamar al proveedor incluso si alguien introduce una clave por error. Una futura habilitación requiere autorización expresa y una nueva compilación con límites transaccionales, medidor de consumo, alertas y botón de apagado.

## Servicios gratuitos y límites
- **Cloudflare:** el plan Free aparece publicado a 0 USD/mes. No equivale a una garantía de disponibilidad empresarial; deben respetarse las condiciones y cuotas del servicio.
- **Supabase Free:** aparece publicado a 0 USD/mes e incluye cuotas limitadas (la página actual indica 500 MB de base de datos, 5 GB de transferencia, 1 GB de almacenamiento de archivos y 50.000 usuarios activos mensuales). Permite hasta dos proyectos activos y puede pausar proyectos con baja actividad durante siete días. El plan gratuito no incluye copias automáticas diarias. Conserva siempre exportaciones locales independientes.
- **OpenAI API:** la facturación es independiente de ChatGPT; no se utilizará con presupuesto 0 COP.
- **Tauri:** alternativa de código abierto (licencia MIT/Apache-2.0 donde corresponda) para empaquetado de escritorio; no se publicará en tiendas en esta etapa.
- **Tiendas:** Apple Developer Program publica una membresía de 99 USD/año. Google Play Console publica una cuota única de 25 USD y exige que el titular de la cuenta tenga al menos 18 años. Por eso se excluyen de esta fase; no se intentará abrir ni utilizar una cuenta de tienda para eludir ese requisito.

## Regla absoluta
Ninguna pantalla puede activar un gasto. No se crea, añade o cambia un método de pago por el usuario. Todo cambio de proveedor, plan, presupuesto, API o publicación en tienda requiere una aprobación futura explícita.

## Fuentes oficiales consultadas (28-11-2026)
- Cloudflare Plans: https://www.cloudflare.com/plans/
- Supabase Pricing: https://supabase.com/pricing
- Supabase Free Project Pausing: https://supabase.com/docs/guides/platform/free-project-pausing
- OpenAI — billing de ChatGPT y API por separado: https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform
- Tauri: https://github.com/tauri-apps/tauri
- Apple Developer Program: https://developer.apple.com/help/account/membership/program-enrollment/
- Google Play Console: https://support.google.com/googleplay/android-developer/answer/6112435?hl=en

Los precios, cuotas, disponibilidad y condiciones pueden cambiar. No se habilita un servicio externo ni se autoriza gasto por haberlo documentado.
