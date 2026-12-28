/**
 * ============================================================================
 *  Sondas.gs — Plantilla compartida de Sondas (Psinapsis)
 *  Industrias I.A. Col · Hub de Ingeniería Pioneer's · V1 (2026-12-28)
 * ============================================================================
 *
 *  QUÉ HACE
 *  - Guarda las sondas y sus hojas de vida en un Google Sheet propio, para que
 *    todas las personas con cuenta del portal vean la misma plantilla.
 *  - No maneja claves: recibe la sesión del portal y le pregunta al servidor
 *    del portal si es válida. No modifica nada del portal.
 *  - Si dos personas cambian la misma sonda, no deja que una borre lo de la
 *    otra: devuelve la versión actual y la página une los cambios.
 *  - Cada cambio queda en la hoja «Historial» con fecha, correo y copia completa.
 *  - Eliminar solo lo puede hacer el administrador, y la fila queda marcada,
 *    no borrada.
 *
 *  CÓMO SE INSTALA (una sola vez)
 *  1) En script.google.com crea un proyecto nuevo llamado «Sondas Psinapsis»,
 *     borra lo que trae y pega este archivo completo. Guarda.
 *  2) Arriba elige la función «instalar» y pulsa Ejecutar. Autoriza los permisos.
 *     Crea el Google Sheet «Sondas · Psinapsis» en tu Drive.
 *  3) Implementar ▸ Nueva implementación ▸ Aplicación web.
 *     Ejecutar como: Yo.  Quién tiene acceso: Cualquier persona.
 *  4) Copia la URL que termina en /exec y ponla en SONDAS_API, dentro de
 *     «Modales Plataforma/modal_network.html».
 *
 *  Para actualizarlo después: Implementar ▸ Gestionar implementaciones ▸ editar ▸
 *  Versión nueva. Así la URL no cambia.
 * ============================================================================
 */

const PORTAL_API = 'https://script.google.com/macros/s/AKfycbzPsHZ7TjSHExWu3dEboPC1_WXl5KMfisX3DKo4SOtQM2PYa66HF7ba0Ary8eET5N08/exec';
const SONDAS_VERSION = '1';
const TROZO = 45000;          // una celda admite 50.000 caracteres
const TROZOS = 6;
const MAX_JSON = TROZO * TROZOS;
const MIN_SESION = 300;       // segundos que se recuerda una sesión ya validada

const COL_S = ['id', 'nombre', 'tipo', 'estado', 'proyecto', 'version', 'actualizado', 'por', 'eliminada', 'clave'];
const COL_H = ['fecha', 'correo', 'sonda', 'accion', 'version'];
const DATOS = Array.from({ length: TROZOS }, (_, i) => 'datos' + (i + 1));

const ESTADOS = ['activa', 'disponible', 'mantenimiento', 'retirada'];
const TIPOS = ['Temperatura', 'Presión', 'Caudal', 'Gas / fugas', 'Humedad', 'Nivel', 'Llama', 'Corriente / energía', 'Otro'];
const TEXTOS = ['alias', 'modelo', 'fabricante', 'serial', 'ingreso', 'variable', 'rango', 'exactitud', 'resolucion', 'senal',
  'nodo', 'firmware', 'alimentacion', 'transmision', 'monitorUrl', 'monitorCode', 'notas'];
const LISTAS = {
  asignaciones: ['id', 'proyecto', 'cliente', 'ubicacion', 'punto', 'desde', 'hasta'],
  calibraciones: ['id', 'fecha', 'tipo', 'patron', 'error', 'resultado', 'responsable', 'notas'],
  eventos: ['id', 'fecha', 'tipo', 'titulo', 'detalle', 'resueltoFecha'],
};

// ---------- INSTALACIÓN ----------
function instalar() {
  const P = PropertiesService.getScriptProperties();
  let id = P.getProperty('LIBRO');
  if (!id) {
    const libro = SpreadsheetApp.create('Sondas · Psinapsis');
    id = libro.getId();
    P.setProperty('LIBRO', id);
    P.setProperty('REV', '1');
  }
  const libro = SpreadsheetApp.openById(id);
  hoja_(libro, 'Sondas', COL_S.concat(DATOS));
  hoja_(libro, 'Historial', COL_H.concat(DATOS));
  UrlFetchApp.fetch(PORTAL_API, { muteHttpExceptions: true });   // pide de una vez el permiso de conexión
  Logger.log('Listo. Hoja de cálculo: ' + libro.getUrl());
}

function hoja_(libro, nombre, columnas) {
  let h = libro.getSheetByName(nombre);
  if (!h) {
    h = libro.insertSheet(nombre);
    h.getRange(1, 1, h.getMaxRows(), columnas.length).setNumberFormat('@');
    h.getRange(1, 1, 1, columnas.length).setValues([columnas]);
    h.setFrozenRows(1);
  }
  return h;
}

