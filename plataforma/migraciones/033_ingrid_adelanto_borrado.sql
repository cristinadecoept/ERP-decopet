-- Cristina (18 dic 2026): borró del Cash flow el adelanto de $80 a Ingrid (estaba mal la cifra), pero las 19 entregas
-- que se habían pagado con él siguieron como pagadas. Vuelven a quedar por pagar, como estaban antes del adelanto.
-- (Desde ahora, borrar un adelanto lo deshace solo.) En una base nueva no hay ese pago y no cambia nada.
UPDATE ordenes SET despachador_pagado=0, despachador_pago_id=NULL
 WHERE despachador_pago_id IN (SELECT id FROM pagos_despachador WHERE id=34 AND despachador='Ingrid' AND fecha='2026-12-18' AND monto=79 AND adelanto_usado=79 AND nota='Saldado con el adelanto');
UPDATE viajes_agencia SET pagado=0, pago_id=NULL
 WHERE pago_id IN (SELECT id FROM pagos_despachador WHERE id=34 AND despachador='Ingrid' AND fecha='2026-12-18' AND monto=79 AND adelanto_usado=79 AND nota='Saldado con el adelanto');
UPDATE viajes_despachador SET pagado=0, pago_id=NULL
 WHERE pago_id IN (SELECT id FROM pagos_despachador WHERE id=34 AND despachador='Ingrid' AND fecha='2026-12-18' AND monto=79 AND adelanto_usado=79 AND nota='Saldado con el adelanto');
DELETE FROM pagos_despachador WHERE id=34 AND despachador='Ingrid' AND fecha='2026-12-18' AND monto=79 AND adelanto_usado=79 AND nota='Saldado con el adelanto';
