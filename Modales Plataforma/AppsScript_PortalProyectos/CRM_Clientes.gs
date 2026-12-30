/**
 * ============================================================================
 *  CRM_Clientes.gs — Clientes, trabajos solicitados y seguimientos, enlazados
 *  con las obras (proyectos) del Portal. Industrias I.A. Col · ENTALPIA LABS
 *  Versión 1 (2026-12-30)
 * ============================================================================
 *
 *  QUÉ HACE
 *  - Un CLIENTE puede tener muchos TRABAJOS. Un trabajo empieza como solicitud
 *    (Solicitado, Cotizado, Aprobado) y al enlazarlo con un proyecto del portal
 *    se convierte en OBRA. Cada obra pertenece a un solo cliente.
 *  - Guarda las ACTIVIDADES con el cliente (llamadas, visitas, tareas) y sus
 *    fechas de seguimiento.
 *  - No modifica la hoja Proyectos ni ninguna hoja existente: solo la lee.
 *  - Cada persona ve los clientes que creó y los de su organización; el
 *    administrador los ve todos. Nada se borra: se archiva.
 *
 *  CÓMO SE INSTALA (no hay que tocar Code.gs)
 *  1) En el proyecto de Apps Script del portal, crear un archivo de script
 *     llamado CRM_Clientes y pegar todo esto.
 *  2) En SIG_Miembros, dentro de la función sigApi, justo DEBAJO de la línea
 *        if (String(b.a).indexOf('sgcPlano') === 0) return isoApi_(u, b);
 *     agregar esta otra:
 *        if (String(b.a).indexOf('sgcCrm') === 0) return crmApi_(u, b);
 *  3) Guardar › Implementar › Gestionar implementaciones › la de ID …Ary8eET5N08
 *     › Editar › Versión: Nueva versión › Implementar. NUNCA «Nueva implementación».
 *  Las hojas Clientes, ClientesTrabajos y ClientesActividades se crean solas.
 * ============================================================================
 */
const CRM_VERSION = 1;
const CRM_HOJAS = {
  Clientes: ['clienteId', 'miembroId', 'propietario', 'tipo', 'nombre', 'nit', 'ciudad', 'direccion', 'telefono', 'correo', 'notas', 'contactos', 'estado', 'creado', 'creadoPor', 'actualizado', 'actualizadoPor'],
  ClientesTrabajos: ['trabajoId', 'clienteId', 'titulo', 'tipo', 'ubicacion', 'detalle', 'valor', 'etapa', 'proyectoId', 'activo', 'creado', 'creadoPor', 'actualizado', 'actualizadoPor'],
  ClientesActividades: ['actividadId', 'clienteId', 'trabajoId', 'tipo', 'texto', 'fecha', 'hecha', 'activo', 'creado', 'autor', 'email'],
};
const CRM_ETAPAS = ['Solicitado', 'Cotizado', 'Aprobado', 'Descartado'];
const CRM_ACT = ['Llamada', 'Visita', 'Reunión', 'Mensaje o correo', 'Tarea', 'Nota'];

function crmApi_(u, b) {
  Object.assign(HOJAS, CRM_HOJAS);
  switch (b.a) {
    case 'sgcCrmLista':      return crmLista_(u);
    case 'sgcCrmObra':       return crmObra_(u, b.proyectoId);
    case 'sgcCrmCliente':    return crmCliente_(u, b);
    case 'sgcCrmArchivar':   return crmArchivar_(u, b);
    case 'sgcCrmTrabajo':    return crmTrabajo_(u, b);
    case 'sgcCrmVincular':   return crmVincular_(u, b);
    case 'sgcCrmActividad':  return crmActividad_(u, b);
  }
  return { error: 'Acción no permitida.' };
}

