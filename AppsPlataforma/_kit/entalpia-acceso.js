/* CONTROL DE INGRESO · ENTALPÍA LAB
   Se carga al inicio del <head> de cada aplicativo, curso y extensión (ver herramientas/aplicar_acceso.py).
   - Sin sesión vigente envía al ingreso, que después devuelve a la página pedida.
   - Acepta la sesión del ingreso (entalpiaSesion, 2 h sin actividad) la del Portal de Proyectos (isoflux_ses)
     y la de Isoflux o el mundo VR (isoflux_sesion, en la pestaña).
   - Confirma la sesión con el servidor del portal como máximo cada 10 minutos. Si el servidor no responde, no bloquea.
   - Solo decide al abrir la página: nunca interrumpe un trabajo en curso.
   LÍMITE: es un control en el navegador; no impide que alguien con conocimientos técnicos lea el código. */
(function () {
  'use strict';
  if (location.protocol === 'file:') return;
  var API = 'https://script.google.com/macros/s/AKfycbzPsHZ7TjSHExWu3dEboPC1_WXl5KMfisX3DKo4SOtQM2PYa66HF7ba0Ary8eET5N08/exec';
  var INGRESO = '/Modales%20Plataforma/interfazDeOpcionInicio.html';
  var CLAVE = 'entalpiaSesion', PORTAL = 'isoflux_ses', ISOFLUX = 'isoflux_sesion', VERIF = 'entalpiaVerificada';
  var INACTIVIDAD = 2 * 3600e3, REVISAR = 10 * 60e3;

  function leer(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function poner(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function quitar(k) { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch (e) {} }

  function sesion() {
    var s = leer(CLAVE), hoy = Date.now();
    if (s && s.t && hoy - (+s.ultimaActividad || 0) < INACTIVIDAD) return { k: CLAVE, t: s.t };
    var p = leer(PORTAL);
    if (p && p.t && +p.exp > hoy) return { k: PORTAL, t: p.t };
    try { var i = JSON.parse(sessionStorage.getItem(ISOFLUX) || 'null'); if (i && i.t) return { k: ISOFLUX, t: i.t }; } catch (e) {}
    return null;
  }

  function alIngreso(vencida) {
    var raiz = document.documentElement;
    if (raiz) raiz.style.visibility = 'hidden';
    var w = window;
    try { if (window.top.location.origin === location.origin) w = window.top; } catch (e) {}
    var l = w.location;
    l.replace(INGRESO + '?volver=' + encodeURIComponent(l.pathname + l.search + l.hash) + (vencida ? '#expired' : ''));
  }

  var s = sesion();
  if (!s) { var habia = !!leer(CLAVE); quitar(CLAVE); alIngreso(habia); return; }

  // Mantiene viva la sesión mientras se trabaja (como máximo una escritura por minuto).
  var ultima = 0;
  function actividad() {
    var hoy = Date.now();
    if (hoy - ultima < 60e3) return;
    ultima = hoy;
    var x = leer(CLAVE);
    if (x && x.t) { x.ultimaActividad = hoy; poner(CLAVE, x); }
  }
  actividad();
  ['pointerdown', 'keydown'].forEach(function (e) { addEventListener(e, actividad, { passive: true, capture: true }); });

  var v = leer(VERIF);
  if (v && v.t === s.t.slice(-12) && Date.now() - v.f < REVISAR) return;
  fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ a: 'sgcPlanoServidor', t: s.t }) })
    .then(function (r) { return r.json(); })
    .then(function (j) {
      if (j && j.error) {
        if (/sesi[oó]n|token|expir|vencid|ingres/i.test(j.error)) { quitar(s.k); quitar(VERIF); alIngreso(true); }
        return;
      }
      poner(VERIF, { t: s.t.slice(-12), f: Date.now() });
    })
    .catch(function () { /* sin conexión: no se bloquea a quien ya ingresó */ });
})();
