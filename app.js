/* =========================================================================
   Resumen de Reuniones IA — modo local (100% en el navegador)
   Sin dependencias, sin CDNs, sin backend.
   Transcripción -> resumen ejecutivo, decisiones, tareas (action items con
   responsable/fecha/prioridad), puntos clave y pendientes (parking lot).
   ========================================================================= */

/* ---------- Transcripción de ejemplo (sintética, en español) ---------- */
const EJEMPLO = [
  'Ana: Buenos días a todos, empecemos con el estado del proyecto.',
  'Carlos: El desarrollo del módulo de pagos va al 80%, deberíamos terminarlo esta semana.',
  'Ana: Perfecto. Decidimos lanzar la beta el 30/07/2026.',
  'Laura: Yo me encargo de preparar la documentación para el viernes.',
  'Carlos: Acordamos que Pedro revisará los tests antes del lanzamiento.',
  'Ana: Es urgente resolver el bug de inicio de sesión, Carlos puede tomarlo hoy.',
  'Laura: Queda pendiente definir el precio del plan premium, lo vemos la próxima reunión.',
  'Pedro: De acuerdo. También hay que contactar al proveedor de SMS esta semana.',
  'Ana: El tráfico del sitio creció un 25% respecto al mes pasado, buena señal.',
  'Ana: Entonces resumo: beta el 30, documentación el viernes y el bug de login hoy.'
].join('\n');

/* ---------- Diccionarios ---------- */
const PAL_DECISION = ['decidimos', 'decidido', 'acordamos', 'acordado', 'se aprobó', 'aprobamos', 'quedamos en', 'se decide', 'decisión', 'concluimos'];
const PAL_ACCION = ['me encargo', 'se encarga', 'encargará', 'revisar', 'revisará', 'preparar', 'preparará', 'tomar', 'tomarlo', 'tomará', 'contactar', 'enviar', 'hacer', 'resolver', 'coordinar', 'agendar', 'definir', 'crear', 'actualizar', 'hay que'];
const PAL_PENDIENTE = ['pendiente', 'para después', 'próxima reunión', 'proxima reunion', 'queda en el aire', 'lo vemos', 'más adelante', 'mas adelante', 'sin definir'];
const PAL_URGENTE = ['urgente', 'hoy', 'crítico', 'critico', 'cuanto antes', 'ya mismo', 'inmediato'];
const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];

function normalizar(t) {
  return (' ' + String(t).toLowerCase() + ' ')
    .replace(/[áàä]/g, 'a').replace(/[éèë]/g, 'e').replace(/[íìï]/g, 'i')
    .replace(/[óòö]/g, 'o').replace(/[úùü]/g, 'u');
}
function contiene(texto, lista) {
  const n = normalizar(texto);
  return lista.some(function (kw) { return n.indexOf(normalizar(kw)) !== -1; });
}

/* ---------- Parseo de líneas: separa "Nombre: texto" ---------- */
function parsearLineas(transcripcion) {
  return transcripcion.split('\n').map(function (l) { return l.trim(); }).filter(Boolean)
    .map(function (l) {
      const m = l.match(/^([A-ZÁÉÍÓÚÑ][\wáéíóúñ.\s]{0,30}?):\s*(.+)$/);
      if (m) return { hablante: m[1].trim(), texto: m[2].trim() };
      return { hablante: null, texto: l };
    });
}

/* ---------- Detección de fecha / responsable / prioridad ---------- */
function detectarFecha(texto) {
  const iso = texto.match(/\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/);
  if (iso) return iso[0];
  const n = normalizar(texto);
  for (const d of DIAS) { if (new RegExp('\\b' + normalizar(d).trim() + '\\b').test(n)) return d; }
  if (/\bhoy\b/.test(n)) return 'hoy';
  if (/\bmanana\b/.test(n)) return 'mañana';
  if (/esta semana/.test(n)) return 'esta semana';
  if (/proxima semana/.test(n)) return 'próxima semana';
  return '—';
}

/* Busca un nombre propio como responsable dentro del texto; si no, usa el hablante. */
function detectarResponsable(texto, hablante) {
  // "Yo me encargo" -> el hablante
  if (/\byo\b/i.test(texto) || /me encargo/i.test(texto)) return hablante || '—';
  // "Pedro revisará" / "Carlos puede" / "Ana se encarga"
  const m = texto.match(/\b([A-ZÁÉÍÓÚÑ][a-záéíóúñ]{2,})\s+(?:se encarga|revisar[aá]|preparar[aá]|tomar[aá]|puede|hará|va a|debe|coordinar[aá]|enviar[aá])/);
  if (m) return m[1];
  return hablante || '—';
}

function prioridadDe(texto) {
  return contiene(texto, PAL_URGENTE) ? 'alta' : 'media';
}

/* ---------- Análisis principal ---------- */
function analizar(transcripcion) {
  const lineas = parsearLineas(transcripcion);
  const decisiones = [];
  const tareas = [];
  const pendientes = [];
  const puntos = [];
  const hablantes = {};

  lineas.forEach(function (ln) {
    if (ln.hablante) hablantes[ln.hablante] = true;
    const t = ln.texto;

    const esDecision = contiene(t, PAL_DECISION);
    const esPendiente = contiene(t, PAL_PENDIENTE);
    const esAccion = contiene(t, PAL_ACCION);

    if (esPendiente) {
      pendientes.push(limpiar(t));
    } else if (esDecision) {
      decisiones.push(limpiar(quitarPrefijoDecision(t)));
    } else if (esAccion) {
      tareas.push({
        tarea: limpiar(t),
        responsable: detectarResponsable(t, ln.hablante),
        fecha: detectarFecha(t),
        prioridad: prioridadDe(t)
      });
    } else if (/\d+\s?%|\bcreció\b|\bavance\b|\bestado\b|\d{2,}/.test(t)) {
      puntos.push(limpiar(t));
    }
  });

  const resumen = generarResumen(lineas.length, Object.keys(hablantes), decisiones, tareas, pendientes);
  return { resumen: resumen, decisiones: decisiones, tareas: tareas, puntos: puntos, pendientes: pendientes };
}

