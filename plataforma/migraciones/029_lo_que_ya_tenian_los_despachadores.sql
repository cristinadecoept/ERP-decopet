-- 'Nuevo' en Mis entregas (2 dic 2026): ningún despachador había entrado todavía, así que el ERP no sabía qué ya tenían
-- y no le marcaba nada (Cristina cargó a Monica, #9430, y a Ingrid no le salía). Lo que ya tenían asignado cuando se
-- publicó (2 dic, 11:43) queda como visto; lo que se montó después les sale como nuevo, y también lo que se cambió
-- después para que lo lleven (Adrian, #9428: pasó de pick-up a delivery con Ingrid). En una base nueva no hace nada.
INSERT OR IGNORE INTO vistos_despachador (despachador, item, visto_en, nuevo)
SELECT d.nombre, '', '2026-12-02 11:43:15', 0 FROM despachadores d
WHERE EXISTS (SELECT 1 FROM ordenes WHERE creado_en < '2026-12-02 11:43:15');

-- pedidos
INSERT OR IGNORE INTO vistos_despachador (despachador, item, visto_en, nuevo)
SELECT o.despachador, 'orden:' || o.id, '2026-12-02 11:43:15', 0 FROM ordenes o
WHERE o.despachador IS NOT NULL AND o.estado IN ('pendiente', 'en_ruta') AND o.creado_en < '2026-12-02 11:43:15'
  AND NOT EXISTS (SELECT 1 FROM historial h WHERE h.orden_id = o.id AND h.accion = 'entrega' AND h.creado_en >= '2026-12-02 11:43:15');

-- pedidos y packs dentro de un viaje a la agencia: son del despachador del viaje
INSERT OR IGNORE INTO vistos_despachador (despachador, item, visto_en, nuevo)
SELECT v.despachador, 'orden:' || o.id, '2026-12-02 11:43:15', 0 FROM ordenes o JOIN viajes_agencia v ON v.id = o.viaje_id
WHERE v.llevado_en IS NULL AND v.despachador IS NOT NULL AND o.creado_en < '2026-12-02 11:43:15'
  AND NOT EXISTS (SELECT 1 FROM historial h WHERE h.orden_id = o.id AND h.accion = 'entrega' AND h.creado_en >= '2026-12-02 11:43:15');

INSERT OR IGNORE INTO vistos_despachador (despachador, item, visto_en, nuevo)
SELECT v.despachador, 'pack:' || k.id, '2026-12-02 11:43:15', 0 FROM packs k JOIN viajes_agencia v ON v.id = k.viaje_id
WHERE v.llevado_en IS NULL AND v.despachador IS NOT NULL
  AND EXISTS (SELECT 1 FROM ordenes WHERE creado_en < '2026-12-02 11:43:15');

-- retiros de pack y repuestos prepagados que ya estaban programados
INSERT OR IGNORE INTO vistos_despachador (despachador, item, visto_en, nuevo)
SELECT k.despachador_programado, 'pack:' || k.id, '2026-12-02 11:43:15', 0 FROM packs k
WHERE k.despachador_programado IS NOT NULL AND k.fecha_programada IS NOT NULL
  AND EXISTS (SELECT 1 FROM ordenes WHERE creado_en < '2026-12-02 11:43:15');

INSERT OR IGNORE INTO vistos_despachador (despachador, item, visto_en, nuevo)
SELECT r.despachador, 'prep:' || r.id, '2026-12-02 11:43:15', 0 FROM repuestos_prepagados r
WHERE r.despachador IS NOT NULL AND r.fecha_programada IS NOT NULL AND r.entregado_en IS NULL
  AND EXISTS (SELECT 1 FROM ordenes WHERE creado_en < '2026-12-02 11:43:15');
