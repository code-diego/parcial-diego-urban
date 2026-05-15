-- ============================================
-- Base de datos: UrbanReport
-- Autor: Diego
-- ============================================

-- Crear la base de datos (ejecutar por separado si no existe)
-- CREATE DATABASE urbanreport;

-- Tabla principal de incidencias
CREATE TABLE IF NOT EXISTS incidencias (
  id          SERIAL PRIMARY KEY,
  codigo      VARCHAR(8)   UNIQUE NOT NULL,
  nombre      VARCHAR(100) NOT NULL,
  categoria   VARCHAR(20)  NOT NULL CHECK (categoria IN ('BACHE','ALUMBRADO','BASURA','SEGURIDAD','EMERGENCIA')),
  descripcion TEXT         NOT NULL,
  direccion   VARCHAR(255) NOT NULL,
  latitud     DECIMAL(10, 7),
  longitud    DECIMAL(10, 7),
  estado      VARCHAR(15)  NOT NULL DEFAULT 'PENDIENTE' CHECK (estado IN ('PENDIENTE','EN_PROCESO','RESUELTO','RECHAZADO')),
  creado_en   TIMESTAMP    NOT NULL DEFAULT NOW(),
  actualizado_en TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Tabla de archivos multimedia
CREATE TABLE IF NOT EXISTS archivos (
  id            SERIAL PRIMARY KEY,
  incidencia_id INT          NOT NULL REFERENCES incidencias(id) ON DELETE CASCADE,
  nombre_archivo VARCHAR(255) NOT NULL,
  nombre_original VARCHAR(255) NOT NULL,
  tipo_mime     VARCHAR(100) NOT NULL,
  tamanio       INT          NOT NULL,
  url           VARCHAR(500) NOT NULL,
  creado_en     TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- Tabla de historial de estados (para trazabilidad)
CREATE TABLE IF NOT EXISTS historial_estados (
  id            SERIAL PRIMARY KEY,
  incidencia_id INT         NOT NULL REFERENCES incidencias(id) ON DELETE CASCADE,
  estado_antes  VARCHAR(15) NOT NULL,
  estado_nuevo  VARCHAR(15) NOT NULL,
  comentario    TEXT,
  creado_en     TIMESTAMP   NOT NULL DEFAULT NOW()
);

-- Algunos datos de ejemplo para probar
INSERT INTO incidencias (codigo, nombre, categoria, descripcion, direccion, estado)
VALUES
  ('ABC12345', 'María González', 'BACHE',     'Gran bache frente al número 45, riesgo para motos', 'Av. Principal #45, Col. Centro', 'PENDIENTE'),
  ('DEF67890', 'Juan Pérez',    'ALUMBRADO', 'Tres postes sin luz desde hace una semana',          'Calle Roble s/n, Col. Jardines', 'EN_PROCESO'),
  ('GHI11223', 'Ana Martínez',  'BASURA',    'Basura acumulada desde el lunes',                   'Esq. Av. Libertad y Calle 5',   'RESUELTO')
ON CONFLICT (codigo) DO NOTHING;
