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
    if (d.redmet !== 'portal-sesion') return;
    const nueva = d.nombre ? { nombre: String(d.nombre), apps: Array.isArray(d.apps) ? d.apps.map(String) : [] } : null;
    const cambio = JSON.stringify(nueva) !== JSON.stringify(sesion);
    sesion = nueva;
    sesionConfirmada = true;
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
    enlace('inicio', '🏠', 'Inicio');
    C.apps.filter(tieneAcceso).forEach(a => enlace(a.id, a.icono, a.corto));
    if (!sesion) enlace('ingresar', '🔐', 'Ingresar');

    const btn = $('btnUsuario');
    btn.hidden = !sesion;
    if (sesion) { btn.textContent = '👤 ' + sesion.nombre.split(' ')[0]; btn.title = sesion.nombre + ' — ver sesión / salir'; }

    $('saludo').textContent = sesion ? 'Hola, ' + sesion.nombre : 'Bienvenido a REDMET';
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
      t.querySelector('h3').textContent = (acceso ? '' : '🔒 ') + app.nombre;
      t.querySelector('p').textContent = app.descripcion;
      t.querySelector('.acceso').textContent = acceso ? 'Abrir →' : 'Requiere ingresar con su usuario';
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
    f.addEventListener('load', () => { const c = sec.querySelector('.cargando'); if (c) c.classList.add('listo'); });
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
    document.title = (app ? app.nombre + ' · ' : id === 'ingresar' ? 'Ingresar · ' : '') + 'REDMET · Orotex';
    marcarActiva();
    const act = $('menu').querySelector('a.activa');
    if (act && act.scrollIntoView) act.scrollIntoView({ block: 'nearest', inline: 'center' });
  }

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
