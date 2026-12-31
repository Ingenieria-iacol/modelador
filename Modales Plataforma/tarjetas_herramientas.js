/* TARJETAS DE HERRAMIENTAS · Ir, Tutorial, Curso y Saber más
   Pinta las tarjetas dentro de #lista-herramientas. Con data-grupo="…" usa GRUPOS (AppsPlataforma/fichas_tecnologias_basicas.js);
   sin él, todas las aplicaciones de Labs: HERRAMIENTAS (AppsPlataforma/catalogo.html).
   Tutoriales, cursos y guías: FICHAS y AULAS (AppsPlataforma/fichas_herramientas.js).
   Una aplicación nueva en HERRAMIENTAS aparece sola; sin ficha muestra solo Ir y Saber más.
   Enlace directo a una sección: ...html#cpd-tutorial, #cpd-curso o #cpd-saber
   En una página sin #lista-herramientas (Extensiones) no pinta tarjetas: solo ofrece la ventana en window.VENTANA_FICHA. */
(function () {
  'use strict';
  const CATALOGO = '../AppsPlataforma/catalogo.html', CLIPS = '../Videos Plataforma/tutoriales/', FOTOS = '../ImagenesPlataformas/web/tutoriales/';
  const CAMPUS = '../Modales Plataforma/ModalDeCursosPerfilAcademico_V1.html?programa=';
  const lista = document.getElementById('lista-herramientas');
  const suelta = !lista; // la ventana se usa sin tarjetas y sin tocar la dirección de la página
  const FICHAS = window.FICHAS || {}, AULAS = window.AULAS || {};
  const SECCIONES = [['tutorial', 'Tutorial'], ['curso', 'Curso'], ['saber', 'Saber más']];
  const ICONO = {
    ir: '<path d="M5 12h14M12 5l7 7-7 7"/>', tutorial: '<path d="M7 4l13 8-13 8z"/>',
    curso: '<path d="M22 10L12 5 2 10l10 5 10-5zM6 12v5c3 2.5 9 2.5 12 0v-5"/>', saber: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    cerrar: '<path d="M18 6L6 18M6 6l12 12"/>'
  };
  const icono = n => `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONO[n]}</svg>`;
  function el(tag, clase, texto) { const e = document.createElement(tag); if (clase) e.className = clase; if (texto != null) e.textContent = texto; return e; }
  function enlace(clase, texto, url, fuera) { const a = el('a', clase, texto); a.href = url; if (fuera) { a.target = '_blank'; a.rel = 'noopener'; } return a; }
  const claveDe = h => h.clave || String(h.id);
  const grupo = suelta ? 'extensiones' : lista.dataset.grupo;
  // Las de Labs abren dentro de Labs, sin pasar por el menú; las demás abren su propia página.
  const urlDe = h => grupo ? h.url : CATALOGO + '?app=' + encodeURIComponent(claveDe(h));
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tiene = (h, s) => { const f = FICHAS[claveDe(h)]; return s === 'saber' || !!(f && (s === 'tutorial' ? f.clip : f.cursos || f.sinCurso)); };

  document.head.appendChild(el('style', '', `
  .th{display:grid;grid-template-columns:180px 1fr;gap:12px 20px;padding:15px;border-radius:8px;border:1px solid transparent;transition:background-color .25s,border-color .25s}
  .th:hover,.th:focus-within{background:rgba(37,37,37,.8);border-color:rgba(37,99,235,.35)}
  .th-foto{position:relative;display:block;height:110px;border-radius:4px;overflow:hidden;background:#333}
  .th-foto img,.th-foto video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
  .th-foto video{opacity:0;transition:opacity .3s}.th-foto video.on{opacity:1}
  .th h4{font-size:1rem;margin-bottom:5px}.th h4 a{color:#fff;text-decoration:none}.th h4 a:hover{text-decoration:underline}
  .th p{font-size:.85rem;color:#b3b3b3;line-height:1.45;display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden}
  .th-bot{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:8px}
  .th-b{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:36px;padding:6px 14px;border-radius:18px;border:1px solid #555;background:rgba(40,40,40,.7);color:#fff;font:600 .85rem Inter,sans-serif;text-decoration:none;cursor:pointer;transition:background-color .2s,border-color .2s}
  .th-b:hover{background:#3a3a3a;border-color:#999}.th-b.ir{background:#2563EB;border-color:#2563EB;padding-inline:20px}.th-b.ir:hover{background:#1d4ed8}
  .th a:focus-visible,.th button:focus-visible,.fh a:focus-visible,.fh button:focus-visible{outline:2px solid #7db0ff;outline-offset:2px}
  .fh{width:min(860px,calc(100vw - 24px));max-height:calc(100dvh - 24px);margin:auto;padding:0;border:0;border-radius:10px;background:#181818;color:#fff;font-family:Inter,sans-serif;box-shadow:0 0 60px #000;overflow:auto}
  .fh::backdrop{background:rgba(0,0,0,.8)}
  .fh-top{position:sticky;top:0;z-index:3;display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;padding:14px 64px 0 24px;background:#181818;border-bottom:1px solid #333}
  .fh-top h2{flex:1 1 100%;font-size:1.25rem;line-height:1.25}
  .fh-tabs{display:flex;gap:22px}.fh-tabs button{background:none;border:0;border-bottom:3px solid transparent;color:#b3b3b3;font:600 .95rem Inter,sans-serif;padding:10px 0;cursor:pointer}
  .fh-tabs button:hover{color:#fff}.fh-tabs [aria-selected=true]{color:#fff;border-color:#2563EB}
  .fh-x{position:absolute;right:14px;top:12px;width:40px;height:40px;border-radius:50%;border:0;background:#2b2b2b;color:#fff;display:grid;place-items:center;cursor:pointer}.fh-x:hover{background:#fff;color:#000}
  .fh-cu{padding:20px 24px;line-height:1.55;font-size:.95rem;color:#d6d6d6}
  .fh-cu h3{color:#fff;font-size:1.02rem;margin:22px 0 8px}.fh-cu h3:first-child{margin-top:0}.fh-cu p{margin-bottom:10px;max-width:72ch}
  .fh-cu ul,.fh-cu ol{padding-left:22px;max-width:72ch}.fh-cu li{margin-bottom:6px}
  .fh-v{position:relative;aspect-ratio:16/9;max-width:max(440px,calc((100dvh - 440px)*16/9));margin-inline:auto;background:#000;border-radius:6px;overflow:hidden}.fh-v video,.fh-v iframe{width:100%;height:100%;border:0;display:block}
  .fh-pasos{list-style:none;padding:0!important;margin-top:14px;display:grid;gap:4px;max-width:none!important}.fh-pasos li{margin:0}
  .fh-pasos button{width:100%;display:flex;gap:12px;align-items:center;text-align:left;padding:9px 12px;border:0;border-radius:6px;background:none;color:#c4c4c4;font:500 .95rem Inter,sans-serif;cursor:pointer}
  .fh-pasos button:hover{background:#242424}.fh-pasos button b{flex:none;width:26px;height:26px;border-radius:50%;background:#333;color:#fff;display:grid;place-items:center;font-size:.82rem}
  .fh-pasos [aria-current]{background:#1c2740;color:#fff}.fh-pasos [aria-current] b{background:#2563EB}
  .fh-nota{color:#a3a3a3;font-size:.86rem;margin-top:12px}
  .fh-clase{padding:12px 0;border-top:1px solid #333}.fh-clase strong{color:#fff}.fh-clase span{display:block;color:#b3b3b3;font-size:.9rem}
  .fh-pie{position:sticky;bottom:0;display:flex;flex-wrap:wrap;gap:10px;padding:14px 24px;background:#181818;border-top:1px solid #333}
  .th-aviso{padding:15px;color:#b3b3b3}.th-aviso a{color:#7db0ff}
  @media(max-width:768px){.th{grid-template-columns:1fr;padding:12px 0}.th-foto{height:auto;aspect-ratio:16/9}.th-bot{display:grid;grid-template-columns:1fr 1fr}.th-b{min-height:44px}
    .fh{width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;border-radius:0}.fh-top{padding-left:16px}.fh-cu{padding:16px}.fh-pie{padding:12px 16px}.fh-pie .th-b{flex:1 1 auto}}
  `));

  // --- Ventana con Tutorial, Curso y Saber más ---
  const v = el('dialog', 'fh'); v.setAttribute('aria-labelledby', 'fh-t'); document.body.appendChild(v);
  let actual = null, conHistoria = false;

  function tutorial(h, c) {
    const f = FICHAS[claveDe(h)], marco = el('div', 'fh-v'), video = el('video');
    Object.assign(video, { src: encodeURI(CLIPS + f.clip + '.mp4'), poster: FOTOS + f.clip + '.webp', muted: true, playsInline: true, controls: true, preload: 'auto' });
    video.setAttribute('aria-label', 'Tutorial corto de ' + h.nombre);
    marco.append(video); c.append(marco);
    const ol = el('ol', 'fh-pasos');
    const bot = f.pasos.map(([s, t], i) => {
      const li = el('li'), b = el('button'); b.type = 'button'; b.append(el('b', '', i + 1), el('span', '', t));
      b.onclick = () => { if (!video.isConnected) marco.replaceChildren(video); v.scrollTo({ top: 0, behavior: quieto ? 'auto' : 'smooth' }); video.currentTime = s + .05; video.play().catch(() => {}); };
      li.append(b); ol.append(li); return b;
    });
    const marcar = () => { let k = 0; f.pasos.forEach(([s], i) => { if (video.currentTime >= s) k = i; }); bot.forEach((b, i) => i === k ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')); };
    video.addEventListener('timeupdate', marcar); marcar(); c.append(ol);
    if (f.nota) c.append(el('p', 'fh-nota', f.nota));
    if (f.video) {
      const b = el('button', 'th-b', 'Ver el video completo'); b.type = 'button'; b.style.marginTop = '12px';
      b.onclick = () => { video.pause(); const i = el('iframe'); i.src = 'https://www.youtube-nocookie.com/embed/' + f.video + '?autoplay=1&rel=0'; i.title = 'Video completo de ' + h.nombre; i.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; i.allowFullscreen = true; marco.replaceChildren(i); marco.scrollIntoView({ block: 'center' }); };
      c.append(b);
    }
    if (!quieto) video.play().catch(() => {});
  }

  function curso(h, c) {
    const f = FICHAS[claveDe(h)];
    if (!f.cursos) { c.append(el('p', '', f.sinCurso)); return; }
    c.append(el('p', '', 'Estas son las clases donde se trabaja con esta herramienta. ' + (f.cursos.some(x => AULAS[x.programa].url) ? 'El aula se abre con la cuenta de Google con la que te inscribiste.' : '')));
    [...new Set(f.cursos.map(x => x.programa))].forEach(id => {
      const a = AULAS[id]; c.append(el('h3', '', a.nombre));
      f.cursos.filter(x => x.programa === id).forEach(x => { const d = el('div', 'fh-clase'); d.append(el('strong', '', (x.codigo ? x.codigo + ' · ' : '') + x.nombre), el('span', '', x.practica)); c.append(d); });
      const b = el('div', 'th-bot'); if (a.url) b.append(enlace('th-b', 'Abrir el aula en Classroom', a.url, true)); b.append(enlace('th-b', a.url ? 'Ver el programa en el Campus' : 'Ver el curso en el Campus', CAMPUS + id, suelta)); c.append(b);
    });
    c.append(el('p', 'fh-nota', 'Si todavía no estás inscrito, entra primero al programa desde el Campus: allí están el contenido y el código de clase.'));
  }

  function saber(h, c) {
    const f = FICHAS[claveDe(h)] || {}, lista = (tag, l) => { const u = el(tag); l.forEach(t => u.append(el('li', '', t))); return u; };
    c.append(el('h3', '', '¿Para qué sirve?'), el('p', '', h.descripcion || h.resumen));
    if (h.funciones && h.funciones.length) c.append(el('h3', '', 'Qué puedes hacer'), lista('ul', h.funciones));
    (f.guia || []).forEach(s => { c.append(el('h3', '', s.t)); if (s.n) c.append(lista('ol', s.n)); (s.p || []).forEach(t => c.append(el('p', '', t))); });
    if (h.alcance) c.append(el('h3', '', 'Alcance'), el('p', '', h.alcance));
    if (f.manual) { const b = el('div', 'th-bot'); b.append(enlace('th-b', f.manual.texto, f.manual.url, true)); c.append(b); }
  }

  function pintar(h, s) {
    actual = h; v.replaceChildren();
    const top = el('div', 'fh-top'), t = el('h2', '', h.nombre), tabs = el('div', 'fh-tabs'), x = el('button', 'fh-x'), c = el('div', 'fh-cu'), pie = el('div', 'fh-pie');
    t.id = 'fh-t'; x.type = 'button'; x.setAttribute('aria-label', 'Cerrar'); x.innerHTML = icono('cerrar'); x.onclick = cerrar;
    tabs.setAttribute('role', 'tablist'); c.setAttribute('role', 'tabpanel');
    SECCIONES.filter(([k]) => tiene(h, k)).forEach(([k, n]) => {
      const b = el('button', '', n); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', k === s);
      b.onclick = () => { if (!suelta) history.replaceState(history.state, '', '#' + claveDe(h) + '-' + k); pintar(h, k); v.querySelector('[aria-selected=true]').focus(); }; tabs.append(b);
    });
    top.append(t, tabs, x); const ir = enlace('th-b ir', 'Ir a la herramienta', urlDe(h)); ir.insertAdjacentHTML('beforeend', icono('ir')); pie.append(ir);
    v.append(top, c); if (!suelta) v.append(pie); ({ tutorial, curso, saber })[s](h, c); v.scrollTop = 0;
  }
  function abrir(h, s) { pintar(h, s); if (!v.open) v.showModal(); if (!suelta) document.documentElement.style.overflow = 'hidden'; }
  function ocultar() { if (!v.open) return; v.close(); v.replaceChildren(); if (!suelta) document.documentElement.style.overflow = ''; actual = null; }
  // Con el botón «atrás» del teléfono también se cierra la ventana.
  function cerrar() { if (suelta) { ocultar(); return; } if (conHistoria) { conHistoria = false; history.back(); } else history.replaceState(null, '', location.pathname + location.search); ocultar(); }
  v.addEventListener('cancel', e => { e.preventDefault(); cerrar(); });
  v.addEventListener('click', e => { if (e.target === v) cerrar(); });

  if (suelta) {
    const todas = Object.values(window.GRUPOS || {}).flat();
    window.VENTANA_FICHA = {
      buscar: url => todas.find(h => h.url === url),
      secciones: h => SECCIONES.filter(([k]) => tiene(h, k)),
      icono, abrir
    };
    return;
  }

  // --- Tarjetas ---
  function tarjeta(h) {
    const f = FICHAS[claveDe(h)], d = el('article', 'th'), foto = enlace('th-foto', '', urlDe(h)), info = el('div'), h4 = el('h4'), bot = el('div', 'th-bot'), img = el('img');
    foto.setAttribute('aria-label', 'Ir a ' + h.nombre); foto.tabIndex = -1; img.src = h.imagen; img.alt = ''; img.loading = 'lazy'; foto.append(img);
    h4.append(enlace('', h.nombre, urlDe(h))); info.append(h4, el('p', '', h.resumen || h.descripcion));
    const ir = enlace('th-b ir', 'Ir', urlDe(h)); ir.setAttribute('aria-label', 'Ir a ' + h.nombre); ir.insertAdjacentHTML('beforeend', icono('ir')); bot.append(ir);
    SECCIONES.filter(([k]) => tiene(h, k)).forEach(([k, n]) => {
      const b = el('button', 'th-b'); b.type = 'button'; b.innerHTML = icono(k); b.append(n); b.setAttribute('aria-label', n + ': ' + h.nombre);
      b.onclick = () => { history.pushState({ fh: 1 }, '', '#' + claveDe(h) + '-' + k); conHistoria = true; abrir(h, k); }; bot.append(b);
    });
    // Vista previa: al dejar el cursor sobre la tarjeta, el tutorial se mueve en la miniatura
    if (f && f.clip && !quieto && matchMedia('(hover: hover)').matches) {
      let espera, clip;
      d.addEventListener('mouseenter', () => { espera = setTimeout(() => { clip = el('video'); Object.assign(clip, { muted: true, loop: true, playsInline: true, src: encodeURI(CLIPS + f.clip + '.mp4') }); clip.onplaying = () => clip && clip.classList.add('on'); foto.append(clip); clip.play().catch(() => {}); }, 450); });
      d.addEventListener('mouseleave', () => { clearTimeout(espera); if (clip) { clip.pause(); clip.remove(); clip = null; } });
    }
    d.append(foto, info, bot); return d;
  }

  const deLabs = () => fetch(CATALOGO, { cache: 'no-cache' }).then(r => r.ok ? r.text() : Promise.reject(r.status)).then(txt => {
    const i = txt.indexOf('const HERRAMIENTAS = ['), f = txt.indexOf('\n];', i);
    if (i < 0 || f < 0) throw new Error('Formato del catálogo no reconocido');
    return new Function('return ' + txt.slice(i + 'const HERRAMIENTAS = '.length, f + 2))();
  });
  Promise.resolve(grupo ? window.GRUPOS[grupo] : deLabs()).then(hs => {
    lista.replaceChildren(...hs.map(tarjeta));
    const segunDireccion = () => {
      const m = /^#(.+)-(tutorial|curso|saber)$/.exec(decodeURIComponent(location.hash)), h = m && hs.find(x => claveDe(x) === m[1]);
      if (h && tiene(h, m[2])) { conHistoria = !!(history.state && history.state.fh); abrir(h, m[2]); } else { conHistoria = false; ocultar(); }
    };
    addEventListener('popstate', segunDireccion); addEventListener('pageshow', e => { if (e.persisted) segunDireccion(); }); segunDireccion();
  }).catch(e => {
    console.error('No se pudo leer el catálogo:', e);
    const p = el('p', 'th-aviso', 'No se pudieron cargar las aplicaciones. '); p.append(enlace('', 'Ábrelas desde Labs', CATALOGO)); lista.replaceChildren(p);
  });
})();
