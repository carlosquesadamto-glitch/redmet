/*
 * REDMET — Configuración del portal
 * ---------------------------------
 * Aquí están las direcciones de cada aplicación (Google Apps Script).
 * Si algún día cambia una implementación, solo hay que cambiar la URL aquí.
 *
 *  id        → identificador (el mismo que usa la hoja "Usuarios Portal" para los permisos)
 *  publica   → true = se muestra aunque la persona no haya ingresado
 *  foto      → (opcional) imagen de la tarjeta en la página de inicio, dentro de la carpeta img/apps/
 */
window.REDMET_CONFIG = {
  nombre: 'REDMET',
  subtitulo: 'Producción y Mantenimiento',

  // Pestaña "Ingresar" (sesión única de REDMET)
  portal: 'https://script.google.com/macros/s/AKfycbxMipgI6QqhFdebl8rnctsfMSuriVscZOMyrX6pSaiPIUpkiTDX9kRsT95vFyWr_ZpUrg/exec?vista=portal',

  apps: [
    {
      id: 'solicitudes', nombre: 'Solicitudes de Mantenimiento', corto: 'Solicitudes', icono: '🛠️', publica: true,
      url: 'https://script.google.com/macros/s/AKfycbxn6T1Cigg3BeybuGfom0yGkGjaTH8Y695vX_HgA-al-hALfGLNIfS1OTM0UkecrWNa/exec',
      descripcion: 'Registre nuevas solicitudes y consulte el estado de sus trabajos en tiempo real.',
      foto: 'img/apps/solicitudes.jpg'
    },
    {
      id: 'fichas', nombre: 'Fichas de Proceso', corto: 'Fichas', icono: '🏭',
      url: 'https://script.google.com/macros/s/AKfycbxMipgI6QqhFdebl8rnctsfMSuriVscZOMyrX6pSaiPIUpkiTDX9kRsT95vFyWr_ZpUrg/exec',
      descripcion: 'Consulte y registre las fichas de proceso de cada área y losa de la planta.',
      foto: 'img/apps/fichas.jpg'
    },
    {
      id: 'gestion', nombre: 'Gestión de Mantenimiento', corto: 'Gestión', icono: '📋',
      url: 'https://script.google.com/macros/s/AKfycbxF-Ab6k2uwdDmEQrXAlFbNm1ZJrH3kxbYI0zDUtvYD8RjLneGUfvmCBe1kgUBn8pBR/exec?page=gestion',
      descripcion: 'Órdenes de trabajo, equipos, repuestos, costos e indicadores.',
      foto: 'img/apps/gestion.jpg'
    },
    {
      id: 'inventarios', nombre: 'Control de Inventarios', corto: 'Inventarios', icono: '📦',
      url: 'https://script.google.com/macros/s/AKfycbxMipgI6QqhFdebl8rnctsfMSuriVscZOMyrX6pSaiPIUpkiTDX9kRsT95vFyWr_ZpUrg/exec?vista=inventario',
      descripcion: 'Existencias, entradas y salidas, costos y reportes de producto y material de proceso.',
      foto: 'img/apps/inventarios.jpg'
    },
    {
      id: 'laboratorio', nombre: 'Laboratorio', corto: 'Laboratorio', icono: '🧪',
      url: 'https://script.google.com/macros/s/AKfycbxMipgI6QqhFdebl8rnctsfMSuriVscZOMyrX6pSaiPIUpkiTDX9kRsT95vFyWr_ZpUrg/exec?vista=laboratorio',
      descripcion: 'Reactivos, material y equipo de laboratorio: existencias, lotes, vencimientos, entradas y salidas.',
      foto: 'img/apps/laboratorio.jpg'
    },
    {
      id: 'planilla', nombre: 'Planilla', corto: 'Planilla', icono: '🗂️',
      url: 'https://script.google.com/macros/s/AKfycbxMipgI6QqhFdebl8rnctsfMSuriVscZOMyrX6pSaiPIUpkiTDX9kRsT95vFyWr_ZpUrg/exec?vista=planilla',
      descripcion: 'Solicitud de permisos (vacaciones, citas, incapacidades y otros) y registro de horas extras.',
      foto: 'img/apps/planilla.jpg'
    },
    {
      id: 'autonomo', nombre: 'Mantenimiento Autónomo', corto: 'Autónomo', icono: '🧹',
      url: 'https://script.google.com/macros/s/AKfycbxF-Ab6k2uwdDmEQrXAlFbNm1ZJrH3kxbYI0zDUtvYD8RjLneGUfvmCBe1kgUBn8pBR/exec?page=autonomo',
      descripcion: 'Tareas de limpieza, inspección y lubricación de los operadores: checklist, fotos y reporte de anomalías.',
      foto: 'img/apps/autonomo.jpg'
    }
  ],

  certificaciones: 'ISO 9001 · ISO 14001 · ISO 45001',
  pie: '© 2026 Orotex S.A. · REDMET — Producción y Mantenimiento · Elaborado por Carlos Quesada G'
};
