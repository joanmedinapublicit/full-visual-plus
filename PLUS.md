# Full Visual Plus

Copia de Keyframes Full Visual con 14 funciones nuevas. Uso personal: es una obra derivada de un producto de pago, no se puede vender.
Funciona solo con Claude Code: abre esta carpeta con `claude` y di «set me up».

## Dónde se encienden

Workspace, **Plus**, **Ajustes**. Cada función tiene su interruptor y se guarda en `workspace/library/plus/features.json`.
Lo apagado no se usa, ni en el workspace ni en el chat. Desde la terminal: `npm run plus`.

| Función | Por defecto | Qué hace |
|---|---|---|
| Biblioteca de escenas | sí | 13 plantillas animadas (cifra, ventana de app, lista, barras, medidor, documento, móvil, versus, persona, logos, línea de tiempo, comentario con cursor, cita) que se rellenan con `scenes.json` |
| Escenas desde el plan | sí | Claude convierte el plan visual aprobado en `scenes.json` y lo valida |
| Vista previa | sí | Borrador a media resolución en menos de un minuto, Remotion Studio en vivo y tiempos simulados para ver escenas antes de pagar la voz |
| Más idiomas | sí | Catalán, portugués de Portugal y de Brasil, además de español e inglés |
| Voces de varios proveedores | sí | La misma frase con ElevenLabs, OpenAI, Fish y fal.ai para elegir de oído. Tony por fal.ai sin suscripción, unos 0,13 $ por toma |
| Sincronía exacta con cualquier voz | sí | Alineación forzada de ElevenLabs para voces de otros servicios |
| Banda sonora | sí | Música que baja sola cuando habla la voz, solo si el reel la pide |
| Subtítulos .srt y .vtt | sí | Junto a cada vídeo entregado |
| Métricas de ganchos | sí | Apuntas las cifras de cada gancho y el guion prioriza lo que te funciona |
| Banco de ideas semanal | no | Lunes 9:00, 30 ideas con fuentes. Gasta uso de Claude |
| Render en paralelo | sí | Las 4 aperturas a la vez, cada una comprobada |
| Render en la nube | no | AWS Lambda. Necesita tu cuenta de AWS y cuesta por render |
| Tests antes de renderizar | sí | Si el motor falla sus tests, no se renderiza |
| Acceso desde el móvil | no | El workspace en tu móvil con un enlace privado y un QR |

## La voz de Tony sin suscripción

Tu plan gratuito de ElevenLabs no deja usar Tony por su API, pero fal.ai sí, pagando solo lo que usas: unos 0,13 $ por una toma de un minuto.
Pasa por tu skill de fal, así que respeta sus topes y apunta cada gasto en `~/fal/gastos.csv`.
Claude te dice siempre el coste y lo que llevas este mes antes de gastar, y espera tu sí. La sincronía exacta después es gratis.

## Desde el móvil

1. Enciende «Acceso desde el móvil» en Ajustes.
2. Plus, Móvil: escanea el QR con la cámara (misma wifi). Fuera de casa: «Abrir enlace», un enlace temporal por Cloudflare.
3. Para hablar con Claude desde el móvil, usa la app de Claude con la sesión del Mac.

Renderizar y crear siguen en el Mac, que tiene que estar encendido.

## Comprobado y pendiente

- Comprobado: plantillas (reel `plus-demo` sin voz, pasa `check.py plan` y `render`), borradores, Studio solo en este Mac, cola de render con `metro` (render, comprobación y subtítulos), puerta del móvil, Ajustes, 41 tests.
- Probado con tu cuenta: sincronía exacta sobre la toma de la gravedad (205 de 212 palabras en menos de un fotograma) y una audición con una voz prediseñada.
- Sin probar con dinero real: Tony por fal.ai desde Plus (el aviso de coste sí), OpenAI y Fish (no hay claves), el render en la nube (falta cuenta de AWS), el banco de ideas programado (gasta uso de Claude) y el catalán y el portugués con un reel publicado.

## Arreglo de paso

Los reels con 3D (`metro`) no renderizaban en este Mac, tampoco en la carpeta original: el navegador de render no creaba el contexto gráfico. `render.mjs` usa ahora ANGLE en macOS.