function limpiar(t) { return t.replace(/\s+/g, ' ').trim(); }
function quitarPrefijoDecision(t) {
  return t.replace(/^.*?(decidimos|acordamos|aprobamos|quedamos en|se decide|se aprobó|concluimos)\s*/i, function (m, p1) {
    return p1.charAt(0).toUpperCase() + p1.slice(1) + ': ';
  });
}

function generarResumen(nLineas, hablantes, decisiones, tareas, pendientes) {
  const urgentes = tareas.filter(function (x) { return x.prioridad === 'alta'; }).length;
  let txt = 'Reunión con ' + nLineas + ' intervenciones' +
    (hablantes.length ? ' de ' + hablantes.length + ' participantes (' + hablantes.join(', ') + ')' : '') + '. ';
  txt += 'Se registraron ' + decisiones.length + ' decisión(es), ' + tareas.length + ' tarea(s)' +
    (urgentes ? ' (' + urgentes + ' urgente/s)' : '') + ' y ' + pendientes.length + ' tema(s) pendiente(s). ';
  if (urgentes > 0) txt += 'Prioriza las tareas urgentes marcadas en rojo.';
  else if (tareas.length > 0) txt += 'Revisa las tareas asignadas y sus responsables.';
  else txt += 'No se detectaron tareas accionables explícitas.';
  return txt;
}

/* ===================== Interfaz ===================== */
const $ = function (id) { return document.getElementById(id); };
let ULTIMO = null;

function escapar(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

function pintarLista(id, items) {
  const ul = $(id);
  ul.innerHTML = '';
  if (!items.length) { ul.innerHTML = '<li class="vacio-lista">Ninguno detectado.</li>'; return; }
  items.forEach(function (it) {
    const li = document.createElement('li');
    li.textContent = it;
    ul.appendChild(li);
  });
}

function render(res) {
  $('avisoVacio').hidden = true;
  $('resultados').hidden = false;
  $('resumenEjec').textContent = res.resumen;
  pintarLista('listaDecisiones', res.decisiones);
  pintarLista('listaPuntos', res.puntos);
  pintarLista('listaPendientes', res.pendientes);

  const cuerpo = $('cuerpoTareas');
  cuerpo.innerHTML = '';
  if (!res.tareas.length) {
    cuerpo.innerHTML = '<tr><td colspan="4" style="color:var(--texto-suave)">No se detectaron tareas.</td></tr>';
  } else {
    res.tareas.forEach(function (t) {
      const tr = document.createElement('tr');
      tr.innerHTML = '<td>' + escapar(t.tarea) + '</td><td>' + escapar(t.responsable) + '</td><td>' +
        escapar(t.fecha) + '</td><td><span class="pill pri-' + t.prioridad + '">' + t.prioridad + '</span></td>';
      cuerpo.appendChild(tr);
    });
  }
  ULTIMO = res;
}

function resumir() {
  const txt = $('entrada').value.trim();
  if (!txt) return;
  render(analizar(txt));
}

/* ---------- Exportación de tareas ---------- */
function descargar(nombre, contenido, tipo) {
  const blob = new Blob([contenido], { type: tipo });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = nombre;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
}
function exportarJSON() {
  if (!ULTIMO) return;
  descargar('acta_reunion.json', JSON.stringify(ULTIMO, null, 2), 'application/json');
}
function exportarCSV() {
  if (!ULTIMO) return;
  const filas = [['tarea', 'responsable', 'fecha', 'prioridad']];
  ULTIMO.tareas.forEach(function (t) { filas.push([t.tarea, t.responsable, t.fecha, t.prioridad]); });
  const csv = filas.map(function (f) {
    return f.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(',');
  }).join('\n');
  descargar('tareas_reunion.csv', csv, 'text/csv');
}

function contarLineas() {
  const n = $('entrada').value.split('\n').map(function (l) { return l.trim(); }).filter(Boolean).length;
  $('conteo').textContent = n + (n === 1 ? ' línea' : ' líneas');
}

/* ---------- Inicialización ---------- */
function iniciar() {
  $('btnEjemplo').addEventListener('click', function () { $('entrada').value = EJEMPLO; contarLineas(); resumir(); });
  $('btnResumir').addEventListener('click', resumir);
  $('btnLimpiar').addEventListener('click', function () {
    $('entrada').value = ''; contarLineas();
    $('resultados').hidden = true; $('avisoVacio').hidden = false; ULTIMO = null;
  });
  $('btnJSON').addEventListener('click', exportarJSON);
  $('btnCSV').addEventListener('click', exportarCSV);
  $('entrada').addEventListener('input', contarLineas);

  // Deep-link: ?q=transcripcion (o #ejemplo=1) resume al abrir.
  let q = null, ejemplo = false;
  try {
    const p = new URLSearchParams(window.location.search);
    q = (p.get('q') || '').trim();
    ejemplo = (location.hash || '').indexOf('ejemplo') !== -1;
  } catch (e) { q = null; }
  if (q) { $('entrada').value = q; contarLineas(); resumir(); }
  else if (ejemplo) { $('entrada').value = EJEMPLO; contarLineas(); resumir(); }
  else contarLineas();
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', iniciar);
}

/* Exporta el núcleo para pruebas en Node (check.js). */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { EJEMPLO, analizar, parsearLineas, detectarFecha, detectarResponsable };
}
