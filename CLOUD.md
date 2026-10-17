# Full Visual Plus en la nube

Para hacer vídeos desde el móvil con el portátil apagado, con Claude Code en la nube (claude.ai/code).

## Una sola vez
1. En claude.ai/code, conecta tu cuenta de GitHub y elige el repositorio privado `full-visual-plus`.
2. Crea un entorno para él y pon estas variables (en la configuración del entorno, nunca en el chat):
   - `ELEVENLABS_API_KEY`: para la sincronía exacta (plan gratuito).
   - `FAL_KEY`: para la voz de Tony por fal.ai.
3. Como script de arranque del entorno: `bash scripts/plus/cloud-setup.sh` (instala ffmpeg, los paquetes y el navegador de render).

## Cada vez
Abre una sesión en la nube con ese entorno y pide el vídeo como aquí. Claude trabaja en una rama y la sube a GitHub.
Los vídeos salen en `workspace/output/` de esa rama, o te los envía en el chat.

## Diferencias con el Mac
- El gasto de fal se apunta en `workspace/library/plus/fal/gastos.csv` del repositorio, no en `~/fal/gastos.csv` del Mac.
- El workspace web no se ve desde la nube: todo va por el chat.
- Renderizar es más lento que en el Mac.
