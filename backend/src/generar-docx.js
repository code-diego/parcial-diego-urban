const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, PageBreak,
        AlignmentType, WidthType, BorderStyle, ShadingType, HeadingLevel, PageOrientation } = require('docx');
const fs = require('fs');

// Helpers
const th = (text) => new TableCell({
  borders: { top: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" },
    bottom: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" },
    left: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" },
    right: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } },
  width: { size: 0, type: WidthType.AUTO },
  shading: { fill: "D5E8F0", type: ShadingType.CLEAR },
  margins: { top: 80, bottom: 80, left: 120, right: 120 },
  children: [new Paragraph({ children: [new TextRun({ text, bold: true })] })]
});

const td = (text) => new TableCell({
  borders: { top: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" },
    bottom: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" },
    left: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" },
    right: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" } },
  width: { size: 0, type: WidthType.AUTO },
  margins: { top: 80, bottom: 80, left: 120, right: 120 },
  children: [new Paragraph({ children: [new TextRun(text)] })]
});

const doc = new Document({
  styles: {
    default: { document: { run: { font: "Arial", size: 22 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 32, bold: true, font: "Arial" },
        paragraph: { spacing: { before: 240, after: 120 }, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 28, bold: true, font: "Arial" },
        paragraph: { spacing: { before: 180, after: 100 }, outlineLevel: 1 } },
    ]
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
      }
    },
    children: [
      // ─── PORTADA ───
      new Paragraph({ children: [new TextRun("")] }),
      new Paragraph({ children: [new TextRun("")] }),
      new Paragraph({ children: [new TextRun("")] }),
      new Paragraph({ text: "UrbanReport", alignment: AlignmentType.CENTER,
        spacing: { after: 100 },
        children: [new TextRun({ text: "UrbanReport", size: 48, bold: true })] }),
      new Paragraph({ text: "Sistema de Registro de Incidencias en Vía Pública",
        alignment: AlignmentType.CENTER, spacing: { after: 200 },
        children: [new TextRun({ text: "Sistema de Registro de Incidencias en Vía Pública", size: 24 })] }),
      new Paragraph({ children: [new TextRun("")] }),
      new Paragraph({ children: [new TextRun("")] }),
      new Paragraph({ text: "Desarrollo de Software", alignment: AlignmentType.CENTER,
        spacing: { before: 200, after: 50 },
        children: [new TextRun({ text: "Materia: Desarrollo de Software", size: 24 })] }),
      new Paragraph({ text: "Diego", alignment: AlignmentType.CENTER,
        spacing: { after: 50 },
        children: [new TextRun({ text: "Alumno: Diego", size: 24 })] }),
      new Paragraph({ text: "Mayo 2026", alignment: AlignmentType.CENTER,
        spacing: { after: 300 },
        children: [new TextRun({ text: "Fecha: Mayo 2026", size: 24 })] }),
      new Paragraph({ children: [new PageBreak()] }),

      // ─── SECCIÓN 1: CASOS DE USO ───
      new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("1. Casos de Uso")] }),
      new Paragraph({ children: [new TextRun("")] }),

      // CU-01
      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("CU-01: Reportar una Incidencia")] }),
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [2340, 7020],
        rows: [
          new TableRow({ children: [th("Aspecto"), th("Descripción")] }),
          new TableRow({ children: [td("ID"), td("CU-01")] }),
          new TableRow({ children: [td("Nombre"), td("Reportar una Incidencia")] }),
          new TableRow({ children: [td("Actor"), td("Ciudadano")] }),
          new TableRow({ children: [td("Precondición"), td("El ciudadano tiene acceso a la app web")] }),
          new TableRow({ children: [td("Postcondición"), td("La incidencia queda guardada con estado PENDIENTE y se genera un código único")] }),
        ]
      }),
      new Paragraph({ children: [new TextRun("")] }),
      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Flujo Principal")] }),
      new Paragraph({ numbering: { reference: "bullets", level: 0 }, children: [new TextRun("El ciudadano entra a la sección &#x201C;Reportar&#x201D;.")] }),
      new Paragraph({ numbering: { reference: "bullets", level: 0 }, children: [new TextRun("Llena el formulario: nombre, categoría, descripción y dirección.")] }),
      new Paragraph({ numbering: { reference: "bullets", level: 0 }, children: [new TextRun("Opcionalmente adjunta hasta 3 archivos (imagen, video o audio).")] }),
      new Paragraph({ numbering: { reference: "bullets", level: 0 }, children: [new TextRun("Presiona &#x201C;Enviar reporte&#x201D;.")] }),
      new Paragraph({ numbering: { reference: "bullets", level: 0 }, children: [new TextRun("El sistema valida los datos y los archivos.")] }),
      new Paragraph({ numbering: { reference: "bullets", level: 0 }, children: [new TextRun("Se guarda la incidencia en la base de datos.")] }),
      new Paragraph({ numbering: { reference: "bullets", level: 0 }, children: [new TextRun("Se muestra el código de seguimiento generado.")] }),
      new Paragraph({ children: [new TextRun("")] }),

      // CU-02
      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("CU-02: Consultar Incidencias")] }),
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [2340, 7020],
        rows: [
          new TableRow({ children: [th("Aspecto"), th("Descripción")] }),
          new TableRow({ children: [td("ID"), td("CU-02")] }),
          new TableRow({ children: [td("Nombre"), td("Consultar Incidencias")] }),
          new TableRow({ children: [td("Actor"), td("Ciudadano / Operador")] }),
          new TableRow({ children: [td("Precondición"), td("Existen incidencias registradas")] }),
          new TableRow({ children: [td("Postcondición"), td("Se muestra la lista filtrada o el detalle de una incidencia")] }),
        ]
      }),
      new Paragraph({ children: [new TextRun("")] }),

      // CU-03
      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("CU-03: Actualizar Estado de una Incidencia")] }),
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [2340, 7020],
        rows: [
          new TableRow({ children: [th("Aspecto"), th("Descripción")] }),
          new TableRow({ children: [td("ID"), td("CU-03")] }),
          new TableRow({ children: [td("Nombre"), td("Actualizar Estado de una Incidencia")] }),
          new TableRow({ children: [td("Actor"), td("Operador Municipal")] }),
          new TableRow({ children: [td("Precondición"), td("Existe al menos una incidencia en estado PENDIENTE o EN_PROCESO")] }),
          new TableRow({ children: [td("Postcondición"), td("El estado cambia y queda registrado en el historial")] }),
        ]
      }),
      new Paragraph({ children: [new PageBreak()] }),

      // ─── SECCIÓN 2: CASOS DE PRUEBA ───
      new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("2. Casos de Prueba")] }),
      new Paragraph({ children: [new TextRun("")] }),
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [1200, 1500, 1500, 1500, 1660],
        rows: [
          new TableRow({ children: [th("ID"), th("Caso"), th("Entrada"), th("Resultado Esperado"), th("Estado")] }),
          new TableRow({ children: [td("CP-01"), td("Crear incidencia válida"), td("Todos los campos correctos"), td("Estado: PENDIENTE, código generado"), td("[ ]")] }),
          new TableRow({ children: [td("CP-02"), td("Crear sin nombre"), td("Falta &#x201C;nombre&#x201D;"), td("Error 400 - Campo requerido"), td("[ ]")] }),
          new TableRow({ children: [td("CP-03"), td("Archivo inválido"), td("PDF en lugar de JPG"), td("Error 400 - Tipo MIME no permitido"), td("[ ]")] }),
          new TableRow({ children: [td("CP-04"), td("Archivo muy grande"), td("File > 50 MB"), td("Error 413 - Payload demasiado grande"), td("[ ]")] }),
          new TableRow({ children: [td("CP-05"), td("Buscar por código"), td("Código válido generado"), td("Muestra incidencia + historial"), td("[ ]")] }),
          new TableRow({ children: [td("CP-06"), td("Buscar código inexistente"), td("Código no existe"), td("Error 404 - No encontrado"), td("[ ]")] }),
          new TableRow({ children: [td("CP-07"), td("Cambiar a EN_PROCESO"), td("ID válido + nuevo estado"), td("Estado actualizado en DB"), td("[ ]")] }),
          new TableRow({ children: [td("CP-08"), td("Rechazar sin motivo"), td("RECHAZADO sin comentario"), td("Error 400 - Motivo obligatorio"), td("[ ]")] }),
          new TableRow({ children: [td("CP-09"), td("Listar con filtros"), td("Filtro: estado=PENDIENTE"), td("Solo incidencias PENDIENTE"), td("[ ]")] }),
        ]
      }),
      new Paragraph({ children: [new PageBreak()] }),

      // ─── SECCIÓN 3: ARQUITECTURA ───
      new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("3. Arquitectura del Sistema")] }),
      new Paragraph({ children: [new TextRun("El sistema está compuesto por tres capas:")] }),
      new Paragraph({ children: [new TextRun("")] }),
      new Paragraph({ numbering: { reference: "numbers", level: 0 }, children: [new TextRun("Frontend: HTML + CSS + JavaScript vanilla")] }),
      new Paragraph({ numbering: { reference: "numbers", level: 0 }, children: [new TextRun("API REST: Fastify + Node.js")] }),
      new Paragraph({ numbering: { reference: "numbers", level: 0 }, children: [new TextRun("Base de Datos: PostgreSQL")] }),
      new Paragraph({ children: [new TextRun("")] }),
      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Patrones de Diseño")] }),
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [2340, 3510, 3510],
        rows: [
          new TableRow({ children: [th("Patrón"), th("Ubicación"), th("Propósito")] }),
          new TableRow({ children: [td("Singleton"), td("src/db.js"), td("Una sola conexión a PostgreSQL reutilizada")] }),
          new TableRow({ children: [td("Factory Method"), td("incidencias.js"), td("Generar código único de 8 caracteres")] }),
          new TableRow({ children: [td("Strategy"), td("incidencias.js"), td("Validar tipos MIME según archivo")] }),
          new TableRow({ children: [td("Observer"), td("incidencias.js"), td("Registrar automáticamente cambios de estado")] }),
        ]
      }),
      new Paragraph({ children: [new PageBreak()] }),

      // ─── SECCIÓN 4: CAPTURAS DE PANTALLA ───
      new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("4. Capturas de Pantalla")] }),
      new Paragraph({ children: [new TextRun("")] }),
      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("4.1 Vista de Inicio - Listado de Incidencias")] }),
      new Paragraph({ children: [new TextRun("Descripción: Muestra todas las incidencias registradas con opciones de filtrado por categoría y estado.")] }),
      new Paragraph({ children: [new TextRun("")] }),
      new Paragraph({ children: [new TextRun("[CAPTURA DE PANTALLA: Vista de Inicio con listado de incidencias]")] }),
      new Paragraph({ children: [new TextRun("")] }),
      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("4.2 Vista de Reportar - Formulario de Creación")] }),
      new Paragraph({ children: [new TextRun("Descripción: Formulario para crear una nueva incidencia con campos para nombre, categoría, descripción, dirección y carga de multimedia.")] }),
      new Paragraph({ children: [new TextRun("")] }),
      new Paragraph({ children: [new TextRun("[CAPTURA DE PANTALLA: Formulario de Reportar incidencia]")] }),
      new Paragraph({ children: [new TextRun("")] }),
      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("4.3 Vista de Seguimiento - Búsqueda por Código")] }),
      new Paragraph({ children: [new TextRun("Descripción: Campo de búsqueda para ingresar el código de seguimiento y consultar el estado actual e historial de la incidencia.")] }),
      new Paragraph({ children: [new TextRun("")] }),
      new Paragraph({ children: [new TextRun("[CAPTURA DE PANTALLA: Vista de Seguimiento con búsqueda por código]")] }),
      new Paragraph({ children: [new TextRun("")] }),
      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("4.4 Vista Admin - Panel de Gestión")] }),
      new Paragraph({ children: [new TextRun("Descripción: Panel administrativo para cambiar el estado de incidencias, agregar comentarios y rechazar reportes con justificación.")] }),
      new Paragraph({ children: [new TextRun("")] }),
      new Paragraph({ children: [new TextRun("[CAPTURA DE PANTALLA: Panel Admin de gestión de incidencias]")] }),
      new Paragraph({ children: [new TextRun("")] }),
      new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("4.5 Modal de Detalles - Visualización Completa")] }),
      new Paragraph({ children: [new TextRun("Descripción: Modal que muestra la información completa de una incidencia: datos, archivos multimedia adjuntos e historial de estados.")] }),
      new Paragraph({ children: [new TextRun("")] }),
      new Paragraph({ children: [new TextRun("[CAPTURA DE PANTALLA: Modal con detalles completos y historial]")] }),
      new Paragraph({ children: [new PageBreak()] }),

      // ─── SECCIÓN 5: ENDPOINTS API ───
      new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("5. Endpoints de la API")] }),
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [1500, 2400, 3100, 1360],
        rows: [
          new TableRow({ children: [th("Método"), th("Ruta"), th("Descripción"), th("Caso")] }),
          new TableRow({ children: [td("POST"), td("/api/incidencias"), td("Crear nueva incidencia"), td("CU-01")] }),
          new TableRow({ children: [td("GET"), td("/api/incidencias"), td("Listar con filtros"), td("CU-02")] }),
          new TableRow({ children: [td("GET"), td("/api/incidencias/codigo/:codigo"), td("Buscar por código"), td("CU-02")] }),
          new TableRow({ children: [td("PATCH"), td("/api/incidencias/:id/estado"), td("Cambiar estado"), td("CU-03")] }),
          new TableRow({ children: [td("GET"), td("/api/incidencias/:id/historial"), td("Ver historial"), td("CU-03")] }),
          new TableRow({ children: [td("GET"), td("/uploads/:archivo"), td("Descargar multimedia"), td("—")] }),
          new TableRow({ children: [td("GET"), td("/health"), td("Health check"), td("—")] }),
        ]
      }),
    ]
  }],
  numbering: {
    config: [
      { reference: "bullets", levels: [
        { level: 0, format: "bullet", text: "•", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } } }
      ]},
      { reference: "numbers", levels: [
        { level: 0, format: "decimal", text: "%1.", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } } }
      ]}
    ]
  }
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync("../docs/UrbanReport_Diego.docx", buffer);
  console.log("✅ Documento Word generado: docs/UrbanReport_Diego.docx");
});
