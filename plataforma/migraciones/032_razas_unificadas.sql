-- Cristina (18 dic 2026): la misma raza estaba escrita de dos formas y en la lista salían las dos.
-- Se deja una sola forma para cada una (la de la lista fija de razas). Mestiza / Mestizo no se tocan.
-- "fra", "pet", las vacías y "Pendiente" no se tocan: esas las corrige Cristina en la ficha del cliente.
UPDATE mascotas SET raza = CASE lower(trim(raza))
    WHEN 'bulldog frances'           THEN 'Bulldog Francés'
    WHEN 'maltes'                    THEN 'Maltés'
    WHEN 'bichón'                    THEN 'Bichón Frisé'
    WHEN 'bichon'                    THEN 'Bichón Frisé'
    WHEN 'bullterrier'               THEN 'Bull Terrier'
    WHEN 'pastor belga'              THEN 'Pastor Belga'
    WHEN 'belga malinois'            THEN 'Pastor Malinois'
    WHEN 'golden doodle mini'        THEN 'Goldendoodle'
    WHEN 'salchicha / dachshund'     THEN 'Salchicha'
    WHEN 'caniche'                   THEN 'Poodle'
    WHEN 'mestizo pequeno'           THEN 'Mestizo pequeño'
    WHEN 'jack russel'               THEN 'Jack Russell'
    WHEN 'bassett hound'             THEN 'Basset Hound'
    WHEN 'american stanford terrier' THEN 'American Staffordshire Terrier'
    WHEN 'pekines'                   THEN 'Pequinés'
    WHEN 'braco aleman'              THEN 'Braco Alemán'
  END
 WHERE lower(trim(raza)) IN ('bulldog frances','maltes','bichón','bichon','bullterrier','pastor belga','belga malinois',
       'golden doodle mini','salchicha / dachshund','caniche','mestizo pequeno','jack russel','bassett hound',
       'american stanford terrier','pekines','braco aleman');