function libro_() {
  const id = PropertiesService.getScriptProperties().getProperty('LIBRO');
  if (!id) throw new Error('Falta ejecutar «instalar» en el Apps Script de Sondas.');
  return SpreadsheetApp.openById(id);
}

// ---------- ENTRADA ----------
function doGet() { return salida_({ servicio: 'Sondas Psinapsis', version: SONDAS_VERSION }); }

function doPost(e) {
  try {
    const b = JSON.parse(e.postData.contents);
    const s = sesion_(b.t);
    if (s.error) return salida_(s);
    switch (b.a) {
      case 'listar':   return salida_(listar_(s, b));
      case 'guardar':  return salida_(guardar_(s.usuario, b));
      case 'eliminar': return salida_(eliminar_(s.usuario, b));
    }
    return salida_({ error: 'Acción no permitida.' });
  } catch (err) {
    return salida_({ error: err.message || 'Error del servidor de sondas.' });
  }
}

function salida_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// ---------- SESIÓN: la valida el portal ----------
function sesion_(t) {
  t = String(t || '');
  if (!t || t.length > 4000) return { error: 'Ingresa con tu cuenta del portal.', auth: 1 };
  const C = CacheService.getScriptCache();
  const k = 'ses_' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, t, Utilities.Charset.UTF_8));
  const g = C.get(k);
  if (g) return JSON.parse(g);
  let j;
  try {
    const r = UrlFetchApp.fetch(PORTAL_API, { method: 'post', contentType: 'text/plain',
      payload: JSON.stringify({ a: 'sgcPlanoProyectos', t: t }), muteHttpExceptions: true });
    j = JSON.parse(r.getContentText());
  } catch (e) {
    return { error: 'El portal no respondió. Intenta de nuevo en un momento.' };
  }
  if (!j || j.error || !j.usuario || !j.usuario.email) return { error: (j && j.error) || 'La sesión no es válida.', auth: 1 };
  const o = {
    usuario: { email: String(j.usuario.email).toLowerCase(), nombre: String(j.usuario.nombre || ''), rol: String(j.usuario.rol || '') },
    proyectos: (j.proyectos || []).slice(0, 300).map(p => String(p.titulo || '').slice(0, 120)).filter(Boolean),
  };
  C.put(k, JSON.stringify(o), MIN_SESION);
  return o;
}

// ---------- LECTURA ----------
function rev_() { return Number(PropertiesService.getScriptProperties().getProperty('REV') || 1); }
function subirRev_() { const n = rev_() + 1; PropertiesService.getScriptProperties().setProperty('REV', String(n)); return n; }

function filas_() {
  const h = libro_().getSheetByName('Sondas');
  const n = h.getLastRow() - 1;
  if (n < 1) return [];
  return h.getRange(2, 1, n, COL_S.length + TROZOS).getValues().map((r, i) => {
    const o = { fila: i + 2, json: r.slice(COL_S.length).map(x => String(x).slice(1)).join('') };
    COL_S.forEach((c, j) => { o[c] = r[j]; });
    o.version = Number(o.version) || 0;
    o.eliminada = o.eliminada === 'sí';
    return o;
  }).filter(o => o.id);
}
function publica_(f) { return { id: f.id, v: f.version, s: JSON.parse(f.json) }; }

function listar_(s, b) {
  const rev = rev_();       // se lee antes que las filas: si algo cambia en medio, la próxima consulta lo trae
  const base = { rev: rev, usuario: s.usuario, proyectos: s.proyectos };
  if (Number(b.desde) === rev) return Object.assign(base, { igual: true });
  return Object.assign(base, { sondas: filas_().filter(f => !f.eliminada).map(publica_) });
}

// ---------- ESCRITURA ----------
function conCandado_(fn) {
  const l = LockService.getScriptLock();
  l.waitLock(20000);
  try { const r = fn(); SpreadsheetApp.flush(); return r; } finally { l.releaseLock(); }
}

function guardar_(u, b) {
  const s = limpia_(b.sonda);
  return conCandado_(() => {
    const fs = filas_();
    // La «clave» identifica la sonda aunque su código cambie, y evita duplicarla si se reintenta el envío.
    let f = fs.find(x => x.clave === s.clave);
    if (f && f.eliminada) return { eliminada: true, id: f.id };
    if (f && f.version !== Number(b.base || 0)) return { conflicto: true, sonda: publica_(f) };
    if (!f && Number(b.base || 0) > 0) return { error: 'Esa sonda ya no está en la plantilla compartida.' };
    if (f) s.id = f.id;
    else if (!/^SND-\d{3,6}$/.test(s.id) || fs.some(x => x.id === s.id)) s.id = siguiente_(fs);
    const v = f ? f.version + 1 : 1;
    const json = JSON.stringify(s);
    if (json.length > MAX_JSON) throw new Error('La hoja de vida de ' + s.id + ' es demasiado grande para guardarla.');
    escribir_(f ? f.fila : 0, s, v, u, json, false);
    historial_(u, s.id, f ? 'cambio' : 'alta', v, json);
    return { ok: true, rev: subirRev_(), sonda: { id: s.id, v: v, s: s } };
  });
}

