# SELFTEST — Resumen de Reuniones IA

Autotest ejecutado con `node check.js` (sin navegador). Termina con **exit 0**.

## Qué se prueba
1. **Archivos**: `index.html`, `style.css`, `app.js`, `.env.example`, `README.md`
   y la carpeta `ui_shots/`.
2. **Interfaz**: `index.html` contiene título, textarea de transcripción, botón resumir,
   resumen ejecutivo, lista de decisiones, tabla de tareas, lista de pendientes y los
   enlaces a `style.css` y `app.js`.
3. **Parseo y detección**:
   - Separa el formato «Nombre: texto» y maneja líneas sin hablante.
   - Detecta fecha con formato dd/mm/aaaa y días de la semana.
   - Detecta el responsable nombrado ("Pedro revisará…") y "Yo me encargo" → hablante.
4. **Análisis del ejemplo**:
   - Detecta ≥ 2 decisiones y ≥ 2 tareas.
   - Al menos una tarea urgente y al menos una con fecha.
   - Detecta ≥ 1 pendiente y genera el resumen ejecutivo.

## Última corrida
Resultado: **TODO OK (0 fallos)** · `EXIT=0`.

## No cubierto por el autotest
- Render visual (se valida con la captura en `ui_shots/`).
- Modo real con LLM (opcional, requiere clave compatible con OpenAI).
