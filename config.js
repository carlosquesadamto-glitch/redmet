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
  subtitulo_en: 'Production and Maintenance',

  // Pestaña "Ingresar" (sesión única de REDMET)
  portal: 'https://script.google.com/macros/s/AKfycbxMipgI6QqhFdebl8rnctsfMSuriVscZOMyrX6pSaiPIUpkiTDX9kRsT95vFyWr_ZpUrg/exec?vista=portal',

  apps: [
    {
      id: 'solicitudes', nombre: 'Solicitudes de Mantenimiento', corto: 'Solicitudes', icono: '🛠️', publica: true,
      nombre_en: 'Maintenance Requests', corto_en: 'Requests',
      descripcion_en: 'Submit new requests and check the status of your work in real time.',
      url: 'https://script.google.com/macros/s/AKfycbxn6T1Cigg3BeybuGfom0yGkGjaTH8Y695vX_HgA-al-hALfGLNIfS1OTM0UkecrWNa/exec',
      descripcion: 'Registre nuevas solicitudes y consulte el estado de sus trabajos en tiempo real.',
      foto: 'img/apps/solicitudes.jpg'
    },
    {
      id: 'fichas', nombre: 'Fichas de Proceso', corto: 'Fichas', icono: '🏭',
      nombre_en: 'Process Sheets', corto_en: 'Process Sheets',
      descripcion_en: 'View and record the process sheets for each area and pad of the plant.',
      url: 'https://script.google.com/macros/s/AKfycbxMipgI6QqhFdebl8rnctsfMSuriVscZOMyrX6pSaiPIUpkiTDX9kRsT95vFyWr_ZpUrg/exec',
      descripcion: 'Consulte y registre las fichas de proceso de cada área y losa de la planta.',
      foto: 'img/apps/fichas.jpg'
    },
    {
      id: 'gestion', nombre: 'Gestión de Mantenimiento', corto: 'Gestión', icono: '📋',
      nombre_en: 'Maintenance Management', corto_en: 'Maintenance',
      descripcion_en: 'Work orders, equipment, spare parts, costs and indicators.',
      url: 'https://script.google.com/macros/s/AKfycbxF-Ab6k2uwdDmEQrXAlFbNm1ZJrH3kxbYI0zDUtvYD8RjLneGUfvmCBe1kgUBn8pBR/exec?page=gestion',
      descripcion: 'Órdenes de trabajo, equipos, repuestos, costos e indicadores.',
      foto: 'img/apps/gestion.jpg'
    },
    {
      id: 'inventarios', nombre: 'Control de Inventarios', corto: 'Inventarios', icono: '📦',
      nombre_en: 'Inventory Control', corto_en: 'Inventory',
      descripcion_en: 'Stock, receipts and issues, costs and reports for product and process material.',
      url: 'https://script.google.com/macros/s/AKfycbxMipgI6QqhFdebl8rnctsfMSuriVscZOMyrX6pSaiPIUpkiTDX9kRsT95vFyWr_ZpUrg/exec?vista=inventario',
      descripcion: 'Existencias, entradas y salidas, costos y reportes de producto y material de proceso.',
      foto: 'img/apps/inventarios.jpg'
    },
    {
      id: 'laboratorio', nombre: 'Laboratorio', corto: 'Laboratorio', icono: '🧪',
      nombre_en: 'Laboratory', corto_en: 'Laboratory',
      descripcion_en: 'Reagents, lab supplies and equipment: stock, lots, expiration dates, receipts and issues.',
      url: 'https://script.google.com/macros/s/AKfycbxMipgI6QqhFdebl8rnctsfMSuriVscZOMyrX6pSaiPIUpkiTDX9kRsT95vFyWr_ZpUrg/exec?vista=laboratorio',
      descripcion: 'Reactivos, material y equipo de laboratorio: existencias, lotes, vencimientos, entradas y salidas.',
      foto: 'img/apps/laboratorio.jpg'
    },
    {
      id: 'planilla', nombre: 'Planilla', corto: 'Planilla', icono: '🗂️',
      nombre_en: 'Payroll', corto_en: 'Payroll',
      descripcion_en: 'Leave requests (vacation, appointments, sick leave and others) and overtime records.',
      url: 'https://script.google.com/macros/s/AKfycbxMipgI6QqhFdebl8rnctsfMSuriVscZOMyrX6pSaiPIUpkiTDX9kRsT95vFyWr_ZpUrg/exec?vista=planilla',
      descripcion: 'Solicitud de permisos (vacaciones, citas, incapacidades y otros) y registro de horas extras.',
      foto: 'img/apps/planilla.jpg'
    }
  ],

  certificaciones: 'ISO 9001 · ISO 14001 · ISO 45001',
  pie_en: '© 2026 Orotex S.A. · REDMET — Production and Maintenance · Developed by Carlos Quesada G',
  pie: '© 2026 Orotex S.A. · REDMET — Producción y Mantenimiento · Elaborado por Carlos Quesada G'
};