function eliminar_(u, b) {
  if (u.rol !== 'admin') return { error: 'Solo el administrador puede eliminar una sonda. Usa «Retirar sonda».' };
  return conCandado_(() => {
    const f = filas_().find(x => x.clave === String(b.clave || ''));
    if (!f || f.eliminada) return { ok: true, rev: rev_() };
    escribir_(f.fila, JSON.parse(f.json), f.version + 1, u, f.json, true);
    historial_(u, f.id, 'eliminada', f.version + 1, f.json);
    return { ok: true, rev: subirRev_() };
  });
}

function siguiente_(fs) {
  const n = fs.reduce((m, x) => Math.max(m, parseInt(String(x.id).replace(/\D/g, ''), 10) || 0), 0) + 1;
  return 'SND-' + ('000' + n).slice(-Math.max(3, String(n).length));
}
/** Evita que un texto que empiece por = + - @ se convierta en fórmula dentro de la hoja. */
function celda_(x) { x = String(x == null ? '' : x); return /^[=+\-@']/.test(x) ? ' ' + x : x; }
/** Cada trozo lleva «|» delante para que la hoja nunca lo interprete como fórmula o número. */
function trozos_(json) { return DATOS.map((_, i) => '|' + json.slice(i * TROZO, (i + 1) * TROZO)); }

function escribir_(fila, s, v, u, json, eliminada) {
  const h = libro_().getSheetByName('Sondas');
  const a = s.asignaciones.find(x => !x.hasta);
  const r = [s.id, s.alias, s.tipo, s.estado, a ? a.proyecto : '', v, new Date().toISOString(), u.email, eliminada ? 'sí' : '', s.clave]
    .map(celda_).concat(trozos_(json));
  const n = fila || h.getLastRow() + 1;
  if (n > h.getMaxRows()) h.insertRowsAfter(h.getMaxRows(), 50);
  h.getRange(n, 1, 1, r.length).setNumberFormat('@').setValues([r]);
}
function historial_(u, id, accion, v, json) {
  const h = libro_().getSheetByName('Historial');
  const r = [new Date().toISOString(), u.email, id, accion, v].map(celda_).concat(trozos_(json));
  const n = h.getLastRow() + 1;
  if (n > h.getMaxRows()) h.insertRowsAfter(h.getMaxRows(), 200);
  h.getRange(n, 1, 1, r.length).setNumberFormat('@').setValues([r]);
}

// ---------- LIMPIEZA: solo entran los campos conocidos ----------
function txt_(x, n) { return String(x == null ? '' : x).slice(0, n); }
function fecha_(x) { x = String(x || ''); return /^\d{4}-\d{2}-\d{2}$/.test(x) ? x : ''; }

function limpia_(x) {
  if (!x || typeof x !== 'object') throw new Error('La sonda llegó vacía.');
  const s = { id: txt_(x.id, 12), clave: txt_(x.clave, 60) };
  if (!/^\w[\w-]{5,59}$/.test(s.clave)) throw new Error('La sonda no trae su clave interna. Recarga la página.');
  TEXTOS.forEach(k => { s[k] = txt_(x[k], k === 'notas' ? 4000 : 300); });
  s.ingreso = fecha_(s.ingreso);
  if (!s.alias && !s.modelo) throw new Error('La sonda necesita un nombre.');
  // El monitor solo puede ser una página web o una ruta del sitio.
  if (/^\s*[a-z][a-z0-9+.\-]*:/i.test(s.monitorUrl) && !/^https?:\/\//i.test(s.monitorUrl)) s.monitorUrl = '';
  s.tipo = TIPOS.indexOf(x.tipo) >= 0 ? x.tipo : 'Otro';
  s.estado = ESTADOS.indexOf(x.estado) >= 0 ? x.estado : 'disponible';
  s.calIntervalo = Math.min(Math.max(Math.round(Number(x.calIntervalo)) || 365, 1), 36500);
  Object.keys(LISTAS).forEach(k => {
    s[k] = (Array.isArray(x[k]) ? x[k] : []).slice(0, 2000).map(i => {
      const o = {};
      LISTAS[k].forEach(c => { o[c] = txt_(i && i[c], c === 'detalle' || c === 'notas' ? 2000 : 300); });
      ['fecha', 'desde', 'hasta', 'resueltoFecha'].forEach(c => { if (c in o) o[c] = fecha_(o[c]); });
      if (k === 'eventos') { if (!o.resueltoFecha) delete o.resueltoFecha; if (i && typeof i.resuelto === 'boolean') o.resuelto = i.resuelto; }
      return o;
    }).filter(o => /^[\w-]{1,60}$/.test(o.id));
  });
  return s;
}
