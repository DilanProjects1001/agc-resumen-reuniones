# Resumen de Reuniones IA

**Demo en vivo: https://agc-resumen-reuniones.pages.dev**

![Captura de la app](ui_shots/iter_1.png)

App web que convierte la **transcripción de una reunión** en un **acta útil**:
un **resumen ejecutivo**, la lista de **decisiones**, las **tareas (action items)** con
**responsable, fecha y prioridad**, los **puntos clave** y los temas **pendientes**.
Puedes **exportar las tareas** a JSON o CSV.

Es un proyecto de portafolio que demuestra habilidades muy pedidas hoy: resumen
automático con IA y extracción de tareas accionables desde texto.

## Cómo abrirla
1. Abre `index.html` con doble clic (o arrástralo al navegador).
2. Listo. **No necesita instalar nada, ni conexión, ni claves.**

## Cómo usar
1. Pulsa **🧪 Ejemplo** para cargar una reunión de muestra (o pega tu transcripción,
   una línea por intervención con el formato «Nombre: lo que dijo»).
2. Pulsa **✨ Resumir reunión**: verás el resumen, las decisiones, la **tabla de tareas**
   con responsable/fecha/prioridad, los puntos clave y los pendientes.
3. Exporta las tareas con **⬇ JSON** o **⬇ CSV**.
- Truco: `index.html#ejemplo=1` resume el ejemplo al abrir; `index.html?q=TEXTO` resume ese texto.

## Requisitos
- **Ninguno.** Funciona en cualquier navegador moderno, sin servidor ni dependencias, sin CDNs.

## Modo real con LLM (opcional)
El modo local extrae con reglas y diccionarios en español. Para usar un **LLM real**
(API **compatible con OpenAI**) que mejore la extracción en reuniones largas o
desordenadas, se configura en `.env.example` (`OPENAI_API_KEY`, `OPENAI_BASE_URL`,
`OPENAI_MODEL`). Es opcional.

## Autotest
Ejecuta `node check.js` para validar la lógica sin navegador (debe terminar con
`exit 0`). Ver `SELFTEST.md`.

## Estructura
- `index.html`, `style.css`, `app.js` — la app (sin CDNs).
- `.env.example` — configuración del modo real (opcional).
- `check.js` — autotest en Node · `ui_shots/` — capturas.
