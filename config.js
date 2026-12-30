/*
 * REDMET — Configuración del portal
 * ---------------------------------
 * Aquí están las direcciones de cada aplicación (Google Apps Script).
 * Si algún día cambia una implementación, solo hay que cambiar la URL aquí.
 *
 *  id        → identificador (el mismo que usa la hoja "Usuarios Portal" para los permisos)
 *  grupo     → grupo de la página de inicio (ver "grupos" abajo)
 *  publica   → true = se muestra aunque la persona no haya ingresado
 *  todos     → true = cualquier persona que haya ingresado tiene acceso (sin marcarlo en Usuarios Portal)
 *  foto      → (opcional) foto de la tarjeta en la página de inicio, dentro de la carpeta img/apps/
 *              Si la foto no existe, se muestra el ícono de la sección.
 *  La foto grande de arriba de la página de inicio es img/portada.jpg (opcional).
 */
window.REDMET_CONFIG = {
  nombre: 'REDMET',
  subtitulo: 'Producción y Mantenimiento',
  titulo: 'Todo el trabajo de la planta, en un solo lugar',
  titulo_en: 'All the plant’s work, in one place',
  texto: 'Solicitudes, mantenimiento, fichas de proceso, inventarios, laboratorio y planilla.',
  texto_en: 'Requests, maintenance, process sheets, inventory, laboratory and payroll.',

  // Pestaña "Ingresar" (sesión única de REDMET)
  portal: 'https://script.google.com/macros/s/AKfycbxMipgI6QqhFdebl8rnctsfMSuriVscZOMyrX6pSaiPIUpkiTDX9kRsT95vFyWr_ZpUrg/exec?vista=portal',

  // Grupos de la página de inicio (en este orden)
  grupos: [
    { id: 'seguridad', nombre: 'Seguridad y salud ocupacional', nombre_en: 'Health and safety', color: '#F26B5B' },
    { id: 'mantenimiento', nombre: 'Mantenimiento', nombre_en: 'Maintenance', color: '#F2A33A' },
    { id: 'produccion', nombre: 'Producción y personal', nombre_en: 'Production and staff', color: '#5FD4B4' }
  ],

  apps: [
    {
      id: 'permisos', grupo: 'seguridad', nombre: 'Permisos de Trabajo', corto: 'Permisos', icono: '📝', todos: true,
      url: 'https://script.google.com/macros/s/AKfycbxF-Ab6k2uwdDmEQrXAlFbNm1ZJrH3kxbYI0zDUtvYD8RjLneGUfvmCBe1kgUBn8pBR/exec?page=permisos',
      descripcion: 'ATS, permisos de trabajo seguro (R-HSE) y Boleta de 5 puntos. Los llena cualquier persona; los aprueban Jefaturas y Admin.',
      descripcion_en: 'Job safety analysis, work permits (R-HSE) and the 5-point safety card. Anyone can fill them in; managers and admins approve.',
      foto: 'img/apps/permisos.jpg'
    },
    {
      id: 'solicitudes', grupo: 'mantenimiento', nombre: 'Solicitudes de Mantenimiento', corto: 'Solicitudes', icono: '🛠️', publica: true,
      url: 'https://script.google.com/macros/s/AKfycbxn6T1Cigg3BeybuGfom0yGkGjaTH8Y695vX_HgA-al-hALfGLNIfS1OTM0UkecrWNa/exec',
      descripcion: 'Pida un trabajo de mantenimiento y vea en qué va.',
      descripcion_en: 'Request maintenance work and track it.',
      foto: 'img/apps/solicitudes.jpg'
    },
    {
      id: 'gestion', grupo: 'mantenimiento', nombre: 'Gestión de Mantenimiento', corto: 'Gestión', icono: '📋',
      url: 'https://script.google.com/macros/s/AKfycbxF-Ab6k2uwdDmEQrXAlFbNm1ZJrH3kxbYI0zDUtvYD8RjLneGUfvmCBe1kgUBn8pBR/exec?page=gestion',
      descripcion: 'Órdenes de trabajo, equipos, repuestos y costos.',
      descripcion_en: 'Work orders, equipment, spare parts and costs.',
      foto: 'img/apps/gestion.jpg'
    },
    {
      id: 'autonomo', grupo: 'mantenimiento', nombre: 'Mantenimiento Autónomo', corto: 'Autónomo', icono: '🧹',
      url: 'https://script.google.com/macros/s/AKfycbxF-Ab6k2uwdDmEQrXAlFbNm1ZJrH3kxbYI0zDUtvYD8RjLneGUfvmCBe1kgUBn8pBR/exec?page=autonomo',
      descripcion: 'Tareas de los operadores e inspección pre-uso.',
      descripcion_en: 'Operator tasks and pre-use inspections.',
      foto: 'img/apps/autonomo.jpg'
    },
    {
      id: 'fichas', grupo: 'produccion', nombre: 'Fichas de Proceso', corto: 'Fichas', icono: '🏭',
      url: 'https://script.google.com/macros/s/AKfycbxMipgI6QqhFdebl8rnctsfMSuriVscZOMyrX6pSaiPIUpkiTDX9kRsT95vFyWr_ZpUrg/exec',
      descripcion: 'Producción por losa, sección y proceso.',
      descripcion_en: 'Production by slab, section and process.',
      foto: 'img/apps/fichas.jpg'
    },
    {
      id: 'inventarios', grupo: 'produccion', nombre: 'Control de Inventarios', corto: 'Inventarios', icono: '📦',
      url: 'https://script.google.com/macros/s/AKfycbxMipgI6QqhFdebl8rnctsfMSuriVscZOMyrX6pSaiPIUpkiTDX9kRsT95vFyWr_ZpUrg/exec?vista=inventario',
      descripcion: 'Existencias, entradas, salidas y costos.',
      descripcion_en: 'Stock, receipts, issues and costs.',
      foto: 'img/apps/inventarios.jpg'
    },
    {
      id: 'laboratorio', grupo: 'produccion', nombre: 'Laboratorio', corto: 'Laboratorio', icono: '🧪',
      url: 'https://script.google.com/macros/s/AKfycbxMipgI6QqhFdebl8rnctsfMSuriVscZOMyrX6pSaiPIUpkiTDX9kRsT95vFyWr_ZpUrg/exec?vista=laboratorio',
      descripcion: 'Reactivos, lotes, vencimientos y consumos.',
      descripcion_en: 'Reagents, batches, expiry dates and usage.',
      foto: 'img/apps/laboratorio.jpg'
    },
    {
      id: 'planilla', grupo: 'produccion', nombre: 'Planilla', corto: 'Planilla', icono: '🗂️',
      url: 'https://script.google.com/macros/s/AKfycbxMipgI6QqhFdebl8rnctsfMSuriVscZOMyrX6pSaiPIUpkiTDX9kRsT95vFyWr_ZpUrg/exec?vista=planilla',
      descripcion: 'Permisos, vacaciones y horas extras.',
      descripcion_en: 'Leave, vacations and overtime.',
      foto: 'img/apps/planilla.jpg'
    }
  ],

  certificaciones: 'ISO 9001 · ISO 14001 · ISO 45001',
  pie: '© 2026 Orotex S.A. · REDMET — Producción y Mantenimiento · Elaborado por Carlos Quesada G'
};
