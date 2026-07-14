/* =========================================================================
   Autotest — Resumen de Reuniones IA
   Valida sin navegador:
     1) Archivos clave.
     2) Elementos de la interfaz en index.html.
     3) Parseo de intervenciones y detección de fecha/responsable.
     4) Análisis: decisiones, tareas (con responsable/fecha/prioridad), pendientes.
   Termina con exit 0 si todo pasa; exit 1 si algo falla.
   ========================================================================= */
'use strict';
const fs = require('fs');
const path = require('path');

let fallos = 0;
function ok(d) { console.log('  [OK] ' + d); }
function fail(d) { console.log('  [FALLA] ' + d); fallos++; }
function comprobar(cond, d) { cond ? ok(d) : fail(d); }

const dir = __dirname;
console.log('== Autotest: Resumen de Reuniones IA ==\n');

/* 1) Archivos */
console.log('1) Archivos del proyecto');
['index.html', 'style.css', 'app.js', '.env.example', 'README.md']
  .forEach(function (f) { comprobar(fs.existsSync(path.join(dir, f)), 'existe ' + f); });
comprobar(fs.existsSync(path.join(dir, 'ui_shots')), 'existe carpeta ui_shots/');

/* 2) index.html */
console.log('\n2) Elementos de la interfaz (index.html)');
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf-8');
[
  ['título', /Resumen de Reuniones IA/],
  ['textarea de transcripción', /id="entrada"/],
  ['botón resumir', /id="btnResumir"/],
  ['resumen ejecutivo', /id="resumenEjec"/],
  ['lista de decisiones', /id="listaDecisiones"/],
  ['tabla de tareas', /id="cuerpoTareas"/],
  ['lista de pendientes', /id="listaPendientes"/],
  ['enlace a style.css', /style\.css/],
  ['enlace a app.js', /app\.js/]
].forEach(function (p) { comprobar(p[1].test(html), 'contiene ' + p[0]); });

/* 3) Parseo y detección */
console.log('\n3) Parseo y detección');
const a = require(path.join(dir, 'app.js'));
const { EJEMPLO, analizar, parsearLineas, detectarFecha, detectarResponsable } = a;

const ln = parsearLineas('Ana: Hola equipo\nTexto sin hablante');
comprobar(ln[0].hablante === 'Ana' && ln[0].texto === 'Hola equipo', 'separa "Nombre: texto"');
comprobar(ln[1].hablante === null, 'línea sin hablante se maneja');
comprobar(detectarFecha('lo entregamos el 30/07/2026') === '30/07/2026', 'detecta fecha con formato dd/mm/aaaa');
comprobar(detectarFecha('lo hago para el viernes') === 'viernes', 'detecta día de la semana');
comprobar(detectarResponsable('Pedro revisará los tests', 'Ana') === 'Pedro', 'detecta responsable nombrado');
comprobar(detectarResponsable('Yo me encargo de la doc', 'Laura') === 'Laura', '"Yo me encargo" -> hablante');

/* 4) Análisis del ejemplo */
console.log('\n4) Análisis del ejemplo');
const res = analizar(EJEMPLO);
comprobar(res.decisiones.length >= 2, 'detecta al menos 2 decisiones (' + res.decisiones.length + ')');
comprobar(res.tareas.length >= 2, 'detecta al menos 2 tareas (' + res.tareas.length + ')');
comprobar(res.tareas.some(function (t) { return t.prioridad === 'alta'; }), 'hay al menos una tarea urgente');
comprobar(res.tareas.some(function (t) { return t.fecha && t.fecha !== '—'; }), 'al menos una tarea tiene fecha');
comprobar(res.pendientes.length >= 1, 'detecta al menos 1 pendiente (' + res.pendientes.length + ')');
comprobar(/intervenciones/.test(res.resumen), 'el resumen ejecutivo se genera');

/* ---------- Resultado ---------- */
console.log('\n===============================');
if (fallos === 0) {
  console.log('RESULTADO: TODO OK ✔  (0 fallos)');
  process.exit(0);
} else {
  console.log('RESULTADO: ' + fallos + ' fallo(s) ✘');
  process.exit(1);
}
