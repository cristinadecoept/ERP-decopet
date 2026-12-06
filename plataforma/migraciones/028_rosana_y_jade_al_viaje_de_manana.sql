-- #9414 (Rosana) y #9415 (Jade) pasaron al 1 de diciembre, pero seguían en el viaje a MRW de Ingrid del 30 de noviembre
-- (Cristina, 30 nov 2026). Van a un viaje del 1/12 con el mismo despachador, agencia y oficina. Desde ahora cambiar el día
-- de un pedido lo pasa solo al viaje de ese día. En una base sin esos pedidos no hace nada.
INSERT INTO viajes_agencia (fecha, despachador, agencia, oficina, monto, pedidos, usuario_id)
SELECT '2026-12-01', v.despachador, v.agencia, v.oficina, v.monto, 0, v.usuario_id
FROM viajes_agencia v
WHERE v.llevado_en IS NULL AND v.pagado = 0 AND substr(v.fecha, 1, 10) <> '2026-12-01'
  AND v.id = (SELECT MIN(o.viaje_id) FROM ordenes o
              WHERE o.numero IN ('#9414', '#9415') AND o.estado IN ('pendiente', 'en_ruta') AND substr(o.fecha_prometida, 1, 10) = '2026-12-01');

UPDATE ordenes
SET viaje_id = (SELECT MAX(w.id) FROM viajes_agencia w, viajes_agencia v
                WHERE v.id = ordenes.viaje_id AND w.fecha = '2026-12-01' AND w.llevado_en IS NULL AND w.pagado = 0
                  AND w.despachador = v.despachador AND COALESCE(w.agencia, '') = COALESCE(v.agencia, '')
                  AND COALESCE(w.oficina, '') = COALESCE(v.oficina, ''))
WHERE numero IN ('#9414', '#9415') AND estado IN ('pendiente', 'en_ruta') AND substr(fecha_prometida, 1, 10) = '2026-12-01'
  AND viaje_id IN (SELECT id FROM viajes_agencia WHERE llevado_en IS NULL AND pagado = 0 AND substr(fecha, 1, 10) <> '2026-12-01')
  AND EXISTS (SELECT 1 FROM viajes_agencia w WHERE w.fecha = '2026-12-01' AND w.llevado_en IS NULL AND w.pagado = 0);

-- cada viaje por llevar cuenta lo que de verdad tiene adentro
UPDATE viajes_agencia
SET pedidos = (SELECT COUNT(*) FROM ordenes o WHERE o.viaje_id = viajes_agencia.id)
            + (SELECT COUNT(*) FROM packs k WHERE k.viaje_id = viajes_agencia.id)
WHERE llevado_en IS NULL AND pagado = 0
  AND id IN (SELECT viaje_id FROM ordenes WHERE numero IN ('#9409', '#9411', '#9414', '#9415'));
