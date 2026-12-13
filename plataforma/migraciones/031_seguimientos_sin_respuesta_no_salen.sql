-- Cristina (13 dic 2026): a quien se le escribió 4 veces sin respuesta no se le escribe más.
-- Los que ya iban por 4 o más mensajes (descansando 2 meses o en otra ronda) quedan como "No responde".
-- Si vuelven a comprar, su seguimiento empieza de cero (es otro seguimiento). El cobro y los cumpleaños no se tocan.
UPDATE seguimientos SET resultado='no_responde', posponer_hasta=NULL
 WHERE resultado='mensaje' AND tipo NOT IN ('cobro','cumple') AND intentos >= 4;