// ---------- utilidades ----------
const crmTx_ = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
/** Se guarda como texto: evita que un teléfono, un NIT o un «=…» se conviertan en número o fórmula. */
const crmCel_ = v => (v === '' || v == null) ? '' : "'" + v;
const crmLee_ = v => v instanceof Date ? v.toISOString() : String(v == null ? '' : v).replace(/^'/, '');
function crmLeer_(h) { return sigLeer_(h).map(x => { const o = {}; Object.keys(x).forEach(k => o[k] = k === '_fila' ? x[k] : crmLee_(x[k])); return o; }); }
function crmPone_(h, fila, o) {
  const sh = sigHoja_(h), v = CRM_HOJAS[h].map(k => crmCel_(o[k]));
  if (fila) sh.getRange(fila, 1, 1, v.length).setValues([v]); else sh.appendRow(v);
  delete SIG_RD_[h];
}
function crmConCandado_(fn) { const l = LockService.getScriptLock(); l.waitLock(25000); try { const r = fn(); SpreadsheetApp.flush(); return r; } finally { l.releaseLock(); } }
const crmNit_ = s => String(s || '').split('-')[0].replace(/\D/g, '');
const crmDia_ = s => /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) ? String(s) : '';
const crmAutor_ = u => crmTx_(u.nombre || u.email, 80);
const crmMail_ = s => String(s || '').trim().toLowerCase();

// ---------- acceso ----------
function crmVe_(u, c, mid) { return u.rol === 'admin' || crmMail_(c.propietario) === crmMail_(u.email) || !!(mid && c.miembroId && c.miembroId === mid); }
function crmMid_(u) { const v = sigVinculo_(u.email); return v ? String(v.miembroId) : ''; }
function crmDe_(u, id) {
  const c = crmLeer_('Clientes').find(x => x.clienteId === String(id || ''));
  if (!c || !crmVe_(u, c, crmMid_(u))) throw new Error('Cliente no encontrado.');
  return c;
}
const crmSale_ = (o, quita) => { const r = Object.assign({}, o); ['_fila', 'miembroId', 'propietario', 'activo', 'email'].concat(quita || []).forEach(k => delete r[k]); return r; };
function crmFicha_(c) { let k = []; try { k = JSON.parse(c.contactos || '[]'); } catch (e) {} return Object.assign(crmSale_(c), { contactos: Array.isArray(k) ? k : [] }); }

// ---------- consultas ----------
function crmLista_(u) {
  const mid = crmMid_(u), cs = crmLeer_('Clientes').filter(c => crmVe_(u, c, mid)), si = {};
  cs.forEach(c => si[c.clienteId] = 1);
  const de = h => crmLeer_(h).filter(x => si[x.clienteId] && x.activo !== 'no').map(x => crmSale_(x));
  return { version: CRM_VERSION, clientes: cs.map(crmFicha_), trabajos: de('ClientesTrabajos'), actividades: de('ClientesActividades').slice(-3000) };
}
/** Cliente de una obra, para el Centro de Obras. */
function crmObra_(u, proyectoId) {
  const p = sigProyectoVisible_(u, proyectoId);
  const t = crmLeer_('ClientesTrabajos').find(x => x.activo !== 'no' && x.proyectoId === String(p.id));
  const c = t && crmLeer_('Clientes').find(x => x.clienteId === t.clienteId);
  if (!c || !crmVe_(u, c, crmMid_(u))) return { cliente: null };
  const f = crmFicha_(c);
  return { cliente: { clienteId: f.clienteId, nombre: f.nombre, nit: f.nit, telefono: f.telefono, correo: f.correo, ciudad: f.ciudad, contacto: f.contactos[0] || null } };
}

