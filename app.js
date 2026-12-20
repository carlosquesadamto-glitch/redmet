/* REDMET — portal estático (GitHub Pages).
 * Muestra las aplicaciones de Google Apps Script en pantalla completa y, según la sesión
 * iniciada en la pestaña "Ingresar", solo las secciones a las que la persona tiene acceso.
 * La sesión (token) nunca pasa por esta página: la guardan las propias apps de Google.
 */
(function () {
  'use strict';
  const C = window.REDMET_CONFIG;
  const $ = id => document.getElementById(id);
  const CLAVE_CACHE = 'redmet_portal_menu';   // solo nombre y secciones, para dibujar el menú al abrir
  const CLAVE_IDIOMA = 'redmet_portal_idioma'; // 'es' | 'en' (elección del botón 🌐)
  let idioma = (function () { try { return localStorage.getItem(CLAVE_IDIOMA) || 'es'; } catch (e) { return 'es'; } })();
  const ingles = () => idioma === 'en';
  const T = (es, en) => ingles() ? en : es;
  const campo = (obj, k) => (ingles() && obj[k + '_en']) || obj[k];

  let sesion = leerCache();       // { nombre, apps: [...] } o null
  let sesionConfirmada = false;   // true cuando la pestaña Ingresar ya respondió
  const vistas = {};              // id → { seccion, iframe }

  // ---------------------------------------------------------------- sesión
  function leerCache() {
    try { const s = JSON.parse(localStorage.getItem(CLAVE_CACHE) || 'null'); return s && s.nombre ? s : null; } catch (e) { return null; }
  }
  function guardarCache(s) {
    try { if (s) localStorage.setItem(CLAVE_CACHE, JSON.stringify(s)); else localStorage.removeItem(CLAVE_CACHE); } catch (e) {}
  }
  const tieneAcceso = app => app.publica || !!(sesion && sesion.apps.indexOf(app.id) >= 0);

  // Mensaje de la pestaña Ingresar (Portal.html): quién ingresó y a qué secciones tiene acceso
  window.addEventListener('message', function (e) {
    let host = '';
    try { host = new URL(e.origin).hostname; } catch (x) { return; }
    if (!/\.googleusercontent\.com$/.test(host)) return;
    const d = e.data || {};
    if (d.redmet === 'idioma-pedir') {   // una sección recién abierta pregunta el idioma
      try { e.source.postMessage(mensajeIdioma(), '*'); } catch (x) {}
      return;
    }
    if (d.redmet === 'avisos') { pintarAvisos(d); return; }
    if (d.redmet !== 'portal-sesion') return;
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
  });

  // ---------------------------------------------------------------- menú e inicio
  function dibujar() {
    const menu = $('menu');
    menu.innerHTML = '';
    const enlace = (id, icono, texto) => {
      const a = document.createElement('a');
      a.href = '#' + id; a.dataset.id = id;
      a.innerHTML = '<span class="ico"></span><span></span>';
      a.children[0].textContent = icono; a.children[1].textContent = texto;
      menu.appendChild(a);
    };
    enlace('inicio', '🏠', T('Inicio', 'Home'));
    C.apps.filter(tieneAcceso).forEach(a => enlace(a.id, a.icono, campo(a, 'corto')));
    if (!sesion) enlace('ingresar', '🔐', T('Ingresar', 'Sign in'));

    const btn = $('btnUsuario');
    btn.hidden = !sesion;
    $('btnAvisos').hidden = !sesion;
    if (!sesion) { $('panelAvisos').hidden = true; avisos = { noLeidos: 0, lista: [] }; }
    if (sesion) { btn.textContent = '👤 ' + sesion.nombre.split(' ')[0]; btn.title = sesion.nombre + T(' — ver sesión / salir', ' — session / sign out'); }

    $('saludo').textContent = sesion ? T('Hola, ', 'Hello, ') + sesion.nombre : T('Bienvenido a REDMET', 'Welcome to REDMET');
    $('textoBienvenida').textContent = T('Desde esta página usted puede crear y consultar solicitudes de mantenimiento, dar seguimiento a los trabajos y acceder a las fichas de proceso. Toque una tarjeta o use la barra superior para navegar.',
      'From this page you can create and track maintenance requests, follow up on work orders and access the process sheets. Tap a card or use the top bar to navigate.');
    $('subtitulo').textContent = campo(C, 'subtitulo');
    $('pie').textContent = campo(C, 'pie');
    $('tituloCert').textContent = T('Certificaciones', 'Certifications');
    $('btnIdioma').textContent = ingles() ? '🌐 Español' : '🌐 English';
    document.documentElement.lang = idioma;
    const cont = $('tarjetas');
    cont.innerHTML = '';
    C.apps.forEach(function (app) {
      const acceso = tieneAcceso(app);
      if (sesion && !acceso) return;   // con sesión: solo las secciones permitidas
      const t = document.createElement('a');
      t.className = 'tarjeta' + (acceso ? '' : ' bloqueada');
      t.href = '#' + (acceso ? app.id : 'ingresar');
      t.innerHTML = '<div class="foto"></div><div class="cuerpo"><h3></h3><p></p><div class="acceso"></div></div>';
      t.querySelector('.foto').textContent = app.icono;
      if (app.foto) {
        const img = new Image();
        img.alt = ''; img.loading = 'lazy';
        img.onerror = () => img.remove();   // si no hay foto, queda el ícono
        img.src = app.foto;
        t.querySelector('.foto').appendChild(img);
      }
      t.querySelector('h3').textContent = (acceso ? '' : '🔒 ') + campo(app, 'nombre');
      t.querySelector('p').textContent = campo(app, 'descripcion');
      t.querySelector('.acceso').textContent = acceso ? T('Abrir →', 'Open →') : T('Requiere ingresar con su usuario', 'Sign-in required');
      cont.appendChild(t);
    });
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
      const c = sec.querySelector('.cargando'); if (c) c.classList.add('listo');
      [0, 1500, 4000, 8000].forEach(ms => setTimeout(() => enviarIdioma(f.contentWindow), ms));
    });
    sec.insertBefore(f, sec.firstChild);
    vistas[id] = { seccion: sec, iframe: f };
    return vistas[id];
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

  // ---------------------------------------------------------------- campana 🔔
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
  $('subtitulo').textContent = C.subtitulo;
  $('certificaciones').textContent = C.certificaciones;
  $('pie').textContent = C.pie;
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
