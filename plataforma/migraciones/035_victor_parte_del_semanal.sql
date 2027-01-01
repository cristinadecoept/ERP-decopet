-- Cristina (1 ene 2027): a Víctor le tocaban $35 el viernes 1 de enero y se le dieron $15; el ERP lo cerró completo.
-- Se deja como una parte de ese pago, para que sigan saliendo los $20 que faltan.
UPDATE gastos SET adelanto_comp=2, adelanto_vence='2027-01-01', descripcion='Víctor · una parte, faltan $20.00'
 WHERE id=479 AND monto_usd=15 AND proveedor='Víctor'
   AND EXISTS (SELECT 1 FROM compromisos_pagos WHERE compromiso_id=2 AND vence='2027-01-01' AND gasto_id=479);
DELETE FROM compromisos_pagos WHERE compromiso_id=2 AND vence='2027-01-01' AND gasto_id=479
   AND EXISTS (SELECT 1 FROM gastos WHERE id=479 AND adelanto_comp=2 AND adelanto_vence='2027-01-01');