// ---------- cambios ----------
function crmCliente_(u, b) {
  const d = b.cliente || {}, nombre = crmTx_(d.nombre, 140), ps = (b.proyectoIds || []).map(String), mid = crmMid_(u);
  if (nombre.length < 2) throw new Error('Escribe el nombre del cliente.');
  ps.forEach(id => sigProyectoVisible_(u, id));
  const r = crmConCandado_(() => {
    const todos = crmLeer_('Clientes'), x = d.clienteId ? crmDe_(u, d.clienteId) : null, nit = crmNit_(d.nit);
    if (x && d.actualizado && d.actualizado !== x.actualizado) throw new Error('Otra persona cambió esta ficha. Actualiza la página antes de guardar.');
    const dup = nit && todos.find(c => crmNit_(c.nit) === nit && (!x || c.clienteId !== x.clienteId) && crmVe_(u, c, mid));
    if (dup) throw new Error('Ya existe un cliente con ese NIT o cédula: ' + dup.nombre + (dup.estado === 'archivado' ? ' (archivado).' : '.'));
    const ks = (Array.isArray(d.contactos) ? d.contactos : []).slice(0, 30).map(k => ({ nombre: crmTx_(k.nombre, 100), cargo: crmTx_(k.cargo, 80), telefono: crmTx_(k.telefono, 40), correo: crmTx_(k.correo, 120) })).filter(k => k.nombre);
    const n = Math.max(0, ...todos.map(c => +c.clienteId.replace('CLI-', '') || 0)) + 1, hoy = sigAhora_();
    const o = Object.assign({ clienteId: 'CLI-' + ('0000' + n).slice(-Math.max(4, String(n).length)), miembroId: mid, propietario: u.email, estado: 'activo', creado: hoy, creadoPor: crmAutor_(u) }, x || {},
      { tipo: d.tipo === 'Persona' ? 'Persona' : 'Empresa', nombre: nombre, nit: crmTx_(d.nit, 30), ciudad: crmTx_(d.ciudad, 80), direccion: crmTx_(d.direccion, 160), telefono: crmTx_(d.telefono, 40), correo: crmTx_(d.correo, 120), notas: crmTx_(d.notas, 3000), contactos: JSON.stringify(ks), actualizado: hoy, actualizadoPor: crmAutor_(u) });
    crmPone_('Clientes', x && x._fila, o);
    crmEnlaza_(u, o.clienteId, ps);
    return { o: o, nuevo: !x };
  });
  sigBitacora_(u.email, r.o.miembroId, r.nuevo ? 'crm_cliente_creado' : 'crm_cliente_editado', { cliente: r.o.clienteId, obras: ps });
  return { cliente: crmFicha_(r.o) };
}
function crmArchivar_(u, b) {
  const c = crmConCandado_(() => { const x = crmDe_(u, b.clienteId); x.estado = b.archivar === false ? 'activo' : 'archivado'; x.actualizado = sigAhora_(); x.actualizadoPor = crmAutor_(u); crmPone_('Clientes', x._fila, x); return x; });
  sigBitacora_(u.email, c.miembroId, 'crm_cliente_' + c.estado, { cliente: c.clienteId });
  return { cliente: crmFicha_(c) };
}
/** Enlaza obras con un cliente. Si la obra era de otro cliente, pasa a este. Se llama con el candado puesto. */
function crmEnlaza_(u, clienteId, ps) {
  const hoy = sigAhora_(), por = crmAutor_(u);
  ps.forEach(id => {
    const x = crmLeer_('ClientesTrabajos').find(t => t.activo !== 'no' && t.proyectoId === id);
    if (x && x.clienteId === clienteId) return;
    if (x) crmDe_(u, x.clienteId);
    crmPone_('ClientesTrabajos', x && x._fila, Object.assign({ trabajoId: 'TRB-' + Utilities.getUuid().slice(0, 8).toUpperCase(), etapa: 'Obra', proyectoId: id, activo: 'si', creado: hoy, creadoPor: por }, x || {}, { clienteId: clienteId, actualizado: hoy, actualizadoPor: por }));
  });
}
function crmVincular_(u, b) {
  const ps = (b.proyectoIds || []).map(String); ps.forEach(id => sigProyectoVisible_(u, id));
  const mid = crmConCandado_(() => {
    if (b.clienteId) { const c = crmDe_(u, b.clienteId); crmEnlaza_(u, c.clienteId, ps); return c.miembroId; }
    crmLeer_('ClientesTrabajos').filter(t => t.activo !== 'no' && ps.indexOf(t.proyectoId) >= 0).forEach(t => {
      crmDe_(u, t.clienteId);
      /* la obra que nació de una solicitud vuelve a ser solicitud; el enlace directo se desactiva */
      if (t.etapa === 'Obra') t.activo = 'no'; else t.proyectoId = '';
      t.actualizado = sigAhora_(); t.actualizadoPor = crmAutor_(u); crmPone_('ClientesTrabajos', t._fila, t);
    });
    return crmMid_(u);
  });
  sigBitacora_(u.email, mid, b.clienteId ? 'crm_obra_enlazada' : 'crm_obra_desenlazada', { cliente: b.clienteId || '', obras: ps });
  return { ok: true };
}
function crmTrabajo_(u, b) {
  const d = b.trabajo || {}, titulo = crmTx_(d.titulo, 140), pid = String(d.proyectoId || '');
  if (pid) sigProyectoVisible_(u, pid);
  const r = crmConCandado_(() => {
    const L = crmLeer_('ClientesTrabajos'), x = d.trabajoId ? L.find(t => t.trabajoId === d.trabajoId && t.activo !== 'no') : null;
    if (d.trabajoId && !x) throw new Error('Trabajo no encontrado.');
    const c = crmDe_(u, x ? x.clienteId : d.clienteId);
    if (!titulo) throw new Error('Escribe qué trabajo pide el cliente.');
    if (pid && L.some(t => t.activo !== 'no' && t.proyectoId === pid && (!x || t.trabajoId !== x.trabajoId))) throw new Error('Esa obra ya está enlazada con un trabajo.');
    const hoy = sigAhora_(), et = CRM_ETAPAS.indexOf(d.etapa) >= 0 ? d.etapa : (x ? x.etapa : 'Solicitado');
    const o = Object.assign({ trabajoId: 'TRB-' + Utilities.getUuid().slice(0, 8).toUpperCase(), clienteId: c.clienteId, activo: 'si', creado: hoy, creadoPor: crmAutor_(u) }, x || {},
      { titulo: titulo, tipo: crmTx_(d.tipo, 80), ubicacion: crmTx_(d.ubicacion, 160), detalle: crmTx_(d.detalle, 3000), valor: String(d.valor || '').replace(/[^\d]/g, '').slice(0, 15), etapa: et, proyectoId: pid || (x ? x.proyectoId : ''), actualizado: hoy, actualizadoPor: crmAutor_(u) });
    crmPone_('ClientesTrabajos', x && x._fila, o);
    return { o: o, mid: c.miembroId };
  });
  sigBitacora_(u.email, r.mid, 'crm_trabajo_guardado', { cliente: r.o.clienteId, trabajo: r.o.trabajoId, etapa: r.o.etapa, proyecto: r.o.proyectoId });
  return { trabajo: crmSale_(r.o) };
}
function crmActividad_(u, b) {
  const d = b.actividad || {};
  const o = crmConCandado_(() => {
    const x = d.actividadId ? crmLeer_('ClientesActividades').find(t => t.actividadId === d.actividadId && t.activo !== 'no') : null;
    if (d.actividadId && !x) throw new Error('Actividad no encontrada.');
    const c = crmDe_(u, x ? x.clienteId : d.clienteId), v = Object.assign({}, x || {}, d), texto = crmTx_(v.texto, 2000), fecha = crmDia_(String(v.fecha || '').slice(0, 10));
    if (!texto) throw new Error('Escribe la actividad.');
    if (!fecha) throw new Error('Indica la fecha.');
    const y = Object.assign({ actividadId: 'ACT-' + Utilities.getUuid().slice(0, 8).toUpperCase(), clienteId: c.clienteId, activo: 'si', creado: sigAhora_(), autor: crmAutor_(u), email: u.email }, x || {},
      { trabajoId: crmTx_(v.trabajoId, 20), tipo: CRM_ACT.indexOf(v.tipo) >= 0 ? v.tipo : 'Nota', texto: texto, fecha: fecha, hecha: v.hecha === 'no' ? 'no' : 'si' });
    if (b.quitar) y.activo = 'no';
    crmPone_('ClientesActividades', x && x._fila, y);
    return y;
  });
  return { actividad: crmSale_(o) };
}
