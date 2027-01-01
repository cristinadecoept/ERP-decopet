-- Cristina (1 ene 2027): el seguimiento del repuesto queda en 3 mensajes sin respuesta (antes 4).
-- Los que ya llevaban 3 o más quedan como "No responde". Si vuelven a comprar, empiezan de cero.
-- No se tocan el cobro, los cumpleaños ni el Básico.
UPDATE seguimientos SET resultado='no_responde', posponer_hasta=NULL
 WHERE resultado='mensaje' AND tipo NOT IN ('cobro','cumple','basico') AND intentos >= 3;
