/* REDMET — portal estático (GitHub Pages).
 * Muestra las aplicaciones de Google Apps Script en pantalla completa y, según la sesión
 * iniciada en la pestaña "Ingresar", solo las secciones a las que la persona tiene acceso.
 * La sesión (token) la guardan las propias apps de Google. Esta página guarda además una copia
 * para devolvérsela cuando el iPhone/iPad borra los datos de las apps (app de la pantalla de inicio cerrada).
 */
(function () {
  'use strict';
  const C = window.REDMET_CONFIG;
  const $ = id => document.getElementById(id);
  const CLAVE_CACHE = 'redmet_portal_menu';   // solo nombre y secciones, para dibujar el menú al abrir
  const CLAVE_IDIOMA = 'redmet_portal_idioma'; // 'es' | 'en' (elección del botón de idioma)
  let idioma = (function () { try { return localStorage.getItem(CLAVE_IDIOMA) || 'es'; } catch (e) { return 'es'; } })();
  const ingles = () => idioma === 'en';
  const T = (es, en) => ingles() ? en : es;
  const campo = (obj, k) => (ingles() && obj[k + '_en']) || obj[k];

  // Íconos de línea (mismo dibujo en todos los teléfonos y computadoras)
  const SVG = {
    inicio: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',
    ingresar: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/>',
    solicitudes: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    gestion: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
    autonomo: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
    fichas: '<path d="M2 20h20"/><path d="M4 20V9l5 3V9l5 3V5h4l1 15"/>',
    inventarios: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
    laboratorio: '<path d="M9 3h6M10 3v6L4.5 19A1.5 1.5 0 0 0 6 21h12a1.5 1.5 0 0 0 1.5-2L14 9V3"/><path d="M7 15h10"/>',
    permisos: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="m9 15 2 2 4-4"/>',
    planilla: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    candado: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>'
  };
  const icono = (id, tam) => '<svg width="' + (tam || 18) + '" height="' + (tam || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (SVG[id] || SVG.gestion) + '</svg>';

  let sesion = leerCache();       // { nombre, apps: [...] } o null
  let sesionConfirmada = false;   // true cuando la pestaña Ingresar ya respondió
  const vistas = {};              // id → { seccion, iframe }
  const CLAVE_SESION = 'redmet_sesion_copia';
  const leerCopia = () => { try { return JSON.parse(localStorage.getItem(CLAVE_SESION) || sessionStorage.getItem(CLAVE_SESION) || 'null'); } catch (e) { return null; } };
  function guardarCopia(token, recordar) {
    try {
      localStorage.removeItem(CLAVE_SESION); sessionStorage.removeItem(CLAVE_SESION);
      if (token) (recordar ? localStorage : sessionStorage).setItem(CLAVE_SESION, JSON.stringify({ token: String(token), recordar: !!recordar }));
    } catch (e) {}
  }
  let rehidratando = 0;           // hasta esta hora se ignora un "sin sesión" de Ingresar mientras recupera la sesión

  // ---------------------------------------------------------------- sesión
  function leerCache() {
    try { const s = JSON.parse(localStorage.getItem(CLAVE_CACHE) || 'null'); return s && s.nombre ? s : null; } catch (e) { return null; }
  }
  function guardarCache(s) {
    try { if (s) localStorage.setItem(CLAVE_CACHE, JSON.stringify(s)); else localStorage.removeItem(CLAVE_CACHE); } catch (e) {}
  }
  const tieneAcceso = app => app.publica || !!(sesion && (app.todos || sesion.apps.indexOf(app.id) >= 0));

  // ---------- Compartir un PDF u otro archivo generado en una sección (menú "Compartir" del celular) ----------
  // Las secciones corren dentro de marcos de Google que no pueden abrir el menú de compartir; se lo piden al portal.
  function archivoDe(d) {
    const bin = atob(String(d.base64 || '')), arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new File([arr], String(d.nombre || 'REDMET.pdf').replace(/[\\/:*?"<>|]/g, '_'), { type: d.tipo || 'application/pdf' });
  }
  function bajarArchivo(f) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  function hojaCompartir(f) {
    let h = document.getElementById('hojaCompartir');
    if (h) h.remove();
    h = document.createElement('div'); h.id = 'hojaCompartir'; h.className = 'hoja-comp';
    h.innerHTML = '<div class="hc-caja"><b>📄 ' + f.name.replace(/</g, '&lt;') + '</b><div class="hc-bot">' +
      '<button type="button" class="hc-p" id="hcComp">📤 Compartir</button><button type="button" id="hcBaj">⬇️ Descargar</button><button type="button" id="hcCer">Cerrar</button></div></div>';
    document.body.appendChild(h);
    const cerrar = () => h.remove();
    h.querySelector('#hcComp').onclick = function () { navigator.share({ files: [f], title: f.name }).then(cerrar).catch(err => { if (err && err.name === 'AbortError') cerrar(); }); };
    h.querySelector('#hcBaj').onclick = function () { bajarArchivo(f); cerrar(); };
    h.querySelector('#hcCer').onclick = cerrar;
    h.addEventListener('click', ev => { if (ev.target === h) cerrar(); });
  }
  function compartirArchivo(d, e) {
    let f;
    try { f = archivoDe(d); } catch (x) { return; }
    try { e.source.postMessage({ redmet: 'compartir-ok', id: d.id }, e.origin); } catch (x) {}
    const puede = navigator.canShare && navigator.canShare({ files: [f] });
    if (!puede) { bajarArchivo(f); return; }   // computadora o navegador sin menú de compartir: se descarga
    // Se intenta de una vez (el toque en la sección suele bastar); si el navegador pide un toque propio, se muestra la hoja
    navigator.share({ files: [f], title: f.name }).catch(err => { if (!err || err.name !== 'AbortError') hojaCompartir(f); });
  }

  // Mensaje de la pestaña Ingresar (Portal.html): quién ingresó y a qué secciones tiene acceso
  window.addEventListener('message', function (e) {
    let host = '';
    try { host = new URL(e.origin).hostname; } catch (x) { return; }
    if (!/\.googleusercontent\.com$/.test(host)) return;
    const d = e.data || {};
    // Copia de la sesión (iPhone: al cerrar la app de la pantalla de inicio se borran los datos de las secciones)
    if (d.redmet === 'sesion-guardar') { if (vistaDe(e.source)) guardarCopia(d.token, d.recordar); return; }
    if (d.redmet === 'sesion-pedir') {
      const id = vistaDe(e.source), c = leerCopia();
      if (id && c && c.token) {
        vistas[id].rehidrata = true;
        if (id === 'ingresar') rehidratando = Date.now() + 10000;
        try { e.source.postMessage({ redmet: 'sesion-copia', token: c.token, recordar: c.recordar }, e.origin); } catch (x) {}
      }
      return;
    }
    if (d.redmet === 'sesion-recargar') {
      const id = vistaDe(e.source), v = id && vistas[id];
      if (v) {
        v.cargado = false; v.lista = false; v.rehidrata = false;
        const c = v.seccion.querySelector('.cargando'); if (c) c.classList.remove('listo');
        v.iframe.src = v.iframe.src;
      }
      return;
    }
    if (d.redmet === 'idioma-pedir') {   // una sección recién abierta pregunta el idioma (= ya se dibujó)
      try { e.source.postMessage(mensajeIdioma(), '*'); } catch (x) {}
      const id = vistaDe(e.source);
      if (id && vistas[id] && vistas[id].rehidrata) return;   // se va a recargar con la sesión recuperada
      if (id && vistas[id]) { vistas[id].lista = true; if (vistas[id].cargado) setTimeout(() => quitarCargando(id), 350); }
      return;
    }
    if (d.redmet === 'avisos') { pintarAvisos(d); return; }
    if (d.redmet === 'compartir') { compartirArchivo(d, e); return; }
    if (d.redmet !== 'portal-sesion') return;
    if (!d.nombre && Date.now() < rehidratando) return;   // Ingresar todavía no recupera la sesión guardada
    if (d.nombre) rehidratando = 0;
    const nueva = d.nombre ? { nombre: String(d.nombre), apps: Array.isArray(d.apps) ? d.apps.map(String) : [] } : null;
    const cambio = JSON.stringify(nueva) !== JSON.stringify(sesion);
    sesion = nueva;
    sesionConfirmada = true;
    // Usuario configurado en inglés (columna IDIOMA = EN) y sin elección manual: inglés automático
    let elegido = null; try { elegido = localStorage.getItem(CLAVE_IDIOMA); } catch (x) {}
    if (!elegido && d.idioma === 'en' && !ingles()) cambiarIdioma('en', false);
    guardarCache(sesion);
    if (cambio) {
      // Cambió la persona (ingreso o salida): se recargan las apps para que tomen la nueva sesión
      Object.keys(vistas).forEach(function (id) {
        if (id === 'ingresar') return;
        vistas[id].seccion.remove();
        delete vistas[id];
      });
      dibujar();
      const actual = vistaActual();
      if (actual !== 'inicio' && actual !== 'ingresar') mostrar(actual);
    }
    // Recién ingresó con usuario y clave en la pestaña Ingresar: pasa directo a la página de inicio
    if (d.ingreso && nueva && vistaActual() === 'ingresar') location.hash = '#inicio';
  });

  // ---------------------------------------------------------------- menú e inicio
  function tarjetaApp(app) {
    const acceso = tieneAcceso(app);
    const t = document.createElement('a');
    t.className = 'tarjeta' + (acceso ? '' : ' bloqueada');
    t.href = '#' + (acceso ? app.id : 'ingresar');
    t.innerHTML = '<div class="foto"><span class="foto-ico"></span></div><div class="cuerpo"><h3><span class="candado"></span><span class="tit"></span></h3><p></p></div>';
    t.querySelector('.foto-ico').innerHTML = icono(app.id, 40);
    if (app.foto) {
      const img = new Image();
      img.alt = ''; img.loading = 'lazy';
      img.onerror = () => img.remove();   // si no hay foto, queda el ícono
      img.onload = () => t.classList.add('con-foto');
      img.src = app.foto;
      t.querySelector('.foto').appendChild(img);
    }
    if (!acceso) t.querySelector('.candado').innerHTML = icono('candado', 14);
    t.querySelector('.tit').textContent = campo(app, 'nombre');
    t.querySelector('p').textContent = campo(app, 'descripcion');
    t.title = acceso ? T('Abrir', 'Open') : T('Requiere ingresar con su usuario', 'Sign-in required');
    return t;
  }

  function dibujar() {
    const menu = $('menu');
    menu.innerHTML = '';
    const enlace = (id, ico, texto, clase) => {
      const a = document.createElement('a');
      a.href = '#' + id; a.dataset.id = id;
      if (clase) a.className = clase;
      a.innerHTML = '<span class="ico"></span><span></span>';
      a.children[0].innerHTML = icono(ico, 16); a.children[1].textContent = texto;
      menu.appendChild(a);
    };
    enlace('inicio', 'inicio', T('Inicio', 'Home'));
    C.apps.filter(tieneAcceso).forEach(a => enlace(a.id, a.id, campo(a, 'corto')));
    if (!sesion) enlace('ingresar', 'ingresar', T('Ingresar', 'Sign in'), 'cta');

    const btn = $('btnUsuario');
    btn.hidden = !sesion;
    $('btnAvisos').hidden = !sesion;
    if (!sesion) { $('panelAvisos').hidden = true; avisos = { noLeidos: 0, lista: [] }; }
    if (sesion) {
      const partes = sesion.nombre.trim().split(/\s+/);
      btn.textContent = partes[0];
      btn.dataset.ini = (partes[0][0] + (partes[1] ? partes[1][0] : '')).toUpperCase();
      btn.title = sesion.nombre + T(' — ver sesión / salir', ' — session / sign out');
    }

    document.querySelector('.hero').classList.toggle('corta', !!sesion);
    $('subtitulo').textContent = campo(C, 'subtitulo');
    const dia = new Date().getDay();
    const DIAS_ES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
    const DIAS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    // Año nuevo: del 31 de diciembre (desde las 6:00 p. m.) al 7 de enero; después vuelve solo al saludo del día
    const ahora = new Date(), mes = ahora.getMonth(), dm = ahora.getDate();
    const anoNuevo = (mes === 11 && dm === 31 && ahora.getHours() >= 18) || (mes === 0 && dm <= 7);
    const anio = mes === 11 ? ahora.getFullYear() + 1 : ahora.getFullYear();
    const nom = sesion ? sesion.nombre.split(' ')[0] : '';
    $('saludo').textContent = sesion ? (anoNuevo ? T('¡Feliz Año ' + anio + ', ' + nom + '! 🎉', 'Happy New Year ' + anio + ', ' + nom + '! 🎉')
      : T('Feliz ' + DIAS_ES[dia] + ', ', 'Happy ' + DIAS_EN[dia] + ', ') + nom) : campo(C, 'titulo');
    $('textoBienvenida').textContent = sesion ? (anoNuevo ? T('Gracias por un ' + (anio - 1) + ' de trabajo seguro. Que el ' + anio + ' llegue con salud, logros y cero accidentes.',
      'Thank you for a safe ' + (anio - 1) + '. May ' + anio + ' bring health, achievements and zero accidents.') : T('Elija una sección para empezar.', 'Choose a section to start.')) : campo(C, 'texto');
    $('pie').textContent = campo(C, 'pie');
    $('tituloCert').textContent = T('Certificaciones', 'Certifications');
    $('btnIdioma').textContent = ingles() ? 'Español' : 'English';
    document.documentElement.lang = idioma;

    const cont = $('tarjetas');
    cont.innerHTML = '';
    let hayBloqueadas = false;
    const grupos = (C.grupos && C.grupos.length) ? C.grupos : [{ id: '', nombre: '' }];
    grupos.forEach(function (g) {
      const apps = C.apps.filter(a => (!C.grupos || !C.grupos.length || a.grupo === g.id) && (!sesion || tieneAcceso(a)));
      if (!apps.length) return;
      const sec = document.createElement('section');
      sec.className = 'grupo';
      if (g.nombre) {
        const h = document.createElement('h2');
        h.textContent = campo(g, 'nombre');
        if (g.color) h.style.color = g.color;
        sec.appendChild(h);
      }
      const grid = document.createElement('div');
      grid.className = 'tarjetas';
      apps.forEach(a => { if (!tieneAcceso(a)) hayBloqueadas = true; grid.appendChild(tarjetaApp(a)); });
      sec.appendChild(grid);
      cont.appendChild(sec);
    });
    const nota = $('notaAcceso');
    nota.hidden = !hayBloqueadas;
    nota.innerHTML = icono('candado', 14) + '<span></span>';
    nota.lastChild.textContent = T('Requiere ingresar con su usuario.', 'Sign-in required.');
    marcarActiva();
  }

  function marcarActiva() {
    const id = vistaActual();
    Array.prototype.forEach.call($('menu').children, a => a.classList.toggle('activa', a.dataset.id === id));
  }

  // ---------------------------------------------------------------- vistas
  function crearVista(id, url, titulo) {
    let sec = id === 'ingresar' ? $('v-ingresar') : null;
    if (!sec) {
      sec = document.createElement('section');
      sec.id = 'v-' + id; sec.className = 'vista app'; sec.hidden = true;
      sec.innerHTML = '<div class="cargando"><span class="spin"></span>Cargando…</div>';
      $('contenido').appendChild(sec);
    }
    const f = document.createElement('iframe');
    f.title = titulo;
    f.src = url;
    f.setAttribute('allow', 'camera; microphone; clipboard-read; clipboard-write; fullscreen; geolocation');
    f.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
    f.addEventListener('load', () => {
      [0, 1500, 4000, 8000].forEach(ms => setTimeout(() => enviarIdioma(f.contentWindow), ms));
      const v = vistas[id]; if (v) { v.cargado = true; if (v.lista) setTimeout(() => quitarCargando(id), 350); }
      setTimeout(() => quitarCargando(id), 6000);   // respaldo, por si la sección no avisa que ya se dibujó
    });
    sec.insertBefore(f, sec.firstChild);
    vistas[id] = { seccion: sec, iframe: f };
    return vistas[id];
  }

  // La pantalla "Cargando…" se quita cuando la sección ya está dibujada (así no se ve el fondo blanco de Google)
  function quitarCargando(id) {
    const v = vistas[id]; if (!v) return;
    const c = v.seccion.querySelector('.cargando'); if (c) c.classList.add('listo');
  }
  function vistaDe(win) {
    const ids = Object.keys(vistas);
    for (let i = 0; i < ids.length; i++) {
      let w = win;
      try {
        for (let n = 0; n < 6 && w; n++) {
          if (w === vistas[ids[i]].iframe.contentWindow) return ids[i];
          if (w === w.parent) break;
          w = w.parent;
        }
      } catch (e) {}
    }
    return '';
  }

  function vistaActual() {
    const id = decodeURIComponent((location.hash || '#inicio').slice(1)) || 'inicio';
    return id === 'ingresar' || C.apps.some(a => a.id === id) ? id : 'inicio';
  }

  function mostrar(id) {
    const app = C.apps.find(a => a.id === id);
    if (app && !tieneAcceso(app)) {   // sin ingresar → Ingresar; con sesión pero sin permiso → Inicio
      id = sesion ? 'inicio' : 'ingresar';
      history.replaceState(null, '', '#' + id);
    }
    if (id !== 'inicio' && !vistas[id] && app) crearVista(id, app.url, app.nombre);
    document.querySelectorAll('.vista').forEach(v => { v.hidden = v.id !== 'v-' + id; });
    document.title = (app ? campo(app, 'nombre') + ' · ' : id === 'ingresar' ? T('Ingresar · ', 'Sign in · ') : '') + 'REDMET · Orotex';
    marcarActiva();
    const act = $('menu').querySelector('a.activa');
    if (act && act.scrollIntoView) act.scrollIntoView({ block: 'nearest', inline: 'center' });
  }

  // ---------------------------------------------------------------- campana de avisos
  // Los avisos los lee la pestaña Ingresar (Google) y los envía aquí; esta página nunca ve el token.
  let avisos = { noLeidos: 0, lista: [] };
  function enviarPortal(msg, win, nivel) {
    win = win || (vistas.ingresar && vistas.ingresar.iframe.contentWindow);
    if (!win || (nivel || 0) > 4) return;
    try { win.postMessage(msg, '*'); } catch (e) {}
    let n = 0; try { n = win.frames.length; } catch (e) {}
    for (let i = 0; i < n; i++) { try { enviarPortal(msg, win.frames[i], (nivel || 0) + 1); } catch (e) {} }
  }
  function pintarAvisos(d) {
    avisos = { noLeidos: Number(d.noLeidos) || 0, lista: Array.isArray(d.lista) ? d.lista : [] };
    const num = $('avNum');
    num.hidden = !avisos.noLeidos;
    num.textContent = avisos.noLeidos > 99 ? '99+' : String(avisos.noLeidos);
    $('btnAvisos').title = T('Avisos', 'Notifications') + (avisos.noLeidos ? ' (' + avisos.noLeidos + ')' : '');
    $('paTit').textContent = T('Avisos', 'Notifications');
    $('paTodos').textContent = T('Marcar todos como leídos', 'Mark all as read');
    $('paTodos').hidden = !avisos.noLeidos;
    const l = $('paLista');
    l.innerHTML = '';
    if (!avisos.lista.length) { l.innerHTML = '<div class="pa-vacio"></div>'; l.firstChild.textContent = T('No tiene avisos.', 'No notifications.'); return; }
    avisos.lista.forEach(function (a) {
      const it = document.createElement('div');
      it.className = 'pa-item' + (a.leido ? '' : ' nuevo');
      it.innerHTML = '<div class="f"></div><div class="t"></div>';
      it.querySelector('.f').textContent = a.fecha + (a.leido ? '' : T(' · nuevo', ' · new'));
      it.querySelector('.t').textContent = String(a.texto || '').slice(0, 400);
      it.onclick = function () {
        if (!a.leido) enviarPortal({ redmet: 'avisos-leer', ids: [a.id] });
        $('panelAvisos').hidden = true;
        if (a.seccion && C.apps.some(x => x.id === a.seccion)) location.hash = '#' + a.seccion;
      };
      l.appendChild(it);
    });
  }
  $('btnAvisos').addEventListener('click', function (ev) {
    ev.stopPropagation();
    const p = $('panelAvisos');
    p.hidden = !p.hidden;
    if (!p.hidden) enviarPortal({ redmet: 'avisos-pedir' });
  });
  $('paTodos').addEventListener('click', function (ev) { ev.stopPropagation(); enviarPortal({ redmet: 'avisos-leer', ids: 'todos' }); });
  $('panelAvisos').addEventListener('click', ev => ev.stopPropagation());
  document.addEventListener('click', () => { $('panelAvisos').hidden = true; });

  // ---------------------------------------------------------------- idioma (un solo botón para todo)
  // Cada sección de Google escucha este mensaje: traduce su contenido y oculta su propio botón.
  function mensajeIdioma() { return { redmet: 'idioma', idioma: idioma, ocultarBoton: true }; }
  function enviarIdioma(win, nivel) {
    if (!win || (nivel || 0) > 4) return;
    try { win.postMessage(mensajeIdioma(), '*'); } catch (e) {}
    let n = 0; try { n = win.frames.length; } catch (e) {}
    for (let i = 0; i < n; i++) { try { enviarIdioma(win.frames[i], (nivel || 0) + 1); } catch (e) {} }
  }
  function cambiarIdioma(nuevo, guardar) {
    idioma = nuevo === 'en' ? 'en' : 'es';
    if (guardar !== false) { try { localStorage.setItem(CLAVE_IDIOMA, idioma); } catch (e) {} }
    dibujar();
    mostrar(vistaActual());
    Object.keys(vistas).forEach(id => enviarIdioma(vistas[id].iframe.contentWindow));
  }
  $('btnIdioma').addEventListener('click', () => cambiarIdioma(ingles() ? 'es' : 'en'));

  // ---------------------------------------------------------------- inicio
  $('certificaciones').textContent = C.certificaciones;
  $('btnUsuario').addEventListener('click', () => { location.hash = '#ingresar'; });
  window.addEventListener('hashchange', () => mostrar(vistaActual()));

  // La pestaña Ingresar se carga desde el principio (oculta): confirma la sesión y la comparte con las apps
  crearVista('ingresar', C.portal, 'Ingresar');
  dibujar();
  mostrar(vistaActual());

  // Si la pestaña Ingresar no responde (sin conexión, bloqueada), se conserva el menú guardado
  setTimeout(() => { if (!sesionConfirmada) console.warn('REDMET: la pestaña Ingresar no respondió; se usa el menú guardado.'); }, 20000);

  // Instalable como app en el celular / computadora
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
