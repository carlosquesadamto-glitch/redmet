// REDMET · Orotex — el portal web como app de escritorio para Linux.
const { app, BrowserWindow, Menu, shell, session } = require('electron');
const path = require('path');

const INICIO = 'https://carlosquesadamto-glitch.github.io/redmet/#inicio';
const esPortal = u => { try { const x = new URL(u); return x.protocol === 'https:' && x.host === 'carlosquesadamto-glitch.github.io' && x.pathname.startsWith('/redmet'); } catch (e) { return false; } };
const abrirFuera = u => { try { const x = new URL(u); if (['https:', 'http:', 'mailto:', 'tel:', 'tg:'].includes(x.protocol)) shell.openExternal(u); } catch (e) {} };
let ventana = null;

app.setName('REDMET');
if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => { if (ventana) { if (ventana.isMinimized()) ventana.restore(); ventana.focus(); } });

function crear() {
  ventana = new BrowserWindow({
    width: 1300, height: 850, minWidth: 360, minHeight: 500,
    title: 'REDMET', backgroundColor: '#0e1a2b', autoHideMenuBar: true,
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: { contextIsolation: true, sandbox: true, spellcheck: true }
  });
  const wc = ventana.webContents;
  wc.setUserAgent(wc.getUserAgent().replace(/Electron\/\S+\s?/, '').replace(/redmet\/\S+\s?/i, '') + ' REDMETLinux/1');

  // La ventana principal solo muestra el portal; lo demás se abre en el navegador
  wc.on('will-navigate', (e, url) => { if (!esPortal(url) && !url.startsWith('data:')) { e.preventDefault(); abrirFuera(url); } });
  wc.setWindowOpenHandler(({ url }) => {
    if (!url || url === 'about:blank' || url.startsWith('blob:') || url.startsWith('data:')) {
      return { action: 'allow', overrideBrowserWindowOptions: { width: 1000, height: 800, autoHideMenuBar: true, backgroundColor: '#ffffff', icon: path.join(__dirname, 'icon.png') } };
    }
    if (esPortal(url)) { wc.loadURL(url); return { action: 'deny' }; }
    abrirFuera(url); return { action: 'deny' };
  });
  wc.on('page-title-updated', (e) => { e.preventDefault(); ventana.setTitle('REDMET'); });
  wc.on('did-fail-load', (e, codigo, desc, url, principal) => {
    if (!principal || codigo === -3) return;
    wc.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(
      '<body style="background:#0e1a2b;color:#e8eef6;font-family:sans-serif;text-align:center;padding:80px 24px">' +
      '<h2>Sin conexión</h2><p>No se pudo abrir REDMET. Revise el internet de la computadora.</p>' +
      '<button onclick="location.href=\'' + INICIO + '\'" style="margin-top:18px;padding:12px 26px;border:0;border-radius:10px;background:#f2a33a;color:#0a1422;font-weight:700;font-size:16px;cursor:pointer">Reintentar</button></body>'));
  });
  ventana.loadURL(INICIO);
}

function menu() {
  const h = () => ventana && ventana.webContents.navigationHistory;
  const plantilla = [
    { label: 'REDMET', submenu: [
      { label: 'Inicio', accelerator: 'Alt+Home', click: () => ventana && ventana.loadURL(INICIO) },
      { label: 'Atrás', accelerator: 'Alt+Left', click: () => h() && h().canGoBack() && h().goBack() },
      { label: 'Adelante', accelerator: 'Alt+Right', click: () => h() && h().canGoForward() && h().goForward() },
      { type: 'separator' },
      { label: 'Recargar', accelerator: 'CmdOrCtrl+R', click: () => ventana && ventana.webContents.reload() },
      { label: 'Abrir en el navegador', click: () => shell.openExternal(INICIO) },
      { type: 'separator' },
      { label: 'Salir', accelerator: 'CmdOrCtrl+Q', role: 'quit' }
    ] },
    { label: 'Editar', submenu: [
      { label: 'Deshacer', role: 'undo' }, { label: 'Rehacer', role: 'redo' }, { type: 'separator' },
      { label: 'Cortar', role: 'cut' }, { label: 'Copiar', role: 'copy' }, { label: 'Pegar', role: 'paste' }, { label: 'Seleccionar todo', role: 'selectAll' }
    ] },
    { label: 'Ver', submenu: [
      { label: 'Acercar', role: 'zoomIn', accelerator: 'CmdOrCtrl+=' }, { label: 'Alejar', role: 'zoomOut' }, { label: 'Tamaño normal', role: 'resetZoom' },
      { type: 'separator' }, { label: 'Pantalla completa', role: 'togglefullscreen' }, { label: 'Herramientas de desarrollo', role: 'toggleDevTools' }
    ] }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(plantilla));
}

app.whenReady().then(() => {
  // Cámara (fotos, QR), portapapeles y pantalla completa para el portal y las secciones de Google
  session.defaultSession.setPermissionRequestHandler((wc, permiso, listo) => {
    listo(['media', 'clipboard-read', 'clipboard-sanitized-write', 'fullscreen', 'notifications'].includes(permiso));
  });
  menu();
  crear();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) crear(); });
});
app.on('window-all-closed', () => app.quit());
