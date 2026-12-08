-- Un pack de una orden cargada con fecha de pago anterior quedaba con la fecha del día en que se anotó, no la de la
-- compra (Rebecca, #9467: comprado el 5 oct, cargado el 8 dic). En Packs salía "le dura ≈ -42 días" y "ya le toca".
-- Desde ahora el pack toma la fecha de su orden al crearse; esto arregla los que ya estaban así. En una base nueva no hace nada.
UPDATE packs SET creado_en = (SELECT o.creado_en FROM ordenes o WHERE o.id = packs.orden_id)
WHERE orden_id IS NOT NULL
  AND date(creado_en) > (SELECT date(o.creado_en) FROM ordenes o WHERE o.id = packs.orden_id);
