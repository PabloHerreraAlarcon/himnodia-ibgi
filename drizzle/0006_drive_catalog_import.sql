-- Importación manual validada desde Google Drive. No modifica ningún archivo de Drive.
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN 'C'<>'' THEN 'C' ELSE musical_key END, lyrics='VERSO 1
Maravillosa gracia vino Jesús a dar
Más alta que los cielos, más honda que la mar
Más grande que mis culpas clavadas en la Cruz
Es la maravillosa gracia de Jesús

CORO
Inefable es la divina gracia (la divina gracia)
Es inmensurable cual la mar (la más profunda mar)
Fuente preciosa para el pecador (el pecador)
Perdonando todos mis pecados (mis pecados todos)
Cristo me limpió de mi maldad (de mi maldad)
Alabaré Su dulce Nombre por la eternidad

VERSO 2
Maravillosa gracia, gracia de compasión
Gracia que sacia el alma con plena salvación
Gracia que lleva al cielo, gracia de paz y luz
Es la maravillosa gracia de Jesús

VERSO 3
Maravillosa gracia llama con dulce voz
Llámanos a ser hechos hijos de nuestro Dios
Colma de su consuelo, nos llena de virtud
Es la maravillosa gracia de Jesús

FINAL
Alabaré Su dulce Nombre por la eternidad', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Maravillosa gracia')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Maravillosa gracia','','hymn','','','','Instrumentistas','','C','VERSO 1
Maravillosa gracia vino Jesús a dar
Más alta que los cielos, más honda que la mar
Más grande que mis culpas clavadas en la Cruz
Es la maravillosa gracia de Jesús

CORO
Inefable es la divina gracia (la divina gracia)
Es inmensurable cual la mar (la más profunda mar)
Fuente preciosa para el pecador (el pecador)
Perdonando todos mis pecados (mis pecados todos)
Cristo me limpió de mi maldad (de mi maldad)
Alabaré Su dulce Nombre por la eternidad

VERSO 2
Maravillosa gracia, gracia de compasión
Gracia que sacia el alma con plena salvación
Gracia que lleva al cielo, gracia de paz y luz
Es la maravillosa gracia de Jesús

VERSO 3
Maravillosa gracia llama con dulce voz
Llámanos a ser hechos hijos de nuestro Dios
Colma de su consuelo, nos llena de virtud
Es la maravillosa gracia de Jesús

FINAL
Alabaré Su dulce Nombre por la eternidad',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Maravillosa gracia')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/17IVQdzMTvxH95vfZf7iXAEcMWv0VYSzD/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Maravillosa gracia')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/17IVQdzMTvxH95vfZf7iXAEcMWv0VYSzD/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1z8EfUL5chrhqudwzFoKTlEsW-jb7ONQM/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Maravillosa gracia')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1z8EfUL5chrhqudwzFoKTlEsW-jb7ONQM/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1RXq5po6G_tBFjmMKUHFb2wUwZsJJAAC-/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Maravillosa gracia')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1RXq5po6G_tBFjmMKUHFb2wUwZsJJAAC-/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Mand 2ª voz','private','https://drive.google.com/file/d/1gLap4gbuQkhDFo6QFuKyekQRR4Gzb9qP/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Maravillosa gracia')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1gLap4gbuQkhDFo6QFuKyekQRR4Gzb9qP/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Mand 1ª grave','private','https://drive.google.com/file/d/1atp4570O2EtvPFBxvQcrNGWoXgXcX0Z7/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Maravillosa gracia')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1atp4570O2EtvPFBxvQcrNGWoXgXcX0Z7/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Mand 1ª aguda','private','https://drive.google.com/file/d/1y4NlhbIGW9NZdkj4sBbEqK2bcMLFpmf6/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Maravillosa gracia')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1y4NlhbIGW9NZdkj4sBbEqK2bcMLFpmf6/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1RMns-e7anjSlunIkqvdlIf1sLVND4Wbt/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Maravillosa gracia')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1RMns-e7anjSlunIkqvdlIf1sLVND4Wbt/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','3ª voz dama','private','https://drive.google.com/file/d/1drgprdhslocLj1jS4U-I86pBoww6max4/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Maravillosa gracia')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1drgprdhslocLj1jS4U-I86pBoww6max4/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','2ª voz dama','private','https://drive.google.com/file/d/1JXdlZ9__yHTsJGYQeZ6u7oiVyxjA2N3j/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Maravillosa gracia')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1JXdlZ9__yHTsJGYQeZ6u7oiVyxjA2N3j/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','1ª voz dama','private','https://drive.google.com/file/d/1NXll5Xn915DG1PJzO6GQgrQ50WNgkAzL/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Maravillosa gracia')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1NXll5Xn915DG1PJzO6GQgrQ50WNgkAzL/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Voz varón','private','https://drive.google.com/file/d/1gPPr7KMc_wDEwjh7lVxVYaUciJBBSfQo/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Maravillosa gracia')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1gPPr7KMc_wDEwjh7lVxVYaUciJBBSfQo/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
¡Al Dios de Abraham, loor!, ¡Su Nombre celebrad!
Al que era, es, y aún será, ¡magnificad!
El solo eterno Dios, de todo es creador
Al único Supremo Ser, ¡cantad loor!

VERSO 2
Cuán libre y sabio es su Espíritu al obrar
Su voz por la Palabra aún nos quiere hablar
En todo corazón Su ley escrita está
Es inmutable y siempre fiel en tierra y mar

VERSO 3
La vida infundió en cada humano ser
Su amor, amparo nos será sin perecer
¡Al vivo Dios, loor!, ¡Su Nombre celebrad!
Al que era, es, y aún será, ¡magnificad!

VERSO 4
Al Padre celestial, a Cristo el Redentor
Y al eternal Consolador, ¡cantad loor!
Cristianos, ¡ensalzad Su gracia y Su bondad!
Al Trino Dios de Abraham ¡hoy alabad!', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Al Dios de Abraham, loor')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Al Dios de Abraham, loor','','hymn','','','','Instrumentistas','','','VERSO 1
¡Al Dios de Abraham, loor!, ¡Su Nombre celebrad!
Al que era, es, y aún será, ¡magnificad!
El solo eterno Dios, de todo es creador
Al único Supremo Ser, ¡cantad loor!

VERSO 2
Cuán libre y sabio es su Espíritu al obrar
Su voz por la Palabra aún nos quiere hablar
En todo corazón Su ley escrita está
Es inmutable y siempre fiel en tierra y mar

VERSO 3
La vida infundió en cada humano ser
Su amor, amparo nos será sin perecer
¡Al vivo Dios, loor!, ¡Su Nombre celebrad!
Al que era, es, y aún será, ¡magnificad!

VERSO 4
Al Padre celestial, a Cristo el Redentor
Y al eternal Consolador, ¡cantad loor!
Cristianos, ¡ensalzad Su gracia y Su bondad!
Al Trino Dios de Abraham ¡hoy alabad!',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Al Dios de Abraham, loor')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/14hqyGmcxi0Ba_m4rUM_hKbTZ4D77q9n1/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Al Dios de Abraham, loor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/14hqyGmcxi0Ba_m4rUM_hKbTZ4D77q9n1/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1mLOxUe8s-92ZOM57j8FVZC36GS0WsZ9a/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Al Dios de Abraham, loor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1mLOxUe8s-92ZOM57j8FVZC36GS0WsZ9a/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/12kY5-jpH-RcQle--Rwgz6KwwYKa3joag/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Al Dios de Abraham, loor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/12kY5-jpH-RcQle--Rwgz6KwwYKa3joag/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Mand 2ª voz','private','https://drive.google.com/file/d/105M-4gdLrtn4s5A7GyejZiXYXGuXNgmA/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Al Dios de Abraham, loor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/105M-4gdLrtn4s5A7GyejZiXYXGuXNgmA/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Mand 1ª grave','private','https://drive.google.com/file/d/13CGLmKGYp4XecO8PHRqgiZ0fGRaYv2vR/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Al Dios de Abraham, loor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/13CGLmKGYp4XecO8PHRqgiZ0fGRaYv2vR/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Mand 1ª aguda','private','https://drive.google.com/file/d/1BnuSUsuqWThjM7OJLYnDkFNegxymFNZX/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Al Dios de Abraham, loor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1BnuSUsuqWThjM7OJLYnDkFNegxymFNZX/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1kGiJWl3kstdBApJh4iTIUiMofqBwliPZ/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Al Dios de Abraham, loor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1kGiJWl3kstdBApJh4iTIUiMofqBwliPZ/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1wnm9_7TsLHh_JuUcEy3Izp7uYAO7tUy9/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Al Dios de Abraham, loor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1wnm9_7TsLHh_JuUcEy3Izp7uYAO7tUy9/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','2ª voz','private','https://drive.google.com/file/d/18UmmU-eN0XJiqqzbdgHxhOrB3HusQeK-/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Al Dios de Abraham, loor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/18UmmU-eN0XJiqqzbdgHxhOrB3HusQeK-/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','3ª voz','private','https://drive.google.com/file/d/19IlbEvBTWLHqEC11_KEFpQKmHJTEY2gA/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Al Dios de Abraham, loor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/19IlbEvBTWLHqEC11_KEFpQKmHJTEY2gA/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','1ª voz','private','https://drive.google.com/file/d/1FrmFvpNqU5tVTukg2G6AwkFLO-VXxk5b/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Al Dios de Abraham, loor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1FrmFvpNqU5tVTukg2G6AwkFLO-VXxk5b/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
El oro y la plata no me han redimido
Mi ser del pecado no pueden librar
La Sangre de Cristo es mi sola esperanza
Su muerte tan sólo me pudo salvar

CORO
Me redimió, más no con plata
Me compró el Salvador
Con oro no, más con su Sangre
Grande precio de su amor

VERSO 2
El oro y la plata no me han redimido
La pena terrible no pueden quitar
La Sangre de Cristo es mi sola esperanza
Mi culpa, su muerte la alcanza a borrar

VERSO 3
El oro y la plata no me han redimido
La paz no darán ellos al pecador
La Sangre de Cristo es mi sola esperanza
Tan sólo su muerte me quita el temor

VERSO 4
El oro y la plata no me han redimido
La entrada a los cielos no pueden comprar
La Sangre de Cristo es mi sola esperanza
Su muerte el rescate consiguió ganar', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('El oro y la plata')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'El oro y la plata','','hymn','','','','Instrumentistas','','','VERSO 1
El oro y la plata no me han redimido
Mi ser del pecado no pueden librar
La Sangre de Cristo es mi sola esperanza
Su muerte tan sólo me pudo salvar

CORO
Me redimió, más no con plata
Me compró el Salvador
Con oro no, más con su Sangre
Grande precio de su amor

VERSO 2
El oro y la plata no me han redimido
La pena terrible no pueden quitar
La Sangre de Cristo es mi sola esperanza
Mi culpa, su muerte la alcanza a borrar

VERSO 3
El oro y la plata no me han redimido
La paz no darán ellos al pecador
La Sangre de Cristo es mi sola esperanza
Tan sólo su muerte me quita el temor

VERSO 4
El oro y la plata no me han redimido
La entrada a los cielos no pueden comprar
La Sangre de Cristo es mi sola esperanza
Su muerte el rescate consiguió ganar',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('El oro y la plata')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/13UzngCs7LnzMEg_TajukMTLiFp80syGo/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('El oro y la plata')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/13UzngCs7LnzMEg_TajukMTLiFp80syGo/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1FP-G9ZrqBZWySjAcCofi00jiVBBLo64C/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('El oro y la plata')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1FP-G9ZrqBZWySjAcCofi00jiVBBLo64C/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1ePifgso2ZioGJyS3CSUE_tWAF4MLGF--/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('El oro y la plata')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1ePifgso2ZioGJyS3CSUE_tWAF4MLGF--/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN 'G'<>'' THEN 'G' ELSE musical_key END, lyrics='VERSO 1
A nuestro Padre Dios
Alcemos nuestra voz: ¡Gloria a Él!
Tal fue su amor que dio al Hijo que murió
Y así nos redimió; ¡Gloria a Él!

VERSO 2
A nuestro Salvador
Demos con fe loor; ¡Gloria a Él!
Su sangre derramó, con ella nos lavó
Y el cielo nos abrió; ¡Gloria a Él!

VERSO 3
Al fiel Consolador
Celebre nuestra voz; ¡Gloria a Él!
Con celestial fulgor nos muestras el amor
De Cristo el Señor; ¡Gloria a Él!

VERSO 4
Con gozo y amor
Cantemos con fervor al Trino Dios
En la eternidad mora la Trinidad
¡Por siempre alabad al Trino Dios!', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('A nuestro Padre Dios')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'A nuestro Padre Dios','','hymn','','','','Instrumentistas','','G','VERSO 1
A nuestro Padre Dios
Alcemos nuestra voz: ¡Gloria a Él!
Tal fue su amor que dio al Hijo que murió
Y así nos redimió; ¡Gloria a Él!

VERSO 2
A nuestro Salvador
Demos con fe loor; ¡Gloria a Él!
Su sangre derramó, con ella nos lavó
Y el cielo nos abrió; ¡Gloria a Él!

VERSO 3
Al fiel Consolador
Celebre nuestra voz; ¡Gloria a Él!
Con celestial fulgor nos muestras el amor
De Cristo el Señor; ¡Gloria a Él!

VERSO 4
Con gozo y amor
Cantemos con fervor al Trino Dios
En la eternidad mora la Trinidad
¡Por siempre alabad al Trino Dios!',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('A nuestro Padre Dios')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1d130rksZjH7oQKydD7hCHtdHt8isxkoL/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('A nuestro Padre Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1d130rksZjH7oQKydD7hCHtdHt8isxkoL/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/19cVT6pCzJqX5GnN-PodazBMkZlfL9XQ1/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('A nuestro Padre Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/19cVT6pCzJqX5GnN-PodazBMkZlfL9XQ1/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1x6oI4vsAbLYN5_rJj7Z2eslJcfQQQg_x/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('A nuestro Padre Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1x6oI4vsAbLYN5_rJj7Z2eslJcfQQQg_x/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Mand 2ª','private','https://drive.google.com/file/d/1-bjzd2kvA2_j5S3JujmX6Tabl3lCI-Xs/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('A nuestro Padre Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1-bjzd2kvA2_j5S3JujmX6Tabl3lCI-Xs/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Mand 1ª grave','private','https://drive.google.com/file/d/1n3xXEj6luPMkDZ36FT0fmQsgR7zzl3MQ/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('A nuestro Padre Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1n3xXEj6luPMkDZ36FT0fmQsgR7zzl3MQ/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Mand 1ª aguda','private','https://drive.google.com/file/d/1I5h7GXWl87kDn3pD8xTejoKFJ2Ty7alA/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('A nuestro Padre Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1I5h7GXWl87kDn3pD8xTejoKFJ2Ty7alA/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1_YaJ4wYURPWPZg2hGOPY9-rfaXDiYOmV/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('A nuestro Padre Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1_YaJ4wYURPWPZg2hGOPY9-rfaXDiYOmV/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','2ª voz','private','https://drive.google.com/file/d/1uyOt_L7vzNpa3mzVg73nXKj8ly6N8u2W/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('A nuestro Padre Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1uyOt_L7vzNpa3mzVg73nXKj8ly6N8u2W/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','3ª voz','private','https://drive.google.com/file/d/1Sgsbx0deiU4VJemMtAnWpFcybUh3nHqS/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('A nuestro Padre Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1Sgsbx0deiU4VJemMtAnWpFcybUh3nHqS/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','1ª voz','private','https://drive.google.com/file/d/1Dl5GzEknGXs8oUD8L4Q7Mjz4waz7tvUK/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('A nuestro Padre Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1Dl5GzEknGXs8oUD8L4Q7Mjz4waz7tvUK/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Sembraré la simiente preciosa
Del glorioso Evangelio de Amor
Sembraré, sembraré mientras viva
Dejaré el resultado al Señor

CORO
Sembraré, sembraré
Mientras viva simiente de amor
Segaré, segaré
Al hallarme en la casa de Dios

VERSO 2
Sembraré en corazones sencillos
La doctrina del Dios de perdón
Sembraré, sembraré mientras viva
Dejaré el resultado al Señor

VERSO 3
Sembraré en corazones de mármol
La bendita Palabra de amor
Sembraré, sembraré mientras viva
Dejaré el resultado al Señor', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Sembraré la simiente preciosa')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Sembraré la simiente preciosa','','hymn','','','','Instrumentistas','','','VERSO 1
Sembraré la simiente preciosa
Del glorioso Evangelio de Amor
Sembraré, sembraré mientras viva
Dejaré el resultado al Señor

CORO
Sembraré, sembraré
Mientras viva simiente de amor
Segaré, segaré
Al hallarme en la casa de Dios

VERSO 2
Sembraré en corazones sencillos
La doctrina del Dios de perdón
Sembraré, sembraré mientras viva
Dejaré el resultado al Señor

VERSO 3
Sembraré en corazones de mármol
La bendita Palabra de amor
Sembraré, sembraré mientras viva
Dejaré el resultado al Señor',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Sembraré la simiente preciosa')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1BCeqXhVSQvM9bLCdxkk8idwQQKoAgNTk/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Sembraré la simiente preciosa')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1BCeqXhVSQvM9bLCdxkk8idwQQKoAgNTk/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1DUBlThOR3fLVbbHP1xcin52vHvpG9r45/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Sembraré la simiente preciosa')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1DUBlThOR3fLVbbHP1xcin52vHvpG9r45/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1p26vRSuw-5CO-qQSZRmr9LIDRBFyIJ0T/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Sembraré la simiente preciosa')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1p26vRSuw-5CO-qQSZRmr9LIDRBFyIJ0T/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
El que habita al abrigo de Dios
Morará bajo sombras de amor
Sobre él no vendrá ningún mal
Y en sus alas feliz vivirá

CORO
Oh, yo quiero habitar al abrigo de Dios
Solo allí encontraré paz y profundo amor
Mi delicia es con Él comunión disfrutar
Y por siempre su Nombre alabar

VERSO 2
El que habita al abrigo de Dios
Ciertamente muy feliz será
Ángeles guardarán su salud
Y su pie nunca resbalará

VERSO 3
El que habita al abrigo de Dios
Para siempre seguro estará
Caerán a su diestra diez mil
Más a él no vendrá mortandad', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('El que habita al abrigo de Dios')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'El que habita al abrigo de Dios','','hymn','','','','Instrumentistas','','','VERSO 1
El que habita al abrigo de Dios
Morará bajo sombras de amor
Sobre él no vendrá ningún mal
Y en sus alas feliz vivirá

CORO
Oh, yo quiero habitar al abrigo de Dios
Solo allí encontraré paz y profundo amor
Mi delicia es con Él comunión disfrutar
Y por siempre su Nombre alabar

VERSO 2
El que habita al abrigo de Dios
Ciertamente muy feliz será
Ángeles guardarán su salud
Y su pie nunca resbalará

VERSO 3
El que habita al abrigo de Dios
Para siempre seguro estará
Caerán a su diestra diez mil
Más a él no vendrá mortandad',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('El que habita al abrigo de Dios')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/10NCN6fzFLncnBXDJGDFet0WYyOviTT6F/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('El que habita al abrigo de Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/10NCN6fzFLncnBXDJGDFet0WYyOviTT6F/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1N3p6wW9ORGZDyjA1YI_XYhzJAGw6y1pm/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('El que habita al abrigo de Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1N3p6wW9ORGZDyjA1YI_XYhzJAGw6y1pm/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1pinurAwvpeKAyEwrV2LO8ZecfMwn9fQz/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('El que habita al abrigo de Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1pinurAwvpeKAyEwrV2LO8ZecfMwn9fQz/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1UsdE1_Vkcb8W2740E6jK3UyEZ2KQQNaX/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('El que habita al abrigo de Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1UsdE1_Vkcb8W2740E6jK3UyEZ2KQQNaX/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Salvado, tan gran privilegio
Salud por la sangre de Él
Yo canto, no puedo callarme
Yo vivo en hermoso vergel

CORO
Salud, salud
Salud me ha dado Jesús
Salud, salud
Por siempre soy hijo de luz

VERSO 2
Muy bien sé que soy tan indigno
De gracia, perdón o de paz
Mas Él con su amor me ha salvado
Me ha dado la luz de su faz

VERSO 3
Ya yo me he entregado del todo
Al que me ha comprado así
Ya yo no me opongo ni un punto
De su voluntad para mí

VERSO 4
Acepta mi ofrenda, oh Cristo
Poséeme bien desde hoy
Mi voluntad y pensamientos
Y alma por siempre te doy', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Salvado, tan gran privilegio')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Salvado, tan gran privilegio','','hymn','','','','Instrumentistas','','','VERSO 1
Salvado, tan gran privilegio
Salud por la sangre de Él
Yo canto, no puedo callarme
Yo vivo en hermoso vergel

CORO
Salud, salud
Salud me ha dado Jesús
Salud, salud
Por siempre soy hijo de luz

VERSO 2
Muy bien sé que soy tan indigno
De gracia, perdón o de paz
Mas Él con su amor me ha salvado
Me ha dado la luz de su faz

VERSO 3
Ya yo me he entregado del todo
Al que me ha comprado así
Ya yo no me opongo ni un punto
De su voluntad para mí

VERSO 4
Acepta mi ofrenda, oh Cristo
Poséeme bien desde hoy
Mi voluntad y pensamientos
Y alma por siempre te doy',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Salvado, tan gran privilegio')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1lyw3h-xBm3RlILl_z92Vf7EFfho1TGwV/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Salvado, tan gran privilegio')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1lyw3h-xBm3RlILl_z92Vf7EFfho1TGwV/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1xsnHI-lgjytVtvOTfxPlfvbrAjYnqwPi/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Salvado, tan gran privilegio')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1xsnHI-lgjytVtvOTfxPlfvbrAjYnqwPi/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1lHCnVkRtHpDkfKhQQySi7wHJGAQ_BlmE/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Salvado, tan gran privilegio')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1lHCnVkRtHpDkfKhQQySi7wHJGAQ_BlmE/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Cariñoso Salvador
Huyo de la tempestad
A tu Seno protector
Fiándome de tu bondad
Sálvame, Señor Jesús
De las olas del turbión
Hasta el puerto de salud
Guía mi pobre embarcación

VERSO 2
Otro asilo ninguno hay
Indefenso acudo a Ti
Mi necesidad me trae
Porque mi peligro vi
Solamente en Ti, Señor
Creo hallar consuelo y luz
Vengo lleno de temor
A los pies de mi Jesús

VERSO 3
Cristo, encuentro todo en Ti
Y no necesito más
Caído, me pusiste en pie
Débil, ánimo me das
Al enfermo das salud
Guías tierno al que no ve
Con amor y gratitud
Tu bondad ensalzaré', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Cariñoso Salvador')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Cariñoso Salvador','','hymn','','','','Instrumentistas','','','VERSO 1
Cariñoso Salvador
Huyo de la tempestad
A tu Seno protector
Fiándome de tu bondad
Sálvame, Señor Jesús
De las olas del turbión
Hasta el puerto de salud
Guía mi pobre embarcación

VERSO 2
Otro asilo ninguno hay
Indefenso acudo a Ti
Mi necesidad me trae
Porque mi peligro vi
Solamente en Ti, Señor
Creo hallar consuelo y luz
Vengo lleno de temor
A los pies de mi Jesús

VERSO 3
Cristo, encuentro todo en Ti
Y no necesito más
Caído, me pusiste en pie
Débil, ánimo me das
Al enfermo das salud
Guías tierno al que no ve
Con amor y gratitud
Tu bondad ensalzaré',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Cariñoso Salvador')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/17IXR6u-40HN9w717G4GtNzzvj6a18wpn/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Cariñoso Salvador')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/17IXR6u-40HN9w717G4GtNzzvj6a18wpn/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1zjvKQ-Ca-8sKMdzofVNBTxeCW3pOWDfz/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Cariñoso Salvador')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1zjvKQ-Ca-8sKMdzofVNBTxeCW3pOWDfz/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1XR7BD4OHJHWOrpexa1KyNhFA182rUCyx/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Cariñoso Salvador')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1XR7BD4OHJHWOrpexa1KyNhFA182rUCyx/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Dulce comunión la que gozo ya
En los brazos de mi Salvador
Qué gran bendición en su paz me da
Oh, yo siento en mí su tierno amor

CORO
Libre, salvo
Del pecado y del temor
Libre, salvo
En los brazos de mi Salvador

VERSO 2
Cuán dulce es vivir, cuán dulce es gozar
En los brazos de mi Salvador
Allí quiero ir y con Él morar
Siendo objeto de su tierno amor

VERSO 3
No hay que temer, ni que desconfiar
En los brazos de mi Salvador
Por su gran poder Él me guardará
De los lazos del engañador', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Dulce Comunión')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Dulce Comunión','','hymn','','','','Instrumentistas','','','VERSO 1
Dulce comunión la que gozo ya
En los brazos de mi Salvador
Qué gran bendición en su paz me da
Oh, yo siento en mí su tierno amor

CORO
Libre, salvo
Del pecado y del temor
Libre, salvo
En los brazos de mi Salvador

VERSO 2
Cuán dulce es vivir, cuán dulce es gozar
En los brazos de mi Salvador
Allí quiero ir y con Él morar
Siendo objeto de su tierno amor

VERSO 3
No hay que temer, ni que desconfiar
En los brazos de mi Salvador
Por su gran poder Él me guardará
De los lazos del engañador',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Dulce Comunión')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1yc0dZznlqk89733wZZURuvmnpLa2BqMG/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Dulce Comunión')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1yc0dZznlqk89733wZZURuvmnpLa2BqMG/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1hmm48QOf58AxXUb3F-isxFjlGCQzaeuJ/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Dulce Comunión')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1hmm48QOf58AxXUb3F-isxFjlGCQzaeuJ/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1sJP0Bi55kmhtul98bsd4cOIVoyOX8rQU/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Dulce Comunión')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1sJP0Bi55kmhtul98bsd4cOIVoyOX8rQU/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
¿Quieres ser salvo de toda maldad?
Tan sólo hay poder en mi Jesús
¿Quieres vivir y gozar santidad?
Tan sólo hay poder en Jesús

CORO
Hay poder, poder, sin igual poder
En Jesús, quien murió
Hay poder, poder, sin igual poder
En la Sangre que Él vertió

VERSO 2
¿Quieres ser libre de orgullo y pasión?
Tan sólo hay poder en mi Jesús
¿Quieres vencer toda cruel tentación?
Tan sólo hay poder en Jesús

VERSO 3
¿Quieres servir a tu Rey Señor?
Tan sólo hay poder en mi Jesús
Ven y ser salvo podrás en su amor
Tan sólo hay poder en Jesús', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Quieres ser salvo')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Quieres ser salvo','','hymn','','','','Instrumentistas','','','VERSO 1
¿Quieres ser salvo de toda maldad?
Tan sólo hay poder en mi Jesús
¿Quieres vivir y gozar santidad?
Tan sólo hay poder en Jesús

CORO
Hay poder, poder, sin igual poder
En Jesús, quien murió
Hay poder, poder, sin igual poder
En la Sangre que Él vertió

VERSO 2
¿Quieres ser libre de orgullo y pasión?
Tan sólo hay poder en mi Jesús
¿Quieres vencer toda cruel tentación?
Tan sólo hay poder en Jesús

VERSO 3
¿Quieres servir a tu Rey Señor?
Tan sólo hay poder en mi Jesús
Ven y ser salvo podrás en su amor
Tan sólo hay poder en Jesús',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Quieres ser salvo')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1zDVd4UWIsVpGeATWMORg3dwQOUJQ2qfd/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Quieres ser salvo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1zDVd4UWIsVpGeATWMORg3dwQOUJQ2qfd/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1VABd_BO3MUEkbkzr_Xm3-y_korc7jtHl/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Quieres ser salvo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1VABd_BO3MUEkbkzr_Xm3-y_korc7jtHl/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1N_MIr1De3Ns_iuOsiR7HSg5ahnQBMtBC/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Quieres ser salvo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1N_MIr1De3Ns_iuOsiR7HSg5ahnQBMtBC/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Muchas cosas preciosas
En el cielo tendremos
Una linda corona
Que será para mí

CORO
Oh, qué feliz, Oh qué feliz
Cuando estemos allá, Oh qué feliz
En las calles de oro
Qué contento estaré
Oh, qué feliz, Oh qué feliz
Cuando estemos allá, Oh qué feliz
Todos juntos alabando
Al Cordero de Dios

VERSO 2
Cristo viene en las nubes
A su Iglesia a buscar
A santos millares
Para siempre reinar

VERSO 3
Ya prepárate hermano
Este mundo a dejar
Nos espera un gran viaje
A la mansión celestial', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Muchas cosas preciosas')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Muchas cosas preciosas','','hymn','','','','Instrumentistas','','','VERSO 1
Muchas cosas preciosas
En el cielo tendremos
Una linda corona
Que será para mí

CORO
Oh, qué feliz, Oh qué feliz
Cuando estemos allá, Oh qué feliz
En las calles de oro
Qué contento estaré
Oh, qué feliz, Oh qué feliz
Cuando estemos allá, Oh qué feliz
Todos juntos alabando
Al Cordero de Dios

VERSO 2
Cristo viene en las nubes
A su Iglesia a buscar
A santos millares
Para siempre reinar

VERSO 3
Ya prepárate hermano
Este mundo a dejar
Nos espera un gran viaje
A la mansión celestial',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Muchas cosas preciosas')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1DU-MtTSb6AAH7VX_QlYAHqyhdlHk43Sc/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Muchas cosas preciosas')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1DU-MtTSb6AAH7VX_QlYAHqyhdlHk43Sc/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1y6ijhqJd0lTbm6IJyx-tZtu0KuG-iHz8/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Muchas cosas preciosas')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1y6ijhqJd0lTbm6IJyx-tZtu0KuG-iHz8/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1lEnKBwe7jZdfNMloeJCeWBEEolKDoLkB/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Muchas cosas preciosas')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1lEnKBwe7jZdfNMloeJCeWBEEolKDoLkB/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN 'F'<>'' THEN 'F' ELSE musical_key END, lyrics='VERSO 1
Oíd un son en alta esfera:
¡En los cielos gloria a Dios!
Al mortal, paz en la tierra
Canta la celeste voz
Con los cielos alabemos
Al eterno Rey cantemos
A Jesús que es nuestro bien
Con el coro de Belén
Canta la celeste voz:
¡En los cielos gloria a Dios!

VERSO 2
El Señor de los señores
El Ungido celestial
A salvar los pecadores
Bajó al seno virginal
Loor al Verbo encarnado
En humanidad velado
Gloria al Santo de Israel
Cuyo nombre es Emmanuel
Canta la celeste voz:
¡En los cielos gloria a Dios!

VERSO 3
Príncipe de Paz eterna
Gloria a Ti, a Ti Jesús
Entregando el alma tierna
Tú nos traes vida y luz
Has tu Majestad dejado
Y buscarnos te has dignado
Para darnos el vivir
A la muerte quieres ir
Canta la celeste voz:
¡En los cielos gloria a Dios!', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Oíd un son en alta esfera')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Oíd un son en alta esfera','','hymn','','','','Instrumentistas','','F','VERSO 1
Oíd un son en alta esfera:
¡En los cielos gloria a Dios!
Al mortal, paz en la tierra
Canta la celeste voz
Con los cielos alabemos
Al eterno Rey cantemos
A Jesús que es nuestro bien
Con el coro de Belén
Canta la celeste voz:
¡En los cielos gloria a Dios!

VERSO 2
El Señor de los señores
El Ungido celestial
A salvar los pecadores
Bajó al seno virginal
Loor al Verbo encarnado
En humanidad velado
Gloria al Santo de Israel
Cuyo nombre es Emmanuel
Canta la celeste voz:
¡En los cielos gloria a Dios!

VERSO 3
Príncipe de Paz eterna
Gloria a Ti, a Ti Jesús
Entregando el alma tierna
Tú nos traes vida y luz
Has tu Majestad dejado
Y buscarnos te has dignado
Para darnos el vivir
A la muerte quieres ir
Canta la celeste voz:
¡En los cielos gloria a Dios!',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Oíd un son en alta esfera')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/17nvE7vp23qvGKdgfDi6RhXundvZKgl35/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Oíd un son en alta esfera')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/17nvE7vp23qvGKdgfDi6RhXundvZKgl35/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1My4tVZX7JnsiLtuuC7b9E1iinNqGFDTp/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Oíd un son en alta esfera')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1My4tVZX7JnsiLtuuC7b9E1iinNqGFDTp/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1YiLLQg-YJEjdE1JJJOMbrPbauxsZHvql/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Oíd un son en alta esfera')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1YiLLQg-YJEjdE1JJJOMbrPbauxsZHvql/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1Dq7qiybbW4xvlaESgGXxp0BFMygA5ofl/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Oíd un son en alta esfera')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1Dq7qiybbW4xvlaESgGXxp0BFMygA5ofl/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Noche de paz, noche de amor
Todo duerme en derredor
Entre los astros que esparcen su luz
Bella anunciando al niño Jesús
// Brilla la estrella de paz //

VERSO 2
Noche de paz, noche de amor
En el campo al pastor
Coros celestes proclaman salud
Gracias y gloria en su plenitud
// Por nuestro buen redentor //

VERSO 3
Noche de paz, noche de amor
Ved qué bello resplandor
Luce en el rostro del niño Jesús
En el pesebre, del mundo la luz
// Astro de eterno fulgor //', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Noche de paz')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Noche de paz','','hymn','','','','Instrumentistas','','','VERSO 1
Noche de paz, noche de amor
Todo duerme en derredor
Entre los astros que esparcen su luz
Bella anunciando al niño Jesús
// Brilla la estrella de paz //

VERSO 2
Noche de paz, noche de amor
En el campo al pastor
Coros celestes proclaman salud
Gracias y gloria en su plenitud
// Por nuestro buen redentor //

VERSO 3
Noche de paz, noche de amor
Ved qué bello resplandor
Luce en el rostro del niño Jesús
En el pesebre, del mundo la luz
// Astro de eterno fulgor //',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Noche de paz')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1r0OU8fTR_XqZZp7q_JxEPiKkKrSxoDP5/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Noche de paz')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1r0OU8fTR_XqZZp7q_JxEPiKkKrSxoDP5/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1UrTVn-52X7tAv1DBf3KUWDbLRLh04NkS/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Noche de paz')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1UrTVn-52X7tAv1DBf3KUWDbLRLh04NkS/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1aPUGKHIhp7ZZrG1Mk_IqKurdYtfmQnwu/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Noche de paz')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1aPUGKHIhp7ZZrG1Mk_IqKurdYtfmQnwu/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN 'A'<>'' THEN 'A' ELSE musical_key END, lyrics='VERSO 1
Es Jesucristo mi todo
Grato es cantar su loor
Oh, cuán sublime e infinito
Es su divino amor
Cuando me vio errabundo
Cual hijo pródigo
Vino a buscarme y salvarme
A su redil me llevó

CORO
Cristo, Cristo, Tú eres mi Salvador
Cristo, Cristo, tuyo seré Señor
Te seguiré donde quieras
Si Tú guiándome vas
Y al terminar mi carrera
En gloria veré tu faz

VERSO 2
Cristo es la luz de este mundo
Autor de mi redención
Cristo es el astro esplendente
La Roca de Salvación
Él es la fuente de vida
Y gozo eternal
Ya satisface mi alma
Con el maná celestial

VERSO 3
Cristo nació en un pesebre
La amarga copa bebió
Cual inocente Cordero
En el calvario murió
Resucitó de la tumba
Y al cielo ascendió
Más, pronto viene en gloria
Esta promesa nos dio', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Es Jesucristo mi todo')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Es Jesucristo mi todo','','hymn','','','','Instrumentistas','','A','VERSO 1
Es Jesucristo mi todo
Grato es cantar su loor
Oh, cuán sublime e infinito
Es su divino amor
Cuando me vio errabundo
Cual hijo pródigo
Vino a buscarme y salvarme
A su redil me llevó

CORO
Cristo, Cristo, Tú eres mi Salvador
Cristo, Cristo, tuyo seré Señor
Te seguiré donde quieras
Si Tú guiándome vas
Y al terminar mi carrera
En gloria veré tu faz

VERSO 2
Cristo es la luz de este mundo
Autor de mi redención
Cristo es el astro esplendente
La Roca de Salvación
Él es la fuente de vida
Y gozo eternal
Ya satisface mi alma
Con el maná celestial

VERSO 3
Cristo nació en un pesebre
La amarga copa bebió
Cual inocente Cordero
En el calvario murió
Resucitó de la tumba
Y al cielo ascendió
Más, pronto viene en gloria
Esta promesa nos dio',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Es Jesucristo mi todo')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/10xPIuo18QSz0wIiREq1vkkapg3WbGUcy/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Es Jesucristo mi todo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/10xPIuo18QSz0wIiREq1vkkapg3WbGUcy/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/12YB4D9LhKPpGGLskvR0FyjENTE2SC3gh/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Es Jesucristo mi todo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/12YB4D9LhKPpGGLskvR0FyjENTE2SC3gh/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1Kqa9QY297IIsmOAVZkQKnmu7fgDBAoRv/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Es Jesucristo mi todo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1Kqa9QY297IIsmOAVZkQKnmu7fgDBAoRv/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1SuyL6C_Brua-KioGkpojvckv3IuSaqTn/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Es Jesucristo mi todo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1SuyL6C_Brua-KioGkpojvckv3IuSaqTn/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Dad loor a Dios, himnos elevad
Alabando su bondad
Canta de Jesús, pobre pecador
Canta sí, su gran amor
Jesucristo descendió de los cielos a Belén
Nuestra paz allí nació; nuestra dicha, luz y bien

CORO
Oh, bendito Dios
Gloria a Ti, Señor
Por Jesús, el Salvador

VERSO 2
Dad loor a Dios, himnos elevad
Alabando su bondad
Canta de Jesús, pobre pecador
Canta sí, su gran amor
Por venir a padecer a los ángeles dejó
Y nacido de mujer, con los hombres habitó

VERSO 3
Dad loor a Dios, himnos elevad
Alabando su bondad
Canta de Jesús, pobre pecador
Canta sí, su gran amor
En el patíbulo cruel dio su vida celestial
Porque tenga luz en Él todo mísero mortal', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Dad loor a Dios')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Dad loor a Dios','','hymn','','','','Instrumentistas','','','VERSO 1
Dad loor a Dios, himnos elevad
Alabando su bondad
Canta de Jesús, pobre pecador
Canta sí, su gran amor
Jesucristo descendió de los cielos a Belén
Nuestra paz allí nació; nuestra dicha, luz y bien

CORO
Oh, bendito Dios
Gloria a Ti, Señor
Por Jesús, el Salvador

VERSO 2
Dad loor a Dios, himnos elevad
Alabando su bondad
Canta de Jesús, pobre pecador
Canta sí, su gran amor
Por venir a padecer a los ángeles dejó
Y nacido de mujer, con los hombres habitó

VERSO 3
Dad loor a Dios, himnos elevad
Alabando su bondad
Canta de Jesús, pobre pecador
Canta sí, su gran amor
En el patíbulo cruel dio su vida celestial
Porque tenga luz en Él todo mísero mortal',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Dad loor a Dios')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/19Xznj1F1yp5fG3O4ffaZ0XfToHLrqKtg/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Dad loor a Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/19Xznj1F1yp5fG3O4ffaZ0XfToHLrqKtg/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1XJP70cyJzl8oNNo7L13S3xubGJJ1Hmio/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Dad loor a Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1XJP70cyJzl8oNNo7L13S3xubGJJ1Hmio/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1X0iqq7R8dYENNE9sguoytIur_YquQlm1/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Dad loor a Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1X0iqq7R8dYENNE9sguoytIur_YquQlm1/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN 'A'<>'' THEN 'A' ELSE musical_key END, lyrics='VERSO 1
Suenen dulces himnos, gratos al Señor
Y óiganse en concierto universal
Desde el alto cielo baja el Salvador
Para beneficio del mortal

CORO
Gloria, gloria sea a nuestro Dios
Gloria, sí, cantemos a una voz
Y el cantar de gloria que se oyó en Belén
Sea nuestro cántico también

VERSO 2
Salte de alegría, lleno el corazón
La abatida y pobre humanidad
Dios se compadece viendo su aflicción
Y le muestra buena voluntad

VERSO 3
Sientan nuestras almas noble gratitud
Hacia el que nos brinda redención
Y a Jesús, el Cristo, que nos da salud
Tributemos nuestra adoración', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Suenen dulces himnos')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Suenen dulces himnos','','hymn','','','','Instrumentistas','','A','VERSO 1
Suenen dulces himnos, gratos al Señor
Y óiganse en concierto universal
Desde el alto cielo baja el Salvador
Para beneficio del mortal

CORO
Gloria, gloria sea a nuestro Dios
Gloria, sí, cantemos a una voz
Y el cantar de gloria que se oyó en Belén
Sea nuestro cántico también

VERSO 2
Salte de alegría, lleno el corazón
La abatida y pobre humanidad
Dios se compadece viendo su aflicción
Y le muestra buena voluntad

VERSO 3
Sientan nuestras almas noble gratitud
Hacia el que nos brinda redención
Y a Jesús, el Cristo, que nos da salud
Tributemos nuestra adoración',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Suenen dulces himnos')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1PxeRffJ5SeioS9j9RppyPf8rsVi2k3rU/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Suenen dulces himnos')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1PxeRffJ5SeioS9j9RppyPf8rsVi2k3rU/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1uQnEsvQ0KtW-TsXiB3cbd99DlJRBR3rC/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Suenen dulces himnos')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1uQnEsvQ0KtW-TsXiB3cbd99DlJRBR3rC/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1cQoHU-4wBP5vyilAY81zfEIBxAaRVpjk/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Suenen dulces himnos')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1cQoHU-4wBP5vyilAY81zfEIBxAaRVpjk/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1HPjnm5PwbaBmj3EDGdKxv-aZSac4SDJP/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Suenen dulces himnos')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1HPjnm5PwbaBmj3EDGdKxv-aZSac4SDJP/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN 'E'<>'' THEN 'E' ELSE musical_key END, lyrics='VERSO 1
Lejos de mi Padre Dios
Por Jesús fui hallado
Por su gracia y por su amor
Fui por Él salvado

CORO
Es Jesús mi Señor
Mi esperanza eterna
Él me amó y me salvó
En su gracia tierna

VERSO 2
En Jesús mi Salvador
Pongo mi confianza
Toda mi necesidad
Suple en abundancia

VERSO 3
Cerca de mi buen Pastor
Vivo cada día
Toda gracia en su Señor
Halla el alma mía', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Lejos de mi Padre Dios')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Lejos de mi Padre Dios','','hymn','','','','Instrumentistas','','E','VERSO 1
Lejos de mi Padre Dios
Por Jesús fui hallado
Por su gracia y por su amor
Fui por Él salvado

CORO
Es Jesús mi Señor
Mi esperanza eterna
Él me amó y me salvó
En su gracia tierna

VERSO 2
En Jesús mi Salvador
Pongo mi confianza
Toda mi necesidad
Suple en abundancia

VERSO 3
Cerca de mi buen Pastor
Vivo cada día
Toda gracia en su Señor
Halla el alma mía',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Lejos de mi Padre Dios')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1yjq3OPpsM9tccob0ToL7zUCZskdj2-Df/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Lejos de mi Padre Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1yjq3OPpsM9tccob0ToL7zUCZskdj2-Df/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1QR6d2WSourvERw-afX7UwwRMRh7Fger7/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Lejos de mi Padre Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1QR6d2WSourvERw-afX7UwwRMRh7Fger7/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1QqufV4o4Mk80Cj-iA2kOGCQpXQ22Di5V/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Lejos de mi Padre Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1QqufV4o4Mk80Cj-iA2kOGCQpXQ22Di5V/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Mand 2ª voz','private','https://drive.google.com/file/d/15tR-hSD-iMSlL4wdOomA3yshZJ2LPJ6M/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Lejos de mi Padre Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/15tR-hSD-iMSlL4wdOomA3yshZJ2LPJ6M/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Mand 1ª grave','private','https://drive.google.com/file/d/1i1SYd5Ofy7FEUlFvZ3JrCeMdIylm_QcR/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Lejos de mi Padre Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1i1SYd5Ofy7FEUlFvZ3JrCeMdIylm_QcR/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Mand 1ª aguda','private','https://drive.google.com/file/d/1SIW00GQCtBJtG8IB28BkUe4kBY5gW60M/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Lejos de mi Padre Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1SIW00GQCtBJtG8IB28BkUe4kBY5gW60M/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1A1nL2ewG6tnWz7ut_YeXbj97rFEeljeo/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Lejos de mi Padre Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1A1nL2ewG6tnWz7ut_YeXbj97rFEeljeo/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1A46pZ1FhgsxVmN7BZJ8po2ylPx_Y7fdJ/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Lejos de mi Padre Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1A46pZ1FhgsxVmN7BZJ8po2ylPx_Y7fdJ/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','3ª voz','private','https://drive.google.com/file/d/1q99YXOrmqCS6me-zG82OAGKqo7Fwf26z/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Lejos de mi Padre Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1q99YXOrmqCS6me-zG82OAGKqo7Fwf26z/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','2ª voz','private','https://drive.google.com/file/d/1DD9Bk5DVOcSGFZ2j2xrW3yo92EyYnBqO/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Lejos de mi Padre Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1DD9Bk5DVOcSGFZ2j2xrW3yo92EyYnBqO/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN 'D'<>'' THEN 'D' ELSE musical_key END, lyrics='VERSO 1
Santo, Santo, Santo; Señor Omnipotente
Siempre el labio mío loores te dará
Santo, Santo, Santo; te adoro reverente
Dios en tres Personas, bendita Trinidad

VERSO 2
Santo, Santo, Santo; en numeroso coro
Santos escogidos te adoran sin cesar
De alegría llenos, y sus coronas de oro
Rinden ante el trono y el cristalino mar

VERSO 3
Santo, Santo, Santo; la inmensa muchedumbre
De ángeles que cumplen tu Santa voluntad
Ante Ti se postra, bañada de tu lumbre
Ante Ti que has sido, que eres y serás

VERSO 4
Santo, Santo, Santo; por más que estés velado
E imposible sea tu Gloria contemplar
Santo, Tú eres solo, y nada hay a tu lado
En poder perfecto, pureza y caridad

VERSO 5
Santo, Santo, Santo; la gloria de tu Nombre
Vemos en tus Obras, en cielo, tierra y mar
Santo, Santo, Santo; te adorará todo hombre
Dios en tres Personas, bendita Trinidad', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Santo, Santo, Santo')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Santo, Santo, Santo','','hymn','','','','Instrumentistas','','D','VERSO 1
Santo, Santo, Santo; Señor Omnipotente
Siempre el labio mío loores te dará
Santo, Santo, Santo; te adoro reverente
Dios en tres Personas, bendita Trinidad

VERSO 2
Santo, Santo, Santo; en numeroso coro
Santos escogidos te adoran sin cesar
De alegría llenos, y sus coronas de oro
Rinden ante el trono y el cristalino mar

VERSO 3
Santo, Santo, Santo; la inmensa muchedumbre
De ángeles que cumplen tu Santa voluntad
Ante Ti se postra, bañada de tu lumbre
Ante Ti que has sido, que eres y serás

VERSO 4
Santo, Santo, Santo; por más que estés velado
E imposible sea tu Gloria contemplar
Santo, Tú eres solo, y nada hay a tu lado
En poder perfecto, pureza y caridad

VERSO 5
Santo, Santo, Santo; la gloria de tu Nombre
Vemos en tus Obras, en cielo, tierra y mar
Santo, Santo, Santo; te adorará todo hombre
Dios en tres Personas, bendita Trinidad',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Santo, Santo, Santo')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/18M7wOdI3MkRdFObxM5zJ3LDae29HJ-Gd/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Santo, Santo, Santo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/18M7wOdI3MkRdFObxM5zJ3LDae29HJ-Gd/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1YxCakeEMpQj_I8hFAB50FPmYt3bJpn7B/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Santo, Santo, Santo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1YxCakeEMpQj_I8hFAB50FPmYt3bJpn7B/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1itY7nJ34nspJ_cvIrMGxwLesvEb-WJQy/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Santo, Santo, Santo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1itY7nJ34nspJ_cvIrMGxwLesvEb-WJQy/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Mand 2ª voz','private','https://drive.google.com/file/d/1JO9-2Lc6wP2SwlHZjk9Hb7MvlMz6OHrj/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Santo, Santo, Santo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1JO9-2Lc6wP2SwlHZjk9Hb7MvlMz6OHrj/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Mand 1ª grave','private','https://drive.google.com/file/d/1bWpHXwqeQCIwoE9vTQmquY2RcxewCZTD/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Santo, Santo, Santo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1bWpHXwqeQCIwoE9vTQmquY2RcxewCZTD/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Mand 1ª aguda','private','https://drive.google.com/file/d/1pNXfcOWc6Cu25EDzM-_BPc2L16K8iPHA/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Santo, Santo, Santo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1pNXfcOWc6Cu25EDzM-_BPc2L16K8iPHA/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1otvyxX50T92BIwLO9cNbIpLtL0ge4Qt3/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Santo, Santo, Santo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1otvyxX50T92BIwLO9cNbIpLtL0ge4Qt3/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','3ª voz','private','https://drive.google.com/file/d/1p1bUu_i7BMnejmlfnHky9Repuje6gu8b/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Santo, Santo, Santo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1p1bUu_i7BMnejmlfnHky9Repuje6gu8b/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','2ª voz','private','https://drive.google.com/file/d/1pFEHA2lTFVTPgGYbNayXrnsw7uYSXhtA/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Santo, Santo, Santo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1pFEHA2lTFVTPgGYbNayXrnsw7uYSXhtA/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Vagaba yo en la oscuridad hasta que vi a mi Jesús
Que por su amor y su bondad me amaneció la luz
Vagué muy lejos del redil, muy lejos de mi buen Pastor
Cual oveja por los montes; errante, así yo fui

CORO
Gozo y luz tengo en mi alma hoy
Gozo y luz hoy, ya que salvo soy
Desde que vi a mi Jesús
He sentido gozo de su amor en mí
Gozo y luz tengo en mi alma hoy
Gozo y luz hoy, ya que salvo soy

VERSO 2
Las nubes y la tempestad no encubren a mi Salvador
Y en medio de la oscuridad me gozaré en su Amor
Andando en la luz de Dios encuentro plena y dulce Paz
Voy adelante sin temor, dejando el mundo atrás

VERSO 3
Le veré pronto cual es Él, raudal de pura y bella luz
Y eternamente gozaré a causa de su Amor
Volverá pronto a recoger las almas que en la Cruz ganó
Vertiendo sangre por salvar al más vil pecador
*Se omite 4° Estrofa', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Vagaba yo en la oscuridad')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Vagaba yo en la oscuridad','','hymn','','','','Instrumentistas','','','VERSO 1
Vagaba yo en la oscuridad hasta que vi a mi Jesús
Que por su amor y su bondad me amaneció la luz
Vagué muy lejos del redil, muy lejos de mi buen Pastor
Cual oveja por los montes; errante, así yo fui

CORO
Gozo y luz tengo en mi alma hoy
Gozo y luz hoy, ya que salvo soy
Desde que vi a mi Jesús
He sentido gozo de su amor en mí
Gozo y luz tengo en mi alma hoy
Gozo y luz hoy, ya que salvo soy

VERSO 2
Las nubes y la tempestad no encubren a mi Salvador
Y en medio de la oscuridad me gozaré en su Amor
Andando en la luz de Dios encuentro plena y dulce Paz
Voy adelante sin temor, dejando el mundo atrás

VERSO 3
Le veré pronto cual es Él, raudal de pura y bella luz
Y eternamente gozaré a causa de su Amor
Volverá pronto a recoger las almas que en la Cruz ganó
Vertiendo sangre por salvar al más vil pecador
*Se omite 4° Estrofa',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Vagaba yo en la oscuridad')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1n0jWMu0PQEL4m4Mux_EURIXSSvOrP9eY/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Vagaba yo en la oscuridad')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1n0jWMu0PQEL4m4Mux_EURIXSSvOrP9eY/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1a12nlhJwn6bRdKuVNyiK1616YwgjJfN9/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Vagaba yo en la oscuridad')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1a12nlhJwn6bRdKuVNyiK1616YwgjJfN9/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1Ehm74lfgzALA73hUd-Gkq3_TXvUNAorP/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Vagaba yo en la oscuridad')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1Ehm74lfgzALA73hUd-Gkq3_TXvUNAorP/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
El amor de Dios al encuentro me salió
Y mi vida transformó
Con Su sangre me compró
Y ahora soy feliz

CORO
// Porque Él vive en mí (Él vive en mí)
Yo no puedo dejar de amarle a Él
Porque tendió Su mano a mi vida
Y sanó todas mis heridas y ahora soy feliz //

VERSO 2
Preso era yo del pecado vil
Vino Cristo con Su amor
La libertad me dio
Y ahora soy feliz

VERSO 3
Ahora suyo soy y a Él ensalzaré
Porque Cristo es mi Rey
No hay nadie como Él
Y ahora soy feliz

FINAL
Porque Él vive en mí
Vive en mí', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Él vive en mí')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Él vive en mí','','hymn','','','','Instrumentistas','','','VERSO 1
El amor de Dios al encuentro me salió
Y mi vida transformó
Con Su sangre me compró
Y ahora soy feliz

CORO
// Porque Él vive en mí (Él vive en mí)
Yo no puedo dejar de amarle a Él
Porque tendió Su mano a mi vida
Y sanó todas mis heridas y ahora soy feliz //

VERSO 2
Preso era yo del pecado vil
Vino Cristo con Su amor
La libertad me dio
Y ahora soy feliz

VERSO 3
Ahora suyo soy y a Él ensalzaré
Porque Cristo es mi Rey
No hay nadie como Él
Y ahora soy feliz

FINAL
Porque Él vive en mí
Vive en mí',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Él vive en mí')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1I62Qkoi29rBQ_8llMPO9ZSHhK0VQGMIs/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Él vive en mí')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1I62Qkoi29rBQ_8llMPO9ZSHhK0VQGMIs/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1CaBrv9vXTnl4X3ZGiHFQoYiRkEJ8beTm/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Él vive en mí')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1CaBrv9vXTnl4X3ZGiHFQoYiRkEJ8beTm/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1jLRqGElDAtA6nQUvCGisSrflGipRSz43/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Él vive en mí')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1jLRqGElDAtA6nQUvCGisSrflGipRSz43/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Mand 2ª voz','private','https://drive.google.com/file/d/1aM1WnJYg1qChnwzSGkkIhj1aK6F0yF16/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Él vive en mí')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1aM1WnJYg1qChnwzSGkkIhj1aK6F0yF16/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1Tdr5a2PMyUsN3Okw7Z1zMB6k1VGg1twC/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Él vive en mí')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1Tdr5a2PMyUsN3Okw7Z1zMB6k1VGg1twC/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Mand 1ª voz grave','private','https://drive.google.com/file/d/1PSifKZTp3LCdfWf327x1J-0fxv44ceTI/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Él vive en mí')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1PSifKZTp3LCdfWf327x1J-0fxv44ceTI/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Mand 1ª voz aguda','private','https://drive.google.com/file/d/1y3Un4z3b2dvWhSPOd6ch1N2q14XZEODl/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Él vive en mí')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1y3Un4z3b2dvWhSPOd6ch1N2q14XZEODl/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Tú creaste Señor el mar y la tierra
Tú creaste Señor el sol y las estrellas
Tú creaste también la naturaleza
Y mi vida también Tú la creaste

VERSO 2
Es por eso Señor que mi alma te alaba
Porque sé que eres Tú el Dios que me guarda
Cuando triste yo estoy Tú me levantas
Y no hay nada más grande en el mundo que tu poder

CORO
// Sin Ti (sin Ti), sin Ti Señor (Señor)
Señor, yo no puedo vivir si no estás en mí
Tu amor (tu amor), tu amor Señor (Señor)
Ha llenado mi vida, mi ser y mi corazón //

PUENTE
Reconozco Señor que sin Ti no puedo vivir

VERSO 3
Necesito de Ti, Señor a cada instante
Necesito Señor poder expresarte
Lo que has hecho por mí es algo muy grande
Mientras viva yo quiero alabarte

VERSO 4
Tú eres Señor, lo más grande en mi vida
Conmigo Tú estás de noche y de día
Yo sé que Tú vives y estás a mi lado
Te amo, te quiero y te alabo mi Rey de amor

FINAL
… Señor', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Sin Ti, Señor')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Sin Ti, Señor','','hymn','','','','Instrumentistas','','','VERSO 1
Tú creaste Señor el mar y la tierra
Tú creaste Señor el sol y las estrellas
Tú creaste también la naturaleza
Y mi vida también Tú la creaste

VERSO 2
Es por eso Señor que mi alma te alaba
Porque sé que eres Tú el Dios que me guarda
Cuando triste yo estoy Tú me levantas
Y no hay nada más grande en el mundo que tu poder

CORO
// Sin Ti (sin Ti), sin Ti Señor (Señor)
Señor, yo no puedo vivir si no estás en mí
Tu amor (tu amor), tu amor Señor (Señor)
Ha llenado mi vida, mi ser y mi corazón //

PUENTE
Reconozco Señor que sin Ti no puedo vivir

VERSO 3
Necesito de Ti, Señor a cada instante
Necesito Señor poder expresarte
Lo que has hecho por mí es algo muy grande
Mientras viva yo quiero alabarte

VERSO 4
Tú eres Señor, lo más grande en mi vida
Conmigo Tú estás de noche y de día
Yo sé que Tú vives y estás a mi lado
Te amo, te quiero y te alabo mi Rey de amor

FINAL
… Señor',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Sin Ti, Señor')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1GZ9UFl_9-WglqHZrU7SFS4SNouAoiFx_/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Sin Ti, Señor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1GZ9UFl_9-WglqHZrU7SFS4SNouAoiFx_/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1gNKBUCJdO9OYb3ptHH-sI3Jr5QySIu0J/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Sin Ti, Señor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1gNKBUCJdO9OYb3ptHH-sI3Jr5QySIu0J/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1uXNLnA8MW1sIyNzlzln7Mg9wSmAmPbh0/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Sin Ti, Señor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1uXNLnA8MW1sIyNzlzln7Mg9wSmAmPbh0/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN 'G'<>'' THEN 'G' ELSE musical_key END, lyrics='VERSO 1
Quién hizo los cielos
Quién hizo las aguas
Quién hizo la Tierra
Sólo Dios lo pudo hacer

PRE-CORO
Mira los cielos, mira las aguas
Mira la Tierra, qué hermosa es

CORO
Sólo Dios lo pudo hacer
Sólo Dios tuvo poder
Sólo Dios, sólo Él, sólo Él

VERSO 2
Quién hizo las flores
Tan hermosos sus colores
Tan fragantes sus olores
Sólo Dios lo pudo hacer

VERSO 3
Quién hizo las aves
Tan alegres sus trinares
Tan hermosos sus cantares
Sólo Dios lo pudo hacer

VERSO 4
Dale gracias al Señor
Porque Él fue quien te creo
Fue mi Dios quien te formó
Sólo Dios lo pudo hacer

FINAL
Sólo Dios, sólo Él', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Sólo Dios lo pudo hacer')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Sólo Dios lo pudo hacer','','hymn','','','','Instrumentistas','','G','VERSO 1
Quién hizo los cielos
Quién hizo las aguas
Quién hizo la Tierra
Sólo Dios lo pudo hacer

PRE-CORO
Mira los cielos, mira las aguas
Mira la Tierra, qué hermosa es

CORO
Sólo Dios lo pudo hacer
Sólo Dios tuvo poder
Sólo Dios, sólo Él, sólo Él

VERSO 2
Quién hizo las flores
Tan hermosos sus colores
Tan fragantes sus olores
Sólo Dios lo pudo hacer

VERSO 3
Quién hizo las aves
Tan alegres sus trinares
Tan hermosos sus cantares
Sólo Dios lo pudo hacer

VERSO 4
Dale gracias al Señor
Porque Él fue quien te creo
Fue mi Dios quien te formó
Sólo Dios lo pudo hacer

FINAL
Sólo Dios, sólo Él',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Sólo Dios lo pudo hacer')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1T87Xb7CFdyrhZC3RPWaVgk2de--Sog1K/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Sólo Dios lo pudo hacer')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1T87Xb7CFdyrhZC3RPWaVgk2de--Sog1K/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1v7cd_BG1nDdpc57x1IQsIafqxd24-k-H/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Sólo Dios lo pudo hacer')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1v7cd_BG1nDdpc57x1IQsIafqxd24-k-H/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1zBwYugIk5C-DMSdmW6wdHeuREN87Gafw/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Sólo Dios lo pudo hacer')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1zBwYugIk5C-DMSdmW6wdHeuREN87Gafw/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1kWk49jJeYEkKgGLU0Cdy-adV4A7kAJ9T/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Sólo Dios lo pudo hacer')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1kWk49jJeYEkKgGLU0Cdy-adV4A7kAJ9T/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1QkoyXIGbCgMI8QCAmYcf84zmBKzpr-PE/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Sólo Dios lo pudo hacer')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1QkoyXIGbCgMI8QCAmYcf84zmBKzpr-PE/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Sólo en Dios mi alma espera y de Él viene mi salud
Pues Él es mi refugio y en tinieblas no andaré
Y aun, me consuela si me encuentro en aflicción
Y en Él encuentro gloria y ésta es mi salvación

CORO
Oh Jehová, de mañana oirás mi oración
De mañana me presentare ante Ti
Porque Tú eres la razón de mi existir
Y yo sé que no eres Dios
que se complace en la maldad
Pues lo malo junto a Ti no habitará
Ni tus ojos miraran la iniquidad
Así eres Tú, así eres Tú

VERSO 2
Y aquí estoy de rodillas meditando mi oración
Porque sé que de lo alto Tú me envías el perdón
Y también sentir yo quiero dentro de mi corazón
Esa paz, que día a día Tú me entregas en tu Amor', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Sólo en Dios')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Sólo en Dios','','hymn','','','','Instrumentistas','','','VERSO 1
Sólo en Dios mi alma espera y de Él viene mi salud
Pues Él es mi refugio y en tinieblas no andaré
Y aun, me consuela si me encuentro en aflicción
Y en Él encuentro gloria y ésta es mi salvación

CORO
Oh Jehová, de mañana oirás mi oración
De mañana me presentare ante Ti
Porque Tú eres la razón de mi existir
Y yo sé que no eres Dios
que se complace en la maldad
Pues lo malo junto a Ti no habitará
Ni tus ojos miraran la iniquidad
Así eres Tú, así eres Tú

VERSO 2
Y aquí estoy de rodillas meditando mi oración
Porque sé que de lo alto Tú me envías el perdón
Y también sentir yo quiero dentro de mi corazón
Esa paz, que día a día Tú me entregas en tu Amor',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Sólo en Dios')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1P8kY545rkxAUiue16D7wSwAZoTMejxS7/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Sólo en Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1P8kY545rkxAUiue16D7wSwAZoTMejxS7/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1gKzpdKpZl2kXlYK2NH8yhDmBUxQhWwMB/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Sólo en Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1gKzpdKpZl2kXlYK2NH8yhDmBUxQhWwMB/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1jzCykg6o2N_mVNpQgGUU-AjzIWA1Z7GR/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Sólo en Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1jzCykg6o2N_mVNpQgGUU-AjzIWA1Z7GR/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Tan triste y tan lejos de Dios me sentí
Y sin el perdón de Jesús
Mas cuando su voz amorosa oí
Que dijo: oh, ven a la Cruz

CORO
Ya todo dejé por andar en la luz
No moro en tinieblas ya más
Encuentro la paz en seguir a Jesús
Y vivo en la luz de su faz

VERSO 2
Qué Amigo tan dulce es el tierno Jesús
Tan lleno de paz y amor
De todo este mundo es la fúlgida luz
El Nombre del Buen Salvador

VERSO 3
De mi alma el anhelo por siempre será
Más cerca vivir de la Cruz
Del Santo Poder y pureza me dé
El Nombre del Buen Salvador
*Se omite 4° Estrofa', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Tan triste y tan lejos')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Tan triste y tan lejos','','hymn','','','','Instrumentistas','','','VERSO 1
Tan triste y tan lejos de Dios me sentí
Y sin el perdón de Jesús
Mas cuando su voz amorosa oí
Que dijo: oh, ven a la Cruz

CORO
Ya todo dejé por andar en la luz
No moro en tinieblas ya más
Encuentro la paz en seguir a Jesús
Y vivo en la luz de su faz

VERSO 2
Qué Amigo tan dulce es el tierno Jesús
Tan lleno de paz y amor
De todo este mundo es la fúlgida luz
El Nombre del Buen Salvador

VERSO 3
De mi alma el anhelo por siempre será
Más cerca vivir de la Cruz
Del Santo Poder y pureza me dé
El Nombre del Buen Salvador
*Se omite 4° Estrofa',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Tan triste y tan lejos')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1y1Q-716IC3fh9ncqC3Ky-My0Q2f2SalY/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Tan triste y tan lejos')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1y1Q-716IC3fh9ncqC3Ky-My0Q2f2SalY/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1DHRPUm3G9F3bc9e3UBFkc33l1nuqFsgE/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Tan triste y tan lejos')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1DHRPUm3G9F3bc9e3UBFkc33l1nuqFsgE/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1_GIKnIhyVAJ123bETHpGulu-Dd6Y0A-E/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Tan triste y tan lejos')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1_GIKnIhyVAJ123bETHpGulu-Dd6Y0A-E/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Un día mi Señor Jesús se fue
Y a los cielos una nube lo llevó
Victorioso en su Trono se sentó
Más un día volverá otra vez

CORO
// Velad, velad, velad
No sabemos en la hora que Él vendrá
Orad, orad, orad
Pronto viene Jesús a reinar //

VERSO 2
El Señor dijo a los suyos así:
Voy a preparar moradas y volver
Para que donde Yo estoy
Mis servidores fieles también estén', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Un día mi Señor Jesus')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Un día mi Señor Jesus','','hymn','','','','Instrumentistas','','','VERSO 1
Un día mi Señor Jesús se fue
Y a los cielos una nube lo llevó
Victorioso en su Trono se sentó
Más un día volverá otra vez

CORO
// Velad, velad, velad
No sabemos en la hora que Él vendrá
Orad, orad, orad
Pronto viene Jesús a reinar //

VERSO 2
El Señor dijo a los suyos así:
Voy a preparar moradas y volver
Para que donde Yo estoy
Mis servidores fieles también estén',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Un día mi Señor Jesus')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1apZOOeUTV7m8rRr5ulCXxwwgAqXp8I65/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Un día mi Señor Jesus')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1apZOOeUTV7m8rRr5ulCXxwwgAqXp8I65/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1H_PFSthgB23epBpxGpWdSVTLaKHft6wX/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Un día mi Señor Jesus')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1H_PFSthgB23epBpxGpWdSVTLaKHft6wX/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1faGE7NrD9w4ppAR9HFd7q0Ww4oX1c39F/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Un día mi Señor Jesus')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1faGE7NrD9w4ppAR9HFd7q0Ww4oX1c39F/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Cuán gloriosa será la mañana
Cuando venga Jesús el Salvador
Las naciones unidas como hermanas
Bienvenida daremos al Señor

CORO
No habrá necesidad de la luz y el resplandor
Ni el sol dará su luz, ni tampoco su calor
Allí llanto no habrá, ni tristeza, ni dolor
Porque entonces Jesús, el Rey del cielo
Para siempre será el Consolador

VERSO 2
Esperamos la mañana gloriosa
Para dar la bienvenida al Dios de Amor
Donde todo será color de rosa
En la Santa Presencia del Señor

VERSO 3
El cristiano fiel y verdadero
Y también el obrero de valor
Y la Iglesia, Esposa del Cordero
Estarán en los Brazos del Señor', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Cuán gloriosa será la mañana')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Cuán gloriosa será la mañana','','hymn','','','','Instrumentistas','','','VERSO 1
Cuán gloriosa será la mañana
Cuando venga Jesús el Salvador
Las naciones unidas como hermanas
Bienvenida daremos al Señor

CORO
No habrá necesidad de la luz y el resplandor
Ni el sol dará su luz, ni tampoco su calor
Allí llanto no habrá, ni tristeza, ni dolor
Porque entonces Jesús, el Rey del cielo
Para siempre será el Consolador

VERSO 2
Esperamos la mañana gloriosa
Para dar la bienvenida al Dios de Amor
Donde todo será color de rosa
En la Santa Presencia del Señor

VERSO 3
El cristiano fiel y verdadero
Y también el obrero de valor
Y la Iglesia, Esposa del Cordero
Estarán en los Brazos del Señor',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Cuán gloriosa será la mañana')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/13Si5oett8jAgVJk2pMJR9UWJ0OIa53Eg/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Cuán gloriosa será la mañana')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/13Si5oett8jAgVJk2pMJR9UWJ0OIa53Eg/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1CG3G9vJIm0Z7_V2D4tfQP7GDdz7JTBEF/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Cuán gloriosa será la mañana')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1CG3G9vJIm0Z7_V2D4tfQP7GDdz7JTBEF/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1eBAx8CD5rKtdRYvXBigSbfG1Bfj8TFDT/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Cuán gloriosa será la mañana')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1eBAx8CD5rKtdRYvXBigSbfG1Bfj8TFDT/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Hoy día que soy cristiano se goza mi corazón
Por la obra tan gloriosa que hizo mi Salvador
Ese Cuerpo tan perfecto a la Cruz tuvo que ir
Mi pecado fue la causa que tuviese que morir
Mi pecado fue la causa que tuviese que morir

VERSO 2
Hoy me siento tan contento, se lo debo al Salvador
Esa alegría tan inmensa que me inunda el corazón
Porque hoy día soy salvado por la muerte de Jesús
Redimido por la Sangre derramada en la Cruz
Redimido por la Sangre derramada en la Cruz

VERSO 3
Muchos fueron los azotes que el verdugo descargó
Sobre el Cuerpo que llevaba el Madero de la Cruz
Ese precio tan inmenso que pagó mi Salvador
Fue un rescate tan bendito que libertó al pecador
Fue un rescate tan bendito que libertó al pecador

VERSO 4
De ese Cuerpo Sacrosanto el verdugo se ensañó
Y con esos crueles clavos pies y manos traspasó
Por sus labios ni una queja contra nadie se le oyó
En el silencio de ese Justo mi pobre alma se salvó
En el silencio de ese Justo mi pobre alma se salvó

VERSO 5
Por fin sus labios se movieron con ternura sin igual
Implorando al Padre Eterno el perdón por ese mal
La obra quedo perfecta, por eso a mí me salvó
Hoy soy limpio por su Sangre; que alegría, Gloria a Dios
Hoy soy limpio por su Sangre; que alegría, Gloria a Dios', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('El Cordero Inmolado')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'El Cordero Inmolado','','hymn','','','','Instrumentistas','','','VERSO 1
Hoy día que soy cristiano se goza mi corazón
Por la obra tan gloriosa que hizo mi Salvador
Ese Cuerpo tan perfecto a la Cruz tuvo que ir
Mi pecado fue la causa que tuviese que morir
Mi pecado fue la causa que tuviese que morir

VERSO 2
Hoy me siento tan contento, se lo debo al Salvador
Esa alegría tan inmensa que me inunda el corazón
Porque hoy día soy salvado por la muerte de Jesús
Redimido por la Sangre derramada en la Cruz
Redimido por la Sangre derramada en la Cruz

VERSO 3
Muchos fueron los azotes que el verdugo descargó
Sobre el Cuerpo que llevaba el Madero de la Cruz
Ese precio tan inmenso que pagó mi Salvador
Fue un rescate tan bendito que libertó al pecador
Fue un rescate tan bendito que libertó al pecador

VERSO 4
De ese Cuerpo Sacrosanto el verdugo se ensañó
Y con esos crueles clavos pies y manos traspasó
Por sus labios ni una queja contra nadie se le oyó
En el silencio de ese Justo mi pobre alma se salvó
En el silencio de ese Justo mi pobre alma se salvó

VERSO 5
Por fin sus labios se movieron con ternura sin igual
Implorando al Padre Eterno el perdón por ese mal
La obra quedo perfecta, por eso a mí me salvó
Hoy soy limpio por su Sangre; que alegría, Gloria a Dios
Hoy soy limpio por su Sangre; que alegría, Gloria a Dios',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('El Cordero Inmolado')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1AKE_hRS4wUbT9wMQjuZB3oFItxhI4lJJ/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('El Cordero Inmolado')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1AKE_hRS4wUbT9wMQjuZB3oFItxhI4lJJ/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1_DjjfuvfOePp1u69AGrGZi2Zz36umTin/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('El Cordero Inmolado')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1_DjjfuvfOePp1u69AGrGZi2Zz36umTin/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1mIW46TdI8XyZWpxb1OGk7z_kPF8_8pMM/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('El Cordero Inmolado')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1mIW46TdI8XyZWpxb1OGk7z_kPF8_8pMM/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
En horas tristes de dolor fuiste mi amparo, gran Señor
Todo aquel que en Ti creerá aunque esté muerto, vivirá
Clamé a Ti en mi ansiedad, convalecí de enfermedad
Porque tu Brazo de Poder restituyó mi triste ser

VERSO 2
Por valle oscuro al cruzar, mi senda hubiste iluminar
Si abandonado me encontré mi fiel vanguardia el Señor fue
Con su Bandera Él me cubrió, mis enemigos ahuyentó
Mi sed ardiente hubo calmar y mis heridas cicatrizar

VERSO 3
Ungiste el lecho del dolor, Jesús mi Buen Consolador
Aunque en el mundo y sin hogar más el Señor me ha de auxiliar
En negra noche y tempestad todo lo calma con claridad
La copa amarga como hiel la torna dulce, cual la miel

VERSO 4
En fuerte, recio vendaval, en densa noche colosal
En la audaz persecución en todo es Dios mi Protector
Mi honra es a Él servir y mi promesa fiel cumplir
Pues mis gemidos y lágrimas serán cambiados en un cantar', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('En horas tristes')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'En horas tristes','','hymn','','','','Instrumentistas','','','VERSO 1
En horas tristes de dolor fuiste mi amparo, gran Señor
Todo aquel que en Ti creerá aunque esté muerto, vivirá
Clamé a Ti en mi ansiedad, convalecí de enfermedad
Porque tu Brazo de Poder restituyó mi triste ser

VERSO 2
Por valle oscuro al cruzar, mi senda hubiste iluminar
Si abandonado me encontré mi fiel vanguardia el Señor fue
Con su Bandera Él me cubrió, mis enemigos ahuyentó
Mi sed ardiente hubo calmar y mis heridas cicatrizar

VERSO 3
Ungiste el lecho del dolor, Jesús mi Buen Consolador
Aunque en el mundo y sin hogar más el Señor me ha de auxiliar
En negra noche y tempestad todo lo calma con claridad
La copa amarga como hiel la torna dulce, cual la miel

VERSO 4
En fuerte, recio vendaval, en densa noche colosal
En la audaz persecución en todo es Dios mi Protector
Mi honra es a Él servir y mi promesa fiel cumplir
Pues mis gemidos y lágrimas serán cambiados en un cantar',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('En horas tristes')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1RaGWZWvQDeACOr7M2SEUTR-_ooJV9pv8/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('En horas tristes')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1RaGWZWvQDeACOr7M2SEUTR-_ooJV9pv8/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1DpvjImmEPmfE9jB_fNO0SxiYcyuzaeMu/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('En horas tristes')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1DpvjImmEPmfE9jB_fNO0SxiYcyuzaeMu/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1tCn-ATW4XO2q1LnSF-66q099jg2OLKxf/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('En horas tristes')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1tCn-ATW4XO2q1LnSF-66q099jg2OLKxf/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
En la vergonzosa Cruz padeció por mi Jesús
Por la Sangre que vertió mis pecados Él expió
Lavará de todo mal ese rojo manantial
El que abrió por mí, Jesús
En la vergonzosa Cruz

CORO
Sí, fue por mí; sí, fue por mí,
Fue por mí; murió Jesús
En la vergonzosa Cruz

VERSO 2
Oh, qué Amor, qué inmenso Amor reveló mi Salvador
La maldad que hice yo al suplicio le llevó
Ahora a ti mi todo doy cuerpo y alma tuyo soy
Mientras permanezca aquí
Hazme siempre fiel a Ti

VERSO 3
Yo de Cristo sólo soy; a seguirle pronto estoy
Al Bendito Redentor serviré con firme amor
Sea mi alma ya su hogar y mi corazón su altar
Vida emana, paz y luz
Del Calvario, de la Cruz', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('En la vergonzosa Cruz')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'En la vergonzosa Cruz','','hymn','','','','Instrumentistas','','','VERSO 1
En la vergonzosa Cruz padeció por mi Jesús
Por la Sangre que vertió mis pecados Él expió
Lavará de todo mal ese rojo manantial
El que abrió por mí, Jesús
En la vergonzosa Cruz

CORO
Sí, fue por mí; sí, fue por mí,
Fue por mí; murió Jesús
En la vergonzosa Cruz

VERSO 2
Oh, qué Amor, qué inmenso Amor reveló mi Salvador
La maldad que hice yo al suplicio le llevó
Ahora a ti mi todo doy cuerpo y alma tuyo soy
Mientras permanezca aquí
Hazme siempre fiel a Ti

VERSO 3
Yo de Cristo sólo soy; a seguirle pronto estoy
Al Bendito Redentor serviré con firme amor
Sea mi alma ya su hogar y mi corazón su altar
Vida emana, paz y luz
Del Calvario, de la Cruz',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('En la vergonzosa Cruz')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1UBS_WbEDd4dqQ89BVQfZiPTRR5O9bc7q/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('En la vergonzosa Cruz')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1UBS_WbEDd4dqQ89BVQfZiPTRR5O9bc7q/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1Y-xLF3cdr3gan0VoA83YGTR6nVLidnlf/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('En la vergonzosa Cruz')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1Y-xLF3cdr3gan0VoA83YGTR6nVLidnlf/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1sUz_xLxULIb8xKTJWSB7xWFUHdr06ia7/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('En la vergonzosa Cruz')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1sUz_xLxULIb8xKTJWSB7xWFUHdr06ia7/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN 'D'<>'' THEN 'D' ELSE musical_key END, lyrics='VERSO 1
Oh, amor de Dios, su inmensidad,
El hombre no podría contar
Ni comprender la gran verdad
Que Dios al hombre pudo dar
Cuando el pecado entró al hogar
De Adán y Eva en Edén
Dios les sacó, más prometió
Un Salvador también

CORO
Oh, amor de Dios brotando está,
Inmensurable eternal
Por las edades durará
Inagotable raudal

VERSO 2
Si fuera tinta todo el mar
Y todo el cielo un gran papel
Y todo hombre un escritor
Y cada hoja un pincel
Para escribir de su existir
No bastarían jamás
Él me salvó y me lavó
Y me da el cielo además

VERSO 3
Y cuando el mundo pasará
Con cada trama y plan carnal
Y todo reino caerá
Con cada trono mundanal
El gran amor del Redentor
Por siempre perdurará
La gran canción de salvación
Su pueblo entonará', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Oh, amor de Dios')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Oh, amor de Dios','','hymn','','','','Instrumentistas','','D','VERSO 1
Oh, amor de Dios, su inmensidad,
El hombre no podría contar
Ni comprender la gran verdad
Que Dios al hombre pudo dar
Cuando el pecado entró al hogar
De Adán y Eva en Edén
Dios les sacó, más prometió
Un Salvador también

CORO
Oh, amor de Dios brotando está,
Inmensurable eternal
Por las edades durará
Inagotable raudal

VERSO 2
Si fuera tinta todo el mar
Y todo el cielo un gran papel
Y todo hombre un escritor
Y cada hoja un pincel
Para escribir de su existir
No bastarían jamás
Él me salvó y me lavó
Y me da el cielo además

VERSO 3
Y cuando el mundo pasará
Con cada trama y plan carnal
Y todo reino caerá
Con cada trono mundanal
El gran amor del Redentor
Por siempre perdurará
La gran canción de salvación
Su pueblo entonará',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Oh, amor de Dios')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/107-WDqIAonN2wdR0-oI-zr-NTKgRm6dw/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Oh, amor de Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/107-WDqIAonN2wdR0-oI-zr-NTKgRm6dw/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1UCEnjz39vStiptNW7-YCC-TxVAyoOO2Q/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Oh, amor de Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1UCEnjz39vStiptNW7-YCC-TxVAyoOO2Q/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1dLu-vkYs-mwgSIYRCf078Fvz76PHyi-E/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Oh, amor de Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1dLu-vkYs-mwgSIYRCf078Fvz76PHyi-E/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1eGFKpJ5rfLoDFn-IXW-8DnN-kAXpOARH/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Oh, amor de Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1eGFKpJ5rfLoDFn-IXW-8DnN-kAXpOARH/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Por mí sufrió el Salvador
¡Gloria, gloria a mi Jesús!
Load conmigo al Redentor
¡Gloria, gloria a mi Jesús!

CORO
Jesús, Jesús el Salvador
El dulce Nombre del Señor
Él me rodea con santo amor
¡Gloria, gloria a mi Jesús!

VERSO 2
Con mis maldades Él cargó
¡Gloria, gloria a mi Jesús!
Él en la Cruz me rescató
¡Gloria, gloria a mi Jesús!

VERSO 3
Yo sé que perdonado estoy
¡Gloria, gloria a mi Jesús!
Y con certeza al cielo voy
¡Gloria, gloria a mi Jesús!

VERSO 4
Y al concluir la lucha aquí
¡Gloria, gloria a mi Jesús!
A mejor patria iré a cantar
¡Gloria, gloria a mi Jesús!', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Por mí sufrió el Salvador')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Por mí sufrió el Salvador','','hymn','','','','Instrumentistas','','','VERSO 1
Por mí sufrió el Salvador
¡Gloria, gloria a mi Jesús!
Load conmigo al Redentor
¡Gloria, gloria a mi Jesús!

CORO
Jesús, Jesús el Salvador
El dulce Nombre del Señor
Él me rodea con santo amor
¡Gloria, gloria a mi Jesús!

VERSO 2
Con mis maldades Él cargó
¡Gloria, gloria a mi Jesús!
Él en la Cruz me rescató
¡Gloria, gloria a mi Jesús!

VERSO 3
Yo sé que perdonado estoy
¡Gloria, gloria a mi Jesús!
Y con certeza al cielo voy
¡Gloria, gloria a mi Jesús!

VERSO 4
Y al concluir la lucha aquí
¡Gloria, gloria a mi Jesús!
A mejor patria iré a cantar
¡Gloria, gloria a mi Jesús!',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Por mí sufrió el Salvador')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1TFyybpGVX-VBEG6N_XN_d1Tnjwj_vHMO/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Por mí sufrió el Salvador')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1TFyybpGVX-VBEG6N_XN_d1Tnjwj_vHMO/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/107B2l7Zgkw1SEufEuIzA6j0rzigqqP5q/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Por mí sufrió el Salvador')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/107B2l7Zgkw1SEufEuIzA6j0rzigqqP5q/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1Nsv3ABahXhtcG4C0-elGK_gYX1MbKYOI/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Por mí sufrió el Salvador')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1Nsv3ABahXhtcG4C0-elGK_gYX1MbKYOI/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN 'A'<>'' THEN 'A' ELSE musical_key END, lyrics='VERSO 1
Un día Cristo volverá
Promesa fiel, faltar jamás
Como se fue, así vendrá
Y su pueblo ha de ver al Rey Jesús

CORO
Muy pronto, sí, Jesús vendrá
Y alegre le verá su pueblo
Velad y orad, el Rey vendrá
Los suyos arrebatará

VERSO 2
Los mensajeros del Señor
Afirman que vendrá Jesús
El buen y fiel Consolador
Las promesas ya sacó a plena luz

VERSO 3
Oh gloria sin comparación
Será mirar a nuestro Rey
Reciban todos bendición
Esperando ese día en su grey

VERSO 4
Oh, bienvenido Rey Jesús
Tu Iglesia te espera aquí
Muy pronto ha de ver tu faz
Y gozar de tus laureles siempre allí', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Un día Cristo volverá')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Un día Cristo volverá','','hymn','','','','Instrumentistas','','A','VERSO 1
Un día Cristo volverá
Promesa fiel, faltar jamás
Como se fue, así vendrá
Y su pueblo ha de ver al Rey Jesús

CORO
Muy pronto, sí, Jesús vendrá
Y alegre le verá su pueblo
Velad y orad, el Rey vendrá
Los suyos arrebatará

VERSO 2
Los mensajeros del Señor
Afirman que vendrá Jesús
El buen y fiel Consolador
Las promesas ya sacó a plena luz

VERSO 3
Oh gloria sin comparación
Será mirar a nuestro Rey
Reciban todos bendición
Esperando ese día en su grey

VERSO 4
Oh, bienvenido Rey Jesús
Tu Iglesia te espera aquí
Muy pronto ha de ver tu faz
Y gozar de tus laureles siempre allí',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Un día Cristo volverá')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/128piJwuNcQbeG3bxbLVBvB17L_IBYu4p/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Un día Cristo volverá')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/128piJwuNcQbeG3bxbLVBvB17L_IBYu4p/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1_N-scPhQD-LRzx3j06Dl8WbNC-_8-2l8/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Un día Cristo volverá')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1_N-scPhQD-LRzx3j06Dl8WbNC-_8-2l8/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1pRNmjc1EoMNQVgv8cgxIrpjjw7WPmvQu/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Un día Cristo volverá')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1pRNmjc1EoMNQVgv8cgxIrpjjw7WPmvQu/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/11tXsv2ai-abosm-cdRVNYYPwqHhlVT5q/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Un día Cristo volverá')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/11tXsv2ai-abosm-cdRVNYYPwqHhlVT5q/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Un Salvador hallé en Jesucristo
Él me salvó de toda mi maldad
En las tinieblas Él me había visto
Y me llevó a la verdad

CORO
Él me salvó y me llenó
De grande gozo que rebosa el corazón
Te seguiré y llegaré
A tu gran célica mansión

VERSO 2
Mi Salvador poder me da en la lucha
Y aunque esté débil Él me sostendrá
Yo clamo a Él y Él siempre me escucha
Y al cielo Él me llevará

VERSO 3
Mi Salvador te seguiré con gozo
Tú eres todo para mí, Jesús
De salvación tu Don es tan glorioso
Qué fácil es llevar tu Cruz', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Un Salvador')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Un Salvador','','hymn','','','','Instrumentistas','','','VERSO 1
Un Salvador hallé en Jesucristo
Él me salvó de toda mi maldad
En las tinieblas Él me había visto
Y me llevó a la verdad

CORO
Él me salvó y me llenó
De grande gozo que rebosa el corazón
Te seguiré y llegaré
A tu gran célica mansión

VERSO 2
Mi Salvador poder me da en la lucha
Y aunque esté débil Él me sostendrá
Yo clamo a Él y Él siempre me escucha
Y al cielo Él me llevará

VERSO 3
Mi Salvador te seguiré con gozo
Tú eres todo para mí, Jesús
De salvación tu Don es tan glorioso
Qué fácil es llevar tu Cruz',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Un Salvador')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1Fu8tDhosOJFG-OjK-sygk2LqKFIhNv-4/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Un Salvador')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1Fu8tDhosOJFG-OjK-sygk2LqKFIhNv-4/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1a80yXYHH9m1RPGNqpua3ObVlV4eqmh_i/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Un Salvador')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1a80yXYHH9m1RPGNqpua3ObVlV4eqmh_i/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1GMzXbybFc9A-ym0-y4eJoTQARnPUI7gc/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Un Salvador')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1GMzXbybFc9A-ym0-y4eJoTQARnPUI7gc/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Oh, yo quiero andar con Cristo
Quiero oír su tierna voz
Meditar en su Palabra y cumplir su voluntad
Consagrar a Él mi vida
Mis dolores y mi afán
Y algún día con mi Cristo gozaré la claridad

CORO
Oh, sí, yo quiero andar con Cristo
Oh, sí, yo quiero vivir con Cristo
Oh, sí, yo quiero morir con Cristo
Quiero serle un testigo fiel

VERSO 2
Oh, yo quiero andar con Cristo
Él es mi ejemplo fiel
En la Biblia yo lo leo y yo sé que es la verdad
Cristo era Santo en todo
El Cordero de la Cruz
Y yo anhelo ser cristiano, seguidor de mi Jesús

VERSO 3
Oh, yo quiero andar con Cristo
De mi senda Él es la luz
Dejaré el penoso mundo para ir al Salvador
Este mundo nada ofrece
Cristo ofrece salvación
Y es mi única esperanza; vida eterna hallar en Dios', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Oh, yo quiero andar con Cristo')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Oh, yo quiero andar con Cristo','','hymn','','','','Instrumentistas','','','VERSO 1
Oh, yo quiero andar con Cristo
Quiero oír su tierna voz
Meditar en su Palabra y cumplir su voluntad
Consagrar a Él mi vida
Mis dolores y mi afán
Y algún día con mi Cristo gozaré la claridad

CORO
Oh, sí, yo quiero andar con Cristo
Oh, sí, yo quiero vivir con Cristo
Oh, sí, yo quiero morir con Cristo
Quiero serle un testigo fiel

VERSO 2
Oh, yo quiero andar con Cristo
Él es mi ejemplo fiel
En la Biblia yo lo leo y yo sé que es la verdad
Cristo era Santo en todo
El Cordero de la Cruz
Y yo anhelo ser cristiano, seguidor de mi Jesús

VERSO 3
Oh, yo quiero andar con Cristo
De mi senda Él es la luz
Dejaré el penoso mundo para ir al Salvador
Este mundo nada ofrece
Cristo ofrece salvación
Y es mi única esperanza; vida eterna hallar en Dios',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Oh, yo quiero andar con Cristo')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1mEBHdVNFAgyG5vNm08A6h76uRF_y2pnr/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Oh, yo quiero andar con Cristo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1mEBHdVNFAgyG5vNm08A6h76uRF_y2pnr/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/14dAdo2Alvm1M4H4yBLJgdsYsZl9suS94/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Oh, yo quiero andar con Cristo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/14dAdo2Alvm1M4H4yBLJgdsYsZl9suS94/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/17kZ4Vd9dc-AMuUCJkuCpNxfqhVNSkYGB/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Oh, yo quiero andar con Cristo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/17kZ4Vd9dc-AMuUCJkuCpNxfqhVNSkYGB/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Son verdades reveladas
Que existe un Dios Creador
Y la Gloria dará al justo
El infierno al pecador

CORO
Creo en Dios, en Dios espero
Amo a Dios mi Redentor
Creo en Cristo que me salvó
En el cual hay salvación

VERSO 2
Es un Dios en Tres Personas
Iguales en perfección
Padre, Hijo y Espíritu Santo
No hay más que un sólo Dios

VERSO 3
El Hijo se hizo Hombre
Sin dejar de ser Dios
En la Cruz su Sangre dio
Para nuestra redención

VERSO 4
Predicó el Santo Evangelio
Y clavado en la Cruz murió
Para lavarnos a todos
Él su Sangre derramó', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Son verdades reveladas')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Son verdades reveladas','','hymn','','','','Instrumentistas','','','VERSO 1
Son verdades reveladas
Que existe un Dios Creador
Y la Gloria dará al justo
El infierno al pecador

CORO
Creo en Dios, en Dios espero
Amo a Dios mi Redentor
Creo en Cristo que me salvó
En el cual hay salvación

VERSO 2
Es un Dios en Tres Personas
Iguales en perfección
Padre, Hijo y Espíritu Santo
No hay más que un sólo Dios

VERSO 3
El Hijo se hizo Hombre
Sin dejar de ser Dios
En la Cruz su Sangre dio
Para nuestra redención

VERSO 4
Predicó el Santo Evangelio
Y clavado en la Cruz murió
Para lavarnos a todos
Él su Sangre derramó',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Son verdades reveladas')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1ADADBysu0S0Zk3uDJT_gg2XIwxbbDRzi/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Son verdades reveladas')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1ADADBysu0S0Zk3uDJT_gg2XIwxbbDRzi/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1LJQ8I69kXMH144x9bxaW9PSOgz3kFzA2/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Son verdades reveladas')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1LJQ8I69kXMH144x9bxaW9PSOgz3kFzA2/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/101xhlDDppzyZC4ibeSxKXRNALphvrwBF/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Son verdades reveladas')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/101xhlDDppzyZC4ibeSxKXRNALphvrwBF/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Jesús es mi Rey Soberano
Mi gozo es cantar su loor
Es Rey, y me ve cual hermano
Es Rey, y me brinda su amor
Dejando su Trono de Gloria
Me vino a sacar de la escoria
Y yo soy feliz, y yo soy feliz con Él

VERSO 2
Jesús es mi Amigo anhelado
Que en sombras o en luz siempre está
Paciente y humilde a mi lado
Consuelo y alivio me da
Por eso contento le sigo
Porque Él es mi Rey y mi Amigo
Y yo soy feliz, y yo soy feliz con Él

VERSO 3
Señor, ¿qué pudiera yo darte
Por tanta bondad para mí?
¿Me basta servirte y amarte
Y en todo entregarme yo a Ti?
Entonces acepta hoy mi vida
Que a Ti sólo queda rendida
Y yo soy feliz, y yo soy feliz con Él', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Jesús es mi Rey Soberano')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Jesús es mi Rey Soberano','','hymn','','','','Instrumentistas','','','VERSO 1
Jesús es mi Rey Soberano
Mi gozo es cantar su loor
Es Rey, y me ve cual hermano
Es Rey, y me brinda su amor
Dejando su Trono de Gloria
Me vino a sacar de la escoria
Y yo soy feliz, y yo soy feliz con Él

VERSO 2
Jesús es mi Amigo anhelado
Que en sombras o en luz siempre está
Paciente y humilde a mi lado
Consuelo y alivio me da
Por eso contento le sigo
Porque Él es mi Rey y mi Amigo
Y yo soy feliz, y yo soy feliz con Él

VERSO 3
Señor, ¿qué pudiera yo darte
Por tanta bondad para mí?
¿Me basta servirte y amarte
Y en todo entregarme yo a Ti?
Entonces acepta hoy mi vida
Que a Ti sólo queda rendida
Y yo soy feliz, y yo soy feliz con Él',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Jesús es mi Rey Soberano')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/16_pvAvBSzPcrr0-rODTxirtsSNqbJSDA/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Jesús es mi Rey Soberano')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/16_pvAvBSzPcrr0-rODTxirtsSNqbJSDA/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1qD2zsg3ag6OAYL8XRQMSKytUnpjQeU8O/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Jesús es mi Rey Soberano')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1qD2zsg3ag6OAYL8XRQMSKytUnpjQeU8O/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1GGVJcO1QfswfjOBcnEXKmeFhdLVzT9BX/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Jesús es mi Rey Soberano')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1GGVJcO1QfswfjOBcnEXKmeFhdLVzT9BX/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Hay un canto nuevo en mi ser
Es la Voz de mi Jesús
Que me dice: ven a descansar
Tu paz conquisté en la Cruz

CORO
Cristo, Cristo, Cristo
Nombre sin igual
Llena siempre mi alma
De esa nota celestial

VERSO 2
Náufrago en pecado me encontré
Sin paz en mi corazón
Mas en Cristo, mi Señor, hallé
Dulce paz y protección

VERSO 3
Tengo de su gracia celestial
Bajo sus Alas de amor
Riquezas que fluyen a raudal
Desde el Trono del Señor

VERSO 4
Cristo en las nubes volverá
Bajo el bello cielo azul
Él entonces mi alma llevará
A vivir en gloria y luz', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Hay un canto nuevo')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Hay un canto nuevo','','hymn','','','','Instrumentistas','','','VERSO 1
Hay un canto nuevo en mi ser
Es la Voz de mi Jesús
Que me dice: ven a descansar
Tu paz conquisté en la Cruz

CORO
Cristo, Cristo, Cristo
Nombre sin igual
Llena siempre mi alma
De esa nota celestial

VERSO 2
Náufrago en pecado me encontré
Sin paz en mi corazón
Mas en Cristo, mi Señor, hallé
Dulce paz y protección

VERSO 3
Tengo de su gracia celestial
Bajo sus Alas de amor
Riquezas que fluyen a raudal
Desde el Trono del Señor

VERSO 4
Cristo en las nubes volverá
Bajo el bello cielo azul
Él entonces mi alma llevará
A vivir en gloria y luz',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Hay un canto nuevo')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1GJ86z2RKYKi7A9Mts7FKu6TvPJSLDbpE/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Hay un canto nuevo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1GJ86z2RKYKi7A9Mts7FKu6TvPJSLDbpE/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1qHgjJOOId0IgyZ-g7wAOK1xuQxfGk4K4/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Hay un canto nuevo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1qHgjJOOId0IgyZ-g7wAOK1xuQxfGk4K4/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1ytYMYZU-TIGLiUbmlanEaei2I6t8msZC/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Hay un canto nuevo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1ytYMYZU-TIGLiUbmlanEaei2I6t8msZC/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Hubo Uno que quiso por mí padecer
Y morir por mi alma salvar
El camino más cruel a la Cruz recorrer
Para así mis pecados lavar

CORO
En la Cruz, en la Cruz mis pecados lavó
Cuando quiso por mí padecer
Con angustia en la Cruz fue el Benigno Jesús
Que por siempre mis culpas borró

VERSO 2
Él es Tierno y Amante cual nadie lo fue
Pues convierte al infiel corazón
Y por esa paciencia y ternura yo sé
Que soy libre de condenación

VERSO 3
Es mi anhelo constante a Cristo seguir
Mi camino su ejemplo marcó
Y por darme la vida Él quiso morir
En la Cruz mis pecados lavó', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Hubo Uno')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Hubo Uno','','hymn','','','','Instrumentistas','','','VERSO 1
Hubo Uno que quiso por mí padecer
Y morir por mi alma salvar
El camino más cruel a la Cruz recorrer
Para así mis pecados lavar

CORO
En la Cruz, en la Cruz mis pecados lavó
Cuando quiso por mí padecer
Con angustia en la Cruz fue el Benigno Jesús
Que por siempre mis culpas borró

VERSO 2
Él es Tierno y Amante cual nadie lo fue
Pues convierte al infiel corazón
Y por esa paciencia y ternura yo sé
Que soy libre de condenación

VERSO 3
Es mi anhelo constante a Cristo seguir
Mi camino su ejemplo marcó
Y por darme la vida Él quiso morir
En la Cruz mis pecados lavó',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Hubo Uno')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1dfPBBl-Y5bCY1CU-EtafHKi5GIsbfW-y/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Hubo Uno')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1dfPBBl-Y5bCY1CU-EtafHKi5GIsbfW-y/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1NWpEaFF8pJhUUtxy2cQcgwE9aOeG3XPt/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Hubo Uno')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1NWpEaFF8pJhUUtxy2cQcgwE9aOeG3XPt/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/12JA_1Iix0O5c-CD5jU4t6SWwOvzPTab2/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Hubo Uno')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/12JA_1Iix0O5c-CD5jU4t6SWwOvzPTab2/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
En Calvario horrenda Cruz se vio
La Cruz de mi Señor
El pecado de mi corazón
Lo llevó mi Salvador

CORO
Oh, la Sangre divina, oh, la Sangre eficaz
Derramada fue por ti
Él murió por mí; pecador, por ti
Mi Jesús murió por mí

VERSO 2
El Redentor su Sangre dio
Rescate fue por mí
A mis culpas todas puso fin
Y me redimió así

VERSO 3
Yo te alabo, Salvador tan fiel
Y te tengo que llorar
Al mirarte en esa Cruz tan cruel
Tú moriste por salvar', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('El Calvario')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'El Calvario','','hymn','','','','Instrumentistas','','','VERSO 1
En Calvario horrenda Cruz se vio
La Cruz de mi Señor
El pecado de mi corazón
Lo llevó mi Salvador

CORO
Oh, la Sangre divina, oh, la Sangre eficaz
Derramada fue por ti
Él murió por mí; pecador, por ti
Mi Jesús murió por mí

VERSO 2
El Redentor su Sangre dio
Rescate fue por mí
A mis culpas todas puso fin
Y me redimió así

VERSO 3
Yo te alabo, Salvador tan fiel
Y te tengo que llorar
Al mirarte en esa Cruz tan cruel
Tú moriste por salvar',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('El Calvario')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1RRL7c_pWQKjsphaMrXjhAATMv81Kuzzu/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('El Calvario')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1RRL7c_pWQKjsphaMrXjhAATMv81Kuzzu/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1XPm68FgSMUqH2yQk5bPM3dzQuRIqagnB/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('El Calvario')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1XPm68FgSMUqH2yQk5bPM3dzQuRIqagnB/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1K_wYVV0BHApjVcCUnVpvPVlunChtKedU/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('El Calvario')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1K_wYVV0BHApjVcCUnVpvPVlunChtKedU/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Día de victoria, gozo sin igual
Cuando Cristo volverá
Que glorioso encuentro con mi Salvador
En las nubes Él vendrá

CORO
En las nubes se verá
En aquel día final
Cristo el Salvador
Muy pronto volverá
Por aquellos que Él amó

VERSO 2
Día de gran gozo, gozo celestial
Cuando Cristo volverá
De la tierra al cielo, Él nos llevará
A su Seno paternal

VERSO 3
Se oye la trompeta, anunciando está
La venida del Señor
Ya no más dolores, ya no más afán
Con Jesús triunfó el Amor', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Día de victoria')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Día de victoria','','hymn','','','','Instrumentistas','','','VERSO 1
Día de victoria, gozo sin igual
Cuando Cristo volverá
Que glorioso encuentro con mi Salvador
En las nubes Él vendrá

CORO
En las nubes se verá
En aquel día final
Cristo el Salvador
Muy pronto volverá
Por aquellos que Él amó

VERSO 2
Día de gran gozo, gozo celestial
Cuando Cristo volverá
De la tierra al cielo, Él nos llevará
A su Seno paternal

VERSO 3
Se oye la trompeta, anunciando está
La venida del Señor
Ya no más dolores, ya no más afán
Con Jesús triunfó el Amor',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Día de victoria')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/19DjFzDV1CAu8ItnlVI-FwncroEW_woQm/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Día de victoria')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/19DjFzDV1CAu8ItnlVI-FwncroEW_woQm/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1qJwtcOj8s0mH_1GFuKvlpy7HpmcOaMRf/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Día de victoria')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1qJwtcOj8s0mH_1GFuKvlpy7HpmcOaMRf/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1sSTgbpsRZf15X9q6iLZ0xRxfKHNSleIO/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Día de victoria')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1sSTgbpsRZf15X9q6iLZ0xRxfKHNSleIO/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Ando con gozo todo el camino
Cuando hay pruebas, cuando hay paz
Cristo promete nunca faltarme
Dicho precioso, grato solaz

CORO
Gozo indecible hallo en Cristo
Nombre divino lleno de amor
Aleluya, sigo cantando
Salmos e himnos a mi Señor

VERSO 2
Sombras arriba o alrededor
Nunca se esconde mi Guiador
Él es la luz del mundo entero
Y para siempre mi Salvador

VERSO 3
En luz brillante siempre gozando
Sigo la senda de santidad
En la mansión de Cristo en gloria
Yo viviré por la eternidad', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Ando con gozo')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Ando con gozo','','hymn','','','','Instrumentistas','','','VERSO 1
Ando con gozo todo el camino
Cuando hay pruebas, cuando hay paz
Cristo promete nunca faltarme
Dicho precioso, grato solaz

CORO
Gozo indecible hallo en Cristo
Nombre divino lleno de amor
Aleluya, sigo cantando
Salmos e himnos a mi Señor

VERSO 2
Sombras arriba o alrededor
Nunca se esconde mi Guiador
Él es la luz del mundo entero
Y para siempre mi Salvador

VERSO 3
En luz brillante siempre gozando
Sigo la senda de santidad
En la mansión de Cristo en gloria
Yo viviré por la eternidad',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Ando con gozo')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1OvurOvQFtxIY0EmRIVguJvaL5wQH7pPe/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Ando con gozo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1OvurOvQFtxIY0EmRIVguJvaL5wQH7pPe/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1z7HjDG6Q1_vkrPyI2uJqPsMFACdlFSb7/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Ando con gozo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1z7HjDG6Q1_vkrPyI2uJqPsMFACdlFSb7/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/13mAczyNnn3x9rghz4KkC1lZpV7mkkNyn/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Ando con gozo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/13mAczyNnn3x9rghz4KkC1lZpV7mkkNyn/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
En tinieblas de maldad, lejos de mi Salvador
Preso era de ciega pasión
Sin pensar que el fin del rebelde pecador
Era muerte y eterna destrucción

CORO
Me sacó de las tinieblas a la luz
De tinieblas a la luz
Me sacó de las tinieblas mi Jesús
Gloriosa luz de Dios

VERSO 2
No pensaba en mi alma ni en la eternidad
Desoía la voz de mi Dios
Y buscaba en vano hallar felicidad
Hasta que dejé de ir del mundo en pos

VERSO 3
Ante Cristo me postré, mis pecados confesé
Y humilde pedí el perdón
Ya la noche se fue y no más tropezaré
Pues Jesús me dio completa salvación

VERSO 4
Las tinieblas han pasado y vivo en la luz
Disipóse la vana ilusión
Y ahora yo vivo guardado por Jesús
Victorioso sobre toda tentación', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('En tinieblas de maldad')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'En tinieblas de maldad','','hymn','','','','Instrumentistas','','','VERSO 1
En tinieblas de maldad, lejos de mi Salvador
Preso era de ciega pasión
Sin pensar que el fin del rebelde pecador
Era muerte y eterna destrucción

CORO
Me sacó de las tinieblas a la luz
De tinieblas a la luz
Me sacó de las tinieblas mi Jesús
Gloriosa luz de Dios

VERSO 2
No pensaba en mi alma ni en la eternidad
Desoía la voz de mi Dios
Y buscaba en vano hallar felicidad
Hasta que dejé de ir del mundo en pos

VERSO 3
Ante Cristo me postré, mis pecados confesé
Y humilde pedí el perdón
Ya la noche se fue y no más tropezaré
Pues Jesús me dio completa salvación

VERSO 4
Las tinieblas han pasado y vivo en la luz
Disipóse la vana ilusión
Y ahora yo vivo guardado por Jesús
Victorioso sobre toda tentación',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('En tinieblas de maldad')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1W1GtCZOaektBIwVpfdDavFAKIvCaKJ4j/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('En tinieblas de maldad')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1W1GtCZOaektBIwVpfdDavFAKIvCaKJ4j/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1QNLTDlHV6vO9Up6C-nCDRGQQKc2CnAMs/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('En tinieblas de maldad')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1QNLTDlHV6vO9Up6C-nCDRGQQKc2CnAMs/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1XUlBj8uln24M3RreS9s23kgXDTafMWls/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('En tinieblas de maldad')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1XUlBj8uln24M3RreS9s23kgXDTafMWls/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Oh, Cristo Amado, mi buen Salvador
Por Ti he dejado las sendas del error
Y quiero servirte, pues Tú me amaste a mí
Si antes no te amaba, si antes no te amaba
Si antes no te amaba, Señor ahora sí

CORO
Y al llegar al cielo así cantaré yo
Yo era vil indigno, yo era vil indigno
Yo era vil indigno, más Cristo me salvó

VERSO 2
En santas moradas, en gozo perennal
A Cristo Jesús, el Cordero Inmortal
Yo siempre cantaré, oh que dicha para mí
Si antes no te amaba, si antes no te amaba
Si antes no te amaba, Señor ahora sí

VERSO 3
Te amo porque en tu grande amor
Tuviste en poco vergüenza y dolor
Corona de espinas llevaste Tú por mí
Si antes no te amaba, si antes no te amaba
Si antes no te amaba, Señor ahora sí

VERSO 4
En la vida y muerte yo siempre te amaré
Y en alabanzas mi voz entonaré
Porque en el madero moriste Tú por mí
Si antes no te amaba, si antes no te amaba
Si antes no te amaba, Señor ahora sí', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Oh, Cristo amado')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Oh, Cristo amado','','hymn','','','','Instrumentistas','','','VERSO 1
Oh, Cristo Amado, mi buen Salvador
Por Ti he dejado las sendas del error
Y quiero servirte, pues Tú me amaste a mí
Si antes no te amaba, si antes no te amaba
Si antes no te amaba, Señor ahora sí

CORO
Y al llegar al cielo así cantaré yo
Yo era vil indigno, yo era vil indigno
Yo era vil indigno, más Cristo me salvó

VERSO 2
En santas moradas, en gozo perennal
A Cristo Jesús, el Cordero Inmortal
Yo siempre cantaré, oh que dicha para mí
Si antes no te amaba, si antes no te amaba
Si antes no te amaba, Señor ahora sí

VERSO 3
Te amo porque en tu grande amor
Tuviste en poco vergüenza y dolor
Corona de espinas llevaste Tú por mí
Si antes no te amaba, si antes no te amaba
Si antes no te amaba, Señor ahora sí

VERSO 4
En la vida y muerte yo siempre te amaré
Y en alabanzas mi voz entonaré
Porque en el madero moriste Tú por mí
Si antes no te amaba, si antes no te amaba
Si antes no te amaba, Señor ahora sí',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Oh, Cristo amado')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1-GCeYABAq87TMqXajVAY3LC0eDcIcHXE/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Oh, Cristo amado')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1-GCeYABAq87TMqXajVAY3LC0eDcIcHXE/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1jw4GS3EYOUuQUjLDD3a6D_PX86IJIMGc/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Oh, Cristo amado')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1jw4GS3EYOUuQUjLDD3a6D_PX86IJIMGc/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1jAJeTMmfiFLW59RD_KC_U3cwMgCBxuIJ/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Oh, Cristo amado')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1jAJeTMmfiFLW59RD_KC_U3cwMgCBxuIJ/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Cristo me ayuda por Él a vivir
Cristo me ayuda por Él a morir
Hasta que llegue su gloria a ver
Cada momento le entrego mi ser

CORO
Cada momento la vida me da
Cada momento conmigo Él está
Hasta que llegue su gloria a ver
Cada momento le entrego mi ser

VERSO 2
Siento pesares, muy cerca Él está
Siento dolores, alivio me da
Tenga aflicciones, me muestra su amor
Cada momento me cuidas, Señor

VERSO 3
Tenga flaquezas o débil esté
Cristo me dice: tu Amparo seré
Cada momento, en tinieblas o en luz
Siempre conmigo está mi Jesús', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Cristo me ayuda')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Cristo me ayuda','','hymn','','','','Instrumentistas','','','VERSO 1
Cristo me ayuda por Él a vivir
Cristo me ayuda por Él a morir
Hasta que llegue su gloria a ver
Cada momento le entrego mi ser

CORO
Cada momento la vida me da
Cada momento conmigo Él está
Hasta que llegue su gloria a ver
Cada momento le entrego mi ser

VERSO 2
Siento pesares, muy cerca Él está
Siento dolores, alivio me da
Tenga aflicciones, me muestra su amor
Cada momento me cuidas, Señor

VERSO 3
Tenga flaquezas o débil esté
Cristo me dice: tu Amparo seré
Cada momento, en tinieblas o en luz
Siempre conmigo está mi Jesús',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Cristo me ayuda')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1j2J0aw4_CYQG3RTaYY7e7RJT2cqRDr5c/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Cristo me ayuda')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1j2J0aw4_CYQG3RTaYY7e7RJT2cqRDr5c/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1JclyJ2Uyclx6ogKnAo0riYZMQ0Q0yRyH/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Cristo me ayuda')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1JclyJ2Uyclx6ogKnAo0riYZMQ0Q0yRyH/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1ViP4LrFfYnfzrRnjqxefxDEbDY5w4MuV/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Cristo me ayuda')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1ViP4LrFfYnfzrRnjqxefxDEbDY5w4MuV/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Cuán glorioso es el cambio operado en mi ser
Viniendo a mi vida el Señor
Hay en mi alma una paz que yo ansiaba tener
La paz que me trajo su Amor

CORO
Él vino a mi corazón
Él vino a mi corazón
Soy feliz con la vida que Cristo me dio
Cuando Él vino a mi corazón

VERSO 2
Ya no voy por la senda que el mal me trazó
Do sólo encontré confusión
Mis errores pasados Jesús los borró
Cuando Él vino a mi corazón

VERSO 3
Ni una sombra de duda oscurece su Amor
Amor que me trajo el perdón
La esperanza que aliento la debo al Señor
Cuando Él vino a mi corazón', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Cuán glorioso es el cambio')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Cuán glorioso es el cambio','','hymn','','','','Instrumentistas','','','VERSO 1
Cuán glorioso es el cambio operado en mi ser
Viniendo a mi vida el Señor
Hay en mi alma una paz que yo ansiaba tener
La paz que me trajo su Amor

CORO
Él vino a mi corazón
Él vino a mi corazón
Soy feliz con la vida que Cristo me dio
Cuando Él vino a mi corazón

VERSO 2
Ya no voy por la senda que el mal me trazó
Do sólo encontré confusión
Mis errores pasados Jesús los borró
Cuando Él vino a mi corazón

VERSO 3
Ni una sombra de duda oscurece su Amor
Amor que me trajo el perdón
La esperanza que aliento la debo al Señor
Cuando Él vino a mi corazón',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Cuán glorioso es el cambio')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1NuW2KWKMlrHYKVJnjfo8F_RiyDaceK8n/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Cuán glorioso es el cambio')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1NuW2KWKMlrHYKVJnjfo8F_RiyDaceK8n/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1N5PvHMtL2yf_MZWCCftdAktfo6sPy6PX/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Cuán glorioso es el cambio')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1N5PvHMtL2yf_MZWCCftdAktfo6sPy6PX/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1hOwRpjEDQn78EqearM19GUbARZ3oZVU3/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Cuán glorioso es el cambio')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1hOwRpjEDQn78EqearM19GUbARZ3oZVU3/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
En Jesucristo, mártir de paz
En horas negras de tempestad
Hallan las almas dulce solaz
Grato consuelo, felicidad

CORO
Gloria, cantemos al Redentor
Que por nosotros quiso morir
Y que la gracia del Salvador
Dirija siempre nuestro vivir

VERSO 2
En nuestras dudas, en el dolor
A cada paso su protección
Infunde calma, santo vigor
Nuevos alientos al corazón

VERSO 3
Cuando en las luchas falta la fe
Y el alma siente desfallecer
Jesús nos dice: Yo os colmaré
De rica gracia, santo poder', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('En Jesucristo, mártir de paz')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'En Jesucristo, mártir de paz','','hymn','','','','Instrumentistas','','','VERSO 1
En Jesucristo, mártir de paz
En horas negras de tempestad
Hallan las almas dulce solaz
Grato consuelo, felicidad

CORO
Gloria, cantemos al Redentor
Que por nosotros quiso morir
Y que la gracia del Salvador
Dirija siempre nuestro vivir

VERSO 2
En nuestras dudas, en el dolor
A cada paso su protección
Infunde calma, santo vigor
Nuevos alientos al corazón

VERSO 3
Cuando en las luchas falta la fe
Y el alma siente desfallecer
Jesús nos dice: Yo os colmaré
De rica gracia, santo poder',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('En Jesucristo, mártir de paz')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1QO63l-FVsjAKzwuN8cECDWjnVFpOlPDp/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('En Jesucristo, mártir de paz')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1QO63l-FVsjAKzwuN8cECDWjnVFpOlPDp/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1V1Edkv6S2mChZhZQd1eAKAUqWthpOech/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('En Jesucristo, mártir de paz')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1V1Edkv6S2mChZhZQd1eAKAUqWthpOech/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1mPuAa8C0pX25tjyOTwCmsLUae4aKGkGE/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('En Jesucristo, mártir de paz')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1mPuAa8C0pX25tjyOTwCmsLUae4aKGkGE/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
En el fondo de mi alma una dulce quietud
Se difunde embargando mi ser
Una calma infinita que sólo podrán
Los salvados de Dios comprender

CORO
Paz, paz, dulcísima paz
Es aquella que el Padre me da
Yo le ruego que inunde por siempre mi ser
En sus ondas de amor celestial

VERSO 2
Qué tesoros yo tengo en la paz que me dio
Y en el fondo del alma ha de estar
Tan segura que nadie quitarla podrá
Mientras miro los años pasar

VERSO 3
Esta paz inefable consuelo me da
Descansando tan sólo en Jesús
Y ningunos peligros mi vida tendrá
Si me siento inundado en su luz

VERSO 4
Alma triste que en rudo conflicto te ves
Sola y débil tu senda al seguir
Haz de Cristo tu Amigo, que fiel siempre es
Y su paz tú podrás recibir', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('En el fondo de mi alma')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'En el fondo de mi alma','','hymn','','','','Instrumentistas','','','VERSO 1
En el fondo de mi alma una dulce quietud
Se difunde embargando mi ser
Una calma infinita que sólo podrán
Los salvados de Dios comprender

CORO
Paz, paz, dulcísima paz
Es aquella que el Padre me da
Yo le ruego que inunde por siempre mi ser
En sus ondas de amor celestial

VERSO 2
Qué tesoros yo tengo en la paz que me dio
Y en el fondo del alma ha de estar
Tan segura que nadie quitarla podrá
Mientras miro los años pasar

VERSO 3
Esta paz inefable consuelo me da
Descansando tan sólo en Jesús
Y ningunos peligros mi vida tendrá
Si me siento inundado en su luz

VERSO 4
Alma triste que en rudo conflicto te ves
Sola y débil tu senda al seguir
Haz de Cristo tu Amigo, que fiel siempre es
Y su paz tú podrás recibir',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('En el fondo de mi alma')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/12D8Wj3RKp494A3RizuZI2K7HjbuqDAbH/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('En el fondo de mi alma')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/12D8Wj3RKp494A3RizuZI2K7HjbuqDAbH/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/16UG2xJhgGLwd5Fx2S7pAEHgrclR797Uf/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('En el fondo de mi alma')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/16UG2xJhgGLwd5Fx2S7pAEHgrclR797Uf/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1VM4X7B5VW203Z4ifJt-X5g0_zpTmnXrs/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('En el fondo de mi alma')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1VM4X7B5VW203Z4ifJt-X5g0_zpTmnXrs/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Pronto vendrá Jesucristo
En una nube del cielo
Para de todos ser visto
Lleno de gloria del Reino

CORO
Ven, Jesús del cielo
Con poder y virtud
Para que mi alma
Sea como Tú

VERSO 2
Pronto veremos el cielo
Como un libro abrirse
Llenos de espanto y miedo
Islas y montes huirse

VERSO 3
Delante del Rey de reyes
Todos serán reunidos
Para entrar en su gloria
Los que por Él han vencido

VERSO 4
En las moradas del cielo
Con mi Jesús en la gloria
Alabaré al Cordero
Que me ha dado victoria', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Pronto vendrá Jesucristo')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Pronto vendrá Jesucristo','','hymn','','','','Instrumentistas','','','VERSO 1
Pronto vendrá Jesucristo
En una nube del cielo
Para de todos ser visto
Lleno de gloria del Reino

CORO
Ven, Jesús del cielo
Con poder y virtud
Para que mi alma
Sea como Tú

VERSO 2
Pronto veremos el cielo
Como un libro abrirse
Llenos de espanto y miedo
Islas y montes huirse

VERSO 3
Delante del Rey de reyes
Todos serán reunidos
Para entrar en su gloria
Los que por Él han vencido

VERSO 4
En las moradas del cielo
Con mi Jesús en la gloria
Alabaré al Cordero
Que me ha dado victoria',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Pronto vendrá Jesucristo')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1iB2C-QUupwBUYNr2sDobxh088RxYs63n/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Pronto vendrá Jesucristo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1iB2C-QUupwBUYNr2sDobxh088RxYs63n/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1T9vZyHnriy303lA1tCK1-PBKpEyWiWPC/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Pronto vendrá Jesucristo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1T9vZyHnriy303lA1tCK1-PBKpEyWiWPC/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/18-33U01qgmOt1FWenoqJMVBBf6BW38rj/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Pronto vendrá Jesucristo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/18-33U01qgmOt1FWenoqJMVBBf6BW38rj/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Honra y gloria al Padre Eterno
Que a su Hijo Unigénito dio
Por el rescate del mundo entero
Su última gota de Sangre derramó

CORO
Más que victoria, más que victoria
Más que victoria tenemos en Ti
Todo es puesto debajo de tus Pies
Y más que victoria tenemos en Ti

VERSO 2
Cristo Amado, mi fuerza Tú eres
Fuera de Ti nada puedo hacer
Todo es puesto debajo de tus Pies
Y más que victoria yo tengo en Ti

VERSO 3
Victoria sobre el mundo y sobre el pecado
Victoria sobre el diablo y toda potestad
Y el que venciere será coronado
Según su promesa y buena voluntad

VERSO 4
Ahora hermanos, estamos en la guerra
Contra los poderes de Satanás
Después de la vida aquí en la tierra
Con Cristo reinaremos por siempre jamás', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Honra y gloria')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Honra y gloria','','hymn','','','','Instrumentistas','','','VERSO 1
Honra y gloria al Padre Eterno
Que a su Hijo Unigénito dio
Por el rescate del mundo entero
Su última gota de Sangre derramó

CORO
Más que victoria, más que victoria
Más que victoria tenemos en Ti
Todo es puesto debajo de tus Pies
Y más que victoria tenemos en Ti

VERSO 2
Cristo Amado, mi fuerza Tú eres
Fuera de Ti nada puedo hacer
Todo es puesto debajo de tus Pies
Y más que victoria yo tengo en Ti

VERSO 3
Victoria sobre el mundo y sobre el pecado
Victoria sobre el diablo y toda potestad
Y el que venciere será coronado
Según su promesa y buena voluntad

VERSO 4
Ahora hermanos, estamos en la guerra
Contra los poderes de Satanás
Después de la vida aquí en la tierra
Con Cristo reinaremos por siempre jamás',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Honra y gloria')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1WFnvXWUD6ENkJdx0ESNzR1pgCNBrtJa5/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Honra y gloria')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1WFnvXWUD6ENkJdx0ESNzR1pgCNBrtJa5/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1KpQIUZC5mHyLi0JvEXpPGgIfKE3S7TOi/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Honra y gloria')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1KpQIUZC5mHyLi0JvEXpPGgIfKE3S7TOi/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/19wuc9MTwSjFlrZRdqXS3HtGws7_AAin2/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Honra y gloria')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/19wuc9MTwSjFlrZRdqXS3HtGws7_AAin2/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Me hirió el pecado, fui a Jesús
Mostréle mi dolor
Perdido, errante vi su luz
Bendíjome su Amor

CORO
En la Cruz, en la Cruz, do primero vi la luz
Y las manchas de mi alma lavé
// Fue allí por fe que vi a Jesús
Y siempre feliz con Él seré //

VERSO 2
Sobre una Cruz vi a mi Señor
Por fe cuando Él murió
En mí probó su grande Amor;
Mis culpas Él expió

VERSO 3
Venció la muerte con poder
Y a gloria se exaltó
Confiar en Él es mi placer;
Morir no temo yo

VERSO 4
Aunque Él se fue, solo no estoy;
Mandó el Consolador
Divino Espíritu que hoy
Me da perfecto Amor
*Se omite 5° Estrofa', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Me hirió el pecado')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Me hirió el pecado','','hymn','','','','Instrumentistas','','','VERSO 1
Me hirió el pecado, fui a Jesús
Mostréle mi dolor
Perdido, errante vi su luz
Bendíjome su Amor

CORO
En la Cruz, en la Cruz, do primero vi la luz
Y las manchas de mi alma lavé
// Fue allí por fe que vi a Jesús
Y siempre feliz con Él seré //

VERSO 2
Sobre una Cruz vi a mi Señor
Por fe cuando Él murió
En mí probó su grande Amor;
Mis culpas Él expió

VERSO 3
Venció la muerte con poder
Y a gloria se exaltó
Confiar en Él es mi placer;
Morir no temo yo

VERSO 4
Aunque Él se fue, solo no estoy;
Mandó el Consolador
Divino Espíritu que hoy
Me da perfecto Amor
*Se omite 5° Estrofa',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Me hirió el pecado')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/111yDPytz1luX7W4vg5TH38HcqWiaxH-9/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Me hirió el pecado')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/111yDPytz1luX7W4vg5TH38HcqWiaxH-9/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/19Kb8m2XCxcdqs4xpjxhlvdsW5UPH5Dni/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Me hirió el pecado')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/19Kb8m2XCxcdqs4xpjxhlvdsW5UPH5Dni/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN 'G'<>'' THEN 'G' ELSE musical_key END, lyrics='VERSO 1
El Señor resucitó, ¡Aleluya!
Muerte y tumba Él venció, ¡Aleluya!
Su poder y gran virtud cautivo la esclavitud
Redimido soy por Él, ¡Aleluya!

CORO
Aleluya, salvo soy
Redimido soy por Él
Su poder y gran virtud cautivó la esclavitud
Redimido soy por Él, ¡Aleluya!

VERSO 2
Él al polvo se humilló, ¡Aleluya!
Vencedor se levantó, ¡Aleluya!
Cante pues la cristiandad su gloriosa majestad
Redimido soy por Él, ¡Aleluya!

VERSO 3
Cristo en la Cruz sufrió, ¡Aleluya!
Al sepulcro descendió, ¡Aleluya!
Hoy en gloria celestial reina vivo e inmortal
Redimido soy por Él, ¡Aleluya!

VERSO 4
Hoy en gloria Él está, ¡Aleluya!
Pronto Él vendrá acá, ¡Aleluya!
Y con Él nos llevará; con amor nos salva ya
Redimido soy por Él, ¡Aleluya!', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('El Señor resucitó')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'El Señor resucitó','','hymn','','','','Instrumentistas','','G','VERSO 1
El Señor resucitó, ¡Aleluya!
Muerte y tumba Él venció, ¡Aleluya!
Su poder y gran virtud cautivo la esclavitud
Redimido soy por Él, ¡Aleluya!

CORO
Aleluya, salvo soy
Redimido soy por Él
Su poder y gran virtud cautivó la esclavitud
Redimido soy por Él, ¡Aleluya!

VERSO 2
Él al polvo se humilló, ¡Aleluya!
Vencedor se levantó, ¡Aleluya!
Cante pues la cristiandad su gloriosa majestad
Redimido soy por Él, ¡Aleluya!

VERSO 3
Cristo en la Cruz sufrió, ¡Aleluya!
Al sepulcro descendió, ¡Aleluya!
Hoy en gloria celestial reina vivo e inmortal
Redimido soy por Él, ¡Aleluya!

VERSO 4
Hoy en gloria Él está, ¡Aleluya!
Pronto Él vendrá acá, ¡Aleluya!
Y con Él nos llevará; con amor nos salva ya
Redimido soy por Él, ¡Aleluya!',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('El Señor resucitó')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1PqgwoMCDG2G_aLa2xOGAX7hcMI0hd0nx/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('El Señor resucitó')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1PqgwoMCDG2G_aLa2xOGAX7hcMI0hd0nx/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1A-Zs4gKobFTHOszxlxIli-h4YCfDZ26B/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('El Señor resucitó')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1A-Zs4gKobFTHOszxlxIli-h4YCfDZ26B/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1K_NmVndBY6th5cLt4-xFKNLT6B_rF9yY/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('El Señor resucitó')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1K_NmVndBY6th5cLt4-xFKNLT6B_rF9yY/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1rz_lMCKkquLkEFDJFlyhQ_P4mfYpIVgZ/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('El Señor resucitó')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1rz_lMCKkquLkEFDJFlyhQ_P4mfYpIVgZ/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Cuando combatido por la adversidad
Creas ya perdida tu felicidad
Mira lo que el cielo para ti guardó
Cuenta las riquezas que el Señor te dio

CORO
Cuenta las promesas de tu Dios
Mira las riquezas de su Amor
Pon los ojos donde Cristo está
Y tu mente guarde la divina paz

VERSO 2
¿Andas agobiado por algún pesar?
¿Dura te parece tu cruz de llevar?
Cuenta las promesas del Señor Jesús
Y de las tinieblas nacerá tu luz

VERSO 3
Cuando de otros veas la prosperidad
Y tus pies claudiquen tras de su maldad
Cuenta las riquezas que tendrás por fe
Donde el oro es polvo que hollará tu pie

VERSO 4
Aunque grande sea tu aflicción aquí
No te desalientes, Dios está por Ti
Ni a su propio Hijo no se reservó
Aun verás riquezas que ojo nunca vió', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Cuando combatido')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Cuando combatido','','hymn','','','','Instrumentistas','','','VERSO 1
Cuando combatido por la adversidad
Creas ya perdida tu felicidad
Mira lo que el cielo para ti guardó
Cuenta las riquezas que el Señor te dio

CORO
Cuenta las promesas de tu Dios
Mira las riquezas de su Amor
Pon los ojos donde Cristo está
Y tu mente guarde la divina paz

VERSO 2
¿Andas agobiado por algún pesar?
¿Dura te parece tu cruz de llevar?
Cuenta las promesas del Señor Jesús
Y de las tinieblas nacerá tu luz

VERSO 3
Cuando de otros veas la prosperidad
Y tus pies claudiquen tras de su maldad
Cuenta las riquezas que tendrás por fe
Donde el oro es polvo que hollará tu pie

VERSO 4
Aunque grande sea tu aflicción aquí
No te desalientes, Dios está por Ti
Ni a su propio Hijo no se reservó
Aun verás riquezas que ojo nunca vió',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Cuando combatido')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1NbVCdxmoEoQizi9oR3QtAzcAKOh72PH-/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Cuando combatido')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1NbVCdxmoEoQizi9oR3QtAzcAKOh72PH-/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1V-SdLZ6TcJHAU4oP9Zkg54JD4sWycQ9c/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Cuando combatido')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1V-SdLZ6TcJHAU4oP9Zkg54JD4sWycQ9c/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1Z6XgS22qMEtyJo9eKqWLVIABx88NmTZQ/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Cuando combatido')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1Z6XgS22qMEtyJo9eKqWLVIABx88NmTZQ/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
A cualquiera parte sin temor iré
Si Jesús dirige mi inseguro pie
Sin su compañía todo es turbación
Pero si Él me guía no tendré temor

CORO
Con Jesús, por doquier
Sin temor iré
Si Jesús me guía nada temeré

VERSO 2
Con Jesús por guía donde quiera voy
Porque sus caminos aprendiendo estoy
Y aunque padre y madre me hayan de faltar
Él yo sé que nunca me abandonará

VERSO 3
Si por el desierto mi camino va
Un seguro albergue no me faltará
Pues a quien yo sirvo con filial amor
Es el Dios Bendito que a Jacob guió', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('A cualquiera parte')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'A cualquiera parte','','hymn','','','','Instrumentistas','','','VERSO 1
A cualquiera parte sin temor iré
Si Jesús dirige mi inseguro pie
Sin su compañía todo es turbación
Pero si Él me guía no tendré temor

CORO
Con Jesús, por doquier
Sin temor iré
Si Jesús me guía nada temeré

VERSO 2
Con Jesús por guía donde quiera voy
Porque sus caminos aprendiendo estoy
Y aunque padre y madre me hayan de faltar
Él yo sé que nunca me abandonará

VERSO 3
Si por el desierto mi camino va
Un seguro albergue no me faltará
Pues a quien yo sirvo con filial amor
Es el Dios Bendito que a Jacob guió',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('A cualquiera parte')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1hhW47RzdpJtMR2xCHiPv7UZoGgFTAuT1/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('A cualquiera parte')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1hhW47RzdpJtMR2xCHiPv7UZoGgFTAuT1/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1Ldau-KeGA2ZbUfCYIfLZSBNdeYl3Qjb9/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('A cualquiera parte')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1Ldau-KeGA2ZbUfCYIfLZSBNdeYl3Qjb9/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1LE88wGPL9vXKllGf-vVPHAZdlpnCEwtt/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('A cualquiera parte')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1LE88wGPL9vXKllGf-vVPHAZdlpnCEwtt/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Allí en la Cruz mi Jesús murió
Allí mi horrible maldad pagó
Allí el remedio se aplicó
A mi corazón

CORO
Gloria en las alturas
Gloria en las alturas
Yo soy lavado de mi maldad
Gloria a mi Jesús

VERSO 2
Tan grandemente salvado soy
Y con Jesús a los cielos voy
A su gran Nombre alabanzas doy
De mi corazón

VERSO 3
Glorioso el Nombre de mi Jesús
¡Qué sufrimientos pasó en la Cruz!
A Él le veré en refulgente luz
Dichoso corazón', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Allí en la Cruz')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Allí en la Cruz','','hymn','','','','Instrumentistas','','','VERSO 1
Allí en la Cruz mi Jesús murió
Allí mi horrible maldad pagó
Allí el remedio se aplicó
A mi corazón

CORO
Gloria en las alturas
Gloria en las alturas
Yo soy lavado de mi maldad
Gloria a mi Jesús

VERSO 2
Tan grandemente salvado soy
Y con Jesús a los cielos voy
A su gran Nombre alabanzas doy
De mi corazón

VERSO 3
Glorioso el Nombre de mi Jesús
¡Qué sufrimientos pasó en la Cruz!
A Él le veré en refulgente luz
Dichoso corazón',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Allí en la Cruz')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1fQ-mLbhQfSQH-giucjViiQJ69OCHNOh8/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Allí en la Cruz')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1fQ-mLbhQfSQH-giucjViiQJ69OCHNOh8/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1BOoISsY_KcMod4xaOvJUeZhyAJcjAmQh/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Allí en la Cruz')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1BOoISsY_KcMod4xaOvJUeZhyAJcjAmQh/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1JURAPdkS_G6HwQ5eqn5QjhmI4IBnjlwU/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Allí en la Cruz')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1JURAPdkS_G6HwQ5eqn5QjhmI4IBnjlwU/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Oh, qué amigo nos es Cristo
Él llevó nuestro dolor
Y nos manda que llevemos
Todo a Dios en oración
¿Está el hombre desprovisto
De paz, gozo y santo amor?
Esto es porque no llevamos
Todo a Dios en oración

VERSO 2
¿Estás débil y cargado
de cuidados y temor?
A Jesús, refugio eterno
Dile todo en oración
¿Te desprecian tus amigos?
Cuéntaselo en oración
En sus Brazos de amor tierno
Paz tendrá tu corazón

VERSO 3
Jesucristo es nuestro Amigo
De esto pruebas nos mostró
Pues para llevar consigo
Al culpable se humanó
El castigo de su pueblo
En su muerte Él sufrió
Cristo es un Amigo eterno
Sólo en Él confío yo', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Oh, qué Amigo nos es Cristo')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Oh, qué Amigo nos es Cristo','','hymn','','','','Instrumentistas','','','VERSO 1
Oh, qué amigo nos es Cristo
Él llevó nuestro dolor
Y nos manda que llevemos
Todo a Dios en oración
¿Está el hombre desprovisto
De paz, gozo y santo amor?
Esto es porque no llevamos
Todo a Dios en oración

VERSO 2
¿Estás débil y cargado
de cuidados y temor?
A Jesús, refugio eterno
Dile todo en oración
¿Te desprecian tus amigos?
Cuéntaselo en oración
En sus Brazos de amor tierno
Paz tendrá tu corazón

VERSO 3
Jesucristo es nuestro Amigo
De esto pruebas nos mostró
Pues para llevar consigo
Al culpable se humanó
El castigo de su pueblo
En su muerte Él sufrió
Cristo es un Amigo eterno
Sólo en Él confío yo',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Oh, qué Amigo nos es Cristo')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1qG5nno5YjVuXJM9yGyovMkwQoA1KtFyV/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Oh, qué Amigo nos es Cristo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1qG5nno5YjVuXJM9yGyovMkwQoA1KtFyV/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1qo3oMNQVFSC5vgYeDuX58Q40QOWG1Qau/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Oh, qué Amigo nos es Cristo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1qo3oMNQVFSC5vgYeDuX58Q40QOWG1Qau/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1N64bDr_8ecirIs2oROclbt41Wj42AlqE/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Oh, qué Amigo nos es Cristo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1N64bDr_8ecirIs2oROclbt41Wj42AlqE/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
La diestra del Excelso mostróme su poder
En la tenaz batalla me ha ayudado a vencer
Ella me dio la vida, y ya no he de morir
Porque de su excelencia la gloria he de decir

VERSO 2
Cuando me vi afligido a Jehová clamé
En su inefable Nombre tan sólo tuve fe
Él corrigió mis yerros, viendo mi corazón
Y así veré la eterna tierra de promisión

VERSO 3
A Ti, Señor, deseo mi canto aderezar
Sobre mi tosca lira elevo mi cantar
Del polvo levantado por tu poder me vi
Por eso, Dios eterno, mi voz levanto a Ti

VERSO 4
Sí, Él del universo es la piedra angular
La redondez del mundo es de Jehová el altar
Cantemos pues, su gloria, en plácida canción
Y nuestras voces lleguen a la eterna mansión', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('La diestra del Excelso')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'La diestra del Excelso','','hymn','','','','Instrumentistas','','','VERSO 1
La diestra del Excelso mostróme su poder
En la tenaz batalla me ha ayudado a vencer
Ella me dio la vida, y ya no he de morir
Porque de su excelencia la gloria he de decir

VERSO 2
Cuando me vi afligido a Jehová clamé
En su inefable Nombre tan sólo tuve fe
Él corrigió mis yerros, viendo mi corazón
Y así veré la eterna tierra de promisión

VERSO 3
A Ti, Señor, deseo mi canto aderezar
Sobre mi tosca lira elevo mi cantar
Del polvo levantado por tu poder me vi
Por eso, Dios eterno, mi voz levanto a Ti

VERSO 4
Sí, Él del universo es la piedra angular
La redondez del mundo es de Jehová el altar
Cantemos pues, su gloria, en plácida canción
Y nuestras voces lleguen a la eterna mansión',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('La diestra del Excelso')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1OXAQkKODgXuuPRuK50Pn602saOUWXkon/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('La diestra del Excelso')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1OXAQkKODgXuuPRuK50Pn602saOUWXkon/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/18_u4v_9GQX_tGupvyR_zWYDOyRcdqCgs/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('La diestra del Excelso')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/18_u4v_9GQX_tGupvyR_zWYDOyRcdqCgs/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1NwCB2_At6Op0UdRPiuPlEqaVrMPjClOd/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('La diestra del Excelso')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1NwCB2_At6Op0UdRPiuPlEqaVrMPjClOd/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Mirad al Salvador Jesús
El Príncipe benigno
Por mí muriendo en la Cruz
Por mí, tan vil indigno

CORO
De amor la prueba, he aquí
El Salvador murió por mí
Por mí, por mí
Jesús murió por mí

VERSO 2
El sol su rostro encubrió
Al ver su agonía
La dura peña se partió
Oídlo, alma mía

VERSO 3
Y yo también al ver la Cruz
Por ella soy vencido
Mi corazón te doy, Jesús
A tu amor rendido', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Mirad al Salvador')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Mirad al Salvador','','hymn','','','','Instrumentistas','','','VERSO 1
Mirad al Salvador Jesús
El Príncipe benigno
Por mí muriendo en la Cruz
Por mí, tan vil indigno

CORO
De amor la prueba, he aquí
El Salvador murió por mí
Por mí, por mí
Jesús murió por mí

VERSO 2
El sol su rostro encubrió
Al ver su agonía
La dura peña se partió
Oídlo, alma mía

VERSO 3
Y yo también al ver la Cruz
Por ella soy vencido
Mi corazón te doy, Jesús
A tu amor rendido',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Mirad al Salvador')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1NFYCpgkHs85eJGogQK52avcpdePkBTh6/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mirad al Salvador')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1NFYCpgkHs85eJGogQK52avcpdePkBTh6/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1IulFv4pbWxjWizg9NtFS74T4gUOuAgSq/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mirad al Salvador')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1IulFv4pbWxjWizg9NtFS74T4gUOuAgSq/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1GrPfZg5ufQZULrt0HtZ07bxwJfEZMKB4/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mirad al Salvador')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1GrPfZg5ufQZULrt0HtZ07bxwJfEZMKB4/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Cuán firme cimiento se ha dado a la fe
De Dios en su eterna Palabra de amor
// ¿Qué más Él pudiera en su Libro añadir
Si todo a sus hijos lo ha dicho el Señor? //

VERSO 2
No temas por nada; Contigo Yo soy
Tu Dios Yo soy sólo, tu ayuda seré
Tu fuerza y firmeza en mi diestra estarán
Y en ella sostén y poder te daré

VERSO 3
No habrán de anegarte las ondas del mar
Si en aguas profundas te ordeno salir
Pues siempre contigo en angustias seré
Y todas tus penas podré bendecir

VERSO 4
La llama no puede dañarte jamás
Si en medio del fuego te ordeno pasar
El oro de tu alma más puro será
Pues sólo la escoria se habrá de quemar

VERSO 5
Al alma que anhele la paz que hay en Mí
Jamás en sus luchas la habré de dejar
Si todo el infierno la quiere perder
Yo nunca, no; nunca la puedo olvidar', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Cuán firme cimiento')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Cuán firme cimiento','','hymn','','','','Instrumentistas','','','VERSO 1
Cuán firme cimiento se ha dado a la fe
De Dios en su eterna Palabra de amor
// ¿Qué más Él pudiera en su Libro añadir
Si todo a sus hijos lo ha dicho el Señor? //

VERSO 2
No temas por nada; Contigo Yo soy
Tu Dios Yo soy sólo, tu ayuda seré
Tu fuerza y firmeza en mi diestra estarán
Y en ella sostén y poder te daré

VERSO 3
No habrán de anegarte las ondas del mar
Si en aguas profundas te ordeno salir
Pues siempre contigo en angustias seré
Y todas tus penas podré bendecir

VERSO 4
La llama no puede dañarte jamás
Si en medio del fuego te ordeno pasar
El oro de tu alma más puro será
Pues sólo la escoria se habrá de quemar

VERSO 5
Al alma que anhele la paz que hay en Mí
Jamás en sus luchas la habré de dejar
Si todo el infierno la quiere perder
Yo nunca, no; nunca la puedo olvidar',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Cuán firme cimiento')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1B6hDq4RMy-iq_86-fuxxcHuhWzGATbos/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Cuán firme cimiento')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1B6hDq4RMy-iq_86-fuxxcHuhWzGATbos/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1pUhlTf0xm9XCTyjSLqLIr27vLYyBGXK4/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Cuán firme cimiento')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1pUhlTf0xm9XCTyjSLqLIr27vLYyBGXK4/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/13H8gFI6hHV1F720SkoFunyOmvSjWoQ3J/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Cuán firme cimiento')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/13H8gFI6hHV1F720SkoFunyOmvSjWoQ3J/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Alma mía, no delires
Ni suspires de dolor
// Que posees en el cielo
Tu consuelo, tu Señor //

VERSO 2
Jesucristo del pecado
Te ha librado en la Cruz
// Él derrama sobre el alma
Gozo, calma, paz y luz //

VERSO 3
Él conoce tu conciencia
Tu dolencia sabe, sí
// Y su gracia te bendice
Y te dice: ven a Mí //

VERSO 4
No más llanto, no más penas
Cosas buenas gozarás
// Y en los brazos de tu Padre
En el cielo vivirás //', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Alma mía, no delires')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Alma mía, no delires','','hymn','','','','Instrumentistas','','','VERSO 1
Alma mía, no delires
Ni suspires de dolor
// Que posees en el cielo
Tu consuelo, tu Señor //

VERSO 2
Jesucristo del pecado
Te ha librado en la Cruz
// Él derrama sobre el alma
Gozo, calma, paz y luz //

VERSO 3
Él conoce tu conciencia
Tu dolencia sabe, sí
// Y su gracia te bendice
Y te dice: ven a Mí //

VERSO 4
No más llanto, no más penas
Cosas buenas gozarás
// Y en los brazos de tu Padre
En el cielo vivirás //',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Alma mía, no delires')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1rT94lDBavrV0qS8CZ7j_Ishj33-UpAGa/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Alma mía, no delires')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1rT94lDBavrV0qS8CZ7j_Ishj33-UpAGa/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1LX6yi7zp4CPrTJWUPKGwXy_Bp10fUS2t/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Alma mía, no delires')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1LX6yi7zp4CPrTJWUPKGwXy_Bp10fUS2t/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1SNtfb5REuwasFEp4eUMz1esq-tlAJQKP/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Alma mía, no delires')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1SNtfb5REuwasFEp4eUMz1esq-tlAJQKP/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN 'D'<>'' THEN 'D' ELSE musical_key END, lyrics='VERSO 1
Oh, Dios eterno, tu misericordia
Ni una sombra de duda tendrá
Tu compasión y bondad nunca fallan
Y por los siglos el mismo serás

CORO
¡Oh, tu fidelidad! ¡Oh, tu fidelidad!
Cada momento la veo en mí
Nada me falta, pues todo provees
¡Grande Señor, es tu fidelidad!

VERSO 2
La noche obscura, el sol y la luna
Las estaciones del año también
Unen su canto cual fieles criaturas
Porque eres bueno, por siempre eres fiel

VERSO 3
Tú me perdonas, me impartes el gozo
Tierno me guías por sendas de paz
Eres mi fuerza, mi fe, mi reposo
Y por los siglos mi Padre serás', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Oh, tu fidelidad')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Oh, tu fidelidad','','hymn','','','','Instrumentistas','','D','VERSO 1
Oh, Dios eterno, tu misericordia
Ni una sombra de duda tendrá
Tu compasión y bondad nunca fallan
Y por los siglos el mismo serás

CORO
¡Oh, tu fidelidad! ¡Oh, tu fidelidad!
Cada momento la veo en mí
Nada me falta, pues todo provees
¡Grande Señor, es tu fidelidad!

VERSO 2
La noche obscura, el sol y la luna
Las estaciones del año también
Unen su canto cual fieles criaturas
Porque eres bueno, por siempre eres fiel

VERSO 3
Tú me perdonas, me impartes el gozo
Tierno me guías por sendas de paz
Eres mi fuerza, mi fe, mi reposo
Y por los siglos mi Padre serás',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Oh, tu fidelidad')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1LHh7H9wWjy6zN8MNEq71sQmU8xx5s0iQ/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Oh, tu fidelidad')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1LHh7H9wWjy6zN8MNEq71sQmU8xx5s0iQ/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1wpxHvEU_0wvkyV3bQdl0gTTWqi-YWlDf/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Oh, tu fidelidad')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1wpxHvEU_0wvkyV3bQdl0gTTWqi-YWlDf/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/18szvCJLqxLX6EO6mJizXLZSDeh4REnsd/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Oh, tu fidelidad')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/18szvCJLqxLX6EO6mJizXLZSDeh4REnsd/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1v5YowFrOyvsTMedoE2Kp4eUmp5x5uV3r/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Oh, tu fidelidad')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1v5YowFrOyvsTMedoE2Kp4eUmp5x5uV3r/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1vKhO2R1aZpYeH0KLd45DtC458SkomZCr/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Oh, tu fidelidad')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1vKhO2R1aZpYeH0KLd45DtC458SkomZCr/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN 'D'<>'' THEN 'D' ELSE musical_key END, lyrics='VERSO 1
Grata certeza, soy de Jesús,
Hecho heredero de eterna salud
Su sangre pudo mi alma librar
De pena eterna y darme la paz

CORO
Esta es mi historia y es mi canción,
¡Gloria a Jesús por su salvación!
Aún para mí fue su redención,
¡Bendita historia, bella canción!

VERSO 2
Siempre sumiso a su voluntad,
Glorias celestes empiezo a gustar
Cuanto más cerca sigo al Señor,
Más goza mi alma su amplio perdón

VERSO 3
Siempre confiando encuentro en Jesús paz,
Alegría, descanso y salud
Del cielo mi alma llega a gozar
Mientras a Cristo logra mirarEQUIPO DE ALABANZA “IGLESIA BÍBLICA GRACIA INAGOTABLE”
FUENTE DE LA VIDA ETERNA

VERSO 1
Fuente de la vida eterna y de toda bendición
Ensalzar tu gracia tierna debe cada corazón
Tu piedad inagotable abundante en perdonar
Único Ser adorable, gloria a Ti debemos dar

VERSO 2
De los cánticos celestes te quisiéramos cantar
Entonados por las huestes que lograste rescatar
Almas que a buscar viniste porque les tuviste amor
De ellas te compadeciste con tiernísimo favor

VERSO 3
Toma nuestros corazones, llénalos de tu verdad
De Tu Espíritu, los dones y de toda santidad
Guíanos en obediencia, humildad y puro amor
Nos ampare tu Presencia, oh bendito Salvador', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Mix Himnos Grata Certeza')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Mix Himnos Grata Certeza','','hymn','','','','Instrumentistas','','D','VERSO 1
Grata certeza, soy de Jesús,
Hecho heredero de eterna salud
Su sangre pudo mi alma librar
De pena eterna y darme la paz

CORO
Esta es mi historia y es mi canción,
¡Gloria a Jesús por su salvación!
Aún para mí fue su redención,
¡Bendita historia, bella canción!

VERSO 2
Siempre sumiso a su voluntad,
Glorias celestes empiezo a gustar
Cuanto más cerca sigo al Señor,
Más goza mi alma su amplio perdón

VERSO 3
Siempre confiando encuentro en Jesús paz,
Alegría, descanso y salud
Del cielo mi alma llega a gozar
Mientras a Cristo logra mirarEQUIPO DE ALABANZA “IGLESIA BÍBLICA GRACIA INAGOTABLE”
FUENTE DE LA VIDA ETERNA

VERSO 1
Fuente de la vida eterna y de toda bendición
Ensalzar tu gracia tierna debe cada corazón
Tu piedad inagotable abundante en perdonar
Único Ser adorable, gloria a Ti debemos dar

VERSO 2
De los cánticos celestes te quisiéramos cantar
Entonados por las huestes que lograste rescatar
Almas que a buscar viniste porque les tuviste amor
De ellas te compadeciste con tiernísimo favor

VERSO 3
Toma nuestros corazones, llénalos de tu verdad
De Tu Espíritu, los dones y de toda santidad
Guíanos en obediencia, humildad y puro amor
Nos ampare tu Presencia, oh bendito Salvador',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Mix Himnos Grata Certeza')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1NEn97lD_Xq5PJtUekXrnM7aqrKePbKmm/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Himnos Grata Certeza')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1NEn97lD_Xq5PJtUekXrnM7aqrKePbKmm/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1L0dYcTeZWDdJzzHeXS6VU-akVDSOHYD2/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Himnos Grata Certeza')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1L0dYcTeZWDdJzzHeXS6VU-akVDSOHYD2/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/14gcAa5NgrkTYEplalXSgymeLORi7HWRk/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Himnos Grata Certeza')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/14gcAa5NgrkTYEplalXSgymeLORi7HWRk/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/19buxKSSWk79sGpN5LRCOICWsed22jdiq/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Himnos Grata Certeza')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/19buxKSSWk79sGpN5LRCOICWsed22jdiq/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1DuF-Hntn18CAZ0VDL7z0vbF-CgqcEKSA/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Himnos Grata Certeza')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1DuF-Hntn18CAZ0VDL7z0vbF-CgqcEKSA/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
El Señor es mi luz y mi salvación
¿De quién temeré?
Él es la fortaleza de mi vida
Roca de salvación

PRE-CORO
Alumbró su justicia sobre mí
Sobre roca puso mis pies
Mi cabeza levantó, mis enemigos ahuyentó
Alabanzas a su Nombre cantaré

CORO
Aunque ejército acampe contra mí
No temerá mi corazón, estarás ahí
Aunque guerras se levanten, aunque todos me rodearen
Confiaré en Ti; sí, confiaré en Ti
Estaré confiado en Ti

VERSO 2
Escucha Señor la voz de mi clamor
En Ti confiaré,
Tu rostro buscaré
Mi ayuda has sido, Dios de mi salvación

PRE-CORO
Alumbró su justicia sobre mí
Sobre roca puso mis pies
Mi cabeza levantó, mis enemigos ahuyentó
Alabanzas a su Nombre cantaré
CODA
Estaré confiado en Ti
Estaré confiado
En Ti', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Jesús es mi salvación')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Jesús es mi salvación','','hymn','','','','Instrumentistas','','','VERSO 1
El Señor es mi luz y mi salvación
¿De quién temeré?
Él es la fortaleza de mi vida
Roca de salvación

PRE-CORO
Alumbró su justicia sobre mí
Sobre roca puso mis pies
Mi cabeza levantó, mis enemigos ahuyentó
Alabanzas a su Nombre cantaré

CORO
Aunque ejército acampe contra mí
No temerá mi corazón, estarás ahí
Aunque guerras se levanten, aunque todos me rodearen
Confiaré en Ti; sí, confiaré en Ti
Estaré confiado en Ti

VERSO 2
Escucha Señor la voz de mi clamor
En Ti confiaré,
Tu rostro buscaré
Mi ayuda has sido, Dios de mi salvación

PRE-CORO
Alumbró su justicia sobre mí
Sobre roca puso mis pies
Mi cabeza levantó, mis enemigos ahuyentó
Alabanzas a su Nombre cantaré
CODA
Estaré confiado en Ti
Estaré confiado
En Ti',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Jesús es mi salvación')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/13sltpKYVqleeH-qBumro7TviVlERmGDW/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Jesús es mi salvación')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/13sltpKYVqleeH-qBumro7TviVlERmGDW/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1p7OWIVh7SWWJiTNV4BBJnQZCU3wCn4gl/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Jesús es mi salvación')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1p7OWIVh7SWWJiTNV4BBJnQZCU3wCn4gl/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1aqIZosqelkF0LYGyaekSI4jV1b1yjAPI/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Jesús es mi salvación')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1aqIZosqelkF0LYGyaekSI4jV1b1yjAPI/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1 (SOLISTA)
No me alcanzará la vida
Para agradecerte Señor
Por darme la vida nuevamente mi Dios
No me alcanzará la vida

VERSO 2
No me alcanzará la vida
Para ensalzar tu poder
En tinieblas y angustia yo andaba
Fui rescatado por Él
No me alcanzará la vida

CORO
// Me faltarán los días,
Me faltarán los años
Me faltará la vida para agradecer //
Todos los días Señor

VERSO 3
No me alcanzará la vida
Para agradecer tu perdón
Por tus promesas eternas
Por tu infinito amor
No me alcanzará la vida

VERSO 4
No me alcanzará la vida
Para expresarte mi amor
Con alabanzas y gloria por siempre
No dejaré de cantar
No me alcanzará la vida', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('No me alcanzará la vida')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'No me alcanzará la vida','','hymn','','','','Instrumentistas','','','VERSO 1 (SOLISTA)
No me alcanzará la vida
Para agradecerte Señor
Por darme la vida nuevamente mi Dios
No me alcanzará la vida

VERSO 2
No me alcanzará la vida
Para ensalzar tu poder
En tinieblas y angustia yo andaba
Fui rescatado por Él
No me alcanzará la vida

CORO
// Me faltarán los días,
Me faltarán los años
Me faltará la vida para agradecer //
Todos los días Señor

VERSO 3
No me alcanzará la vida
Para agradecer tu perdón
Por tus promesas eternas
Por tu infinito amor
No me alcanzará la vida

VERSO 4
No me alcanzará la vida
Para expresarte mi amor
Con alabanzas y gloria por siempre
No dejaré de cantar
No me alcanzará la vida',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('No me alcanzará la vida')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1-iTDH6Zqw_jVR2wfcW70XB-YjO15htJM/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('No me alcanzará la vida')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1-iTDH6Zqw_jVR2wfcW70XB-YjO15htJM/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1C_GArJ2Fj9_EIz-2Ecmq8a06BAJeh0qm/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('No me alcanzará la vida')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1C_GArJ2Fj9_EIz-2Ecmq8a06BAJeh0qm/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1w-hI4ZEQ6_2XqwObIQE6MGRG895iNaRJ/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('No me alcanzará la vida')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1w-hI4ZEQ6_2XqwObIQE6MGRG895iNaRJ/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Hoy te siento Señor muy dentro de mi vida
Y no puedo dejar de sentirte otra vez
Mientras tenga yo vida
Porque grande es, es el poder
Que rebosa en mi corazón
Y con él me haces ver que no vuelva a caer
Tú me cuidas Señor

CORO
Grande precio pagaste en esa Cruz
Por mí un día
Con tu Sangre lavaste
Con tus llagas curaste mis heridas
Cómo he de pensar en quererte soltar
Si Tú me guías
Porque eres mi razón de vivir
Es por eso que te quiero decir
Mora en mi vida

VERSO 2
Reconozco Señor que tu Amor garantiza
Paz y seguridad que no podía hallar
Pues no te conocía
Y a mi encuentro llegaste Tú
Me cubriste en tu Manto de Amor
Me compraste Señor con la Sangre que hoy
Lavas mi corazón', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Mora en mi vida')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Mora en mi vida','','hymn','','','','Instrumentistas','','','VERSO 1
Hoy te siento Señor muy dentro de mi vida
Y no puedo dejar de sentirte otra vez
Mientras tenga yo vida
Porque grande es, es el poder
Que rebosa en mi corazón
Y con él me haces ver que no vuelva a caer
Tú me cuidas Señor

CORO
Grande precio pagaste en esa Cruz
Por mí un día
Con tu Sangre lavaste
Con tus llagas curaste mis heridas
Cómo he de pensar en quererte soltar
Si Tú me guías
Porque eres mi razón de vivir
Es por eso que te quiero decir
Mora en mi vida

VERSO 2
Reconozco Señor que tu Amor garantiza
Paz y seguridad que no podía hallar
Pues no te conocía
Y a mi encuentro llegaste Tú
Me cubriste en tu Manto de Amor
Me compraste Señor con la Sangre que hoy
Lavas mi corazón',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Mora en mi vida')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1Va4_8029mxmOznMjffwZ53zwvv1hYnUV/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mora en mi vida')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1Va4_8029mxmOznMjffwZ53zwvv1hYnUV/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1pfhbqmWQhTVmTGHIkZlVEgrbGcDQ6oF9/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mora en mi vida')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1pfhbqmWQhTVmTGHIkZlVEgrbGcDQ6oF9/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1E4HC8fx6V6FCfO1GSnWHXmvLWAvvoQuz/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mora en mi vida')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1E4HC8fx6V6FCfO1GSnWHXmvLWAvvoQuz/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN 'G'<>'' THEN 'G' ELSE musical_key END, lyrics='VERSO 1
Hoy he venido a tus plantas
Más no a pedirte nada, Señor
Mi corazón está latiendo
Muy fuertemente y es por Ti
Todo mi ser se estremece
Al comprender tu gran amor
De qué modo podré pagar
Si cada vez te debo más

CORO
Tú te mereces toda gloria
Te mereces alabanzas
Cada día, oh Señor Sí, mi Señor
Yo con fervor he de alabarte
Con pasión he de servirte
Mientras tenga vida en mí
Soy tan feliz, soy tan feliz

VERSO 2
Eres la razón de mi alegría
Mi pleno gozo lo tengo en Ti
Recibe en tu trono esta alabanza
Como una ofrenda de gratitud
No tengo, Señor, qué ofrecerte
Todo es tuyo, mi vida también
De qué modo podré pagar
Si cada vez te debo más

PUENTE
Recibe mi canto, Señor
Esta ofrenda de amor y devoción

FINAL
// Soy tan feliz //', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Te mereces toda gloria')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Te mereces toda gloria','','hymn','','','','Instrumentistas','','G','VERSO 1
Hoy he venido a tus plantas
Más no a pedirte nada, Señor
Mi corazón está latiendo
Muy fuertemente y es por Ti
Todo mi ser se estremece
Al comprender tu gran amor
De qué modo podré pagar
Si cada vez te debo más

CORO
Tú te mereces toda gloria
Te mereces alabanzas
Cada día, oh Señor Sí, mi Señor
Yo con fervor he de alabarte
Con pasión he de servirte
Mientras tenga vida en mí
Soy tan feliz, soy tan feliz

VERSO 2
Eres la razón de mi alegría
Mi pleno gozo lo tengo en Ti
Recibe en tu trono esta alabanza
Como una ofrenda de gratitud
No tengo, Señor, qué ofrecerte
Todo es tuyo, mi vida también
De qué modo podré pagar
Si cada vez te debo más

PUENTE
Recibe mi canto, Señor
Esta ofrenda de amor y devoción

FINAL
// Soy tan feliz //',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Te mereces toda gloria')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1PQD6g-HeYI2U-VI9xxv_cSfSNPrvPg7d/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Te mereces toda gloria')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1PQD6g-HeYI2U-VI9xxv_cSfSNPrvPg7d/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1cwFLoJXkCl9T-9QrIfoDNFFpGYo8Mviq/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Te mereces toda gloria')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1cwFLoJXkCl9T-9QrIfoDNFFpGYo8Mviq/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1JDmH73oLRYYpZr4CQ2SebkfqqCyPP2ad/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Te mereces toda gloria')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1JDmH73oLRYYpZr4CQ2SebkfqqCyPP2ad/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1Pv_qvmpMxG7YifA8Ush1Th9JDm_0I0KI/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Te mereces toda gloria')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1Pv_qvmpMxG7YifA8Ush1Th9JDm_0I0KI/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN 'C'<>'' THEN 'C' ELSE musical_key END, lyrics='VERSO 1
Cambiaste mi existencia con tu amor
Le diste esperanza a mi ser
Sólo puedo agradecer, Señor
Pues fuiste Tú quien me escogió
PUENTE (SOLISTA)
Tu mirada me conquistó
Tu manto de amor me cubrió
Tu sangre preciosa mi vida cambió
Y no puedo vivir sin tu amor

CORO
Porque tu amor es más fuerte
Mis manos alzaré
Reconociendo que eres el Rey
Nada se compara a lo inmenso de tu amor
Cordero Santo, fiel y verdadero
FINAL CORO
En la oscuridad brilla tu verdad

VERSO 2
Grande es tu amor
Venciste la muerte por mí
No puedo hacer que rendirme a Ti
Digno eres de adoración

ESTRIBILLO
// Dios no hay nadie como Tú
Junto a mí estás //
Dios no hay nadie como Tú
Junto a mí estarás', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Grande es tu amor')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Grande es tu amor','','hymn','','','','Instrumentistas','','C','VERSO 1
Cambiaste mi existencia con tu amor
Le diste esperanza a mi ser
Sólo puedo agradecer, Señor
Pues fuiste Tú quien me escogió
PUENTE (SOLISTA)
Tu mirada me conquistó
Tu manto de amor me cubrió
Tu sangre preciosa mi vida cambió
Y no puedo vivir sin tu amor

CORO
Porque tu amor es más fuerte
Mis manos alzaré
Reconociendo que eres el Rey
Nada se compara a lo inmenso de tu amor
Cordero Santo, fiel y verdadero
FINAL CORO
En la oscuridad brilla tu verdad

VERSO 2
Grande es tu amor
Venciste la muerte por mí
No puedo hacer que rendirme a Ti
Digno eres de adoración

ESTRIBILLO
// Dios no hay nadie como Tú
Junto a mí estás //
Dios no hay nadie como Tú
Junto a mí estarás',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Grande es tu amor')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1IghP3M1aPabyVM5J34XkxmBBjoB7tCRJ/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Grande es tu amor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1IghP3M1aPabyVM5J34XkxmBBjoB7tCRJ/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes (CA)','public','https://drive.google.com/file/d/1gIRqsEoF5komnUOfe74LNfttzVLa84ly/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Grande es tu amor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1gIRqsEoF5komnUOfe74LNfttzVLa84ly/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes (CI)','public','https://drive.google.com/file/d/1U1lv0S-uBj3xi9i0uWmaO02dHO2OsJ6V/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Grande es tu amor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1U1lv0S-uBj3xi9i0uWmaO02dHO2OsJ6V/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1iFdrWB4sJ7611ON_Lc9Nu-Yt3rOQunaf/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Grande es tu amor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1iFdrWB4sJ7611ON_Lc9Nu-Yt3rOQunaf/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1_KFuD49L6adBWOTTBBYZAxvCVwqzt5qO/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Grande es tu amor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1_KFuD49L6adBWOTTBBYZAxvCVwqzt5qO/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1zmFa2GIxVIYc_y5wY0xwcJX8hjHMH-pv/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Grande es tu amor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1zmFa2GIxVIYc_y5wY0xwcJX8hjHMH-pv/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Vagando en soledad, vagando en ansiedad
Apareció en mi vida una esperanza de salvación, de salvación
Mi corazón llenó, mi vida transformó
Y ahora mi alma anhela sólo alabarte, mi Salvador y mi Señor

CORO
Eres mi gran amigo y mi fiel compañero
En el momento triste me has dado el consuelo
Cómo podré pagar, cómo podré pagar,
Señor, tu gran amor; Jesús mi Salvador

VERSO 2
Ahora que he encontrado el gran amor de Dios
No quiero ya dejarte ni apartarme de Ti Señor, de Ti Señor
Has sido mi socorro, mi Roca eres Tú
Eres mi fortaleza, mi gran refugio, mi gozo y luz, mi gozo y luz', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Vagando en soledad')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Vagando en soledad','','hymn','','','','Instrumentistas','','','VERSO 1
Vagando en soledad, vagando en ansiedad
Apareció en mi vida una esperanza de salvación, de salvación
Mi corazón llenó, mi vida transformó
Y ahora mi alma anhela sólo alabarte, mi Salvador y mi Señor

CORO
Eres mi gran amigo y mi fiel compañero
En el momento triste me has dado el consuelo
Cómo podré pagar, cómo podré pagar,
Señor, tu gran amor; Jesús mi Salvador

VERSO 2
Ahora que he encontrado el gran amor de Dios
No quiero ya dejarte ni apartarme de Ti Señor, de Ti Señor
Has sido mi socorro, mi Roca eres Tú
Eres mi fortaleza, mi gran refugio, mi gozo y luz, mi gozo y luz',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Vagando en soledad')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1DmGxq4bdQzPL7viZt5jG2v828ZkhGaHh/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Vagando en soledad')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1DmGxq4bdQzPL7viZt5jG2v828ZkhGaHh/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1zh8IVoWbVpwtA2X0pfdFwmL53BqR7_3b/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Vagando en soledad')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1zh8IVoWbVpwtA2X0pfdFwmL53BqR7_3b/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1aPnSaRxJ_GLuQqIui5DziunHzOXUM62V/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Vagando en soledad')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1aPnSaRxJ_GLuQqIui5DziunHzOXUM62V/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN 'G'<>'' THEN 'G' ELSE musical_key END, lyrics='VERSO 1
¿Qué amor mis pecados decide olvidar?
Lanzados al mar no los quiere contar
Él siendo omnisciente olvida mi error
Mis faltas son muchas, su gracia es mayor

CORO
¡Gloria a Dios! Su gracia es mayor
Sus misericordias hoy nuevas son
Mis faltas son muchas, su gracia es mayor

VERSO 2
Paciente me aguarda en mi desviar
Un Padre que tierno me llama al hogar
Recibe al débil y vil pecador
Mis faltas son muchas, su gracia es mayor

VERSO 3
Qué grandes riquezas Él nos otorgó
Su sangre fue el pago, su vida entregó
Pagó esa deuda y la canceló
Mis faltas son muchas, su gracia es mayor', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Su gracia es mayor')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Su gracia es mayor','','hymn','','','','Instrumentistas','','G','VERSO 1
¿Qué amor mis pecados decide olvidar?
Lanzados al mar no los quiere contar
Él siendo omnisciente olvida mi error
Mis faltas son muchas, su gracia es mayor

CORO
¡Gloria a Dios! Su gracia es mayor
Sus misericordias hoy nuevas son
Mis faltas son muchas, su gracia es mayor

VERSO 2
Paciente me aguarda en mi desviar
Un Padre que tierno me llama al hogar
Recibe al débil y vil pecador
Mis faltas son muchas, su gracia es mayor

VERSO 3
Qué grandes riquezas Él nos otorgó
Su sangre fue el pago, su vida entregó
Pagó esa deuda y la canceló
Mis faltas son muchas, su gracia es mayor',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Su gracia es mayor')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1NngJF0yyGgnnfFS6_SIorXo99Mu5NPy9/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Su gracia es mayor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1NngJF0yyGgnnfFS6_SIorXo99Mu5NPy9/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1aSOFaW9eSt4hrW8BM5CrEIXdViyOz25k/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Su gracia es mayor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1aSOFaW9eSt4hrW8BM5CrEIXdViyOz25k/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1djCYi60Yypzgrye_-5cAVWLar7WShFyW/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Su gracia es mayor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1djCYi60Yypzgrye_-5cAVWLar7WShFyW/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Mand 2ª voz','private','https://drive.google.com/file/d/1xA6rrOP27-XQsdB-kwytH8l7tm_hedLR/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Su gracia es mayor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1xA6rrOP27-XQsdB-kwytH8l7tm_hedLR/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Mand 1ª grave','private','https://drive.google.com/file/d/1UkMnAWOirurIHYZUxTE7-NPeCU0fI9n4/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Su gracia es mayor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1UkMnAWOirurIHYZUxTE7-NPeCU0fI9n4/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Mand 1ª aguda','private','https://drive.google.com/file/d/1SEy5Dm0dhenqRb38VotnLIAAmajZJyvK/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Su gracia es mayor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1SEy5Dm0dhenqRb38VotnLIAAmajZJyvK/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1_GizKxON19GRLlauFEtPzFr6z-wmkTUH/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Su gracia es mayor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1_GizKxON19GRLlauFEtPzFr6z-wmkTUH/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Tú eres la razón de mi vida
Tú eres la razón de mi existir
Sin tu amor enfrentar la vida no podría
Sólo tú me das valor para luchar

CORO
Yo no puedo vivir sin Ti, Señor
Sin tu amor no puedo caminar
Eres la fuerza que me das para luchar
// Cuando he caído tú me levantas
Si en soledad me encuentro eres mi Amigo fiel
Cada mañana puedo ver tu luz en mí //

VERSO 2
Tú eres la luz en las tinieblas
De tu verdad sólo mis labios hablarán
Protégeme bajos tus alas, Padre Santo
Líbrame del engaño y la maldad', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('La razón de mi vida')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'La razón de mi vida','','hymn','','','','Instrumentistas','','','VERSO 1
Tú eres la razón de mi vida
Tú eres la razón de mi existir
Sin tu amor enfrentar la vida no podría
Sólo tú me das valor para luchar

CORO
Yo no puedo vivir sin Ti, Señor
Sin tu amor no puedo caminar
Eres la fuerza que me das para luchar
// Cuando he caído tú me levantas
Si en soledad me encuentro eres mi Amigo fiel
Cada mañana puedo ver tu luz en mí //

VERSO 2
Tú eres la luz en las tinieblas
De tu verdad sólo mis labios hablarán
Protégeme bajos tus alas, Padre Santo
Líbrame del engaño y la maldad',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('La razón de mi vida')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1JYCkyeQDUS6zmeoRymWx4jMB59UfxNW_/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('La razón de mi vida')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1JYCkyeQDUS6zmeoRymWx4jMB59UfxNW_/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1DQdlgq9YaSiOJsutBmImmZpKUsEqiFyn/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('La razón de mi vida')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1DQdlgq9YaSiOJsutBmImmZpKUsEqiFyn/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/11ZH6f-w9GQVzw5G0gPVcUYQ0DeehW6F1/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('La razón de mi vida')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/11ZH6f-w9GQVzw5G0gPVcUYQ0DeehW6F1/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO
Aunque la higuera no florezca
Aunque el sol no amanezca
Aunque el color del firmamento sea gris
Mi corazón no temerá

PUENTE
Descansaré en tu Presencia
Me abrazaré a tus promesas
Serás mi luz, mi fortaleza
Mi corazón no temerá

CORO 1
Bueno es el Señor
Conmigo va, conmigo va
Fiel es nuestro Rey
Poderoso es Él, poderoso es Él

CORO 2
Bueno es el Señor
Conmigo va, conmigo va
Gran fidelidad; si Él lo prometió
Él lo cumplirá

ESTRIBILLO
//// Y en el hueco de su mano habitaré
Nadie es como Él, nadie es como Él ////', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Conmigo va')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Conmigo va','','hymn','','','','Instrumentistas','','','VERSO
Aunque la higuera no florezca
Aunque el sol no amanezca
Aunque el color del firmamento sea gris
Mi corazón no temerá

PUENTE
Descansaré en tu Presencia
Me abrazaré a tus promesas
Serás mi luz, mi fortaleza
Mi corazón no temerá

CORO 1
Bueno es el Señor
Conmigo va, conmigo va
Fiel es nuestro Rey
Poderoso es Él, poderoso es Él

CORO 2
Bueno es el Señor
Conmigo va, conmigo va
Gran fidelidad; si Él lo prometió
Él lo cumplirá

ESTRIBILLO
//// Y en el hueco de su mano habitaré
Nadie es como Él, nadie es como Él ////',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Conmigo va')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1shye4gcmj6JIkz688SXH81wdEmNSVxki/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Conmigo va')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1shye4gcmj6JIkz688SXH81wdEmNSVxki/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1hJKyUoDJBkGmOqbDUWFgAq1A1Gk2D9Ul/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Conmigo va')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1hJKyUoDJBkGmOqbDUWFgAq1A1Gk2D9Ul/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/10hiqa7bO8Ai7Bv51YAcsiDiAbV6nGf3x/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Conmigo va')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/10hiqa7bO8Ai7Bv51YAcsiDiAbV6nGf3x/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN 'C'<>'' THEN 'C' ELSE musical_key END, lyrics='VERSO 1
Con cruel dolor, marchaba allí
Mi Salvador, Señor y Rey
Sus pies cansados doblábanse
Por esa Cruz, pesada Cruz

CORO
// Oh mi Señor, tanto sufrir
Tanto dolor, por redimir
Mi corazón, todo mi ser
Y perdonar mi grave error //
Mi Salvador

VERSO 2
Testigo fue de su sufrir
El Monte Gólgota do fuiste Tú
Para morir y soportar
Todo el desprecio del mundo infiel

VERSO 3
Oh, Cristo amado, por eso ahora
Todo mi anhelo es servirte a Ti
Para un día, verte al fin
Tal como eres, sublime Dios', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Con cruel dolor')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Con cruel dolor','','hymn','','','','Instrumentistas','','C','VERSO 1
Con cruel dolor, marchaba allí
Mi Salvador, Señor y Rey
Sus pies cansados doblábanse
Por esa Cruz, pesada Cruz

CORO
// Oh mi Señor, tanto sufrir
Tanto dolor, por redimir
Mi corazón, todo mi ser
Y perdonar mi grave error //
Mi Salvador

VERSO 2
Testigo fue de su sufrir
El Monte Gólgota do fuiste Tú
Para morir y soportar
Todo el desprecio del mundo infiel

VERSO 3
Oh, Cristo amado, por eso ahora
Todo mi anhelo es servirte a Ti
Para un día, verte al fin
Tal como eres, sublime Dios',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Con cruel dolor')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1wyPsW30BTp2WnfoVynQp-G5HrV9DYR3F/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Con cruel dolor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1wyPsW30BTp2WnfoVynQp-G5HrV9DYR3F/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1H3YyDAdc68u9UX26EJZ_js15R6hOcFyO/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Con cruel dolor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1H3YyDAdc68u9UX26EJZ_js15R6hOcFyO/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1R7eMc3jO0xk0R6dEmc1pCdJOmBkDBTaY/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Con cruel dolor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1R7eMc3jO0xk0R6dEmc1pCdJOmBkDBTaY/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Mand 2ª','private','https://drive.google.com/file/d/1yweQYzm7GyM7esE6U1iPsBlJN6u51oYN/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Con cruel dolor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1yweQYzm7GyM7esE6U1iPsBlJN6u51oYN/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Mand 1ª grave','private','https://drive.google.com/file/d/1941ODjQhgJ6cOmEffnrOGeJgTy4fdb_q/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Con cruel dolor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1941ODjQhgJ6cOmEffnrOGeJgTy4fdb_q/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Mand 1ª aguda','private','https://drive.google.com/file/d/1JRVVk4pMhe2zVc0V3v4lvE3Jm9Sz6GQV/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Con cruel dolor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1JRVVk4pMhe2zVc0V3v4lvE3Jm9Sz6GQV/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1jbwjnun978pIomloQtKi7CEdeHYVp1rK/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Con cruel dolor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1jbwjnun978pIomloQtKi7CEdeHYVp1rK/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1kylTkXEL97EH79K2TbVNjz43UPqxr_ry/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Con cruel dolor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1kylTkXEL97EH79K2TbVNjz43UPqxr_ry/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='hymn', instrumentation='Instrumentistas', musical_key=CASE WHEN 'C'<>'' THEN 'C' ELSE musical_key END, lyrics='VERSO 1
A Ti, oh Dios, yo canto
A Ti, Señor, yo alabo
En Ti he puesto mi confianza
A Ti doy la honra y loor

VERSO 2
Señor, en Ti espero
Señor, yo a Ti te quiero
Señor, mi único refugio
Bajo tu mano mi alma está

CORO
Señor, mi único amigo
Señor, Tú eres mi existir
Sin Ti mi vida sería vana
Señor, mi único Salvador

VERSO 3
Señor, tu amor es grande
Prefiero morir antes que negar tu amor
Señor, mi fuente de agua viva
Que sacia mi sed de amor

VERSO 4
Señor, Tú eres mi fuerza
Mi tesoro escondido en mi corazón
Por siempre mi único amigo
Tú eres todo para mi vida, Señor', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('A Ti, oh Dios')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'A Ti, oh Dios','','hymn','','','','Instrumentistas','','C','VERSO 1
A Ti, oh Dios, yo canto
A Ti, Señor, yo alabo
En Ti he puesto mi confianza
A Ti doy la honra y loor

VERSO 2
Señor, en Ti espero
Señor, yo a Ti te quiero
Señor, mi único refugio
Bajo tu mano mi alma está

CORO
Señor, mi único amigo
Señor, Tú eres mi existir
Sin Ti mi vida sería vana
Señor, mi único Salvador

VERSO 3
Señor, tu amor es grande
Prefiero morir antes que negar tu amor
Señor, mi fuente de agua viva
Que sacia mi sed de amor

VERSO 4
Señor, Tú eres mi fuerza
Mi tesoro escondido en mi corazón
Por siempre mi único amigo
Tú eres todo para mi vida, Señor',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('A Ti, oh Dios')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1yifp60YU38gWwHdchtIwCgY2RcSOj8Ai/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('A Ti, oh Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1yifp60YU38gWwHdchtIwCgY2RcSOj8Ai/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1wD25iUBwCW5uxwzXsb4F-mbZR03wnbFr/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('A Ti, oh Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1wD25iUBwCW5uxwzXsb4F-mbZR03wnbFr/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de mandolinas','public','https://drive.google.com/file/d/1qD61SogrkHcc-gEPVD8R9m-7vA1ob5-g/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('A Ti, oh Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1qD61SogrkHcc-gEPVD8R9m-7vA1ob5-g/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/12FBrJ90Q4pNyoRk_zevRNeVVoRbrl9qD/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('A Ti, oh Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/12FBrJ90Q4pNyoRk_zevRNeVVoRbrl9qD/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN 'A'<>'' THEN 'A' ELSE musical_key END, lyrics='VERSO 1
Tú estás en tu trono, alto y sublime, serafines cantan
Santo, Santo, Santo Dios
Al oír sus voces tiemblan los cimientos
Santo, Santo, Santo Dios

PRE-CORO
Ay de mí, muerto estoy
Pecador ante tal santidad

CORO 1
Más tu gracia me cubrió, perdonó mi transgresión
De justicia me vistió, como hijo me abrazó
Ya no hay más condenación
Jesucristo me salvó

VERSO 2
Tu rostro como un sol brillante, ojos como fuego
Santo, Santo, Santo Dios
Voz como un estruendo, poderosa espada
Santo, Santo, Santo Dios

CORO 2
Cuando en la Cruz murió mis pecados Él cargó
Él su Sangre derramó y su obra consumó
Ya no hay más condenación
Jesucristo me salvó', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('La Visión')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'La Visión','','worship','','','','Músicos','','A','VERSO 1
Tú estás en tu trono, alto y sublime, serafines cantan
Santo, Santo, Santo Dios
Al oír sus voces tiemblan los cimientos
Santo, Santo, Santo Dios

PRE-CORO
Ay de mí, muerto estoy
Pecador ante tal santidad

CORO 1
Más tu gracia me cubrió, perdonó mi transgresión
De justicia me vistió, como hijo me abrazó
Ya no hay más condenación
Jesucristo me salvó

VERSO 2
Tu rostro como un sol brillante, ojos como fuego
Santo, Santo, Santo Dios
Voz como un estruendo, poderosa espada
Santo, Santo, Santo Dios

CORO 2
Cuando en la Cruz murió mis pecados Él cargó
Él su Sangre derramó y su obra consumó
Ya no hay más condenación
Jesucristo me salvó',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('La Visión')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1fg6D5Dc9ElPVRL43kTAE4wP84x28RK-T/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('La Visión')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1fg6D5Dc9ElPVRL43kTAE4wP84x28RK-T/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1_Sq1RPyhEpT5qRg4sbMdOu254Ypz4IPu/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('La Visión')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1_Sq1RPyhEpT5qRg4sbMdOu254Ypz4IPu/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1qdWg6NhhJi-LULYnTwX0kqr-KmIDDWzQ/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('La Visión')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1qdWg6NhhJi-LULYnTwX0kqr-KmIDDWzQ/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/13apAOHpNvNRI7Eg1XtDuIy8loxN456HL/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('La Visión')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/13apAOHpNvNRI7Eg1XtDuIy8loxN456HL/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Gracias por la Cruz, Dios
Por el precio, Tú pagar
Mi pecado y dolor, tu amor quitó
Dando gracia eternal

VERSO 2
Gracias por tu amor, Dios
Por las manos que herí
Pues tu sangre me limpió y siento al fin
Tu perdón y salvación

CORO
Digno eres Señor, en tu Trono estás
Coronado con poder, reinas con majestad
Cristo, Hijo de Dios, exaltado Rey
Moriste en la Cruz en mi lugar

PUENTE
Digno eres Señor
Digno eres Señor', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Digno eres Señor')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Digno eres Señor','','worship','','','','Músicos','','','VERSO 1
Gracias por la Cruz, Dios
Por el precio, Tú pagar
Mi pecado y dolor, tu amor quitó
Dando gracia eternal

VERSO 2
Gracias por tu amor, Dios
Por las manos que herí
Pues tu sangre me limpió y siento al fin
Tu perdón y salvación

CORO
Digno eres Señor, en tu Trono estás
Coronado con poder, reinas con majestad
Cristo, Hijo de Dios, exaltado Rey
Moriste en la Cruz en mi lugar

PUENTE
Digno eres Señor
Digno eres Señor',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Digno eres Señor')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1ncrhVtNblC05faNA-VxPulg6r6C2uE4j/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Digno eres Señor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1ncrhVtNblC05faNA-VxPulg6r6C2uE4j/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1y6M1f0rBX0Zq8_d6IXfAF6qS1dd8vX2o/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Digno eres Señor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1y6M1f0rBX0Zq8_d6IXfAF6qS1dd8vX2o/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN 'D'<>'' THEN 'D' ELSE musical_key END, lyrics='VERSO 1
Ante el trono celestial Él intercede hoy por mí
Gran Sacerdote es Jesús, quien por siempre vivirá
Y en sus manos por su amor mi nombre ya grabado está
Y mientras en su trono esté
Nadie de Él me apartará, nadie de Él me apartará

VERSO 2
Cuando he caído en tentación y al sentir condenación
Al ver al cielo encontraré al Inocente quien murió
Y por su muerte el Salvador ya mi pecado perdonó
Pues Dios, el Justo, aceptó
Su sacrificio hecho por mí, su sacrificio hecho por mí

CORO
Aleluya, Aleluya
Digno es el Hijo de Dios

VERSO 3
He aquí el Cordero Redentor quién al morir resucitó
El inmutable gran Yo Soy, el Rey de gloria y majestad
Unido a Él no moriré, pues con su Sangre me compró
Mi vida escondida está
En Cristo Dios, mi Salvador; en Cristo Dios, mi Salvador;
En Cristo Dios, mi Salvador
CODA
Ante el trono celestial Él intercede hoy por mí
Gran Sacerdote es Jesús,
/// quien por siempre vivirá ///', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Ante el trono celestial')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Ante el trono celestial','','worship','','','','Músicos','','D','VERSO 1
Ante el trono celestial Él intercede hoy por mí
Gran Sacerdote es Jesús, quien por siempre vivirá
Y en sus manos por su amor mi nombre ya grabado está
Y mientras en su trono esté
Nadie de Él me apartará, nadie de Él me apartará

VERSO 2
Cuando he caído en tentación y al sentir condenación
Al ver al cielo encontraré al Inocente quien murió
Y por su muerte el Salvador ya mi pecado perdonó
Pues Dios, el Justo, aceptó
Su sacrificio hecho por mí, su sacrificio hecho por mí

CORO
Aleluya, Aleluya
Digno es el Hijo de Dios

VERSO 3
He aquí el Cordero Redentor quién al morir resucitó
El inmutable gran Yo Soy, el Rey de gloria y majestad
Unido a Él no moriré, pues con su Sangre me compró
Mi vida escondida está
En Cristo Dios, mi Salvador; en Cristo Dios, mi Salvador;
En Cristo Dios, mi Salvador
CODA
Ante el trono celestial Él intercede hoy por mí
Gran Sacerdote es Jesús,
/// quien por siempre vivirá ///',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Ante el trono celestial')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1aiJaiC7eZZbasCTKJpSVNQI26Aroe2A5/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Ante el trono celestial')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1aiJaiC7eZZbasCTKJpSVNQI26Aroe2A5/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1sOxN1Ss8sZezwZ56DvV_4hm98kiQxjLP/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Ante el trono celestial')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1sOxN1Ss8sZezwZ56DvV_4hm98kiQxjLP/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/18NY6LqQ5QS8yRQ7NcW0Tie3FnOxleBUp/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Ante el trono celestial')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/18NY6LqQ5QS8yRQ7NcW0Tie3FnOxleBUp/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1TdU6y-118iu7U7heeaFsNByXqDE0aMcx/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Ante el trono celestial')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1TdU6y-118iu7U7heeaFsNByXqDE0aMcx/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN 'B♭'<>'' THEN 'B♭' ELSE musical_key END, lyrics='VERSO 1
Dios el más grande y digno de alabar
Yo vengo a tu Presencia a adorar
Yo doblo mis rodillas ante Ti

VERSO 2
Dios el más grande y digno de alabar,
Me ayuda al enemigo derrotar,
El gozo de mi vida eres Tú

CORO
Señor, yo quiero levantar mi voz
Quiero agradecerte por tu obra en mi vida
Señor confío en tu grande amor
Solo Tú eres Dios eterno
Solo Tú transformas mi ser', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Dios, el más grande')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Dios, el más grande','','worship','','','','Músicos','','B♭','VERSO 1
Dios el más grande y digno de alabar
Yo vengo a tu Presencia a adorar
Yo doblo mis rodillas ante Ti

VERSO 2
Dios el más grande y digno de alabar,
Me ayuda al enemigo derrotar,
El gozo de mi vida eres Tú

CORO
Señor, yo quiero levantar mi voz
Quiero agradecerte por tu obra en mi vida
Señor confío en tu grande amor
Solo Tú eres Dios eterno
Solo Tú transformas mi ser',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Dios, el más grande')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1xylp_Sg0Cv_CYFzMnDKrjTtPbmrwipJF/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Dios, el más grande')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1xylp_Sg0Cv_CYFzMnDKrjTtPbmrwipJF/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1SdlEvZmT28szv3B_1q73QKCENIfmf6Xe/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Dios, el más grande')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1SdlEvZmT28szv3B_1q73QKCENIfmf6Xe/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/17luEPyigXSxbSZ4CJeROEY35lmcpCY8-/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Dios, el más grande')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/17luEPyigXSxbSZ4CJeROEY35lmcpCY8-/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1zI5jT8JSnGxV2eIbAMv1W5aEoQvY_avR/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Dios, el más grande')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1zI5jT8JSnGxV2eIbAMv1W5aEoQvY_avR/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN 'A'<>'' THEN 'A' ELSE musical_key END, lyrics='VERSO 1
Por las llagas de Jesús
Mis dolencias Él llevó
Fue la sangre que Él vertió
Que mis culpas Él lavó

VERSO 2
Con la sangre de Jesús
Mi conciencia Él limpió
Fue la gracia de la Cruz
Que mi libertad compró

CORO
Por los siglos de los siglos
Al Cordero alabaré
Con todos los redimidos
Junto al trono yo estaré
Con millares de millares
Al Cordero adoraré
Y con ojos redimidos
A Jesucristo yo veré', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Por las llagas de Jesús')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Por las llagas de Jesús','','worship','','','','Músicos','','A','VERSO 1
Por las llagas de Jesús
Mis dolencias Él llevó
Fue la sangre que Él vertió
Que mis culpas Él lavó

VERSO 2
Con la sangre de Jesús
Mi conciencia Él limpió
Fue la gracia de la Cruz
Que mi libertad compró

CORO
Por los siglos de los siglos
Al Cordero alabaré
Con todos los redimidos
Junto al trono yo estaré
Con millares de millares
Al Cordero adoraré
Y con ojos redimidos
A Jesucristo yo veré',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Por las llagas de Jesús')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1hJiAytBePiTtOLVVEaFQKMFwXSvDNRsU/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Por las llagas de Jesús')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1hJiAytBePiTtOLVVEaFQKMFwXSvDNRsU/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1k3hr0M4wvkmThsQfEllQEFM_4k1brPCU/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Por las llagas de Jesús')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1k3hr0M4wvkmThsQfEllQEFM_4k1brPCU/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/10TgOgmhwDlfK98U3Ob3tQ7N8lbwMkknC/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Por las llagas de Jesús')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/10TgOgmhwDlfK98U3Ob3tQ7N8lbwMkknC/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
En el monte Calvario se vio una Cruz
Emblema de afrenta y dolor
Y yo amo esa Cruz do murió mi Jesús
Por salvar al más vil pecador

CORO
Oh, yo siempre amaré esa Cruz
En sus triunfos mi gloria será
Y algún día en vez de una Cruz
Mi corona Jesús me dará

VERSO 2
En la cruz de Jesús do su sangre vertió
Hermosura contemplo sin par
Pues en ella triunfante a la muerte venció
Y mi ser puede santificar

VERSO 3
Aunque el mundo desprecie la Cruz de Jesús
Para mí tiene suma atracción
Pues en ella llevó el Cordero de Dios
De mi alma la condenación

VERSO 4
Yo seré siempre fiel a la Cruz de Jesús
Sus desprecios con Él sufriré
Y algún día feliz con los santos en luz
Para siempre su gloria tendré', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('En el monte Calvario')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'En el monte Calvario','','worship','','','','Músicos','','','VERSO 1
En el monte Calvario se vio una Cruz
Emblema de afrenta y dolor
Y yo amo esa Cruz do murió mi Jesús
Por salvar al más vil pecador

CORO
Oh, yo siempre amaré esa Cruz
En sus triunfos mi gloria será
Y algún día en vez de una Cruz
Mi corona Jesús me dará

VERSO 2
En la cruz de Jesús do su sangre vertió
Hermosura contemplo sin par
Pues en ella triunfante a la muerte venció
Y mi ser puede santificar

VERSO 3
Aunque el mundo desprecie la Cruz de Jesús
Para mí tiene suma atracción
Pues en ella llevó el Cordero de Dios
De mi alma la condenación

VERSO 4
Yo seré siempre fiel a la Cruz de Jesús
Sus desprecios con Él sufriré
Y algún día feliz con los santos en luz
Para siempre su gloria tendré',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('En el monte Calvario')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1EQmTIQpAb_4cN4GhUGQLdlrCg4vAEz68/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('En el monte Calvario')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1EQmTIQpAb_4cN4GhUGQLdlrCg4vAEz68/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1e8MmOuDwMXT42nCYH9TRZRQPSMgbM1_H/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('En el monte Calvario')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1e8MmOuDwMXT42nCYH9TRZRQPSMgbM1_H/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN 'A♭'<>'' THEN 'A♭' ELSE musical_key END, lyrics='VERSO 1
¿Por qué buscas en la tumba a aquel que vivo está?
Recuerda su promesa: ¡Me levantaré!
La piedra removida, su cuerpo no se halló
Ha llegado el tercer día, el Señor resucitó

CORO
Bendito sea el Dios y Padre del Señor Jesús
Quien vive hoy; esperanza viva tengo
Vida junto a Él me dio
Y de la muerte me resucitó

VERSO 2
Perfecto sacrificio el Padre recibió
Segura garantía de nuestra justificación
Cuando vuelva por su iglesia las tumbas se abrirán
Y los que han dormido en Cristo con Él resucitarán

PUENTE
¿Dónde está oh muerte tu aguijón
Sepulcro dónde tu victoria?
Si Cristo con su muerte te venció
Del pecado Él nos liberó
Y ha reclamado su victoria
La tumba no lo pudo retener
Él vive hoy, Él vive hoy

FINAL
¡Glorioso el día que de la muerte Él resucitó!', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Él vive hoy')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Él vive hoy','','worship','','','','Músicos','','A♭','VERSO 1
¿Por qué buscas en la tumba a aquel que vivo está?
Recuerda su promesa: ¡Me levantaré!
La piedra removida, su cuerpo no se halló
Ha llegado el tercer día, el Señor resucitó

CORO
Bendito sea el Dios y Padre del Señor Jesús
Quien vive hoy; esperanza viva tengo
Vida junto a Él me dio
Y de la muerte me resucitó

VERSO 2
Perfecto sacrificio el Padre recibió
Segura garantía de nuestra justificación
Cuando vuelva por su iglesia las tumbas se abrirán
Y los que han dormido en Cristo con Él resucitarán

PUENTE
¿Dónde está oh muerte tu aguijón
Sepulcro dónde tu victoria?
Si Cristo con su muerte te venció
Del pecado Él nos liberó
Y ha reclamado su victoria
La tumba no lo pudo retener
Él vive hoy, Él vive hoy

FINAL
¡Glorioso el día que de la muerte Él resucitó!',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Él vive hoy')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1S6zR3gm2DntoXXO0i88avQaXPJJkoIMg/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Él vive hoy')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1S6zR3gm2DntoXXO0i88avQaXPJJkoIMg/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1HPk4Fk7ubJxhaLIYa03GJBiSg6a0sn98/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Él vive hoy')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1HPk4Fk7ubJxhaLIYa03GJBiSg6a0sn98/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1mWOqyymG4MWoTJ8pEeVGEvSPLkgtR6p7/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Él vive hoy')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1mWOqyymG4MWoTJ8pEeVGEvSPLkgtR6p7/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1roa4BRTva2WaTI3jswU0Hlsq8xSMGIcG/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Él vive hoy')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1roa4BRTva2WaTI3jswU0Hlsq8xSMGIcG/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN 'D'<>'' THEN 'D' ELSE musical_key END, lyrics='VERSO 1
¿Sabes que el mundo está roto? Lo sé
¿Y que el mal está avanzando? Lo sé
¿Pero sabes que la luz traspasará la oscuridad? Lo sé
¿Quieres ver que todo nuevo un día será? ¡Amén!

VERSO 2
¿La creación está gimiendo? Lo sé
¿Y está cerca un nuevo reino? Lo sé
¿Será la gloria del Señor que en medio nuestro alumbrará? Lo sé
¿Y es bueno recordar esta verdad? ¡Amén!

PRE-CORO
¿Hay alguien que es digno? ¿Hay alguien así?
¿Hay alguien que pueda el sello romper y el libro abrir?
Aquel que ha vencido, el León de Judá
El Cordero que fue inmolado y quien nos dio libertad

CORO 1
¿Él es digno? ¿Él es digno? ¿Del poder y la gloria es digno?
¿Será digno de honor? Lo es

VERSO 3
¿Sabes que el Padre nos ama? Lo sé
¿Y Su Espíritu nos habla? Lo sé
¿Y Jesús nuestro Mesías, por su amor nos sostendrá? Lo sé
¿Con nosotros volverá Dios a morar? ¡Amén!

PUENTE
De todo pueblo y región, de cada lengua y nación
Sacerdotes nos hizo para reinar con Cristo el Señor

CORO 2
¿Él es digno? ¿Él es digno?
¿Del poder y la gloria es digno?
¿Él es digno? ¿Él es digno?
¿Será digno de honor?

CORO 3
¡Él es! ¡Él es! ¡Él es!
// Él es digno, Él es digno, del poder y la gloria es digno //
POST-CORO
¡Él es! ¡Él es!
Él es digno, Él es digno, ¡Él es!', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Él es digno')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Él es digno','','worship','','','','Músicos','','D','VERSO 1
¿Sabes que el mundo está roto? Lo sé
¿Y que el mal está avanzando? Lo sé
¿Pero sabes que la luz traspasará la oscuridad? Lo sé
¿Quieres ver que todo nuevo un día será? ¡Amén!

VERSO 2
¿La creación está gimiendo? Lo sé
¿Y está cerca un nuevo reino? Lo sé
¿Será la gloria del Señor que en medio nuestro alumbrará? Lo sé
¿Y es bueno recordar esta verdad? ¡Amén!

PRE-CORO
¿Hay alguien que es digno? ¿Hay alguien así?
¿Hay alguien que pueda el sello romper y el libro abrir?
Aquel que ha vencido, el León de Judá
El Cordero que fue inmolado y quien nos dio libertad

CORO 1
¿Él es digno? ¿Él es digno? ¿Del poder y la gloria es digno?
¿Será digno de honor? Lo es

VERSO 3
¿Sabes que el Padre nos ama? Lo sé
¿Y Su Espíritu nos habla? Lo sé
¿Y Jesús nuestro Mesías, por su amor nos sostendrá? Lo sé
¿Con nosotros volverá Dios a morar? ¡Amén!

PUENTE
De todo pueblo y región, de cada lengua y nación
Sacerdotes nos hizo para reinar con Cristo el Señor

CORO 2
¿Él es digno? ¿Él es digno?
¿Del poder y la gloria es digno?
¿Él es digno? ¿Él es digno?
¿Será digno de honor?

CORO 3
¡Él es! ¡Él es! ¡Él es!
// Él es digno, Él es digno, del poder y la gloria es digno //
POST-CORO
¡Él es! ¡Él es!
Él es digno, Él es digno, ¡Él es!',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Él es digno')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/16KNOJoBhgvgswXAhZrHQAzbfpYArbInr/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Él es digno')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/16KNOJoBhgvgswXAhZrHQAzbfpYArbInr/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/17h4U0nG5UCM6boSSDk3Twwn7BloRu8Xe/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Él es digno')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/17h4U0nG5UCM6boSSDk3Twwn7BloRu8Xe/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/16KdCRyXgYgBaZA7hxyHJAGWjNGeAvmkd/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Él es digno')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/16KdCRyXgYgBaZA7hxyHJAGWjNGeAvmkd/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1i0dDMRje5MCDb1MNYvNizEZH96CKSpx6/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Él es digno')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1i0dDMRje5MCDb1MNYvNizEZH96CKSpx6/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN 'G'<>'' THEN 'G' ELSE musical_key END, lyrics='VERSO 1
Te amo Dios
Tu amor nunca me falla
Mi existir en tus manos está
Desde el momento en que despierto
Hasta el anochecer
Yo cantaré de la bondad de Dios

CORO
En mi vida has sido bueno
En mi vida has sido tan, tan fiel
Con mi ser, con cada aliento
Yo cantaré de la bondad de Dios

VERSO 2
Yo amo tu Voz
Me has guiado por el fuego
Tú cerca estás en la oscuridad
Te conozco como Padre
Y como amigo fiel
Mi vida está en la bondad de Dios

PUENTE
Tu fidelidad sigue persiguiéndome
Tu fidelidad sigue persiguiéndome
Todo lo que soy te lo entrego hoy
A Ti me rendiré
Tu fidelidad sigue persiguiéndome', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('La bondad de Dios')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'La bondad de Dios','','worship','','','','Músicos','','G','VERSO 1
Te amo Dios
Tu amor nunca me falla
Mi existir en tus manos está
Desde el momento en que despierto
Hasta el anochecer
Yo cantaré de la bondad de Dios

CORO
En mi vida has sido bueno
En mi vida has sido tan, tan fiel
Con mi ser, con cada aliento
Yo cantaré de la bondad de Dios

VERSO 2
Yo amo tu Voz
Me has guiado por el fuego
Tú cerca estás en la oscuridad
Te conozco como Padre
Y como amigo fiel
Mi vida está en la bondad de Dios

PUENTE
Tu fidelidad sigue persiguiéndome
Tu fidelidad sigue persiguiéndome
Todo lo que soy te lo entrego hoy
A Ti me rendiré
Tu fidelidad sigue persiguiéndome',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('La bondad de Dios')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1Tz3q9XCMN4u-eeEWy-HFXEa-Qv3BtJqB/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('La bondad de Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1Tz3q9XCMN4u-eeEWy-HFXEa-Qv3BtJqB/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1PPNBv7MknfU1Q_iXOOppACY9ublwhE9W/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('La bondad de Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1PPNBv7MknfU1Q_iXOOppACY9ublwhE9W/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1M-BQ5t9810eAn2ymZf1U8r1zFiLEwxR-/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('La bondad de Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1M-BQ5t9810eAn2ymZf1U8r1zFiLEwxR-/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1b896qwRLWLWt4t5oOauYCbTvf_5W0q1A/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('La bondad de Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1b896qwRLWLWt4t5oOauYCbTvf_5W0q1A/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
¿Quién es la luz que nos ha alumbrado?
Sol de Justicia que vino a salvarnos
Toda penumbra se ha de rendir a Sus pies

VERSO 2
¿Quién es el niño que nos ha nacido?
Manso y humilde; rescate divino
Dios con nosotros que al mundo vil vino a amar

CORO 1
Es nuestro Dios, verbo encarnado
Luz verdadera que vino a brillar
Es nuestro Dios, amor revelado
La plenitud de la gracia y verdad
Canta Aleluya, es nuestro Dios

VERSO 3
¿Quién es el hombre que fue condenado?
Herido fue por nuestro pecado
Sobre sus hombros sufrió el castigo de Dios

VERSO 4
¿Quién es el siervo que quiso amarnos?
Sobre el madero fue levantado
Todo aquel que en Él crea vida tendrá

CORO 2
Es nuestro Dios, crucificado
El inocente martirio enfrentó
Es nuestro Dios, perdón derramado
Cordero Santo que nos redimió
Canta Aleluya, es nuestro DiosEQUIPO DE ALABANZA “IGLESIA BÍBLICA GRACIA INAGOTABLE”
ES NUESTRO DIOS
(continuación)

PUENTE
// Aleluya, Aleluya,
Canta Aleluya, es nuestro Dios //

VERSO 5
¿Quién es el héroe que ha resucitado?
Muerte y tinieblas Él ha derrotado
En su gran triunfo inicia la nueva creación

VERSO 6
¿Quién es el Rey que magno regresa?
Fiel, verdadero, el Alfa y la Omega
La gloria de su justicia no acabará

CORO 3
// Es nuestro Dios, Rey soberano
Suya es la gloria y la salvación
Es nuestro Dios, nombre exaltado
Digno de honra y eterno loor //
Canta Aleluya, es nuestro Dios', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Es nuestro Dios')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Es nuestro Dios','','worship','','','','Músicos','','','VERSO 1
¿Quién es la luz que nos ha alumbrado?
Sol de Justicia que vino a salvarnos
Toda penumbra se ha de rendir a Sus pies

VERSO 2
¿Quién es el niño que nos ha nacido?
Manso y humilde; rescate divino
Dios con nosotros que al mundo vil vino a amar

CORO 1
Es nuestro Dios, verbo encarnado
Luz verdadera que vino a brillar
Es nuestro Dios, amor revelado
La plenitud de la gracia y verdad
Canta Aleluya, es nuestro Dios

VERSO 3
¿Quién es el hombre que fue condenado?
Herido fue por nuestro pecado
Sobre sus hombros sufrió el castigo de Dios

VERSO 4
¿Quién es el siervo que quiso amarnos?
Sobre el madero fue levantado
Todo aquel que en Él crea vida tendrá

CORO 2
Es nuestro Dios, crucificado
El inocente martirio enfrentó
Es nuestro Dios, perdón derramado
Cordero Santo que nos redimió
Canta Aleluya, es nuestro DiosEQUIPO DE ALABANZA “IGLESIA BÍBLICA GRACIA INAGOTABLE”
ES NUESTRO DIOS
(continuación)

PUENTE
// Aleluya, Aleluya,
Canta Aleluya, es nuestro Dios //

VERSO 5
¿Quién es el héroe que ha resucitado?
Muerte y tinieblas Él ha derrotado
En su gran triunfo inicia la nueva creación

VERSO 6
¿Quién es el Rey que magno regresa?
Fiel, verdadero, el Alfa y la Omega
La gloria de su justicia no acabará

CORO 3
// Es nuestro Dios, Rey soberano
Suya es la gloria y la salvación
Es nuestro Dios, nombre exaltado
Digno de honra y eterno loor //
Canta Aleluya, es nuestro Dios',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Es nuestro Dios')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1RLmZ90Icu5FApVGjaUXmNFDoFM9Jr7wz/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Es nuestro Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1RLmZ90Icu5FApVGjaUXmNFDoFM9Jr7wz/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1Ex2FdURjLODi71CXnqq0lirBE0FNwf_4/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Es nuestro Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1Ex2FdURjLODi71CXnqq0lirBE0FNwf_4/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Inmolado en el Calvario
Él mostró su amor por mí
Todo peso del pecado, sucios pecados
Encima de Él, llevó
Y en un momento importante
Y en un instante muy decisivo
Fue por él, oh, por mi amado
Mi amado padre, querían a mí salvar

CORO
Sangre que me da la paz
Sangre que me purifica
Sangre que me redime
Preciosa sangre, la sangre de Jesús

VERSO 2
Despreciado y desechado
El varón de dolor
Él sufrió nuestras dolencias
Y fue herido por nuestra rebelión
Más angustiado y afligido
Hasta la muerte, no abrió su boca
De su trono hasta el pesebre
Del pesebre al Calvario, y del Calvario a mí

FINAL
// Sangre que me redime
Preciosa sangre, la sangre de Jesús //', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Sangre que me da la paz')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Sangre que me da la paz','','worship','','','','Músicos','','','VERSO 1
Inmolado en el Calvario
Él mostró su amor por mí
Todo peso del pecado, sucios pecados
Encima de Él, llevó
Y en un momento importante
Y en un instante muy decisivo
Fue por él, oh, por mi amado
Mi amado padre, querían a mí salvar

CORO
Sangre que me da la paz
Sangre que me purifica
Sangre que me redime
Preciosa sangre, la sangre de Jesús

VERSO 2
Despreciado y desechado
El varón de dolor
Él sufrió nuestras dolencias
Y fue herido por nuestra rebelión
Más angustiado y afligido
Hasta la muerte, no abrió su boca
De su trono hasta el pesebre
Del pesebre al Calvario, y del Calvario a mí

FINAL
// Sangre que me redime
Preciosa sangre, la sangre de Jesús //',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Sangre que me da la paz')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/13cOignkaAVgowJ8t7_oBs8RPWgmtI76f/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Sangre que me da la paz')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/13cOignkaAVgowJ8t7_oBs8RPWgmtI76f/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1o5UGZkG_725CF5BPqi1KLchDzsuQHEal/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Sangre que me da la paz')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1o5UGZkG_725CF5BPqi1KLchDzsuQHEal/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN 'C'<>'' THEN 'C' ELSE musical_key END, lyrics='VERSO 1
¿Quién formó las olas al hablar?
¿Quién contó la arena en el mar?
Reyes, pueblos, tiemblan a Su voz
La creación le rinde adoración

CORO
Contempla a Dios, en su trono está,
Venid y adoradle
Contempla al Rey, nadie es como Él,
Venid y adoradle

VERSO 2
¿Quién le dio consejo al Señor?
¿Quién cuestiona lo que Él habló?
¿Quién al sabio Dios puede enseñar?
¿Quién comprende Su gran majestad?

VERSO 3
¿Quién sufrió los clavos en dolor?
¿Quién llevó el mal del pecador?
Jesucristo, humilde al perecer
Ha triunfado y reina con poder

ESTRIBILLO
// Reinarás por siempre //-(x2)
// Reinarás por siempre (Que tu gloria brille hoy) //-(x5)
Reinarás por siempre', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Contempla a Dios')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Contempla a Dios','','worship','','','','Músicos','','C','VERSO 1
¿Quién formó las olas al hablar?
¿Quién contó la arena en el mar?
Reyes, pueblos, tiemblan a Su voz
La creación le rinde adoración

CORO
Contempla a Dios, en su trono está,
Venid y adoradle
Contempla al Rey, nadie es como Él,
Venid y adoradle

VERSO 2
¿Quién le dio consejo al Señor?
¿Quién cuestiona lo que Él habló?
¿Quién al sabio Dios puede enseñar?
¿Quién comprende Su gran majestad?

VERSO 3
¿Quién sufrió los clavos en dolor?
¿Quién llevó el mal del pecador?
Jesucristo, humilde al perecer
Ha triunfado y reina con poder

ESTRIBILLO
// Reinarás por siempre //-(x2)
// Reinarás por siempre (Que tu gloria brille hoy) //-(x5)
Reinarás por siempre',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Contempla a Dios')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/127ejkzd-D2UMdeVh9E_Ic5ZZMjlsQ27H/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Contempla a Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/127ejkzd-D2UMdeVh9E_Ic5ZZMjlsQ27H/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1z6OaDgJHi0ZW3-28Q9E99laEPF394d3w/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Contempla a Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1z6OaDgJHi0ZW3-28Q9E99laEPF394d3w/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/106PqKj5G9gy6DMsjZr1mcqFdQqyl6DDx/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Contempla a Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/106PqKj5G9gy6DMsjZr1mcqFdQqyl6DDx/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
¿Cómo puedes no creer en Dios?
¿Cómo intentas ignorar su voz?
Él ha dado muestras de sus grandes maravillas
¿Puedes ver su poder?

VERSO 2
Él eclipsa el sol hasta opacar
La más densa noche hace brillar
Todo lo transforma en su designio soberano
Porque es Dios; sólo Él es Dios

CORO
Creo en Dios
Su voz levanta el viento y mar en tempestad
Y por su mano alzada pronto acallarán
Aun cuando todo esté perdido, yo
Creo en Dios
Porque Él es mi esperanza en medio del dolor
Confiado cantaré su grande salvación
Porque vivo y creo en Dios

VERSO 3
Dios al mundo envuelve con su amor,
Su justicia y tierna compasión
Mas su gracia alcanza a todo aquel que arrepentido
Clama a Él, sólo a Él

VERSO 4
Y aunque no lo puedas vislumbrar
Dios es siempre fiel hasta el final
Porque ha prometido caminar a nuestro lado
Cerca está, porque Él es Dios', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Creo en Dios')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Creo en Dios','','worship','','','','Músicos','','','VERSO 1
¿Cómo puedes no creer en Dios?
¿Cómo intentas ignorar su voz?
Él ha dado muestras de sus grandes maravillas
¿Puedes ver su poder?

VERSO 2
Él eclipsa el sol hasta opacar
La más densa noche hace brillar
Todo lo transforma en su designio soberano
Porque es Dios; sólo Él es Dios

CORO
Creo en Dios
Su voz levanta el viento y mar en tempestad
Y por su mano alzada pronto acallarán
Aun cuando todo esté perdido, yo
Creo en Dios
Porque Él es mi esperanza en medio del dolor
Confiado cantaré su grande salvación
Porque vivo y creo en Dios

VERSO 3
Dios al mundo envuelve con su amor,
Su justicia y tierna compasión
Mas su gracia alcanza a todo aquel que arrepentido
Clama a Él, sólo a Él

VERSO 4
Y aunque no lo puedas vislumbrar
Dios es siempre fiel hasta el final
Porque ha prometido caminar a nuestro lado
Cerca está, porque Él es Dios',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Creo en Dios')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1ahlJQELKEJGwhlaJkE-xcxfCGh4o254k/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Creo en Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1ahlJQELKEJGwhlaJkE-xcxfCGh4o254k/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1ZVhmjhTF8TpW31ECj7OS9eUzPM8di1uZ/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Creo en Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1ZVhmjhTF8TpW31ECj7OS9eUzPM8di1uZ/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN 'A♭'<>'' THEN 'A♭' ELSE musical_key END, lyrics='VERSO 1
La luna entristeció, el sol se apagó
Cayó el Salvador del mundo
Su cuerpo en la Cruz, su sangre derramó
El peso del pecado sobre Él

VERSO 2
Al fin Él suspiró, el cielo lo ignoró
El Hijo descendió en tinieblas
La guerra en el Seol, la muerte derrotó
El infierno fue al fin vencido

PRE-CORO
La tierra retumbó, la piedra Él quitó
Su amor perfecto siempre vencerá
Oh muerte, ¿y tu aguijón? el Rey resucitó
Ganando la victoria

CORO
Por siempre a Él la gloria es
Por siempre exaltado es
Por siempre Él es digno
Vivo está, vivo está

ESTRIBILLO
// Cantamos Aleluya, cantamos Aleluya,
cantamos Aleluya, el Cordero venció //', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Por siempre')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Por siempre','','worship','','','','Músicos','','A♭','VERSO 1
La luna entristeció, el sol se apagó
Cayó el Salvador del mundo
Su cuerpo en la Cruz, su sangre derramó
El peso del pecado sobre Él

VERSO 2
Al fin Él suspiró, el cielo lo ignoró
El Hijo descendió en tinieblas
La guerra en el Seol, la muerte derrotó
El infierno fue al fin vencido

PRE-CORO
La tierra retumbó, la piedra Él quitó
Su amor perfecto siempre vencerá
Oh muerte, ¿y tu aguijón? el Rey resucitó
Ganando la victoria

CORO
Por siempre a Él la gloria es
Por siempre exaltado es
Por siempre Él es digno
Vivo está, vivo está

ESTRIBILLO
// Cantamos Aleluya, cantamos Aleluya,
cantamos Aleluya, el Cordero venció //',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Por siempre')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/11nEuwMfpJk1HhOfX_oSeKOaMVjywjhXy/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Por siempre')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/11nEuwMfpJk1HhOfX_oSeKOaMVjywjhXy/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1JRERHc-mE_WX1pVceK3HcEjh7ES4E4EA/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Por siempre')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1JRERHc-mE_WX1pVceK3HcEjh7ES4E4EA/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1q1LGpFjOW2R6LjT26O6-sUapT29AWaj7/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Por siempre')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1q1LGpFjOW2R6LjT26O6-sUapT29AWaj7/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1-7OQUcK0sA1r8aTCp6CgM3cJFnbIjuKv/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Por siempre')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1-7OQUcK0sA1r8aTCp6CgM3cJFnbIjuKv/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN 'B'<>'' THEN 'B' ELSE musical_key END, lyrics='VERSO 1
Profundo es el amor de Cristo, más que el infierno y la maldad
Dejó su trono y su gloria para traernos hacia Él
Más ancho es el amor de Cristo que el foso que nos separó
Me alcanzó en mis tinieblas, sólo en Él hay salvación

CORO 1
Más profundo que el mar
Más allá del cielo está
Tu amor me bastará

VERSO 2
Más fuerte es el amor de Cristo que mi enemigo más feroz
Me sostiene en la tormenta; las aguas no me cubrirán
Me guiará el amor de Cristo en el más hondo valle aquí
Me pastoreará por siempre y me guarda junto a Él

CORO 2
Más profundo que el mar
Más allá del cielo está
Tu amor me bastará
Más fuerte que la tempestad
Venció el pecado y la maldad
Tu amor me bastará

VERSO 3
Más dulce es el amor de Cristo mientras más cerca estoy del fin
Disfrutaré su amor por siempre, ante su trono estaré
Me llenará el amor de Cristo, al su rostro contemplar
Yo le amaré por siempre,
//// Su alabanza cantaré ////', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('El amor de Cristo')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'El amor de Cristo','','worship','','','','Músicos','','B','VERSO 1
Profundo es el amor de Cristo, más que el infierno y la maldad
Dejó su trono y su gloria para traernos hacia Él
Más ancho es el amor de Cristo que el foso que nos separó
Me alcanzó en mis tinieblas, sólo en Él hay salvación

CORO 1
Más profundo que el mar
Más allá del cielo está
Tu amor me bastará

VERSO 2
Más fuerte es el amor de Cristo que mi enemigo más feroz
Me sostiene en la tormenta; las aguas no me cubrirán
Me guiará el amor de Cristo en el más hondo valle aquí
Me pastoreará por siempre y me guarda junto a Él

CORO 2
Más profundo que el mar
Más allá del cielo está
Tu amor me bastará
Más fuerte que la tempestad
Venció el pecado y la maldad
Tu amor me bastará

VERSO 3
Más dulce es el amor de Cristo mientras más cerca estoy del fin
Disfrutaré su amor por siempre, ante su trono estaré
Me llenará el amor de Cristo, al su rostro contemplar
Yo le amaré por siempre,
//// Su alabanza cantaré ////',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('El amor de Cristo')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1slT_94YPNdOx-TOKo9yTw3hCDto9cC_l/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('El amor de Cristo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1slT_94YPNdOx-TOKo9yTw3hCDto9cC_l/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1FIb6E_6fRO2U_2LEiblJC87YpEB3YMgG/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('El amor de Cristo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1FIb6E_6fRO2U_2LEiblJC87YpEB3YMgG/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1yMwXP114XcmT70Duk8OmGH_ytVvL-O7L/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('El amor de Cristo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1yMwXP114XcmT70Duk8OmGH_ytVvL-O7L/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1R2cfF7QxdNHvER4EiMcH6JnerRoYlAnB/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('El amor de Cristo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1R2cfF7QxdNHvER4EiMcH6JnerRoYlAnB/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Pon tu mirada en Cristo
Tan lleno de gracia y amor
Y lo terrenal sin valor será
A la luz del glorioso Señor

VERSO 2
Pon tu mirada en el monte
Verás su justicia y favor
En aquella Cruz se entregó Jesús
Nuestra deuda inmensa borró

CORO
Cristo, mis ojos pongo en Ti
Cristo, mi gloria y galardón
Te adoro, te anhelo, eterno Salvador
Oh, Cristo, mis ojos pongo en Ti

VERSO 3
Pon tu mirada en el día
Que Dios a Jesús levantó
Y no temerás a la muerte más
Pues Su vida eterna nos dio

VERSO 4
Pon tu mirada en los cielos
Jesús volverá por Su grey
Todos lo verán y confesarán:
¡Toda gloria a Cristo el Rey!', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Pon tu mirada')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Pon tu mirada','','worship','','','','Músicos','','','VERSO 1
Pon tu mirada en Cristo
Tan lleno de gracia y amor
Y lo terrenal sin valor será
A la luz del glorioso Señor

VERSO 2
Pon tu mirada en el monte
Verás su justicia y favor
En aquella Cruz se entregó Jesús
Nuestra deuda inmensa borró

CORO
Cristo, mis ojos pongo en Ti
Cristo, mi gloria y galardón
Te adoro, te anhelo, eterno Salvador
Oh, Cristo, mis ojos pongo en Ti

VERSO 3
Pon tu mirada en el día
Que Dios a Jesús levantó
Y no temerás a la muerte más
Pues Su vida eterna nos dio

VERSO 4
Pon tu mirada en los cielos
Jesús volverá por Su grey
Todos lo verán y confesarán:
¡Toda gloria a Cristo el Rey!',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Pon tu mirada')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1huVbnJHx6jm4SEtkmf-el3wW75-IRSjy/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Pon tu mirada')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1huVbnJHx6jm4SEtkmf-el3wW75-IRSjy/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/19dCGwtBiMAL9SwTQqGR6AZiWxfpqQJmU/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Pon tu mirada')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/19dCGwtBiMAL9SwTQqGR6AZiWxfpqQJmU/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN 'E'<>'' THEN 'E' ELSE musical_key END, lyrics='VERSO 1
Digno es el Cordero Santo,
Santo, Santo es Él
Levantamos nuestra alabanza
Al que en el trono está

CORO
Santo, Santo, Santo, Dios Todopoderoso
Quien fue, quien es y quien vendrá
La creación hoy canta y damos gloria a Él
Tú eres digno por siempre y siempre

VERSO 2
// Levantamos nuestra alabanza
Al que en el trono está //', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Revelación')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Revelación','','worship','','','','Músicos','','E','VERSO 1
Digno es el Cordero Santo,
Santo, Santo es Él
Levantamos nuestra alabanza
Al que en el trono está

CORO
Santo, Santo, Santo, Dios Todopoderoso
Quien fue, quien es y quien vendrá
La creación hoy canta y damos gloria a Él
Tú eres digno por siempre y siempre

VERSO 2
// Levantamos nuestra alabanza
Al que en el trono está //',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Revelación')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1nWZcO-pJle1W0QNaYgs21QNqMGslX9D-/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Revelación')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1nWZcO-pJle1W0QNaYgs21QNqMGslX9D-/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/16yziLMTchc2MbCruHxUx2qaCQOPD-L9j/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Revelación')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/16yziLMTchc2MbCruHxUx2qaCQOPD-L9j/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1v_WHIj2T1BFI-pav1CNOudfOffObBMpI/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Revelación')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1v_WHIj2T1BFI-pav1CNOudfOffObBMpI/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1MOP0u19ovKIPrzlb9_WkCXQLxiImhTQ3/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Revelación')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1MOP0u19ovKIPrzlb9_WkCXQLxiImhTQ3/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN 'B♭'<>'' THEN 'B♭' ELSE musical_key END, lyrics='VERSO 1
Dejaste el trono celestial, la Cruz mostró tu corazón
Tu sacrificio incomprensible es
Por nuestras culpas y maldad, clavado fuiste en esa Cruz
Tu gran amor incomparable es

CORO 1
Tu Nombre es más alto, tu Nombre es más fuerte
Que toda tumba y todo rey; exaltado eres Dios

VERSO 2
Nos diste vida eternal
Nos has traído libertad
Eres Rey y nuestro Salvador
Tú eres Rey y nuestro Salvador

CORO 2
Tu Nombre es más alto, tu Nombre es más fuerte
Que toda tumba y todo rey; exaltado eres Dios
Cristo Mesías, el único Salvador
Y digno de la adoración; exaltado eres Dios

PUENTE
// Te alabaré, te alabaré
Te alabaré por siempre
Exaltaré, exaltaré
El Nombre de Jesús //

FINAL
Y digno de la adoración
Exaltado eres Dios', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Exaltado sobre todo')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Exaltado sobre todo','','worship','','','','Músicos','','B♭','VERSO 1
Dejaste el trono celestial, la Cruz mostró tu corazón
Tu sacrificio incomprensible es
Por nuestras culpas y maldad, clavado fuiste en esa Cruz
Tu gran amor incomparable es

CORO 1
Tu Nombre es más alto, tu Nombre es más fuerte
Que toda tumba y todo rey; exaltado eres Dios

VERSO 2
Nos diste vida eternal
Nos has traído libertad
Eres Rey y nuestro Salvador
Tú eres Rey y nuestro Salvador

CORO 2
Tu Nombre es más alto, tu Nombre es más fuerte
Que toda tumba y todo rey; exaltado eres Dios
Cristo Mesías, el único Salvador
Y digno de la adoración; exaltado eres Dios

PUENTE
// Te alabaré, te alabaré
Te alabaré por siempre
Exaltaré, exaltaré
El Nombre de Jesús //

FINAL
Y digno de la adoración
Exaltado eres Dios',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Exaltado sobre todo')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1jVOKtos7BDpw490OXo_xEbiPOHyY6Y10/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Exaltado sobre todo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1jVOKtos7BDpw490OXo_xEbiPOHyY6Y10/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1mRF7E6AtHQyIaSRqQJ86uA1b-XYSmOb4/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Exaltado sobre todo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1mRF7E6AtHQyIaSRqQJ86uA1b-XYSmOb4/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1IflZhQlrcAepeItlZwGLMnHFOpOL05pt/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Exaltado sobre todo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1IflZhQlrcAepeItlZwGLMnHFOpOL05pt/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/19c_ON6-uS9ka2N-XJSJeX2ldGFMhUtVi/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Exaltado sobre todo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/19c_ON6-uS9ka2N-XJSJeX2ldGFMhUtVi/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN 'C'<>'' THEN 'C' ELSE musical_key END, lyrics='VERSO 1
En la oscuridad estaba toda la humanidad
Hasta que desde los cielos nos viniste a rescatar
A través de una virgen elegiste Tú nacer
Y del trono descendiste a un pesebre siendo Rey

CORO
Gloria al Padre, nuestro Dios
Gloria al Hijo, el Salvador
Gloria al Santo Espíritu
Rey de reyes, nadie hay como Tú

VERSO 2
Para revelar tu Reino y alcanzar al pecador
A la cruz no te negaste para darnos salvación
Aun en tu sufrimiento tú veías más allá
No pensaste en el precio; te entregaste en mi lugar

VERSO 3
Al tercer amanecer todo el cielo resonó
Pues la muerte para siempre el Cordero conquistó
Y la tumba se abrió y vacía ahora está
Todas las generaciones esperanza encontrarán

VERSO 4
Y la Iglesia comenzó, por su Espíritu nació
Buenas nuevas por los siglos para toda la creación
Por su sangre y por su Nombre libres somos por la fe
Jesucristo ha vencido, nos resucitó con Él

FINAL
Rey de reyes, nadie hay como Tú', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Rey de reyes')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Rey de reyes','','worship','','','','Músicos','','C','VERSO 1
En la oscuridad estaba toda la humanidad
Hasta que desde los cielos nos viniste a rescatar
A través de una virgen elegiste Tú nacer
Y del trono descendiste a un pesebre siendo Rey

CORO
Gloria al Padre, nuestro Dios
Gloria al Hijo, el Salvador
Gloria al Santo Espíritu
Rey de reyes, nadie hay como Tú

VERSO 2
Para revelar tu Reino y alcanzar al pecador
A la cruz no te negaste para darnos salvación
Aun en tu sufrimiento tú veías más allá
No pensaste en el precio; te entregaste en mi lugar

VERSO 3
Al tercer amanecer todo el cielo resonó
Pues la muerte para siempre el Cordero conquistó
Y la tumba se abrió y vacía ahora está
Todas las generaciones esperanza encontrarán

VERSO 4
Y la Iglesia comenzó, por su Espíritu nació
Buenas nuevas por los siglos para toda la creación
Por su sangre y por su Nombre libres somos por la fe
Jesucristo ha vencido, nos resucitó con Él

FINAL
Rey de reyes, nadie hay como Tú',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Rey de reyes')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/16QaUzwYS7wgnT6dEoZypBJAEK1LcN0RL/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Rey de reyes')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/16QaUzwYS7wgnT6dEoZypBJAEK1LcN0RL/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1-GqY-4daxrSBI9JJJaGR6w3Z6RaBB8a7/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Rey de reyes')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1-GqY-4daxrSBI9JJJaGR6w3Z6RaBB8a7/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1tKNG-a3hu2GXezNSq3otYULfXDCFURaS/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Rey de reyes')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1tKNG-a3hu2GXezNSq3otYULfXDCFURaS/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/16EJPxki2ovP8khGI8PI-yNSJJcyMYnZK/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Rey de reyes')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/16EJPxki2ovP8khGI8PI-yNSJJcyMYnZK/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN 'F'<>'' THEN 'F' ELSE musical_key END, lyrics='VERSO 1
Sublime gracia del Señor
Que a un infeliz salvó;
Fui ciego mas hoy veo yo
Perdido y Él me halló

VERSO 2
Su gracia me enseñó a temer
Mis dudas ahuyentó
¡Oh cuán precioso fue a mi ser
Cuando Él me transformó!

CORO
Ya libre soy, Dios me salvó
Y mis cadenas ya Él rompió
Y como un río fluye el perdón
Sublime gracia, inmenso amor

VERSO 3
En los peligros o aflicción
Que yo he tenido aquí
Su gracia siempre me libró
Y me guiará feliz

VERSO 4
Y cuando en Sión por siglos mil
Brillando esté cual sol
Yo cantaré por siempre allí
/// Su amor que me salvó ///
CODA
// Sublime gracia, inmenso amor //', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Sublime gracia')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Sublime gracia','','worship','','','','Músicos','','F','VERSO 1
Sublime gracia del Señor
Que a un infeliz salvó;
Fui ciego mas hoy veo yo
Perdido y Él me halló

VERSO 2
Su gracia me enseñó a temer
Mis dudas ahuyentó
¡Oh cuán precioso fue a mi ser
Cuando Él me transformó!

CORO
Ya libre soy, Dios me salvó
Y mis cadenas ya Él rompió
Y como un río fluye el perdón
Sublime gracia, inmenso amor

VERSO 3
En los peligros o aflicción
Que yo he tenido aquí
Su gracia siempre me libró
Y me guiará feliz

VERSO 4
Y cuando en Sión por siglos mil
Brillando esté cual sol
Yo cantaré por siempre allí
/// Su amor que me salvó ///
CODA
// Sublime gracia, inmenso amor //',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Sublime gracia')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1TduERngK-PvemEowTb1x_uQQrSWl5trn/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Sublime gracia')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1TduERngK-PvemEowTb1x_uQQrSWl5trn/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/19bdIHDnTZCl2yWLNzJo7Kyx-6KMGyU3l/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Sublime gracia')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/19bdIHDnTZCl2yWLNzJo7Kyx-6KMGyU3l/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1SLXOr4L2MAUEp7aU7dEFGzHiL9ojKxfM/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Sublime gracia')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1SLXOr4L2MAUEp7aU7dEFGzHiL9ojKxfM/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN 'E'<>'' THEN 'E' ELSE musical_key END, lyrics='VERSO 1
¿Cómo es que en su perfecto plan mi pecado perdonó?
Cuando al morir, mi culpa el Cordero la llevó
Cuán sabio y soberano Dios; su gloria mostrará
Cuando en su trono el pecador se regocijará

CORO
Oh, la gloria de la Cruz
Tu Hijo enviaste a morir
Mi vida dejaré atrás para conocer
La gloria de, la gloria de la Cruz

VERSO 2
Qué rectitud Él reveló, librando al pecador
Y al culpable perdonó, sus manchas Él lavó
Tu sacrificio propició la ira del Señor
Y por tu muerte y expiación hoy tengo redención

VERSO 3
Qué gracia para aquellos que habrían de creer
Amor inagotable que no puedo comprender
La gracia que me perdonó; tu hijo ahora soy
Amado por la eternidad por lo que hiciste, oh Dios
CORO (MODIF)
Oh, la gloria de la Cruz
Tu Hijo enviaste a morir
Mi vida dejaré atrás para conocer…', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('La gloria de la Cruz')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'La gloria de la Cruz','','worship','','','','Músicos','','E','VERSO 1
¿Cómo es que en su perfecto plan mi pecado perdonó?
Cuando al morir, mi culpa el Cordero la llevó
Cuán sabio y soberano Dios; su gloria mostrará
Cuando en su trono el pecador se regocijará

CORO
Oh, la gloria de la Cruz
Tu Hijo enviaste a morir
Mi vida dejaré atrás para conocer
La gloria de, la gloria de la Cruz

VERSO 2
Qué rectitud Él reveló, librando al pecador
Y al culpable perdonó, sus manchas Él lavó
Tu sacrificio propició la ira del Señor
Y por tu muerte y expiación hoy tengo redención

VERSO 3
Qué gracia para aquellos que habrían de creer
Amor inagotable que no puedo comprender
La gracia que me perdonó; tu hijo ahora soy
Amado por la eternidad por lo que hiciste, oh Dios
CORO (MODIF)
Oh, la gloria de la Cruz
Tu Hijo enviaste a morir
Mi vida dejaré atrás para conocer…',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('La gloria de la Cruz')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1iHQmLQtSsumlMiCIikBavFxFSgaWERN-/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('La gloria de la Cruz')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1iHQmLQtSsumlMiCIikBavFxFSgaWERN-/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1cN-18GbEB4sKtHh03M3XdS7zfE2s8Wy6/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('La gloria de la Cruz')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1cN-18GbEB4sKtHh03M3XdS7zfE2s8Wy6/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1w2CZfvpmDkt2T-18S0jnR7sfgbJOMyFt/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('La gloria de la Cruz')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1w2CZfvpmDkt2T-18S0jnR7sfgbJOMyFt/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Grande, Señor, es tu reino
Tu dominio permanece
Nunca fallas, nunca pierdes
La victoria tuya es
Podemos confiar en tus promesas
Tu Palabra es eterna
Nunca duermes, nunca cambias
Roca firme es tu poder

CORO
Oh, cuán grande es tu fidelidad
Con gozo te cantamos, Dios
Oh, cuán grande es tu fidelidad
Grande es tu fidelidad

VERSO 2
Todo lo que necesitamos
Siempre viene de tu mano
Tú eres bueno y soberano
Con tus hijos siempre fiel
Tú nos salvaste por tu gracia
Te rendimos alabanza
Con amor y acción de gracias
Te adoramos nuestro Rey

ESTRIBILLO
Cada día cantaremos de tu salvación
De tu gloria contará cada generación
Alzaremos la bandera de tu redención
Tu fidelidad será nuestra canción', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Grande es tu fidelidad')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Grande es tu fidelidad','','worship','','','','Músicos','','','VERSO 1
Grande, Señor, es tu reino
Tu dominio permanece
Nunca fallas, nunca pierdes
La victoria tuya es
Podemos confiar en tus promesas
Tu Palabra es eterna
Nunca duermes, nunca cambias
Roca firme es tu poder

CORO
Oh, cuán grande es tu fidelidad
Con gozo te cantamos, Dios
Oh, cuán grande es tu fidelidad
Grande es tu fidelidad

VERSO 2
Todo lo que necesitamos
Siempre viene de tu mano
Tú eres bueno y soberano
Con tus hijos siempre fiel
Tú nos salvaste por tu gracia
Te rendimos alabanza
Con amor y acción de gracias
Te adoramos nuestro Rey

ESTRIBILLO
Cada día cantaremos de tu salvación
De tu gloria contará cada generación
Alzaremos la bandera de tu redención
Tu fidelidad será nuestra canción',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Grande es tu fidelidad')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1WE3sTezpw_7uhFS2JZmMR9t5h1wgDtC5/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Grande es tu fidelidad')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1WE3sTezpw_7uhFS2JZmMR9t5h1wgDtC5/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/15OAvWnWsH3mpJOSj8Btlw91eFmFr83Po/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Grande es tu fidelidad')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/15OAvWnWsH3mpJOSj8Btlw91eFmFr83Po/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN 'D'<>'' THEN 'D' ELSE musical_key END, lyrics='VERSO 1
¿A quién iré en necesidad?
¿A quién iré en busca de paz?
¿Y quien podrá mi vida saciar de verdad?

VERSO 2
¿Quién más tendrá de mi compasión
y entenderá mi corazón?
¿Quién cambiará mi eternidad sino Tú, Jesús?

CORO
Cristo, ¿a dónde más podría ir?
Cristo, ¿qué otro lugar puede existir?
Sólo Tú tienes palabras de amor
Camino al Padre y verdad eres Tú
Cristo, ¿a dónde más podría ir?', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('A quién iré')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'A quién iré','','worship','','','','Músicos','','D','VERSO 1
¿A quién iré en necesidad?
¿A quién iré en busca de paz?
¿Y quien podrá mi vida saciar de verdad?

VERSO 2
¿Quién más tendrá de mi compasión
y entenderá mi corazón?
¿Quién cambiará mi eternidad sino Tú, Jesús?

CORO
Cristo, ¿a dónde más podría ir?
Cristo, ¿qué otro lugar puede existir?
Sólo Tú tienes palabras de amor
Camino al Padre y verdad eres Tú
Cristo, ¿a dónde más podría ir?',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('A quién iré')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1W2IhDuklRG_vqiJP523H-071eQVq-E6p/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('A quién iré')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1W2IhDuklRG_vqiJP523H-071eQVq-E6p/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1uvNCf5BpR-asjqOxIZfsWeVXJ3QtL9ve/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('A quién iré')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1uvNCf5BpR-asjqOxIZfsWeVXJ3QtL9ve/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/15w2qLFEV9qVaZnAzDYTTBK73gtsnbUB9/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('A quién iré')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/15w2qLFEV9qVaZnAzDYTTBK73gtsnbUB9/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1twQ9N6ZSUlUUXPGMwQPm_kl0-WN2iJqA/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('A quién iré')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1twQ9N6ZSUlUUXPGMwQPm_kl0-WN2iJqA/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN 'A'<>'' THEN 'A' ELSE musical_key END, lyrics='VERSO 1
Cuán grande abismo entre nosotros
Cuán alto monte fallé escalar
Con desespero volví al cielo
Y en la noche te hice llamar
Allí en lo oscuro tu amor profundo
Cruzó la sombra y me alcanzó
Ya es consumado y el fin escrito
Mi esperanza está en Jesús

VERSO 2
Quien imagina piedad tan grande
Tan plena gracia al corazón
El Dios eterno dejó su gloria
De mi pecado Él se vistió
La Cruz ha hablado, soy perdonado
El Rey de reyes me adoptó
Señor Hermoso, te pertenezco
Mi esperanza está en Jesús

CORO
Oh Aleluya, sea al que me libertó
Aleluya, de la muerte me arrancó
Las cadenas quebrantó
Y en su Nombre hay salvación
Mi esperanza está en Jesús

VERSO 3
// Y tus promesas fueron selladas
Cuando tu cuerpo resucitó
Desde el silencio tu gran rugido
Quebró el poder de la muerte en mí //
La victoria está en Ti', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Mi esperanza está en Jesús (BT)')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Mi esperanza está en Jesús (BT)','','worship','','','','Músicos','','A','VERSO 1
Cuán grande abismo entre nosotros
Cuán alto monte fallé escalar
Con desespero volví al cielo
Y en la noche te hice llamar
Allí en lo oscuro tu amor profundo
Cruzó la sombra y me alcanzó
Ya es consumado y el fin escrito
Mi esperanza está en Jesús

VERSO 2
Quien imagina piedad tan grande
Tan plena gracia al corazón
El Dios eterno dejó su gloria
De mi pecado Él se vistió
La Cruz ha hablado, soy perdonado
El Rey de reyes me adoptó
Señor Hermoso, te pertenezco
Mi esperanza está en Jesús

CORO
Oh Aleluya, sea al que me libertó
Aleluya, de la muerte me arrancó
Las cadenas quebrantó
Y en su Nombre hay salvación
Mi esperanza está en Jesús

VERSO 3
// Y tus promesas fueron selladas
Cuando tu cuerpo resucitó
Desde el silencio tu gran rugido
Quebró el poder de la muerte en mí //
La victoria está en Ti',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Mi esperanza está en Jesús (BT)')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1uJTJi6mST_aeEbeJFyaZYJwvX-cC1Ylp/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mi esperanza está en Jesús (BT)')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1uJTJi6mST_aeEbeJFyaZYJwvX-cC1Ylp/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1hyPFrD6IHxCzLZWCCgH4j8qkFpj0Gjt1/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mi esperanza está en Jesús (BT)')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1hyPFrD6IHxCzLZWCCgH4j8qkFpj0Gjt1/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1CfgjAdmNovY2I7_CqK9PZTFLQv47wrmk/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mi esperanza está en Jesús (BT)')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1CfgjAdmNovY2I7_CqK9PZTFLQv47wrmk/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1_-PamZsj0hHKm2sidZykpZt5cLP-v3IU/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mi esperanza está en Jesús (BT)')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1_-PamZsj0hHKm2sidZykpZt5cLP-v3IU/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN 'A'<>'' THEN 'A' ELSE musical_key END, lyrics='VERSO
Al que está sentado en el trono
Y al Cordero sea el honor
Sea la gloria, sea la honra
Sea el dominio por los siglos de siglos
(Sólo 2da vez)…Poderoso Dios

CORO
/// Poderoso Dios ///
Mi alma clama por Ti

ESTRIBILLO
// MI alma clama por Ti
Mi alma clama por Ti //', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Poderoso Dios (MW)')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Poderoso Dios (MW)','','worship','','','','Músicos','','A','VERSO
Al que está sentado en el trono
Y al Cordero sea el honor
Sea la gloria, sea la honra
Sea el dominio por los siglos de siglos
(Sólo 2da vez)…Poderoso Dios

CORO
/// Poderoso Dios ///
Mi alma clama por Ti

ESTRIBILLO
// MI alma clama por Ti
Mi alma clama por Ti //',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Poderoso Dios (MW)')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1D8HPJETCkh5aPyV7koWLX5Hwtc8OulPj/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Poderoso Dios (MW)')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1D8HPJETCkh5aPyV7koWLX5Hwtc8OulPj/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1hTR-69hTEzJ5Fb5PsrkmivJKi57SKItZ/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Poderoso Dios (MW)')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1hTR-69hTEzJ5Fb5PsrkmivJKi57SKItZ/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1qp9hZkxk5hPy1qUYiU9NQDcfKBsLmEjY/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Poderoso Dios (MW)')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1qp9hZkxk5hPy1qUYiU9NQDcfKBsLmEjY/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1AchnvZZuo-st4fKqj5Z1UBURYEVEtfGe/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Poderoso Dios (MW)')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1AchnvZZuo-st4fKqj5Z1UBURYEVEtfGe/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN 'A'<>'' THEN 'A' ELSE musical_key END, lyrics='VERSO 1
Culpable, culpable
Sin nada que decir
Gracia, tu gracia
Un mar que vino a mí

CORO
Y mi maldad lavada fue, lavada fue
No queda más, quitada es
Soy libre en Ti, mi culpa fue
Lavada por siempre

VERSO 2
Sin mancha, sin mancha
Limpio ahora soy
Tu sangre, tu sangre
Me cubre y pleno estoy

PUENTE
Precioso manantial
Que limpia mi maldad
No hay otra fuente igual
Sólo de Jesús la sangre', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Lavada por siempre')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Lavada por siempre','','worship','','','','Músicos','','A','VERSO 1
Culpable, culpable
Sin nada que decir
Gracia, tu gracia
Un mar que vino a mí

CORO
Y mi maldad lavada fue, lavada fue
No queda más, quitada es
Soy libre en Ti, mi culpa fue
Lavada por siempre

VERSO 2
Sin mancha, sin mancha
Limpio ahora soy
Tu sangre, tu sangre
Me cubre y pleno estoy

PUENTE
Precioso manantial
Que limpia mi maldad
No hay otra fuente igual
Sólo de Jesús la sangre',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Lavada por siempre')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1jd_V8Sy_XnlKn5_-34RZ8T3geIjSMWH3/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Lavada por siempre')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1jd_V8Sy_XnlKn5_-34RZ8T3geIjSMWH3/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/17ZOZRsCasrsTwLYN2L3DHtK-I4yGqmmZ/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Lavada por siempre')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/17ZOZRsCasrsTwLYN2L3DHtK-I4yGqmmZ/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1ZE_pbqF0WDTLZ9whO905HYwDKpEDV_bL/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Lavada por siempre')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1ZE_pbqF0WDTLZ9whO905HYwDKpEDV_bL/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN 'C'<>'' THEN 'C' ELSE musical_key END, lyrics='VERSO 1
Cómo puede ser que el Bueno y Justo
se hizo hombre y fuera a morir
por el más vil pecador
Cómo siendo yo su enemigo
el sufrimiento en mi lugar tomó
en aquella Cruz

PRE-CORO 1
Y cargó mi maldad sobre Él
Su rectitud, por la fe, mía es

CORO
Aleluya, glorioso intercambio
oh, cuán gran misterio
que por gracia salvo soy
Aleluya, gloria sea a Cristo
por su sacrificio,
declarado justo soy en Él

VERSO 2
Cómo es posible que en Jesús
como a su hijo Él me recibió
y su nombre llevo hoy
Su perfecta vida de obediencia
al Padre al yo creer Él me otorgó
y perdón me dio

PRE-CORO 2
Pues cargó mi maldad sobre Él
Su rectitud, por la fe, mía es', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Glorioso intercambio')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Glorioso intercambio','','worship','','','','Músicos','','C','VERSO 1
Cómo puede ser que el Bueno y Justo
se hizo hombre y fuera a morir
por el más vil pecador
Cómo siendo yo su enemigo
el sufrimiento en mi lugar tomó
en aquella Cruz

PRE-CORO 1
Y cargó mi maldad sobre Él
Su rectitud, por la fe, mía es

CORO
Aleluya, glorioso intercambio
oh, cuán gran misterio
que por gracia salvo soy
Aleluya, gloria sea a Cristo
por su sacrificio,
declarado justo soy en Él

VERSO 2
Cómo es posible que en Jesús
como a su hijo Él me recibió
y su nombre llevo hoy
Su perfecta vida de obediencia
al Padre al yo creer Él me otorgó
y perdón me dio

PRE-CORO 2
Pues cargó mi maldad sobre Él
Su rectitud, por la fe, mía es',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Glorioso intercambio')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1ZOj5M9301oduvF3pFK85SNAU1Wgm6n8H/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Glorioso intercambio')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1ZOj5M9301oduvF3pFK85SNAU1Wgm6n8H/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1mX4OI6L6z94TfSpEAIy16hqBCd3hbRJN/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Glorioso intercambio')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1mX4OI6L6z94TfSpEAIy16hqBCd3hbRJN/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1YlGX6Ot2Ra4joYaaCU0IiPzJpJpZAXwK/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Glorioso intercambio')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1YlGX6Ot2Ra4joYaaCU0IiPzJpJpZAXwK/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Cristo hermoso, pleno y eterno
Hoy recibimos gracia de Ti
A recordarte nos has llamado
Eres la ofrenda del que cree en Ti

CORO 1
Sobre el altar te entregaste
Roto cual pan, vertido cual vino
Maravilloso rescate
Cristo Jesús, hoy recibimos de Ti

VERSO 2
Nos perdonaste, nos diste vida
Incomprensible es Tu bondad
Dios generoso, bueno por siempre
Atesoramos lo que Tú nos das

PUENTE
/// Por tu redención, te alabamos, Cristo
Por este banquete gracias damos ///

CORO 2
Sobre el altar te entregaste
Roto cual pan, vertido cual vino
Maravilloso rescate
Cristo Jesús, ¡Cuánto te amamos!', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Recibimos')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Recibimos','','worship','','','','Músicos','','','VERSO 1
Cristo hermoso, pleno y eterno
Hoy recibimos gracia de Ti
A recordarte nos has llamado
Eres la ofrenda del que cree en Ti

CORO 1
Sobre el altar te entregaste
Roto cual pan, vertido cual vino
Maravilloso rescate
Cristo Jesús, hoy recibimos de Ti

VERSO 2
Nos perdonaste, nos diste vida
Incomprensible es Tu bondad
Dios generoso, bueno por siempre
Atesoramos lo que Tú nos das

PUENTE
/// Por tu redención, te alabamos, Cristo
Por este banquete gracias damos ///

CORO 2
Sobre el altar te entregaste
Roto cual pan, vertido cual vino
Maravilloso rescate
Cristo Jesús, ¡Cuánto te amamos!',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Recibimos')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1DoecRi_N0_Tanhbz2tjil3lWFXYB8iM4/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Recibimos')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1DoecRi_N0_Tanhbz2tjil3lWFXYB8iM4/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1_0dHyO0q_J9HyU_BllwZ73BVRr3f6zBx/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Recibimos')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1_0dHyO0q_J9HyU_BllwZ73BVRr3f6zBx/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN 'D'<>'' THEN 'D' ELSE musical_key END, lyrics='VERSO 1
Tú fuiste el Verbo en el principio, Unigénito de Dios
El misterio de tu gloria revelado en tu amor

CORO 1
// Cuán hermoso su Nombre es //
El Nombre de Jesús mi Rey
Cuán hermoso su Nombre es, nada se iguala a Él
Cuán hermoso su Nombre es, no hay otro Nombre

VERSO 2
Dejaste el cielo por salvarme; me viniste a rescatar
Mi transgresión tú perdonaste; nada nos separará

CORO 2
// Majestuoso su Nombre es //
El Nombre de Jesús mi Rey
Majestuoso su Nombre es, nada se iguala a Él
Majestuoso su Nombre es, no hay otro Nombre

ESTRIBILLO 1
La muerte venciste, el velo partiste
La tumba vacía ahora está
Los cielos declaran, tu gloria proclaman
Resucitaste en majestad

ESTRIBILLO 2
Inigualable, Incomparable
Hoy y por siempre reinarás
Tuyo es el reino, tuya es la gloria
Tuyo el poder y autoridad

CORO 3
// Poderoso su Nombre es //
El Nombre de Jesús mi Rey
Poderoso su Nombre es, nada se iguala a Él
Poderoso su Nombre es, no hay otro Nombre', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Hermoso nombre')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Hermoso nombre','','worship','','','','Músicos','','D','VERSO 1
Tú fuiste el Verbo en el principio, Unigénito de Dios
El misterio de tu gloria revelado en tu amor

CORO 1
// Cuán hermoso su Nombre es //
El Nombre de Jesús mi Rey
Cuán hermoso su Nombre es, nada se iguala a Él
Cuán hermoso su Nombre es, no hay otro Nombre

VERSO 2
Dejaste el cielo por salvarme; me viniste a rescatar
Mi transgresión tú perdonaste; nada nos separará

CORO 2
// Majestuoso su Nombre es //
El Nombre de Jesús mi Rey
Majestuoso su Nombre es, nada se iguala a Él
Majestuoso su Nombre es, no hay otro Nombre

ESTRIBILLO 1
La muerte venciste, el velo partiste
La tumba vacía ahora está
Los cielos declaran, tu gloria proclaman
Resucitaste en majestad

ESTRIBILLO 2
Inigualable, Incomparable
Hoy y por siempre reinarás
Tuyo es el reino, tuya es la gloria
Tuyo el poder y autoridad

CORO 3
// Poderoso su Nombre es //
El Nombre de Jesús mi Rey
Poderoso su Nombre es, nada se iguala a Él
Poderoso su Nombre es, no hay otro Nombre',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Hermoso nombre')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1dXAG2VE4tCQvJApo68XfS9pokc2LYzZ-/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Hermoso nombre')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1dXAG2VE4tCQvJApo68XfS9pokc2LYzZ-/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1yVUonjo0a-Fsb14UxJnZFzrFQYUJZjA-/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Hermoso nombre')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1yVUonjo0a-Fsb14UxJnZFzrFQYUJZjA-/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1BUum-99SS6gS8_Wq-aki7UvfWQdbLtOJ/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Hermoso nombre')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1BUum-99SS6gS8_Wq-aki7UvfWQdbLtOJ/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1Nb7ydeY7q4u8GSy3sf5hZ0SWyi2BJhnM/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Hermoso nombre')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1Nb7ydeY7q4u8GSy3sf5hZ0SWyi2BJhnM/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO
Mi anhelo
Es buscarte día y noche
De tu amor y la ternura
De tu Espíritu Señor

CORO
En tu presencia
Hay plenitud de gozo
En tu presencia
Delicias a tu diestra
Por siempre y para siempre
Me gozo en tu presencia', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Mi anhelo')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Mi anhelo','','worship','','','','Músicos','','','VERSO
Mi anhelo
Es buscarte día y noche
De tu amor y la ternura
De tu Espíritu Señor

CORO
En tu presencia
Hay plenitud de gozo
En tu presencia
Delicias a tu diestra
Por siempre y para siempre
Me gozo en tu presencia',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Mi anhelo')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1vlQUMe_m3RCCnQGnbg7US8QWzDiAQ7t1/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mi anhelo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1vlQUMe_m3RCCnQGnbg7US8QWzDiAQ7t1/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1ioc-iDJZ-2HxdyelT_3cvsmH-K-yuQSP/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mi anhelo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1ioc-iDJZ-2HxdyelT_3cvsmH-K-yuQSP/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Al estar ante Ti, adorando frente al mar de cristal
Entre la multitud, en asombro allí me habré de postrar
Y mi canto uniré a millones proclamándote Rey
Y mi voz oirás entre las multitudes cantar

CORO
Digno es el Cordero de Dios
El que fue inmolado en la Cruz
Digno de la honra y el poder
La sabiduría suya es
Y al que está en el trono sea el honor
Santo, Santo, Santo es el Señor
Reina por los siglos con poder
Todo lo que existe es por Él', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Al estar ante ti')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Al estar ante ti','','worship','','','','Músicos','','','VERSO 1
Al estar ante Ti, adorando frente al mar de cristal
Entre la multitud, en asombro allí me habré de postrar
Y mi canto uniré a millones proclamándote Rey
Y mi voz oirás entre las multitudes cantar

CORO
Digno es el Cordero de Dios
El que fue inmolado en la Cruz
Digno de la honra y el poder
La sabiduría suya es
Y al que está en el trono sea el honor
Santo, Santo, Santo es el Señor
Reina por los siglos con poder
Todo lo que existe es por Él',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Al estar ante ti')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1fbgeyZ5Oy6ly5DqcQYUAgO55oQuFl8rR/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Al estar ante ti')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1fbgeyZ5Oy6ly5DqcQYUAgO55oQuFl8rR/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1AlvUBbrBVR5S1pSKkNCRk3Itu0D2nODQ/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Al estar ante ti')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1AlvUBbrBVR5S1pSKkNCRk3Itu0D2nODQ/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN 'A'<>'' THEN 'A' ELSE musical_key END, lyrics='VERSO 1
Fortaleza hay en pruebas, hay belleza en el dolor
Me sostienes en mis fallas, en tus manos de amor
Y Tú obras en silencio para santificarme
Tú permites mis dolores para confirmar mi fe

CORO
Tus planes son perfectos, Tú no me olvidarás
Estás conmigo en la tempestad
Fiel para siempre, perfecto en amor
Eres Soberano Dios

VERSO 2
Tú eres sabiduría; nadie puede comprender
Y Tú reinas sobre el cielo y tu gracia eterna es
Tú levantas al caído, no se mide tu bondad
Me rodeas y sostienes; tus promesas nunca fallarán

PUENTE
Cuando Satanás quiere herirnos
// Tú buscas nuestro bien //
Para tu gloria
Aún en el camino más oscuro
// Procuras nuestro bien //
Para tu gloria', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Soberano Dios')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Soberano Dios','','worship','','','','Músicos','','A','VERSO 1
Fortaleza hay en pruebas, hay belleza en el dolor
Me sostienes en mis fallas, en tus manos de amor
Y Tú obras en silencio para santificarme
Tú permites mis dolores para confirmar mi fe

CORO
Tus planes son perfectos, Tú no me olvidarás
Estás conmigo en la tempestad
Fiel para siempre, perfecto en amor
Eres Soberano Dios

VERSO 2
Tú eres sabiduría; nadie puede comprender
Y Tú reinas sobre el cielo y tu gracia eterna es
Tú levantas al caído, no se mide tu bondad
Me rodeas y sostienes; tus promesas nunca fallarán

PUENTE
Cuando Satanás quiere herirnos
// Tú buscas nuestro bien //
Para tu gloria
Aún en el camino más oscuro
// Procuras nuestro bien //
Para tu gloria',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Soberano Dios')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1g6Ilozy9htOqQjdDkAXMfi8x1cuUwOFo/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Soberano Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1g6Ilozy9htOqQjdDkAXMfi8x1cuUwOFo/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1EZusxbTxA-5yAEJUSMDeHyjHowwkOmRX/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Soberano Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1EZusxbTxA-5yAEJUSMDeHyjHowwkOmRX/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1JfctR_5sDaKNeFJrnDuaUyPqQ6QQPIc1/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Soberano Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1JfctR_5sDaKNeFJrnDuaUyPqQ6QQPIc1/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1R7Ow43O1J67OhUEo9frENFLMd6iDuIMR/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Soberano Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1R7Ow43O1J67OhUEo9frENFLMd6iDuIMR/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO
Con Tu sangre nos has redimido para nuestro Dios
De todo linaje, pueblo, lengua y nación
Nos has hecho reyes y sacerdotes para nuestro Dios
Y reinaremos sobre la tierra
Gloria al Cordero de Dios

CORO
Exaltad al Cordero de gloria
Adorad al que vive y reina
Adorad al Dios Altísimo
Padre eterno, Cordero de Dios', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Con tu sangre')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Con tu sangre','','worship','','','','Músicos','','','VERSO
Con Tu sangre nos has redimido para nuestro Dios
De todo linaje, pueblo, lengua y nación
Nos has hecho reyes y sacerdotes para nuestro Dios
Y reinaremos sobre la tierra
Gloria al Cordero de Dios

CORO
Exaltad al Cordero de gloria
Adorad al que vive y reina
Adorad al Dios Altísimo
Padre eterno, Cordero de Dios',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Con tu sangre')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1QiQBb9QGkcY15P3OpQgPIjIpx8N9HqJ6/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Con tu sangre')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1QiQBb9QGkcY15P3OpQgPIjIpx8N9HqJ6/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1UudouWpeMbYsTctFqueunvKEfvZyxg1V/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Con tu sangre')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1UudouWpeMbYsTctFqueunvKEfvZyxg1V/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN 'E'<>'' THEN 'E' ELSE musical_key END, lyrics='VERSO 1
Aunque el mal se levante contra mí, no temeré, no temeré
Y aunque vea mi carne perecer, no temeré, no temeré
Si al sufrir se conmueve mi fe, no temeré, no temeré

PRE-CORO
Y diré al Señor: refugio mío, mi fortaleza
Tu Nombre bendeciré y en todo tiempo en Ti confiaré

CORO
Escudo alrededor de mí, no temerá mi corazón
La salvación es del Señor
Mi vida escondida está en Cristo por la eternidad
La salvación es del Señor

VERSO 2
Todo el peso de su ira recayó sobre Jesús, no temeré
Perfecto amor que ha cubierto mi maldad
Y echó fuera mi temor, no temeré

ESTRIBILLO
Mi alma espera en el Señor,
Él es mi roca y mi canción
Me aferro a sus promesas
Que en Cristo ciertas son
La salvación es del Señor
CODA
// La salvación es del Señor //', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('La Salvación es del Señor')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'La Salvación es del Señor','','worship','','','','Músicos','','E','VERSO 1
Aunque el mal se levante contra mí, no temeré, no temeré
Y aunque vea mi carne perecer, no temeré, no temeré
Si al sufrir se conmueve mi fe, no temeré, no temeré

PRE-CORO
Y diré al Señor: refugio mío, mi fortaleza
Tu Nombre bendeciré y en todo tiempo en Ti confiaré

CORO
Escudo alrededor de mí, no temerá mi corazón
La salvación es del Señor
Mi vida escondida está en Cristo por la eternidad
La salvación es del Señor

VERSO 2
Todo el peso de su ira recayó sobre Jesús, no temeré
Perfecto amor que ha cubierto mi maldad
Y echó fuera mi temor, no temeré

ESTRIBILLO
Mi alma espera en el Señor,
Él es mi roca y mi canción
Me aferro a sus promesas
Que en Cristo ciertas son
La salvación es del Señor
CODA
// La salvación es del Señor //',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('La Salvación es del Señor')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1jHc5pZBeoBXKvOL6nP14xYsx74kxpLQp/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('La Salvación es del Señor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1jHc5pZBeoBXKvOL6nP14xYsx74kxpLQp/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/18HzTD1YCrFkgLbaqBXcVUBmEckd7GGPi/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('La Salvación es del Señor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/18HzTD1YCrFkgLbaqBXcVUBmEckd7GGPi/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1YV-rumw_C9XFu-Ube4zuNmvWC955VMjQ/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('La Salvación es del Señor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1YV-rumw_C9XFu-Ube4zuNmvWC955VMjQ/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1xBzT9pRC3rcSWK0zlX42cWAx0WZ-CNS1/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('La Salvación es del Señor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1xBzT9pRC3rcSWK0zlX42cWAx0WZ-CNS1/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO
Digno eres de gloria y alabanza
Levantamos nuestras manos
Adorándote, Señor

CORO
Grande eres Tú
Grandes tus milagros son
No hay otro como Tú
No hay otro como Tú', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Digno eres de gloria')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Digno eres de gloria','','worship','','','','Músicos','','','VERSO
Digno eres de gloria y alabanza
Levantamos nuestras manos
Adorándote, Señor

CORO
Grande eres Tú
Grandes tus milagros son
No hay otro como Tú
No hay otro como Tú',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Digno eres de gloria')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1hJ841gxLNd8vbG-dP-JNepdlcOneEEZt/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Digno eres de gloria')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1hJ841gxLNd8vbG-dP-JNepdlcOneEEZt/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1SFyp60IdfMKlkMkP8F74BzzY8t0tR_s-/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Digno eres de gloria')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1SFyp60IdfMKlkMkP8F74BzzY8t0tR_s-/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1UNTvhfVPiaw9Twr6ZGeozuoF0x4olQiK/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Digno eres de gloria')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1UNTvhfVPiaw9Twr6ZGeozuoF0x4olQiK/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO
Como el ciervo busca por las aguas
Así clama mi alma por Ti, Señor
Día y noche yo tengo sed de Ti
Y solo a Ti buscaré

CORO
Lléname, lléname Señor
Dame más, más de tu amor
Yo tengo sed sólo de Ti
Lléname Señor', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Como el ciervo')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Como el ciervo','','worship','','','','Músicos','','','VERSO
Como el ciervo busca por las aguas
Así clama mi alma por Ti, Señor
Día y noche yo tengo sed de Ti
Y solo a Ti buscaré

CORO
Lléname, lléname Señor
Dame más, más de tu amor
Yo tengo sed sólo de Ti
Lléname Señor',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Como el ciervo')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1MTbCnm1E9FoJTgNsLBxUUC9QaZAxlX1Z/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Como el ciervo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1MTbCnm1E9FoJTgNsLBxUUC9QaZAxlX1Z/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1ce4YgGF1m_Ja8SwRWrGgjBImUm6uibVE/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Como el ciervo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1ce4YgGF1m_Ja8SwRWrGgjBImUm6uibVE/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO
Yo entro al lugar más Santo,
A través del Cordero de Dios
Y vengo tan solo a adorarte,
Yo entro a honrar al Yo Soy

CORO 1
Dios te adoro a Ti,
Te adoro a Ti
Dios te adoro a Ti,
Te adoro a Ti

CORO 2
Pues tu Nombre es Santo,
Santo, Dios
Pues tu Nombre es Santo,
Santo, Dios', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Tu Nombre es Santo')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Tu Nombre es Santo','','worship','','','','Músicos','','','VERSO
Yo entro al lugar más Santo,
A través del Cordero de Dios
Y vengo tan solo a adorarte,
Yo entro a honrar al Yo Soy

CORO 1
Dios te adoro a Ti,
Te adoro a Ti
Dios te adoro a Ti,
Te adoro a Ti

CORO 2
Pues tu Nombre es Santo,
Santo, Dios
Pues tu Nombre es Santo,
Santo, Dios',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Tu Nombre es Santo')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1DrDevglD5fut0kn11FLGrI8-FcPHeySp/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Tu Nombre es Santo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1DrDevglD5fut0kn11FLGrI8-FcPHeySp/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1Bp38ElMf-eoYIRgpLzDMr89hICV9s098/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Tu Nombre es Santo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1Bp38ElMf-eoYIRgpLzDMr89hICV9s098/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Señor, mi Redentor y Roca; gran tesoro de mi corazón
Mi Dios, como Tú no hay otro; sólo en Ti hay gozo y salvación
Tu amor, más alto que los cielos, y tu Gracia, más honda que el mar
Tu ley es mi sabiduría, mi bien mayor y mi necesidad

VERSO 2
Señor, mi Redentor y Roca; de mi vida fuerte defensor
Señor, Tú eres mi espada contra el mal; mi escudo protector
Mi canción si acechan enemigos, esperanza en medio del dolor
Mi bien en todo sufrimiento, refugio fiel en densa oscuridad

VERSO 3
Señor, mi Redentor y Roca; de mi ruina dulce Salvador
Mi cruz y culpa en tus Hombros, Tú por mí sufriste hasta morir
Mas Tú venciste a la muerte, en Ti encuentro libertad
Mas Tú venciste a la muerte, en Ti encuentro libertad

FINAL
Señor, mi Redentor y Roca;
// Quiero vivir mis días para Ti //', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Señor, mi Redentor y Roca')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Señor, mi Redentor y Roca','','worship','','','','Músicos','','','VERSO 1
Señor, mi Redentor y Roca; gran tesoro de mi corazón
Mi Dios, como Tú no hay otro; sólo en Ti hay gozo y salvación
Tu amor, más alto que los cielos, y tu Gracia, más honda que el mar
Tu ley es mi sabiduría, mi bien mayor y mi necesidad

VERSO 2
Señor, mi Redentor y Roca; de mi vida fuerte defensor
Señor, Tú eres mi espada contra el mal; mi escudo protector
Mi canción si acechan enemigos, esperanza en medio del dolor
Mi bien en todo sufrimiento, refugio fiel en densa oscuridad

VERSO 3
Señor, mi Redentor y Roca; de mi ruina dulce Salvador
Mi cruz y culpa en tus Hombros, Tú por mí sufriste hasta morir
Mas Tú venciste a la muerte, en Ti encuentro libertad
Mas Tú venciste a la muerte, en Ti encuentro libertad

FINAL
Señor, mi Redentor y Roca;
// Quiero vivir mis días para Ti //',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Señor, mi Redentor y Roca')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1RwXfk3xPgUaH8Vqn42sp2rZPYhWiHClJ/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Señor, mi Redentor y Roca')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1RwXfk3xPgUaH8Vqn42sp2rZPYhWiHClJ/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1GVmt6gwZITauDjvU7r2YBlOsRuyGIufI/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Señor, mi Redentor y Roca')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1GVmt6gwZITauDjvU7r2YBlOsRuyGIufI/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN 'G'<>'' THEN 'G' ELSE musical_key END, lyrics='VERSO
Mil generaciones se postran a adorarle
Le cantan al Cordero que venció
Los que nos precedieron y los que en Él creerán
Le cantarán a Aquel que ya venció

PUENTE
Tu Nombre es más alto
Tu Nombre es más grande
Tu Nombre sobre todo es
Sean tronos, dominios, poderes, potestades
Tu Nombre sobre todo es

CORO 1
Claman ángeles: ¡Santo!
Clama la creación: ¡Santo!
Exaltado Dios, Santo
Santo por siempre

CORO 2
Canta el pueblo al Rey: ¡Santo!
Soberano es Él, Santo
Y por siempre es Santo
Santo por siempre

VERSO 2
Si te ha perdonado y tienes salvación
Cántale al Cordero que venció
Si te ha libertado, su nombre ha puesto en ti
Cántale al Cordero que venció
Cantaremos siempre, amén

FINAL
Y por siempre es Santo
Santo por siempre', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Santo por siempre')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Santo por siempre','','worship','','','','Músicos','','G','VERSO
Mil generaciones se postran a adorarle
Le cantan al Cordero que venció
Los que nos precedieron y los que en Él creerán
Le cantarán a Aquel que ya venció

PUENTE
Tu Nombre es más alto
Tu Nombre es más grande
Tu Nombre sobre todo es
Sean tronos, dominios, poderes, potestades
Tu Nombre sobre todo es

CORO 1
Claman ángeles: ¡Santo!
Clama la creación: ¡Santo!
Exaltado Dios, Santo
Santo por siempre

CORO 2
Canta el pueblo al Rey: ¡Santo!
Soberano es Él, Santo
Y por siempre es Santo
Santo por siempre

VERSO 2
Si te ha perdonado y tienes salvación
Cántale al Cordero que venció
Si te ha libertado, su nombre ha puesto en ti
Cántale al Cordero que venció
Cantaremos siempre, amén

FINAL
Y por siempre es Santo
Santo por siempre',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Santo por siempre')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1Sbb96iEBPWtU3J9Te3Y3aqCGWML1lPQe/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Santo por siempre')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1Sbb96iEBPWtU3J9Te3Y3aqCGWML1lPQe/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1M0ph_2BPtiE5_IiwrhwtaIfEPs5BCl7Y/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Santo por siempre')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1M0ph_2BPtiE5_IiwrhwtaIfEPs5BCl7Y/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1ygdxgPmRAYUktwtQnwKc3FM7UW1TtZgo/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Santo por siempre')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1ygdxgPmRAYUktwtQnwKc3FM7UW1TtZgo/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1OpXagumGYhMk1c8uoZrR2Jo1bQYURtiq/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Santo por siempre')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1OpXagumGYhMk1c8uoZrR2Jo1bQYURtiq/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Hay un lugar donde su amor reinando está
Corrientes de gracia fluyen con libertad
Donde su amor es sin igual
Fluyendo está como un caudal

CORO
A los pies de la cruz rindo todo aquí
Asombrado estoy, asombrado estoy
Cuando rojo fue tu amor, blanca fue mi maldad
Debo todo a Ti, debo todo a Ti
Jesús

VERSO 2
Hay un lugar donde la maldad pierde su poder
Mi corazón tiene paz con Dios y su perdón
Donde su amor es sin igual
Fluyendo está como un caudal

PUENTE
Mi fe está en Ti y en tu santidad
Hoy me rindo, hoy me rindo
Mis brazos abro a Ti, eres mi Salvador
Hoy me rindo, hoy me rindo', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Rojo fue tu amor')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Rojo fue tu amor','','worship','','','','Músicos','','','VERSO 1
Hay un lugar donde su amor reinando está
Corrientes de gracia fluyen con libertad
Donde su amor es sin igual
Fluyendo está como un caudal

CORO
A los pies de la cruz rindo todo aquí
Asombrado estoy, asombrado estoy
Cuando rojo fue tu amor, blanca fue mi maldad
Debo todo a Ti, debo todo a Ti
Jesús

VERSO 2
Hay un lugar donde la maldad pierde su poder
Mi corazón tiene paz con Dios y su perdón
Donde su amor es sin igual
Fluyendo está como un caudal

PUENTE
Mi fe está en Ti y en tu santidad
Hoy me rindo, hoy me rindo
Mis brazos abro a Ti, eres mi Salvador
Hoy me rindo, hoy me rindo',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Rojo fue tu amor')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1jzTSkxBu6AECH60UuVtzrIomBbCtnDXz/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Rojo fue tu amor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1jzTSkxBu6AECH60UuVtzrIomBbCtnDXz/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/19L5metuEcylRCZJMnRuQmdPmN-gVQjKI/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Rojo fue tu amor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/19L5metuEcylRCZJMnRuQmdPmN-gVQjKI/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
¿Quién soy yo para que el gran Rey me acepte así?
Me encontró en mi perdición, su amor por mí
Oh, su amor por mí

CORO
Libre soy en Él, libre en verdad
Soy hijo de Dios, sí lo soy
En tu casa Dios sitio hay para mí
Soy hijo de Dios, sí lo soy

VERSO 2
Libre soy Él me rescató, su gracia en mí
Aun siendo yo pecador Él murió por mí
Él murió por mí

PUENTE
Escogido, perdonado
Yo soy quien dices que soy
Vas conmigo, a mi lado
Yo soy quien dices que soy', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Quien dices que soy')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Quien dices que soy','','worship','','','','Músicos','','','VERSO 1
¿Quién soy yo para que el gran Rey me acepte así?
Me encontró en mi perdición, su amor por mí
Oh, su amor por mí

CORO
Libre soy en Él, libre en verdad
Soy hijo de Dios, sí lo soy
En tu casa Dios sitio hay para mí
Soy hijo de Dios, sí lo soy

VERSO 2
Libre soy Él me rescató, su gracia en mí
Aun siendo yo pecador Él murió por mí
Él murió por mí

PUENTE
Escogido, perdonado
Yo soy quien dices que soy
Vas conmigo, a mi lado
Yo soy quien dices que soy',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Quien dices que soy')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1rddEMrrQV1Jfm7stgDS7Bu2hoBgfUZ-d/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Quien dices que soy')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1rddEMrrQV1Jfm7stgDS7Bu2hoBgfUZ-d/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/10qecCuYfvPvOd0B-V-btbMmaUX2CqjxY/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Quien dices que soy')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/10qecCuYfvPvOd0B-V-btbMmaUX2CqjxY/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/17UV4xMulw3fBd_B-b98w0fZjIWZ3MEML/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Quien dices que soy')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/17UV4xMulw3fBd_B-b98w0fZjIWZ3MEML/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/198MSxN9OCmNpRTuajIw-TcN61ILriEl5/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Quien dices que soy')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/198MSxN9OCmNpRTuajIw-TcN61ILriEl5/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO
Al contemplar tu obra en la Cruz
Tanto amor derramado, y todo por mí
Con gratitud me quiero acercar
Sólo tengo mi vida, acéptala

PRE-CORO
No sé cómo expresarme ante tu hermosura
Rodeada de gloria y poder
Necesito decirte lo que siento ahora
Me acerco a Ti, al santo lugar

CORO 1
Precioso Jesús, mi Redentor
Amado Señor, eres todo para mí
Te adoraré cada día de mi vida
No puedo vivir si no estás junto a mí

CORO 2
Precioso Jesús…
Amado Señor…
Te adoraré cada día de mi vida
No puedo vivir si no estás junto a mí', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Precioso Jesús')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Precioso Jesús','','worship','','','','Músicos','','','VERSO
Al contemplar tu obra en la Cruz
Tanto amor derramado, y todo por mí
Con gratitud me quiero acercar
Sólo tengo mi vida, acéptala

PRE-CORO
No sé cómo expresarme ante tu hermosura
Rodeada de gloria y poder
Necesito decirte lo que siento ahora
Me acerco a Ti, al santo lugar

CORO 1
Precioso Jesús, mi Redentor
Amado Señor, eres todo para mí
Te adoraré cada día de mi vida
No puedo vivir si no estás junto a mí

CORO 2
Precioso Jesús…
Amado Señor…
Te adoraré cada día de mi vida
No puedo vivir si no estás junto a mí',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Precioso Jesús')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1CqZjGNgnu7EC_wePVj_qe6UKamVZ468J/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Precioso Jesús')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1CqZjGNgnu7EC_wePVj_qe6UKamVZ468J/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/11JavupG105Z7-4tHMYTWw7WW6QjOo9za/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Precioso Jesús')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/11JavupG105Z7-4tHMYTWw7WW6QjOo9za/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1t6LasuZDVqgxYo5GbtIbWzWXXXNdGaSj/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Precioso Jesús')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1t6LasuZDVqgxYo5GbtIbWzWXXXNdGaSj/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN 'D'<>'' THEN 'D' ELSE musical_key END, lyrics='VERSO 1
Alfa, Omega, Él que era, es y quien vendrá
Quien vive y reina, y el cielo adora sin cesar
Tu nombre y gloria es la canción
Que rodea el trono hoy, se escucha

CORO
Santo, Santo, Todopoderoso
Digno es Él de adoración
Al Cordero que crucificado fue
Sea la gloria, Su nombre sobre todo es
Sobre todo es

VERSO 2
Sus ojos como fuego y su rostro brilla como el sol
Su voz es poderosa, ruge como las olas del mar
Y al mirarte cae todo ser
Ante tu gran majestad y canta

VERSO 3
Con tu sangre has comprado gente de toda lengua y nación
Toda rodilla a Ti se doblará, toda lengua te confesará, Señor
Has vencido la muerte y la maldad
Y en victoria reinarás por siempre', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Nombre sobre todo')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Nombre sobre todo','','worship','','','','Músicos','','D','VERSO 1
Alfa, Omega, Él que era, es y quien vendrá
Quien vive y reina, y el cielo adora sin cesar
Tu nombre y gloria es la canción
Que rodea el trono hoy, se escucha

CORO
Santo, Santo, Todopoderoso
Digno es Él de adoración
Al Cordero que crucificado fue
Sea la gloria, Su nombre sobre todo es
Sobre todo es

VERSO 2
Sus ojos como fuego y su rostro brilla como el sol
Su voz es poderosa, ruge como las olas del mar
Y al mirarte cae todo ser
Ante tu gran majestad y canta

VERSO 3
Con tu sangre has comprado gente de toda lengua y nación
Toda rodilla a Ti se doblará, toda lengua te confesará, Señor
Has vencido la muerte y la maldad
Y en victoria reinarás por siempre',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Nombre sobre todo')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1zbJvB9Mohq8bo2LQZ_rVPFBdhib9hX3c/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Nombre sobre todo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1zbJvB9Mohq8bo2LQZ_rVPFBdhib9hX3c/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1RxofAPhqYd6Rlau2kFaCIcPuv7miItYs/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Nombre sobre todo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1RxofAPhqYd6Rlau2kFaCIcPuv7miItYs/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1x8zJK6h73JSdxTBWJpm9DOq9e7fk7q4S/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Nombre sobre todo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1x8zJK6h73JSdxTBWJpm9DOq9e7fk7q4S/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Que grande amor y redención es Cristo
No hay nada más que el cielo pueda dar
Mi rectitud, mi libertad y gozo
Mi gracia es Él, mi eterna y dulce paz

CORO 1
Me aferro a Él, Jesús es mi esperanza
Vivo en Él, por siempre suyo soy
Asombroso es cantar: Mío es en verdad
No soy yo, sino en Cristo en mí

VERSO 2
Tinieblas hay, más no soy olvidado
Pues junto a mí El Salvador está
Si débil, con gozo en Él avanzo
Pues Su poder en mí se mostrará

CORO 2
Me aferro a Él, es mi pastor y escudo
Por profundos valles me guiará
Él la noche venció, Su victoria me dio
No soy yo, sino Cristo en míEQUIPO DE ALABANZA “IGLESIA BÍBLICA GRACIA INAGOTABLE”
NO SOY YO, SINO CRISTO EN MÍ
(continuación)

VERSO 3
No temeré, he sido perdonado
Seguro estoy, el precio ya pagó
Su sangre dio, sufrió por mis pecados
Resucitó, la muerte derrotó

CORO 3
Me aferro a Él, ya no soy condenado
Es Jesús mi fiel intercesor
Las cadenas rompió, libertad me otorgó
No soy yo, sino Cristo en mí

VERSO 4
Quiero seguir a Cristo mientras viva
Pues prometió llevarme hasta su hogar
Estando aquí renueva Él mi vida
Hasta llegar al gozo eternal

CORO 4
Me aferro a Él, mi única esperanza
A Jesús, la gloria y el honor
Cuando llegue al final estos labios dirán
No soy yo, sino Cristo en mí

FINAL
Cuando llegue al final estos labios dirán
No soy yo, sino Cristo en mí
No soy yo, sino Cristo en mí', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('No soy yo, sino Cristo en mí')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'No soy yo, sino Cristo en mí','','worship','','','','Músicos','','','VERSO 1
Que grande amor y redención es Cristo
No hay nada más que el cielo pueda dar
Mi rectitud, mi libertad y gozo
Mi gracia es Él, mi eterna y dulce paz

CORO 1
Me aferro a Él, Jesús es mi esperanza
Vivo en Él, por siempre suyo soy
Asombroso es cantar: Mío es en verdad
No soy yo, sino en Cristo en mí

VERSO 2
Tinieblas hay, más no soy olvidado
Pues junto a mí El Salvador está
Si débil, con gozo en Él avanzo
Pues Su poder en mí se mostrará

CORO 2
Me aferro a Él, es mi pastor y escudo
Por profundos valles me guiará
Él la noche venció, Su victoria me dio
No soy yo, sino Cristo en míEQUIPO DE ALABANZA “IGLESIA BÍBLICA GRACIA INAGOTABLE”
NO SOY YO, SINO CRISTO EN MÍ
(continuación)

VERSO 3
No temeré, he sido perdonado
Seguro estoy, el precio ya pagó
Su sangre dio, sufrió por mis pecados
Resucitó, la muerte derrotó

CORO 3
Me aferro a Él, ya no soy condenado
Es Jesús mi fiel intercesor
Las cadenas rompió, libertad me otorgó
No soy yo, sino Cristo en mí

VERSO 4
Quiero seguir a Cristo mientras viva
Pues prometió llevarme hasta su hogar
Estando aquí renueva Él mi vida
Hasta llegar al gozo eternal

CORO 4
Me aferro a Él, mi única esperanza
A Jesús, la gloria y el honor
Cuando llegue al final estos labios dirán
No soy yo, sino Cristo en mí

FINAL
Cuando llegue al final estos labios dirán
No soy yo, sino Cristo en mí
No soy yo, sino Cristo en mí',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('No soy yo, sino Cristo en mí')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/108WJ95VeYxUK6OtZ0VJzz7vEt4_dh8GO/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('No soy yo, sino Cristo en mí')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/108WJ95VeYxUK6OtZ0VJzz7vEt4_dh8GO/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1YMa2Mrfa1M9rLQUNPkPhUNN2kGV36KbD/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('No soy yo, sino Cristo en mí')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1YMa2Mrfa1M9rLQUNPkPhUNN2kGV36KbD/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO
Cristo Jesús
Eres mi plenitud
Cristo Jesús
Eres mi plenitud

CORO
Si te tengo a Ti lo tengo todo
Mi amado, mi tesoro
Fuera de Ti nada deseo
Señor', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Mi plenitud')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Mi plenitud','','worship','','','','Músicos','','','VERSO
Cristo Jesús
Eres mi plenitud
Cristo Jesús
Eres mi plenitud

CORO
Si te tengo a Ti lo tengo todo
Mi amado, mi tesoro
Fuera de Ti nada deseo
Señor',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Mi plenitud')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1h4aYotROlLFbDUM_je9BLMXeazV1pewo/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mi plenitud')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1h4aYotROlLFbDUM_je9BLMXeazV1pewo/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1KV6DxuuoUNkwSrwidnebKAGFcxYBNJUk/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mi plenitud')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1KV6DxuuoUNkwSrwidnebKAGFcxYBNJUk/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO
Anhelo conocerte más
Vivir en santidad, en intimidad
Contigo siempre quiero estar
Tu gloria contemplar por la eternidad

CORO
// Lo único que quiero es adorarte //
Vengo a Tus pies para entregar mi corazón
// Lo único que quiero es agradarte //
Por siempre cantaré de Tu amor

PUENTE
Amor que me rescató, que me limpió
Que me da vida eterna
Tu sangre abrió el camino
Nunca se cerrará, tengo libertad', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Lo único que quiero')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Lo único que quiero','','worship','','','','Músicos','','','VERSO
Anhelo conocerte más
Vivir en santidad, en intimidad
Contigo siempre quiero estar
Tu gloria contemplar por la eternidad

CORO
// Lo único que quiero es adorarte //
Vengo a Tus pies para entregar mi corazón
// Lo único que quiero es agradarte //
Por siempre cantaré de Tu amor

PUENTE
Amor que me rescató, que me limpió
Que me da vida eterna
Tu sangre abrió el camino
Nunca se cerrará, tengo libertad',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Lo único que quiero')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1UJcODwyo9Fd0ecsbOV7y5Ou9LP0RtiSE/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Lo único que quiero')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1UJcODwyo9Fd0ecsbOV7y5Ou9LP0RtiSE/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1RhszPpQ4YOzv9iHGEHPKzEam-FdvA1pJ/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Lo único que quiero')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1RhszPpQ4YOzv9iHGEHPKzEam-FdvA1pJ/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN 'E'<>'' THEN 'E' ELSE musical_key END, lyrics='VERSO 1
Fuimos llamados a estar unidos
En armonía y humildad
Por gracia somos redimidos
Para tu iglesia edificar

PRE-CORO
Un Espíritu, una fe, un bautismo, un Señor
Es nuestro clamor en un mismo corazón

CORO
Como Tú eres uno, haznos uno Señor
Unidos en un cuerpo, un reflejo de tu Amor
En tu Nombre guárdanos, guíanos
Y haznos uno

VERSO 2
En Cristo somos una familia
Para servirnos en sumisión
Y ser un eco del evangelio
Y así cumplir su comisión

PUENTE
/// Unidad, unidad
Unidad, unidad ///', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Haznos uno')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Haznos uno','','worship','','','','Músicos','','E','VERSO 1
Fuimos llamados a estar unidos
En armonía y humildad
Por gracia somos redimidos
Para tu iglesia edificar

PRE-CORO
Un Espíritu, una fe, un bautismo, un Señor
Es nuestro clamor en un mismo corazón

CORO
Como Tú eres uno, haznos uno Señor
Unidos en un cuerpo, un reflejo de tu Amor
En tu Nombre guárdanos, guíanos
Y haznos uno

VERSO 2
En Cristo somos una familia
Para servirnos en sumisión
Y ser un eco del evangelio
Y así cumplir su comisión

PUENTE
/// Unidad, unidad
Unidad, unidad ///',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Haznos uno')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1k3kWAqFuRC92c5wd3YbHyONuglz566oo/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Haznos uno')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1k3kWAqFuRC92c5wd3YbHyONuglz566oo/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1wJrnwy_OI7bXBey-gajZHA8XT7iNx6VB/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Haznos uno')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1wJrnwy_OI7bXBey-gajZHA8XT7iNx6VB/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/17N_Ib5TbkblQdLkPP2PhG2IW2episPFX/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Haznos uno')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/17N_Ib5TbkblQdLkPP2PhG2IW2episPFX/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/14bqwv2ufk25Mu7vMwwpzmCklwtdUCgE8/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Haznos uno')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/14bqwv2ufk25Mu7vMwwpzmCklwtdUCgE8/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO
Eres mi respirar, eres mi respirar
Dios Tu presencia vive en mi
Eres mi pan, Señor, eres mi pan, Señor
Dios tus palabras son para mi

CORO
Y yo te anhelo Señor
Estoy perdido sin Ti', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Eres mi respirar')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Eres mi respirar','','worship','','','','Músicos','','','VERSO
Eres mi respirar, eres mi respirar
Dios Tu presencia vive en mi
Eres mi pan, Señor, eres mi pan, Señor
Dios tus palabras son para mi

CORO
Y yo te anhelo Señor
Estoy perdido sin Ti',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Eres mi respirar')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1S0a_PGh_d7CxmkjNedCb1HUjbP-ber-H/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Eres mi respirar')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1S0a_PGh_d7CxmkjNedCb1HUjbP-ber-H/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1sCJjWSiwL2EaB3FXpxDxssUXhl5byI7s/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Eres mi respirar')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1sCJjWSiwL2EaB3FXpxDxssUXhl5byI7s/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO
Jesucristo, reinas con poder
Soberano, victorioso rey
Ni la muerte pudo detener
Tu poder para vencer

CORO
Dios de lo imposible, te adoramos
Eres invencible, Soberano
Tuya es toda la gloria
Tuyo es todo el honor', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Dios de lo imposible')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Dios de lo imposible','','worship','','','','Músicos','','','VERSO
Jesucristo, reinas con poder
Soberano, victorioso rey
Ni la muerte pudo detener
Tu poder para vencer

CORO
Dios de lo imposible, te adoramos
Eres invencible, Soberano
Tuya es toda la gloria
Tuyo es todo el honor',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Dios de lo imposible')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/13x86YJORArWKS5D65j2eqakPU350b_5O/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Dios de lo imposible')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/13x86YJORArWKS5D65j2eqakPU350b_5O/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1K2aTg7pSVuuX_sH0LximLSRU7N_yKTj-/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Dios de lo imposible')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1K2aTg7pSVuuX_sH0LximLSRU7N_yKTj-/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN 'E♭'<>'' THEN 'E♭' ELSE musical_key END, lyrics='VERSO 1
Cargaste Tú mi cruz
Mi libertad con tu vida compraste
Y ahora tuyo soy
Proclamaré tu bondad para siempre

CORO
Digno de alabar, Cristo
Nombre sin igual, Digno de alabar
Digno de alabar, Cristo
Nombre sin igual, Digno de alabar

VERSO 2
Vergüenza huye hoy
Rendido estoy ante tu amor innegable
Tu gracia eterna es
Proclamaré tu bondad para siempre

ESTRIBILLO
Sé exaltado hoy en los cielos
Ven y llena este lugar
Eres digno de alabar
No hay otro nombre igual', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Digno de alabar')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Digno de alabar','','worship','','','','Músicos','','E♭','VERSO 1
Cargaste Tú mi cruz
Mi libertad con tu vida compraste
Y ahora tuyo soy
Proclamaré tu bondad para siempre

CORO
Digno de alabar, Cristo
Nombre sin igual, Digno de alabar
Digno de alabar, Cristo
Nombre sin igual, Digno de alabar

VERSO 2
Vergüenza huye hoy
Rendido estoy ante tu amor innegable
Tu gracia eterna es
Proclamaré tu bondad para siempre

ESTRIBILLO
Sé exaltado hoy en los cielos
Ven y llena este lugar
Eres digno de alabar
No hay otro nombre igual',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Digno de alabar')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1AviHySQVbbTYhNBhdUIEk2kIAM3C-RDR/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Digno de alabar')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1AviHySQVbbTYhNBhdUIEk2kIAM3C-RDR/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/154dIjpgEGAjWwsQ3-4kxNzjZUvSEqbgy/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Digno de alabar')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/154dIjpgEGAjWwsQ3-4kxNzjZUvSEqbgy/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1A6_FOHCdx4Hm020-6wWifwJknLb4pvBB/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Digno de alabar')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1A6_FOHCdx4Hm020-6wWifwJknLb4pvBB/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1OM92BJKWGf6caUd-H4HdRH0AvuG5lxh7/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Digno de alabar')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1OM92BJKWGf6caUd-H4HdRH0AvuG5lxh7/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
De tal manera me amó
Que su vida no escatimó
Hasta el final Él se entregó
Y a la muerte fue porque Él me amó

VERSO 2
De tal manera me amó
Que no hay forma en que podré pagar
El precio de su grande amor
Pero toda mi alma quiero dar

CORO
Por su amor yo viviré
De su amor yo cantaré
Con mi Jesús caminaré
Porque Él me amó a mí
Por su amor yo viviré
De su amor yo cantaré
Con mi Jesús caminaré
Porque Él murió por mí
Le seguiré', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('De tal manera')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'De tal manera','','worship','','','','Músicos','','','VERSO 1
De tal manera me amó
Que su vida no escatimó
Hasta el final Él se entregó
Y a la muerte fue porque Él me amó

VERSO 2
De tal manera me amó
Que no hay forma en que podré pagar
El precio de su grande amor
Pero toda mi alma quiero dar

CORO
Por su amor yo viviré
De su amor yo cantaré
Con mi Jesús caminaré
Porque Él me amó a mí
Por su amor yo viviré
De su amor yo cantaré
Con mi Jesús caminaré
Porque Él murió por mí
Le seguiré',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('De tal manera')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1fEBuf4zv7WGZNK2LJqePgPtqYtb-o0UW/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('De tal manera')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1fEBuf4zv7WGZNK2LJqePgPtqYtb-o0UW/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/18Wgd_w2MC587WCY5nfnhw9vs7aQ4gBAk/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('De tal manera')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/18Wgd_w2MC587WCY5nfnhw9vs7aQ4gBAk/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1liJ3O6x1UyVzbnuUWpRb32sSXqMNqaoa/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('De tal manera')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1liJ3O6x1UyVzbnuUWpRb32sSXqMNqaoa/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1WLtIodHvywByDfk7zywhGmzBb22Bp0_u/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('De tal manera')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1WLtIodHvywByDfk7zywhGmzBb22Bp0_u/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
El esplendor de un Rey, vestido en majestad
// La Tierra alegre está //
Cubierto está de luz, venció la oscuridad
// Y tiembla a su voz //

CORO 1
Cuán grande es Dios
Cántale: cuán grande es Dios
y todos lo verán cuán grande es Dios

VERSO 2
Día a día Él está, y el tiempo está en Él
// Principio y el fin //
La trinidad en Dios; El Padre, Hijo y Espíritu
// Cordero y el León //

ESTRIBILLO
Tu Nombre sobre todo es
Tu eres digno de alabar
y mi ser dirá cuán grande es Dios

CORO 2
Mi corazón entona la canción
Cuán grande es Él, cuán grande es Él
Mi corazón entona la canción
Cuán grande es Él, cuán grande es Él', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Cuán grande es Dios')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Cuán grande es Dios','','worship','','','','Músicos','','','VERSO 1
El esplendor de un Rey, vestido en majestad
// La Tierra alegre está //
Cubierto está de luz, venció la oscuridad
// Y tiembla a su voz //

CORO 1
Cuán grande es Dios
Cántale: cuán grande es Dios
y todos lo verán cuán grande es Dios

VERSO 2
Día a día Él está, y el tiempo está en Él
// Principio y el fin //
La trinidad en Dios; El Padre, Hijo y Espíritu
// Cordero y el León //

ESTRIBILLO
Tu Nombre sobre todo es
Tu eres digno de alabar
y mi ser dirá cuán grande es Dios

CORO 2
Mi corazón entona la canción
Cuán grande es Él, cuán grande es Él
Mi corazón entona la canción
Cuán grande es Él, cuán grande es Él',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Cuán grande es Dios')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1R3ZbbsRVOkiaGQk-mbUZlWkMT1aiE50t/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Cuán grande es Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1R3ZbbsRVOkiaGQk-mbUZlWkMT1aiE50t/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1kCeoA5pd4YO_73908AsXX7GYKArw_NyL/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Cuán grande es Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1kCeoA5pd4YO_73908AsXX7GYKArw_NyL/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Se escucha el clamor
La creación espera su liberación
Día glorioso en que el Señor
Quitará el pecado y la aflicción
Completa redención
Traerá a aquellos que en la Cruz compró
Pleno gozo y perfección por su gloria y esplendor

CORO
Cristo volverá, todo ojo le verá
Él no tardará, para siempre reinará
Las rodillas se doblarán, toda lengua confesará
Que Jesús es el Señor

VERSO 2
El día llegará
Cuando no habrá más muerte ni temor
No más llanto ni dolor
Toda lágrima Él enjugará
No más oscuridad
Pues su rostro siempre resplandecerá
La injusticia cesará, todo Él restaurará

PUENTE
// Ven Señor, sí, ven Señor //', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Cristo volverá')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Cristo volverá','','worship','','','','Músicos','','','VERSO 1
Se escucha el clamor
La creación espera su liberación
Día glorioso en que el Señor
Quitará el pecado y la aflicción
Completa redención
Traerá a aquellos que en la Cruz compró
Pleno gozo y perfección por su gloria y esplendor

CORO
Cristo volverá, todo ojo le verá
Él no tardará, para siempre reinará
Las rodillas se doblarán, toda lengua confesará
Que Jesús es el Señor

VERSO 2
El día llegará
Cuando no habrá más muerte ni temor
No más llanto ni dolor
Toda lágrima Él enjugará
No más oscuridad
Pues su rostro siempre resplandecerá
La injusticia cesará, todo Él restaurará

PUENTE
// Ven Señor, sí, ven Señor //',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Cristo volverá')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1JTmavRMxZvdEYZ6F_5_FpvwiyKIOKQeL/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Cristo volverá')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1JTmavRMxZvdEYZ6F_5_FpvwiyKIOKQeL/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1qNDboXE2Fj5nR5rxG8h50K78L06jsysA/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Cristo volverá')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1qNDboXE2Fj5nR5rxG8h50K78L06jsysA/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO
Con mis manos levantadas hacia el cielo
Me presento ante Ti hoy mi Señor
Para recibir de Ti la fuerza y el poder
Para vivir junto a Ti

CORO
Llenas hoy mi corazón con tu presencia
Llenas de alegría y paz todo mi ser
De cualquier necesidad Tú me responderás
Porque me amas, me amas', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Con mis manos levantadas')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Con mis manos levantadas','','worship','','','','Músicos','','','VERSO
Con mis manos levantadas hacia el cielo
Me presento ante Ti hoy mi Señor
Para recibir de Ti la fuerza y el poder
Para vivir junto a Ti

CORO
Llenas hoy mi corazón con tu presencia
Llenas de alegría y paz todo mi ser
De cualquier necesidad Tú me responderás
Porque me amas, me amas',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Con mis manos levantadas')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1l0zUxTMwmenKn1OM0OVQN6DDO7Tz1iEa/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Con mis manos levantadas')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1l0zUxTMwmenKn1OM0OVQN6DDO7Tz1iEa/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1v1LKXMfCWi0CrG3121YtZ5VAl2Oe1f7n/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Con mis manos levantadas')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1v1LKXMfCWi0CrG3121YtZ5VAl2Oe1f7n/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN 'C'<>'' THEN 'C' ELSE musical_key END, lyrics='VERSO 1
Padre eterno, declaraste el fin desde el principio
Nadie puede entender tu mente o cuestionarte
¿Tu justicia quién podrá alcanzar?
Inmutable es tu santidad
Mas tu gracia, sublime gracia, me alcanzó

VERSO 2
Padre eterno, por tu amor el Verbo fue hecho carne
El Unigénito, quien sustenta todo el universo
En la Cruz clavó mi transgresión
Con su rectitud Él me vistió
Y ante el trono intercede mi Salvador

CORO
¡Aleluya a nuestro Dios!
Eternamente sea exaltado
Cante toda la creación
Por los siglos de los siglos
Al Trino Dios

VERSO 3
Padre eterno, tu Espíritu me ha restaurado
De la muerte a la eterna vida me ha llamado
Como un sello de mi salvación
Permanece el fiel Consolador
// Me recuerda tus promesas //
Y tu perdón', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Canción de la Trinidad')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Canción de la Trinidad','','worship','','','','Músicos','','C','VERSO 1
Padre eterno, declaraste el fin desde el principio
Nadie puede entender tu mente o cuestionarte
¿Tu justicia quién podrá alcanzar?
Inmutable es tu santidad
Mas tu gracia, sublime gracia, me alcanzó

VERSO 2
Padre eterno, por tu amor el Verbo fue hecho carne
El Unigénito, quien sustenta todo el universo
En la Cruz clavó mi transgresión
Con su rectitud Él me vistió
Y ante el trono intercede mi Salvador

CORO
¡Aleluya a nuestro Dios!
Eternamente sea exaltado
Cante toda la creación
Por los siglos de los siglos
Al Trino Dios

VERSO 3
Padre eterno, tu Espíritu me ha restaurado
De la muerte a la eterna vida me ha llamado
Como un sello de mi salvación
Permanece el fiel Consolador
// Me recuerda tus promesas //
Y tu perdón',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Canción de la Trinidad')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1frcyz_v7gidrCYxqJn-yVs6W3lmuKO8d/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Canción de la Trinidad')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1frcyz_v7gidrCYxqJn-yVs6W3lmuKO8d/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1on1bWyQDiNPKOwDP5aHpX9hoRMNk91R5/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Canción de la Trinidad')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1on1bWyQDiNPKOwDP5aHpX9hoRMNk91R5/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1RWNII13PyQWuSYa8n4d-AvTpl9ezBiVj/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Canción de la Trinidad')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1RWNII13PyQWuSYa8n4d-AvTpl9ezBiVj/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1aMKwPH5mk6ZNQxsd5FiITF3Yy26iv1AE/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Canción de la Trinidad')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1aMKwPH5mk6ZNQxsd5FiITF3Yy26iv1AE/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Aquí estoy te ofrezco todo lo que soy
Aquí estoy, un sacrificio quiero ser
Toma mi ser, mi vida entrego a Ti

CORO
Porque Tú eres mi Dios,
Eres digno de adoración,
Una ofrenda de amor seré para Ti

FINAL
// Para Ti, para Ti //', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Aquí estoy')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Aquí estoy','','worship','','','','Músicos','','','VERSO 1
Aquí estoy te ofrezco todo lo que soy
Aquí estoy, un sacrificio quiero ser
Toma mi ser, mi vida entrego a Ti

CORO
Porque Tú eres mi Dios,
Eres digno de adoración,
Una ofrenda de amor seré para Ti

FINAL
// Para Ti, para Ti //',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Aquí estoy')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1NQzWJUp_j6QRaNDLECw0qDQGjJMy9RbS/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Aquí estoy')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1NQzWJUp_j6QRaNDLECw0qDQGjJMy9RbS/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1mYvmLoRDlHKShjn-UQjrnGX4rqkwu7WX/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Aquí estoy')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1mYvmLoRDlHKShjn-UQjrnGX4rqkwu7WX/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN 'C'<>'' THEN 'C' ELSE musical_key END, lyrics='VERSO 1
Recordaré aquella Cruz
Donde sangró y murió Jesús
Heridas que por mí sufrió
Crucificado Salvador

VERSO 2
Su cuerpo envuelto en dolor
En el sepulcro reposó
En soledad Él se quedó
Jesús, Mesías, el Señor

CORO
Alabaré al Señor mi Dios
Tu Nombre yo proclamaré
Eternamente te cantaré
Señor, Señor mi Dios

VERSO 3
Pero al tercer amanecer
Un gran estruendo se escuchó
¿Dónde está muerte tu aguijón?
Cristo Jesús resucitó

VERSO 4
Muy pronto Él regresará
Su rostro resplandecerá
En su Presencia estaré
Y cara a cara le veré', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Alabaré al Señor')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Alabaré al Señor','','worship','','','','Músicos','','C','VERSO 1
Recordaré aquella Cruz
Donde sangró y murió Jesús
Heridas que por mí sufrió
Crucificado Salvador

VERSO 2
Su cuerpo envuelto en dolor
En el sepulcro reposó
En soledad Él se quedó
Jesús, Mesías, el Señor

CORO
Alabaré al Señor mi Dios
Tu Nombre yo proclamaré
Eternamente te cantaré
Señor, Señor mi Dios

VERSO 3
Pero al tercer amanecer
Un gran estruendo se escuchó
¿Dónde está muerte tu aguijón?
Cristo Jesús resucitó

VERSO 4
Muy pronto Él regresará
Su rostro resplandecerá
En su Presencia estaré
Y cara a cara le veré',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Alabaré al Señor')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1_ZMDRj66QgY2ssI-IEw9siSwKobQsYvr/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Alabaré al Señor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1_ZMDRj66QgY2ssI-IEw9siSwKobQsYvr/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/15lhVJPAAn_1Lm-P7GTcBEnP8keaNnEVw/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Alabaré al Señor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/15lhVJPAAn_1Lm-P7GTcBEnP8keaNnEVw/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1gmriVF4E6mOMrJstRH2aruCKQs_D-uB9/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Alabaré al Señor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1gmriVF4E6mOMrJstRH2aruCKQs_D-uB9/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1oUVhShbrMR4kIMzpG0jWyqQHMupeFDk1/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Alabaré al Señor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1oUVhShbrMR4kIMzpG0jWyqQHMupeFDk1/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN 'C'<>'' THEN 'C' ELSE musical_key END, lyrics='VERSO 1
Todo es tuyo autor de la creación
En los cielos tierra y mar
Todo existe por tu voluntad Señor
A Ti sea la gloria

VERSO 2
Tu consejo prevalecerá
Tu Palabra cumplirás
Soberano eres y no cambiarás
A Ti sea la gloria

CORO
Digno eres de todo el honor
Digno de alabanza y loor
Digno eres de toda la adoración
A Ti sea la gloria

VERSO 3
Eres el principio y el final
Reinas con autoridad
Las naciones a una voz proclamarán
A Ti sea la gloria

ESTRIBILLO
Por siempre y siempre
Tuya es la gloria, oh Dios

VERSO 4
Cuando estemos frente a Ti, Señor
Las coronas a tus pies
Cantaremos por toda la eternidad
A Ti sea la gloria', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('A Ti sea la gloria')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'A Ti sea la gloria','','worship','','','','Músicos','','C','VERSO 1
Todo es tuyo autor de la creación
En los cielos tierra y mar
Todo existe por tu voluntad Señor
A Ti sea la gloria

VERSO 2
Tu consejo prevalecerá
Tu Palabra cumplirás
Soberano eres y no cambiarás
A Ti sea la gloria

CORO
Digno eres de todo el honor
Digno de alabanza y loor
Digno eres de toda la adoración
A Ti sea la gloria

VERSO 3
Eres el principio y el final
Reinas con autoridad
Las naciones a una voz proclamarán
A Ti sea la gloria

ESTRIBILLO
Por siempre y siempre
Tuya es la gloria, oh Dios

VERSO 4
Cuando estemos frente a Ti, Señor
Las coronas a tus pies
Cantaremos por toda la eternidad
A Ti sea la gloria',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('A Ti sea la gloria')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1abi1HSjej2I3BUJjd5KxTRTcN3WKpbTN/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('A Ti sea la gloria')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1abi1HSjej2I3BUJjd5KxTRTcN3WKpbTN/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1tY4ZO3hKRZJKfC-V9NbMwyk2hzCVt1si/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('A Ti sea la gloria')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1tY4ZO3hKRZJKfC-V9NbMwyk2hzCVt1si/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1XQjPLK4w_-HLL2XrBRv74Htpe2S8becc/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('A Ti sea la gloria')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1XQjPLK4w_-HLL2XrBRv74Htpe2S8becc/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/19FjXjfajqvXYbjartDfZV8LT0vUkC5N1/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('A Ti sea la gloria')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/19FjXjfajqvXYbjartDfZV8LT0vUkC5N1/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO
Quiero conocerte cada día más a Ti
Entrar en tu Presencia y adorar
Revélanos tu gloria, deseamos ir mucho más en Ti
Queremos tu Presencia, Jesús

CORO
Al que está sentado en el trono
Al que vive para siempre y siempre
// Sea la gloria, sea la honra y el poder //

ESTRIBILLO
// Santo, Santo //
Santo eres Tú', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Al que está sentado en el trono')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Al que está sentado en el trono','','worship','','','','Músicos','','','VERSO
Quiero conocerte cada día más a Ti
Entrar en tu Presencia y adorar
Revélanos tu gloria, deseamos ir mucho más en Ti
Queremos tu Presencia, Jesús

CORO
Al que está sentado en el trono
Al que vive para siempre y siempre
// Sea la gloria, sea la honra y el poder //

ESTRIBILLO
// Santo, Santo //
Santo eres Tú',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Al que está sentado en el trono')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1qC1pJWNuYvKjZhuzzqT6Vj_J-5net6Me/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Al que está sentado en el trono')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1qC1pJWNuYvKjZhuzzqT6Vj_J-5net6Me/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1Eos0L53MHNLnhst9TnKlmGsSVjRto9Ae/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Al que está sentado en el trono')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1Eos0L53MHNLnhst9TnKlmGsSVjRto9Ae/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='worship', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO
Santo, Santo, eres Dios
Tu gloria ha llenado la tierra
Las naciones den honor
Y alaben tu Nombre Señor

PRE-CORO
Que tu Faz brille en mí
Y que el mundo crea en Ti

CORO 1
Que los cielos canten
Dios eres hermoso, el Universo cantará
Aleluya, a nuestro Rey

CORO 2
Que los cielos canten
Dios eres hermoso, tu Iglesia cantará
Aleluya, a nuestro Rey', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Que los cielos')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Que los cielos','','worship','','','','Músicos','','','VERSO
Santo, Santo, eres Dios
Tu gloria ha llenado la tierra
Las naciones den honor
Y alaben tu Nombre Señor

PRE-CORO
Que tu Faz brille en mí
Y que el mundo crea en Ti

CORO 1
Que los cielos canten
Dios eres hermoso, el Universo cantará
Aleluya, a nuestro Rey

CORO 2
Que los cielos canten
Dios eres hermoso, tu Iglesia cantará
Aleluya, a nuestro Rey',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Que los cielos')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1Qq1j6rveT_i6I6X47xbaNcQae5lKye4r/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Que los cielos')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1Qq1j6rveT_i6I6X47xbaNcQae5lKye4r/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1gd7DA26yxvO3wGZyyKnFj5hRAOdv9yD2/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Que los cielos')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1gd7DA26yxvO3wGZyyKnFj5hRAOdv9yD2/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1WQAeYIJO0W79sGMW5KseRRGMJPYmaxOf/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Que los cielos')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1WQAeYIJO0W79sGMW5KseRRGMJPYmaxOf/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1eiaCKjcVvHNNfYQPbEx_yPM4GfxPjtDV/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Que los cielos')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1eiaCKjcVvHNNfYQPbEx_yPM4GfxPjtDV/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN 'A'<>'' THEN 'A' ELSE musical_key END, lyrics='VERSO 1
Sólo es Tu Palabra, oh Dios
Nuestro cimiento y protección
En cada línea hay verdad
Y en cada página tu Voz

VERSO 2
Sólo por fe venimos hoy
Sin ningún mérito que dar
Por tus promesas, oh Señor
Nuestra esperanza en Cristo está

CORO
Gloria, gloria, la gloria solo a Dios
Gloria, gloria, la gloria solo a Dios

VERSO 3
Sólo en Cristo hay rectitud
Él es quien nos justificó
Toda la ley Él la cumplió
Su obra en la Cruz nos liberó

VERSO 4
Sólo por gracia nos salvó
Lo que hoy somos es por Él
El corazón que esclavo fue
// Por Su poder hoy nuevo es //', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Canción de la Reforma')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Canción de la Reforma','','exaltation','','','','Músicos','','A','VERSO 1
Sólo es Tu Palabra, oh Dios
Nuestro cimiento y protección
En cada línea hay verdad
Y en cada página tu Voz

VERSO 2
Sólo por fe venimos hoy
Sin ningún mérito que dar
Por tus promesas, oh Señor
Nuestra esperanza en Cristo está

CORO
Gloria, gloria, la gloria solo a Dios
Gloria, gloria, la gloria solo a Dios

VERSO 3
Sólo en Cristo hay rectitud
Él es quien nos justificó
Toda la ley Él la cumplió
Su obra en la Cruz nos liberó

VERSO 4
Sólo por gracia nos salvó
Lo que hoy somos es por Él
El corazón que esclavo fue
// Por Su poder hoy nuevo es //',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Canción de la Reforma')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1nbTLicNg5HAECPkx0_5dz38TbIl2tTDC/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Canción de la Reforma')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1nbTLicNg5HAECPkx0_5dz38TbIl2tTDC/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/18xEd28-HQuklu-_IubTwsLrArGUq1W6G/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Canción de la Reforma')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/18xEd28-HQuklu-_IubTwsLrArGUq1W6G/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1Wl9deOnuAeUvwtqyqfjYjhd3T6Mzr4DM/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Canción de la Reforma')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1Wl9deOnuAeUvwtqyqfjYjhd3T6Mzr4DM/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN 'G'<>'' THEN 'G' ELSE musical_key END, lyrics='VERSO 1
Hoy venimos llenos de júbilo y de gratitud
Proclamamos tu fidelidad y tu salvación

VERSO 2
Hoy cantamos de tu gran bondad e infinito amor
Nos has dado plena libertad con tu redención

PRE-CORO
Grande eres Tú y grande son tus obras,
Queremos celebrar, y darte las…

CORO
Gracias, gracias Dios
Por lo que has hecho y por lo que harás
Te damos gracias, gracias Dios
Te exaltamos, Tú eres digno
Oh, gracias Dios

PUENTE
// Tú has sido bueno y tu verdad será
Por las generaciones
Tu misericordia y tu fidelidad
Nunca terminarán //
Te damos…

FINAL
Oh, gracias Dios
Gracias Dios', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Gracias Dios')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Gracias Dios','','exaltation','','','','Músicos','','G','VERSO 1
Hoy venimos llenos de júbilo y de gratitud
Proclamamos tu fidelidad y tu salvación

VERSO 2
Hoy cantamos de tu gran bondad e infinito amor
Nos has dado plena libertad con tu redención

PRE-CORO
Grande eres Tú y grande son tus obras,
Queremos celebrar, y darte las…

CORO
Gracias, gracias Dios
Por lo que has hecho y por lo que harás
Te damos gracias, gracias Dios
Te exaltamos, Tú eres digno
Oh, gracias Dios

PUENTE
// Tú has sido bueno y tu verdad será
Por las generaciones
Tu misericordia y tu fidelidad
Nunca terminarán //
Te damos…

FINAL
Oh, gracias Dios
Gracias Dios',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Gracias Dios')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1uKghWRNc0sQtGZ2LDjtqwn2G4e6WJAKo/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Gracias Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1uKghWRNc0sQtGZ2LDjtqwn2G4e6WJAKo/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1b8kq90U09dsdYRgl-BNJsrHUDEOCSnZf/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Gracias Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1b8kq90U09dsdYRgl-BNJsrHUDEOCSnZf/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1btKdB8-gB1vHm3lQQq6t9oKVe6aSk-Sa/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Gracias Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1btKdB8-gB1vHm3lQQq6t9oKVe6aSk-Sa/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/16obCWcb1BPmv5igS-MURi-Dv1oJk7Zjh/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Gracias Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/16obCWcb1BPmv5igS-MURi-Dv1oJk7Zjh/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO
Porque nos ha nacido un niño
Nos ha nacido, nos ha nacido
Porque nos ha nacido un niño
Nos ha nacido, nos ha nacido
Oh Mesías, quiero verte
ABRE MIS OJOS

CORO
Y contemplar tu majestad
Y el resplandor de tu gloria
Derrama tu amor y poder
Al cantar Santo, Santo, Santo
TU ERES SANTO

CORO 1
Eres el Señor de la creación
Tú, el gran Yo Soy, poderoso Dios
Eres Emanuel, gracia y salvación
Príncipe de paz, nuestro Redentor

CORO 2
Rey de reyes, Tú, sobre todo, Dios
Reinarás por siempre, ¡Oh, Cordero de Dios!
Eres Alfa, Omega; principio y final
Salvador y Mesías, mi amigo fiel
POST CORO
Príncipe de paz, viviré solo por Ti', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Mix Nos ha nacido - Abre mis ojos - Tu eres Santo')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Mix Nos ha nacido - Abre mis ojos - Tu eres Santo','','exaltation','','','','Músicos','','','VERSO
Porque nos ha nacido un niño
Nos ha nacido, nos ha nacido
Porque nos ha nacido un niño
Nos ha nacido, nos ha nacido
Oh Mesías, quiero verte
ABRE MIS OJOS

CORO
Y contemplar tu majestad
Y el resplandor de tu gloria
Derrama tu amor y poder
Al cantar Santo, Santo, Santo
TU ERES SANTO

CORO 1
Eres el Señor de la creación
Tú, el gran Yo Soy, poderoso Dios
Eres Emanuel, gracia y salvación
Príncipe de paz, nuestro Redentor

CORO 2
Rey de reyes, Tú, sobre todo, Dios
Reinarás por siempre, ¡Oh, Cordero de Dios!
Eres Alfa, Omega; principio y final
Salvador y Mesías, mi amigo fiel
POST CORO
Príncipe de paz, viviré solo por Ti',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Mix Nos ha nacido - Abre mis ojos - Tu eres Santo')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1GEB1-NkXSQRK6Ts2vSKpU6KqsBnno17y/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Nos ha nacido - Abre mis ojos - Tu eres Santo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1GEB1-NkXSQRK6Ts2vSKpU6KqsBnno17y/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/11yGadsACQi8mO5gSSm7eNRcgBNfVlrBZ/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Nos ha nacido - Abre mis ojos - Tu eres Santo')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/11yGadsACQi8mO5gSSm7eNRcgBNfVlrBZ/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Venid fieles todos, a Belén marchemos
Con gozo triunfantes venid y adorad
Contemplaremos al rey de los cielos
/// Venid y adoremos ///
A Cristo, el Señor

VERSO 2
El Hijo eterno del eterno Padre
Y Dios verdadero que al mundo creó
Verbo hecho carne salvación nos trae
/// Venid y adoremos ///
A Cristo, el Señor

VERSO 3
Canten con gozo coros celestiales
Resuenen los cielos con su adoración
Gloria a Cristo, gloria en las alturas
/// Venid y adoremos ///
A Cristo, el Señor', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Venid fieles todos')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Venid fieles todos','','exaltation','','','','Músicos','','','VERSO 1
Venid fieles todos, a Belén marchemos
Con gozo triunfantes venid y adorad
Contemplaremos al rey de los cielos
/// Venid y adoremos ///
A Cristo, el Señor

VERSO 2
El Hijo eterno del eterno Padre
Y Dios verdadero que al mundo creó
Verbo hecho carne salvación nos trae
/// Venid y adoremos ///
A Cristo, el Señor

VERSO 3
Canten con gozo coros celestiales
Resuenen los cielos con su adoración
Gloria a Cristo, gloria en las alturas
/// Venid y adoremos ///
A Cristo, el Señor',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Venid fieles todos')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1iz8VWDH7rKMq3tQGSq7lZXlc7yp-ngkW/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Venid fieles todos')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1iz8VWDH7rKMq3tQGSq7lZXlc7yp-ngkW/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1rT3N4_w6Ye44PHGufOR5xwkfnvGJ06eD/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Venid fieles todos')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1rT3N4_w6Ye44PHGufOR5xwkfnvGJ06eD/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Las cadenas de la muerte me quitó
Para mí ya no hay condenación, hay libertad, libertad
Siendo esclavo del pecado me libró
En la cruz compró mi redención y libertad, libertad

CORO
Rompió mis cadenas, me dio vida nueva
Y al fondo del mar echó mi maldad
Lavó mis pecados y me ha perdonado
Solo en el nombre de Jesús, hay libertad

VERSO 2
Yo proclamo al que en la cruz por mí murió
Y cambió mi duro corazón por libertad, libertad
El poder de su evangelio me salvó
Y no me avergüenzo del Señor mi libertad, libertad

ESTRIBILLO
//// Al que el Hijo, hace libre,
es libre en verdad ////EQUIPO DE ALABANZA “IGLESIA BÍBLICA GRACIA INAGOTABLE”
NADA EN LA TIERRA

VERSO 1
¿Qué puede separarnos de tu amor?
¿Podrá romperlo prueba o aflicción?
¿Podrá acusarnos la condenación
Contra el perdón que tu sangre nos dio?

PRE-CORO
Y aunque el viaje largo es
Yo triunfante cantaré

CORO
Nada en la tierra o en las alturas
Podrá arrancarnos de tu eterno amor, Señor
Nada en la tierra o en las alturas
Podrá arrancarnos de tu eterno amor, Señor

VERSO 2
¿Qué puede separarnos de tu amor?
Venciste Tú la muerte y su aguijón
Y a tus pies caerá todo poder
Pues Tú gobiernas todo, eres Rey

PUENTE
¡Nada en la tierra, oh no!
Podrá arrancarnos de
Tu eterno amor, Señor', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Mix Hay libertad - Nada en la tierra')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Mix Hay libertad - Nada en la tierra','','exaltation','','','','Músicos','','','VERSO 1
Las cadenas de la muerte me quitó
Para mí ya no hay condenación, hay libertad, libertad
Siendo esclavo del pecado me libró
En la cruz compró mi redención y libertad, libertad

CORO
Rompió mis cadenas, me dio vida nueva
Y al fondo del mar echó mi maldad
Lavó mis pecados y me ha perdonado
Solo en el nombre de Jesús, hay libertad

VERSO 2
Yo proclamo al que en la cruz por mí murió
Y cambió mi duro corazón por libertad, libertad
El poder de su evangelio me salvó
Y no me avergüenzo del Señor mi libertad, libertad

ESTRIBILLO
//// Al que el Hijo, hace libre,
es libre en verdad ////EQUIPO DE ALABANZA “IGLESIA BÍBLICA GRACIA INAGOTABLE”
NADA EN LA TIERRA

VERSO 1
¿Qué puede separarnos de tu amor?
¿Podrá romperlo prueba o aflicción?
¿Podrá acusarnos la condenación
Contra el perdón que tu sangre nos dio?

PRE-CORO
Y aunque el viaje largo es
Yo triunfante cantaré

CORO
Nada en la tierra o en las alturas
Podrá arrancarnos de tu eterno amor, Señor
Nada en la tierra o en las alturas
Podrá arrancarnos de tu eterno amor, Señor

VERSO 2
¿Qué puede separarnos de tu amor?
Venciste Tú la muerte y su aguijón
Y a tus pies caerá todo poder
Pues Tú gobiernas todo, eres Rey

PUENTE
¡Nada en la tierra, oh no!
Podrá arrancarnos de
Tu eterno amor, Señor',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Mix Hay libertad - Nada en la tierra')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1Y5pVX7J7PZvPywPmesxjZIgRcFESc0Dr/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Hay libertad - Nada en la tierra')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1Y5pVX7J7PZvPywPmesxjZIgRcFESc0Dr/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1Hm7y8w4Gkm_CDtJGoqZKxNuP1wSGqQTp/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Hay libertad - Nada en la tierra')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1Hm7y8w4Gkm_CDtJGoqZKxNuP1wSGqQTp/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN 'C'<>'' THEN 'C' ELSE musical_key END, lyrics='VERSO 1
Siervos santos, pueblo amado,
Lo creado, ¡Den la gloria al Señor!
Noche y día, canten gloria por la eternidad

VERSO 2
Todo reino y dominio
A Él postrado, ¡Den la gloria al Señor!
Él es santo, Él es digno, por la eternidad

CORO 1
Coronado en gloria; Todo reino a Él se postra
¿Quién es como nuestro Dios?
¿Quién es como nuestro Dios?

VERSO 3
Nuestro Cristo se ha encarnado
Ha salvado, ¡Den la gloria al Señor!
En su gracia Él nos guarda por la eternidad

CORO 2
Coronado en gloria; Todo reino a Él se postra
¿Quién es como nuestro Dios?
Cambia el duelo en gozo, nos levanta desde el polvo
¿Quién es como nuestro Dios?
¿Quién es como nuestro Dios?

PUENTE
// Alto y Santo, Humilde y Manso; Como Tú no hay otro
Fiel Mesías, con nosotros; Como Tú no hay otro //

CORO2
ídem

FINAL
// Nadie es como nuestro Dios //', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Quién es como nuestro Dios')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Quién es como nuestro Dios','','exaltation','','','','Músicos','','C','VERSO 1
Siervos santos, pueblo amado,
Lo creado, ¡Den la gloria al Señor!
Noche y día, canten gloria por la eternidad

VERSO 2
Todo reino y dominio
A Él postrado, ¡Den la gloria al Señor!
Él es santo, Él es digno, por la eternidad

CORO 1
Coronado en gloria; Todo reino a Él se postra
¿Quién es como nuestro Dios?
¿Quién es como nuestro Dios?

VERSO 3
Nuestro Cristo se ha encarnado
Ha salvado, ¡Den la gloria al Señor!
En su gracia Él nos guarda por la eternidad

CORO 2
Coronado en gloria; Todo reino a Él se postra
¿Quién es como nuestro Dios?
Cambia el duelo en gozo, nos levanta desde el polvo
¿Quién es como nuestro Dios?
¿Quién es como nuestro Dios?

PUENTE
// Alto y Santo, Humilde y Manso; Como Tú no hay otro
Fiel Mesías, con nosotros; Como Tú no hay otro //

CORO2
ídem

FINAL
// Nadie es como nuestro Dios //',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Quién es como nuestro Dios')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1uR6jLjNHtPT2wORY10RkT5SZckHUEaEX/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Quién es como nuestro Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1uR6jLjNHtPT2wORY10RkT5SZckHUEaEX/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1A2okIjZJE9LEgbM-AFSNYYS0IAnUF6gF/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Quién es como nuestro Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1A2okIjZJE9LEgbM-AFSNYYS0IAnUF6gF/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/12692iiEoxncC5o6iAQ8Gy9fDM6Gv-aKk/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Quién es como nuestro Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/12692iiEoxncC5o6iAQ8Gy9fDM6Gv-aKk/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN 'E'<>'' THEN 'E' ELSE musical_key END, lyrics='VERSO 1
Necesitamos conocerte más, buscamos agradarte
Santifícanos en tu verdad, tu Palabra es la verdad

VERSO 2
Perfecta y Eterna es, y toda suficiente
Alumbra nuestro caminar, tu Palabra es la verdad

CORO
Enséñanos a obedecer tú Voz
Renueva nuestra mente y corazón
Para vivir en tus propósitos
Por tu Palabra, oh Dios

VERSO 3
Infalible y poderosa, penetra el duro corazón
Sobre todo prevalecerá, tu Palabra es la verdad

CORO 2
Y caminar en integridad
En todo tiempo hacer tu voluntad
Al conocerte cada día más
Por tu Palabra, oh Dios

PUENTE
// Cielo y tierra desvanecerá
Tu Palabra permanecerá //', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Tu Palabra (PSG)')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Tu Palabra (PSG)','','exaltation','','','','Músicos','','E','VERSO 1
Necesitamos conocerte más, buscamos agradarte
Santifícanos en tu verdad, tu Palabra es la verdad

VERSO 2
Perfecta y Eterna es, y toda suficiente
Alumbra nuestro caminar, tu Palabra es la verdad

CORO
Enséñanos a obedecer tú Voz
Renueva nuestra mente y corazón
Para vivir en tus propósitos
Por tu Palabra, oh Dios

VERSO 3
Infalible y poderosa, penetra el duro corazón
Sobre todo prevalecerá, tu Palabra es la verdad

CORO 2
Y caminar en integridad
En todo tiempo hacer tu voluntad
Al conocerte cada día más
Por tu Palabra, oh Dios

PUENTE
// Cielo y tierra desvanecerá
Tu Palabra permanecerá //',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Tu Palabra (PSG)')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1UwvzyCDuYpHQHEa9FlFxfd0hOGXDlBMH/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Tu Palabra (PSG)')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1UwvzyCDuYpHQHEa9FlFxfd0hOGXDlBMH/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1WQfG90bhGteEbcCxfsqIdbEw908np5kJ/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Tu Palabra (PSG)')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1WQfG90bhGteEbcCxfsqIdbEw908np5kJ/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1xB0_YBvCvwM5ppmRd1pjW0rWznQR2vua/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Tu Palabra (PSG)')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1xB0_YBvCvwM5ppmRd1pjW0rWznQR2vua/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1tLWxDC3Oax2amNJ8rzaRuUD5817PEURW/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Tu Palabra (PSG)')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1tLWxDC3Oax2amNJ8rzaRuUD5817PEURW/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN 'C'<>'' THEN 'C' ELSE musical_key END, lyrics='VERSO 1
Por fe veremos a nuestro Dios
En el plan que creó en la eternidad
En la vida de los fieles que llamó
A vivir por fe y no por ver

VERSO 2
Por fe el justo vivirá
Por la fe caminamos junto a Él
Como viendo al invisible, Protector
Vivir por fe y no por ver

CORO
Sus promesas como roca son
Sus promesas cumple nuestro Dios
Nos movemos solo por la fe en Él
Vivir por fe y no por ver

VERSO 3
Por fe profetas hablaron fiel
Por la fe proclamaron la verdad
Del Mesías prometido en Edén
El que la muerte venció en la Cruz

VERSO 4
Por fe la iglesia se moverá
Con poder del Espíritu de Dios
Y las huestes del infierno no podrán
Dañar la obra de nuestro Dios

CORO
ídem

VERSO 5
Por fe los montes se moverán
Si la fe permanece en Jesús
El poder del evangelio librará
A todo aquel que confía en Él', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Por fe')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Por fe','','exaltation','','','','Músicos','','C','VERSO 1
Por fe veremos a nuestro Dios
En el plan que creó en la eternidad
En la vida de los fieles que llamó
A vivir por fe y no por ver

VERSO 2
Por fe el justo vivirá
Por la fe caminamos junto a Él
Como viendo al invisible, Protector
Vivir por fe y no por ver

CORO
Sus promesas como roca son
Sus promesas cumple nuestro Dios
Nos movemos solo por la fe en Él
Vivir por fe y no por ver

VERSO 3
Por fe profetas hablaron fiel
Por la fe proclamaron la verdad
Del Mesías prometido en Edén
El que la muerte venció en la Cruz

VERSO 4
Por fe la iglesia se moverá
Con poder del Espíritu de Dios
Y las huestes del infierno no podrán
Dañar la obra de nuestro Dios

CORO
ídem

VERSO 5
Por fe los montes se moverán
Si la fe permanece en Jesús
El poder del evangelio librará
A todo aquel que confía en Él',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Por fe')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1URBHk6ADvQW-7vyvXlgKR2V3pZTdBwiF/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Por fe')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1URBHk6ADvQW-7vyvXlgKR2V3pZTdBwiF/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1ZU7eUuJKgTsQ_W0HIpgvTm2noq8d9_Ho/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Por fe')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1ZU7eUuJKgTsQ_W0HIpgvTm2noq8d9_Ho/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1jOwv1cBDtKKqJQtD4CHj4kx_x6FSnUtR/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Por fe')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1jOwv1cBDtKKqJQtD4CHj4kx_x6FSnUtR/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1f5_88VkT3dt0FZTn352xd2OGKQEny1XD/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Por fe')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1f5_88VkT3dt0FZTn352xd2OGKQEny1XD/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO
// Grande y fuerte es Él
Grande y fuerte es Él
Vestido de gloria, arriba en los cielos
Grande y fuerte es Él //

CORO
// Levantad su Nombre,
Celebrad su Amor
Nos ha redimido
Él reina ya //
MI DIOS ES GRANDE Y FUERTE

VERSO
// Mi Dios es grande y fuerte
Y su Palabra vence
Sus enemigos tiemblan
Y huyen ante Él //

CORO
// Jesucristo es
El Señor, mi Rey
En su Nombre hay
Hay poder para vencer //', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Mix Grande y Fuerte es Él - Mi Dios es grande y fuerte')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Mix Grande y Fuerte es Él - Mi Dios es grande y fuerte','','exaltation','','','','Músicos','','','VERSO
// Grande y fuerte es Él
Grande y fuerte es Él
Vestido de gloria, arriba en los cielos
Grande y fuerte es Él //

CORO
// Levantad su Nombre,
Celebrad su Amor
Nos ha redimido
Él reina ya //
MI DIOS ES GRANDE Y FUERTE

VERSO
// Mi Dios es grande y fuerte
Y su Palabra vence
Sus enemigos tiemblan
Y huyen ante Él //

CORO
// Jesucristo es
El Señor, mi Rey
En su Nombre hay
Hay poder para vencer //',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Mix Grande y Fuerte es Él - Mi Dios es grande y fuerte')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/10BxCBiQTY-7DVQ7nWhVC7ZCZFvbeYCyd/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Grande y Fuerte es Él - Mi Dios es grande y fuerte')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/10BxCBiQTY-7DVQ7nWhVC7ZCZFvbeYCyd/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1Jdcrw6-_zZSmClFxr58S30xdyogG9yin/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Grande y Fuerte es Él - Mi Dios es grande y fuerte')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1Jdcrw6-_zZSmClFxr58S30xdyogG9yin/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1snebALsPjKvuJ_qcpQUdtyD6216Mka58/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Grande y Fuerte es Él - Mi Dios es grande y fuerte')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1snebALsPjKvuJ_qcpQUdtyD6216Mka58/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/13CtqZ6ZhW9bTSoNc6KmxvAzC2b4L9xWq/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Grande y Fuerte es Él - Mi Dios es grande y fuerte')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/13CtqZ6ZhW9bTSoNc6KmxvAzC2b4L9xWq/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN 'E'<>'' THEN 'E' ELSE musical_key END, lyrics='VERSO 1
Tu gracia me salvó, justificado soy
Ya no hay condenación soy libre en Ti
Cuando en mi transgresión la culpa me acusó
Tu amor me redimió, soy libre en Ti; soy libre en Ti

CORO
Gloria, Gloria, Aleluya, has perdonado mi maldad
Gloria, Gloria, Aleluya, Cristo, eres mi libertad
Soy libre en Ti

VERSO 2
Mi vida atrás dejé, no retrocederé
Jesús te seguiré, soy libre en Ti
Por tu camino iré confiando en tu Poder
Y a casa llegaré, soy libre en Ti; soy libre en Ti

PUENTE
// Libre en Ti, yo soy libre en Ti //
// Libres en Ti, libres en Ti //

FINAL
Un día te veré, la cruz recordaré
Tu gracia cantaré; soy libre en Ti', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Mix Soy libre en Ti - Mi esperanza EEJ')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Mix Soy libre en Ti - Mi esperanza EEJ','','exaltation','','','','Músicos','','E','VERSO 1
Tu gracia me salvó, justificado soy
Ya no hay condenación soy libre en Ti
Cuando en mi transgresión la culpa me acusó
Tu amor me redimió, soy libre en Ti; soy libre en Ti

CORO
Gloria, Gloria, Aleluya, has perdonado mi maldad
Gloria, Gloria, Aleluya, Cristo, eres mi libertad
Soy libre en Ti

VERSO 2
Mi vida atrás dejé, no retrocederé
Jesús te seguiré, soy libre en Ti
Por tu camino iré confiando en tu Poder
Y a casa llegaré, soy libre en Ti; soy libre en Ti

PUENTE
// Libre en Ti, yo soy libre en Ti //
// Libres en Ti, libres en Ti //

FINAL
Un día te veré, la cruz recordaré
Tu gracia cantaré; soy libre en Ti',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Mix Soy libre en Ti - Mi esperanza EEJ')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1p3Kj-vfQ2V6rf0c6onygkEVSW1-B6Vcm/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Soy libre en Ti - Mi esperanza EEJ')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1p3Kj-vfQ2V6rf0c6onygkEVSW1-B6Vcm/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/17hnBei3xkWy6p9ZRc4uKIV1RVlQpL1E6/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Soy libre en Ti - Mi esperanza EEJ')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/17hnBei3xkWy6p9ZRc4uKIV1RVlQpL1E6/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1SiaIzzT2-_55x1ljEQq9PU-KAeu-Pj5p/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Soy libre en Ti - Mi esperanza EEJ')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1SiaIzzT2-_55x1ljEQq9PU-KAeu-Pj5p/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1X0gGtCVKbWV_W1fhDaEv55rahWEV9HfP/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Soy libre en Ti - Mi esperanza EEJ')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1X0gGtCVKbWV_W1fhDaEv55rahWEV9HfP/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN 'G'<>'' THEN 'G' ELSE musical_key END, lyrics='VERSO 1
Alzamos nuestras voces
Como un mar de adoración
Unidos en tu Nombre
Tu pueblo se levanta
Nada nos puede contener
Unidos en tu Nombre

CORO
Oh, mil voces cantarán
Las glorias del Señor, poderoso
Oh, cantad al Salvador
Sus triunfos proclamad
Él es digno, Tú eres digno Dios

VERSO 2
Cantamos un himno
Que encontramos en la Cruz
Unidos en tu Nombre
Rompes las cadenas
Y consuelas el dolor
Unidos en tu Nombre

PUENTE
Cielo, tierra y mar cantan a una voz
A un solo rey, a un solo Dios
Toda la creación rinde adoración
A un solo rey a un solo Dios', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Mil voces')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Mil voces','','exaltation','','','','Músicos','','G','VERSO 1
Alzamos nuestras voces
Como un mar de adoración
Unidos en tu Nombre
Tu pueblo se levanta
Nada nos puede contener
Unidos en tu Nombre

CORO
Oh, mil voces cantarán
Las glorias del Señor, poderoso
Oh, cantad al Salvador
Sus triunfos proclamad
Él es digno, Tú eres digno Dios

VERSO 2
Cantamos un himno
Que encontramos en la Cruz
Unidos en tu Nombre
Rompes las cadenas
Y consuelas el dolor
Unidos en tu Nombre

PUENTE
Cielo, tierra y mar cantan a una voz
A un solo rey, a un solo Dios
Toda la creación rinde adoración
A un solo rey a un solo Dios',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Mil voces')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1LC7wnh5X9C28CkMqBsdJI-TUJ8mnMDZN/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mil voces')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1LC7wnh5X9C28CkMqBsdJI-TUJ8mnMDZN/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1JladuvZG2vvqJmP1d519TQxPXYivKkG9/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mil voces')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1JladuvZG2vvqJmP1d519TQxPXYivKkG9/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1y0FddjImJAQqEA-r82_nHvMKnPDLVsH5/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mil voces')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1y0FddjImJAQqEA-r82_nHvMKnPDLVsH5/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1GwOZtqMRx1erB8V-1NGu0WYL2VdXh5q8/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mil voces')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1GwOZtqMRx1erB8V-1NGu0WYL2VdXh5q8/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN 'C'<>'' THEN 'C' ELSE musical_key END, lyrics='VERSO 1
Todo lo que creó el Rey alce su voz y cante a Él
¡Oh alaben! ¡Aleluya!
Tú, majestuoso y fuerte sol, Tú, luna bella en esplendor
¡Oh alaben! ¡Oh alaben!
¡Aleluya! ¡Aleluya! ¡Aleluya!

VERSO 2
Todos bendigan al Creador, rindan humilde adoración
¡Oh alaben! ¡Aleluya!
Al Padre, al Hijo Redentor, al Santo Espíritu de Dios
¡Oh alaben! ¡Oh alaben!
¡Aleluya! ¡Aleluya! ¡Aleluya!

VERSO 3
Los que Su sangre redimió, vengan y gócense en Su amor
¡Oh alaben! ¡Aleluya!
Todo pecado Él ya venció, pongan sus cargas en Él hoy
¡Oh alaben! ¡Oh alaben!
¡Aleluya! ¡Aleluya! ¡Aleluya!

VERSO 4
Él con poder regresará, cielos y tierra cantarán
¡Oh alaben! ¡Aleluya!
¿Quiénes caerán ante Sus pies? Todo lo que creó el Rey
¡Oh alaben! ¡Oh alaben!
¡Aleluya! ¡Aleluya!

FINAL
¡Oh alaben! ¡Oh alaben!
¡Aleluya! ¡Aleluya! ¡Aleluya!', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Todo lo que creó el Rey')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Todo lo que creó el Rey','','exaltation','','','','Músicos','','C','VERSO 1
Todo lo que creó el Rey alce su voz y cante a Él
¡Oh alaben! ¡Aleluya!
Tú, majestuoso y fuerte sol, Tú, luna bella en esplendor
¡Oh alaben! ¡Oh alaben!
¡Aleluya! ¡Aleluya! ¡Aleluya!

VERSO 2
Todos bendigan al Creador, rindan humilde adoración
¡Oh alaben! ¡Aleluya!
Al Padre, al Hijo Redentor, al Santo Espíritu de Dios
¡Oh alaben! ¡Oh alaben!
¡Aleluya! ¡Aleluya! ¡Aleluya!

VERSO 3
Los que Su sangre redimió, vengan y gócense en Su amor
¡Oh alaben! ¡Aleluya!
Todo pecado Él ya venció, pongan sus cargas en Él hoy
¡Oh alaben! ¡Oh alaben!
¡Aleluya! ¡Aleluya! ¡Aleluya!

VERSO 4
Él con poder regresará, cielos y tierra cantarán
¡Oh alaben! ¡Aleluya!
¿Quiénes caerán ante Sus pies? Todo lo que creó el Rey
¡Oh alaben! ¡Oh alaben!
¡Aleluya! ¡Aleluya!

FINAL
¡Oh alaben! ¡Oh alaben!
¡Aleluya! ¡Aleluya! ¡Aleluya!',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Todo lo que creó el Rey')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1q0CKSNpO26nsISy5hoP_p_DkfhiqZGUA/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Todo lo que creó el Rey')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1q0CKSNpO26nsISy5hoP_p_DkfhiqZGUA/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1OM2GO0pxxmC3TaMAGcBNwtVaT9Sw5QNh/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Todo lo que creó el Rey')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1OM2GO0pxxmC3TaMAGcBNwtVaT9Sw5QNh/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1WfZiwZ5fqyPQrJ3HujjUkkAfyUItMcPY/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Todo lo que creó el Rey')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1WfZiwZ5fqyPQrJ3HujjUkkAfyUItMcPY/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN 'G'<>'' THEN 'G' ELSE musical_key END, lyrics='VERSO
Eres Tú la única razón de mi adoración, oh Jesús
Eres Tú la esperanza que anhelé tener, oh Jesús
Confié en Ti, me has ayudado
Tu salvación me has regalado
Hoy hay gozo en mi corazón, con mi canto te alabaré

CORO
// Te alabaré, te glorificaré,
Te alabaré mi buen Jesús //

ESTRIBILLO
// En todo tiempo te alabaré,
En todo tiempo te adoraré //
BUENO ES ALABAR

VERSO
Bueno es alabar, oh Señor, tu Nombre
Darte gloria, honra y honor por siempre
Bueno es alabarte Jesús
Y gozarme en tu poder

CORO
Porque grande eres Tú, grande son tus obras
Porque grande eres Tú, grande es tu amor
Grande es tu gloria

FINAL
Bueno es alabarte, Señor', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Mix Te alabaré mi buen Jesús - Bueno es alabar')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Mix Te alabaré mi buen Jesús - Bueno es alabar','','exaltation','','','','Músicos','','G','VERSO
Eres Tú la única razón de mi adoración, oh Jesús
Eres Tú la esperanza que anhelé tener, oh Jesús
Confié en Ti, me has ayudado
Tu salvación me has regalado
Hoy hay gozo en mi corazón, con mi canto te alabaré

CORO
// Te alabaré, te glorificaré,
Te alabaré mi buen Jesús //

ESTRIBILLO
// En todo tiempo te alabaré,
En todo tiempo te adoraré //
BUENO ES ALABAR

VERSO
Bueno es alabar, oh Señor, tu Nombre
Darte gloria, honra y honor por siempre
Bueno es alabarte Jesús
Y gozarme en tu poder

CORO
Porque grande eres Tú, grande son tus obras
Porque grande eres Tú, grande es tu amor
Grande es tu gloria

FINAL
Bueno es alabarte, Señor',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Mix Te alabaré mi buen Jesús - Bueno es alabar')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1zQY8pg1YEykIV_wf4zcpCH6XMJjC5UCj/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Te alabaré mi buen Jesús - Bueno es alabar')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1zQY8pg1YEykIV_wf4zcpCH6XMJjC5UCj/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/19Bd4jeMjfkel4Kolq_xCYcNRJHoXzMM-/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Te alabaré mi buen Jesús - Bueno es alabar')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/19Bd4jeMjfkel4Kolq_xCYcNRJHoXzMM-/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de bronces','public','https://drive.google.com/file/d/16QNgs2Xki46Tc0qXtRR_j9cqguh6jfhL/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Te alabaré mi buen Jesús - Bueno es alabar')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/16QNgs2Xki46Tc0qXtRR_j9cqguh6jfhL/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1PNETLAEyfEnKsBZ4LTfdvATv68kYctZ4/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Te alabaré mi buen Jesús - Bueno es alabar')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1PNETLAEyfEnKsBZ4LTfdvATv68kYctZ4/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1YP0vTL9Dk-u1UPwqU1m82hl3QDfTC4dI/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Te alabaré mi buen Jesús - Bueno es alabar')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1YP0vTL9Dk-u1UPwqU1m82hl3QDfTC4dI/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO
Bueno es alabar, oh Señor, tu Nombre
Darte gloria, honra y honor por siempre
Bueno es alabarte Jesús
Y gozarme en tu poder

CORO
Porque grande eres Tú, grande son tus obras
Porque grande eres Tú, grande es tu amor
Grande es tu gloria

FINAL
Bueno es alabarte, Señor', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Bueno es alabar')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Bueno es alabar','','exaltation','','','','Músicos','','','VERSO
Bueno es alabar, oh Señor, tu Nombre
Darte gloria, honra y honor por siempre
Bueno es alabarte Jesús
Y gozarme en tu poder

CORO
Porque grande eres Tú, grande son tus obras
Porque grande eres Tú, grande es tu amor
Grande es tu gloria

FINAL
Bueno es alabarte, Señor',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Bueno es alabar')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/19pR2tyAyHN6j6TU19asDLlByf8EvwTz9/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Bueno es alabar')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/19pR2tyAyHN6j6TU19asDLlByf8EvwTz9/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1OGbPiAhC_vr_VonGxqm5-a69HaJqWS_M/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Bueno es alabar')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1OGbPiAhC_vr_VonGxqm5-a69HaJqWS_M/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN 'G'<>'' THEN 'G' ELSE musical_key END, lyrics='VERSO
Celebrad a Cristo, celebrad
Celebrad a Cristo, celebrad
Celebrad a Cristo, celebrad
Celebrad a Cristo, celebrad

CORO
Resucitó, resucitó
Y Él vive para siempre
Resucitó, resucitó
// Vamos a celebrar //
Resucitó el Señor
QUIERO ALEGRARME

VERSO
Quiero alegrarme en Ti, oh Señor
Quiero gozarme en Ti, oh Jesús
Con alegría yo te canto
Con regocijo yo te exalto

CORO
Con júbilo en mi boca glorifico tu Nombre
Con gozo en mi vida glorifico tu Nombre
Batiendo mis manos, danzando a Ti
Y gritando con fuerza ¡Gloria a Dios!
Así te alabo Señor', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Mix Celebrad a Cristo - Quiero alegrarme')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Mix Celebrad a Cristo - Quiero alegrarme','','exaltation','','','','Músicos','','G','VERSO
Celebrad a Cristo, celebrad
Celebrad a Cristo, celebrad
Celebrad a Cristo, celebrad
Celebrad a Cristo, celebrad

CORO
Resucitó, resucitó
Y Él vive para siempre
Resucitó, resucitó
// Vamos a celebrar //
Resucitó el Señor
QUIERO ALEGRARME

VERSO
Quiero alegrarme en Ti, oh Señor
Quiero gozarme en Ti, oh Jesús
Con alegría yo te canto
Con regocijo yo te exalto

CORO
Con júbilo en mi boca glorifico tu Nombre
Con gozo en mi vida glorifico tu Nombre
Batiendo mis manos, danzando a Ti
Y gritando con fuerza ¡Gloria a Dios!
Así te alabo Señor',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Mix Celebrad a Cristo - Quiero alegrarme')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1fwlMbVxMSBtDaZHOfkWq0qbGFYsDXrpH/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Celebrad a Cristo - Quiero alegrarme')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1fwlMbVxMSBtDaZHOfkWq0qbGFYsDXrpH/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1ujZ0JtPFCat0VDfGfz3GQ3t9S371is11/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Celebrad a Cristo - Quiero alegrarme')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1ujZ0JtPFCat0VDfGfz3GQ3t9S371is11/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1tI0g4a2MRyYxCGrf6mpu1gK1S7WISnrm/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Celebrad a Cristo - Quiero alegrarme')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1tI0g4a2MRyYxCGrf6mpu1gK1S7WISnrm/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1s_-OLiyRhURAdUC_uZo8PqgQ1v4dVSjB/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Celebrad a Cristo - Quiero alegrarme')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1s_-OLiyRhURAdUC_uZo8PqgQ1v4dVSjB/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Pusiste un nuevo canto en mis labios
Agradecido te alabo
Desde la fosa me has levantado
Tú afirmaste bien mis pasos
Ahora soy tu fiel testigo

CORO
Hoy quiero yo cantar tus alabanzas
Y celebrar tu gran bondad
Todo lamento en mí cambiaste en danza
Y en gozo por la eternidad

VERSO 2
Tú por mi nombre me has llamado
Me apartaste de lo malo
La vida nueva Tú me has dado
Mi corazón fue transformado
Eres mi dueño, a Ti te sigo

PUENTE
Mi alma te alaba y no callará
Canto con gozo de tu gran bondad
Mi alma te alaba y no callará
Proclamo por siempre tu fidelidad
Mi alma te alaba y no callará
Tu misericordia me hace cantar
Mi alma te alaba y no callará
Mi alma te canta', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Mi alma te canta')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Mi alma te canta','','exaltation','','','','Músicos','','','VERSO 1
Pusiste un nuevo canto en mis labios
Agradecido te alabo
Desde la fosa me has levantado
Tú afirmaste bien mis pasos
Ahora soy tu fiel testigo

CORO
Hoy quiero yo cantar tus alabanzas
Y celebrar tu gran bondad
Todo lamento en mí cambiaste en danza
Y en gozo por la eternidad

VERSO 2
Tú por mi nombre me has llamado
Me apartaste de lo malo
La vida nueva Tú me has dado
Mi corazón fue transformado
Eres mi dueño, a Ti te sigo

PUENTE
Mi alma te alaba y no callará
Canto con gozo de tu gran bondad
Mi alma te alaba y no callará
Proclamo por siempre tu fidelidad
Mi alma te alaba y no callará
Tu misericordia me hace cantar
Mi alma te alaba y no callará
Mi alma te canta',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Mi alma te canta')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/140t2EwJHUos6dccSKaYEmJkI2PcCQdnX/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mi alma te canta')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/140t2EwJHUos6dccSKaYEmJkI2PcCQdnX/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1qX1GmN5FKYI5tdr7_w2MbITfnznSwTHM/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mi alma te canta')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1qX1GmN5FKYI5tdr7_w2MbITfnznSwTHM/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN 'A'<>'' THEN 'A' ELSE musical_key END, lyrics='VERSO 1
Pecado se volvió, aunque no lo conoció
Fuimos hechos en Él, justicia de Dios
Él se humilló llevando la cruz
Amor asombroso, amor asombroso

CORO
Jesús el Mesías, nombre sobre todo
Cordero bendito, Emmanuel
Del pecado rescata, ha pagado el precio
Jesús el Mesías, sobre todo es

VERSO 2
Su cuerpo el pan, su sangre el vino
Quebrantado fue por amor
La tierra tembló, y el velo se rasgó
Amor asombroso, amor asombroso

PUENTE
Mi esperanza está en Ti
Mi esperanza está en Ti
Toda la gloria a Ti, Dios
Tú eres la luz', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Jesús el Mesías')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Jesús el Mesías','','exaltation','','','','Músicos','','A','VERSO 1
Pecado se volvió, aunque no lo conoció
Fuimos hechos en Él, justicia de Dios
Él se humilló llevando la cruz
Amor asombroso, amor asombroso

CORO
Jesús el Mesías, nombre sobre todo
Cordero bendito, Emmanuel
Del pecado rescata, ha pagado el precio
Jesús el Mesías, sobre todo es

VERSO 2
Su cuerpo el pan, su sangre el vino
Quebrantado fue por amor
La tierra tembló, y el velo se rasgó
Amor asombroso, amor asombroso

PUENTE
Mi esperanza está en Ti
Mi esperanza está en Ti
Toda la gloria a Ti, Dios
Tú eres la luz',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Jesús el Mesías')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1W9oCVKtXdysTM3oQAeZ9K-61zjzrVLQm/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Jesús el Mesías')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1W9oCVKtXdysTM3oQAeZ9K-61zjzrVLQm/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1LlDPkKDFmVljEuPjLnzlseuv15gq4QX-/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Jesús el Mesías')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1LlDPkKDFmVljEuPjLnzlseuv15gq4QX-/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1tHp5WXnErl8u_6yo6q7B_8WbItbjIBj8/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Jesús el Mesías')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1tHp5WXnErl8u_6yo6q7B_8WbItbjIBj8/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Mi esperanza está en Jesús
Sólo en su Sangre y Rectitud
Sólo en su Nombre mi confianza yo pondré

VERSO 2
Al no poder su Rostro ver
Descansaré en su Gracia fiel
En la tormenta mi ancla firme está en Él

CORO
En Cristo, la Roca fuerte
Firme estaré de pie
Todo lo demás arena es

VERSO 3
Cuando Él regrese en majestad
Hallado en él yo voy a estar
Vestido de su Rectitud me encontrará

ESTRIBILLO
En Jesucristo firme estoy
La Roca de mi salvación
La Roca de mi salvación', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Mi esperanza está en Jesús (IBI)')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Mi esperanza está en Jesús (IBI)','','exaltation','','','','Músicos','','','VERSO 1
Mi esperanza está en Jesús
Sólo en su Sangre y Rectitud
Sólo en su Nombre mi confianza yo pondré

VERSO 2
Al no poder su Rostro ver
Descansaré en su Gracia fiel
En la tormenta mi ancla firme está en Él

CORO
En Cristo, la Roca fuerte
Firme estaré de pie
Todo lo demás arena es

VERSO 3
Cuando Él regrese en majestad
Hallado en él yo voy a estar
Vestido de su Rectitud me encontrará

ESTRIBILLO
En Jesucristo firme estoy
La Roca de mi salvación
La Roca de mi salvación',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Mi esperanza está en Jesús (IBI)')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1vf12xU50DMOIOXy7W2sL0BkdPbQS-uQ7/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mi esperanza está en Jesús (IBI)')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1vf12xU50DMOIOXy7W2sL0BkdPbQS-uQ7/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1JdZ860f3pUMBE9KygffmRp5Q4fPEpkpt/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mi esperanza está en Jesús (IBI)')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1JdZ860f3pUMBE9KygffmRp5Q4fPEpkpt/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN 'A'<>'' THEN 'A' ELSE musical_key END, lyrics='VERSO 1
Él midió las aguas con su mano
Y los mares limitó
Puso los cimientos de la tierra
Y los cielos extendió

CORO
Rey glorioso, nada se compara a Él
Poderoso es nuestro Dios
Imparable, nadie lo podrá vencer
Poderoso es nuestro Dios

VERSO 2
Tiemblan todas las naciones
Al sonido de su voz
Él es grande sin medida
Sobre toda su creación

PUENTE
¿Quién le impedirá cumplir su voluntad?
¿Quién lo aconsejará o lo cuestionará?
¿Quién se asemejará a su santidad?
Él no ha perdido una batalla
Ni la perderá, ¡No! ¡No!', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Poderoso Dios (PSG)')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Poderoso Dios (PSG)','','exaltation','','','','Músicos','','A','VERSO 1
Él midió las aguas con su mano
Y los mares limitó
Puso los cimientos de la tierra
Y los cielos extendió

CORO
Rey glorioso, nada se compara a Él
Poderoso es nuestro Dios
Imparable, nadie lo podrá vencer
Poderoso es nuestro Dios

VERSO 2
Tiemblan todas las naciones
Al sonido de su voz
Él es grande sin medida
Sobre toda su creación

PUENTE
¿Quién le impedirá cumplir su voluntad?
¿Quién lo aconsejará o lo cuestionará?
¿Quién se asemejará a su santidad?
Él no ha perdido una batalla
Ni la perderá, ¡No! ¡No!',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Poderoso Dios (PSG)')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1dunMxT5UpGFXAq5h1mYcoJcx7Xv0tXQ5/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Poderoso Dios (PSG)')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1dunMxT5UpGFXAq5h1mYcoJcx7Xv0tXQ5/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1i-Fz04ryoS-lMcdaT2PfUyS96aYPB6Ce/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Poderoso Dios (PSG)')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1i-Fz04ryoS-lMcdaT2PfUyS96aYPB6Ce/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1e-Cmd1VIL9sz77ZJj7qJDFOt6TV434-7/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Poderoso Dios (PSG)')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1e-Cmd1VIL9sz77ZJj7qJDFOt6TV434-7/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/12lbXMWCkpg83biGOhsvw-JfFuLO_yAqG/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Poderoso Dios (PSG)')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/12lbXMWCkpg83biGOhsvw-JfFuLO_yAqG/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Cuán dulces son a mi ser tus palabras
Más que la miel en mi boca sedienta
En tus mandamientos he adquirido riqueza
Al seguir tu ley siento tu Presencia

CORO
// Pues lumbrera es mis pies tu Palabra
Mi guía y mi sostén en mi camino //

VERSO 2
Tu siervo soy, sigo tus preceptos
Avívame, dame entendimiento
Enséñame a guardar tu Palabra
Así siempre Tú mi delicia serás', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Tu Palabra (JCA)')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Tu Palabra (JCA)','','exaltation','','','','Músicos','','','VERSO 1
Cuán dulces son a mi ser tus palabras
Más que la miel en mi boca sedienta
En tus mandamientos he adquirido riqueza
Al seguir tu ley siento tu Presencia

CORO
// Pues lumbrera es mis pies tu Palabra
Mi guía y mi sostén en mi camino //

VERSO 2
Tu siervo soy, sigo tus preceptos
Avívame, dame entendimiento
Enséñame a guardar tu Palabra
Así siempre Tú mi delicia serás',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Tu Palabra (JCA)')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1PiY2Zuqhg8Aoie2scFE6qOj7hxk4QVj6/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Tu Palabra (JCA)')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1PiY2Zuqhg8Aoie2scFE6qOj7hxk4QVj6/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1o0oucQE3wusQq26bau6DwyUTHwJoqUkg/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Tu Palabra (JCA)')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1o0oucQE3wusQq26bau6DwyUTHwJoqUkg/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN 'F'<>'' THEN 'F' ELSE musical_key END, lyrics='VERSO 1
Alabemos al Señor
Con un cántico nuevo
Proclamemos a una voz
Que suya es la salvación

CORO
Porque Él es el más grande y digno de alabar
No hay ninguno como Él
Él es fuerte y glorioso, y gobernará
Con justicia y con verdad

VERSO 2
Tributemos al Señor
El honor y la gloria
Anunciemos a una voz
Que suyo es el reino

PUENTE
Cielo y tierra lo celebren
Que se alegre su creación
Asombrosas son sus obras
Alabemos al Señor

FINAL
// Con justicia y con verdad //', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Alabemos al Señor')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Alabemos al Señor','','exaltation','','','','Músicos','','F','VERSO 1
Alabemos al Señor
Con un cántico nuevo
Proclamemos a una voz
Que suya es la salvación

CORO
Porque Él es el más grande y digno de alabar
No hay ninguno como Él
Él es fuerte y glorioso, y gobernará
Con justicia y con verdad

VERSO 2
Tributemos al Señor
El honor y la gloria
Anunciemos a una voz
Que suyo es el reino

PUENTE
Cielo y tierra lo celebren
Que se alegre su creación
Asombrosas son sus obras
Alabemos al Señor

FINAL
// Con justicia y con verdad //',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Alabemos al Señor')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1yOUcvCKowApwE6vsGGi2Mh3j0y54ghjw/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Alabemos al Señor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1yOUcvCKowApwE6vsGGi2Mh3j0y54ghjw/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1VRXCQYIEhC92OrqRvoLtXknXEh36ap_O/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Alabemos al Señor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1VRXCQYIEhC92OrqRvoLtXknXEh36ap_O/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/11A6HAao4WyjQasGqdeYHwfgZHr8VYGw3/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Alabemos al Señor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/11A6HAao4WyjQasGqdeYHwfgZHr8VYGw3/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1p2VYy9yv-VpvmqfwKhFXTO3Dqu9HYSDm/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Alabemos al Señor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1p2VYy9yv-VpvmqfwKhFXTO3Dqu9HYSDm/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN 'D'<>'' THEN 'D' ELSE musical_key END, lyrics='VERSO 1
¿Qué puede separarnos de tu amor?
¿Podrá romperlo prueba o aflicción?
¿Podrá acusarnos la condenación
Contra el perdón que tu sangre nos dio?

PRE-CORO
Y aunque el viaje largo es
Yo triunfante cantaré

CORO
Nada en la tierra o en las alturas
Podrá arrancarnos de tu eterno amor, Señor
Nada en la tierra o en las alturas
Podrá arrancarnos de tu eterno amor, Señor

VERSO 2
¿Qué puede separarnos de tu amor?
Venciste Tú la muerte y su aguijón
Y a tus pies caerá todo poder
Pues Tú gobiernas todo, eres Rey

PUENTE
¡Nada en la tierra, oh no!
Podrá arrancarnos de
Tu eterno amor, Señor', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Nada en la tierra')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Nada en la tierra','','exaltation','','','','Músicos','','D','VERSO 1
¿Qué puede separarnos de tu amor?
¿Podrá romperlo prueba o aflicción?
¿Podrá acusarnos la condenación
Contra el perdón que tu sangre nos dio?

PRE-CORO
Y aunque el viaje largo es
Yo triunfante cantaré

CORO
Nada en la tierra o en las alturas
Podrá arrancarnos de tu eterno amor, Señor
Nada en la tierra o en las alturas
Podrá arrancarnos de tu eterno amor, Señor

VERSO 2
¿Qué puede separarnos de tu amor?
Venciste Tú la muerte y su aguijón
Y a tus pies caerá todo poder
Pues Tú gobiernas todo, eres Rey

PUENTE
¡Nada en la tierra, oh no!
Podrá arrancarnos de
Tu eterno amor, Señor',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Nada en la tierra')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1nEO1zWEego1jFkNngBbfIemM6CwWq5tj/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Nada en la tierra')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1nEO1zWEego1jFkNngBbfIemM6CwWq5tj/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1tpTk7Sax758Nuzn5fMpcoUyl4YIHVkR6/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Nada en la tierra')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1tpTk7Sax758Nuzn5fMpcoUyl4YIHVkR6/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1mMPTCUCcqLBD3ndvyniN-KBvQcUXF1oJ/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Nada en la tierra')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1mMPTCUCcqLBD3ndvyniN-KBvQcUXF1oJ/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1cgXAiZ7-oiIlgR0FkfFhQiV-EBwM4Fu8/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Nada en la tierra')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1cgXAiZ7-oiIlgR0FkfFhQiV-EBwM4Fu8/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO
// Tú, victorioso Salvador
Digno de adoración
Venciste a la muerte en la Cruz
Por tu llaga sano soy //

PRE-CORO
Y no daremos gloria a nadie más
Jesucristo has venido a libertar

CORO
Soy sano, soy libre en Jesús
Fue allá en aquella Cruz que Él venció la enfermedad
A Él sea la gloria y el poder
Me ha tocado con su mano, he recibido sanidad

PUENTE
// Soy libre, soy libre
Soy libre, soy libre //', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Soy sano')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Soy sano','','exaltation','','','','Músicos','','','VERSO
// Tú, victorioso Salvador
Digno de adoración
Venciste a la muerte en la Cruz
Por tu llaga sano soy //

PRE-CORO
Y no daremos gloria a nadie más
Jesucristo has venido a libertar

CORO
Soy sano, soy libre en Jesús
Fue allá en aquella Cruz que Él venció la enfermedad
A Él sea la gloria y el poder
Me ha tocado con su mano, he recibido sanidad

PUENTE
// Soy libre, soy libre
Soy libre, soy libre //',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Soy sano')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1mcMR0BWoo1tdkFNstvknRDma7T0Mljwk/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Soy sano')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1mcMR0BWoo1tdkFNstvknRDma7T0Mljwk/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO
// Has cambiado mi lamento en baile
Me ceñiste todo de alegría //

CORO
Por tanto a Ti cantaré
Gloria mía, gloria mía
Y sólo a Ti danzaré
Gloria mía, gloria mía
UN ADORADOR

VERSO
Tú diste al hombre un lenguaje muy bello
Tú nos diste la música para alabarte
Estoy agradecido y quiero cantarte
Estoy agradecido y quiero adorarte

CORO
// Yo quiero ser un adorador //
Contemplar la hermosura de tu santidad
Adorarte en Espíritu y en verdad
Yo quiero Señor, un adorador', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Mix Has cambiado - Un adorador')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Mix Has cambiado - Un adorador','','exaltation','','','','Músicos','','','VERSO
// Has cambiado mi lamento en baile
Me ceñiste todo de alegría //

CORO
Por tanto a Ti cantaré
Gloria mía, gloria mía
Y sólo a Ti danzaré
Gloria mía, gloria mía
UN ADORADOR

VERSO
Tú diste al hombre un lenguaje muy bello
Tú nos diste la música para alabarte
Estoy agradecido y quiero cantarte
Estoy agradecido y quiero adorarte

CORO
// Yo quiero ser un adorador //
Contemplar la hermosura de tu santidad
Adorarte en Espíritu y en verdad
Yo quiero Señor, un adorador',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Mix Has cambiado - Un adorador')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/19dI3yaIcPoGKlBG3KypCAMQv-zpPkTUK/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Has cambiado - Un adorador')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/19dI3yaIcPoGKlBG3KypCAMQv-zpPkTUK/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1Q1uzEN4qzkg6lM71OaLSdoc0MT87WoJ_/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Has cambiado - Un adorador')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1Q1uzEN4qzkg6lM71OaLSdoc0MT87WoJ_/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Partitura de bronces','public','https://drive.google.com/file/d/1T_Jun2oLpTpjmLS-u97WIGE5xui3fKJe/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Has cambiado - Un adorador')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1T_Jun2oLpTpjmLS-u97WIGE5xui3fKJe/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN 'G'<>'' THEN 'G' ELSE musical_key END, lyrics='VERSO 1
Tú eres la luz que brilló en las tinieblas
Abrió mis ojos, pude ver
Mi corazón adora tu hermosura
Esperanza de vida eres Tú

CORO
Vine a adorarte, vine a postrarme
Vine a decir que eres mi Dios
Sólo Tú eres grande, sólo Tú eres digno
Eres asombroso para mí

VERSO 2
Tú eres el Rey grandemente exaltado
Glorioso por siempre Señor
Al mundo que creaste, humilde viniste
Y pobre te hiciste por amor

PUENTE
Nunca sabré cuánto costó
Ver mi maldad sobre esa Cruz', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Vine a adorarte')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Vine a adorarte','','exaltation','','','','Músicos','','G','VERSO 1
Tú eres la luz que brilló en las tinieblas
Abrió mis ojos, pude ver
Mi corazón adora tu hermosura
Esperanza de vida eres Tú

CORO
Vine a adorarte, vine a postrarme
Vine a decir que eres mi Dios
Sólo Tú eres grande, sólo Tú eres digno
Eres asombroso para mí

VERSO 2
Tú eres el Rey grandemente exaltado
Glorioso por siempre Señor
Al mundo que creaste, humilde viniste
Y pobre te hiciste por amor

PUENTE
Nunca sabré cuánto costó
Ver mi maldad sobre esa Cruz',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Vine a adorarte')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/16jM1TSRD8gpKd9sNnb1LOHGKlt3wQRwm/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Vine a adorarte')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/16jM1TSRD8gpKd9sNnb1LOHGKlt3wQRwm/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1Vh5SWAeghUew66I5pWp_ZsPc2K65a1_i/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Vine a adorarte')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1Vh5SWAeghUew66I5pWp_ZsPc2K65a1_i/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1wAZJgokQ-a2WBc7K5LZGpcBzjaxhFzkI/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Vine a adorarte')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1wAZJgokQ-a2WBc7K5LZGpcBzjaxhFzkI/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1lfaCgL6kO-vEtorn8Day67TnKaTB1dgM/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Vine a adorarte')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1lfaCgL6kO-vEtorn8Day67TnKaTB1dgM/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN 'C'<>'' THEN 'C' ELSE musical_key END, lyrics='VERSO 1
Venid glorificad a Dios, el Padre del Señor
En Cristo Él nos derramó su eterna bendición
Sin manchas puros en Su luz, nos destinó a ser
Sus hijos adoptados por la sangre de Jesús

CORO
Te daremos la gloria
Por Tu gracia, bondad y amor
Te daremos la gloria
¡Eres el Salvador!

VERSO 2
Venid glorificad a Dios, que en Cristo gracia da
Lavadas nuestras culpas son; tenemos redención
En Él Dios ya nos reveló Su eterna voluntad
Que sea Cristo el Señor; Su plan se cumplirá

VERSO 3
Venid glorificad a Dios, creyentes del Señor
El sello de Su Espíritu por fe tenemos hoy
Él garantiza nuestra fe hasta el día final
Nos uniremos a alabar a nuestro trino Dios', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Venid, glorificad a Dios')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Venid, glorificad a Dios','','exaltation','','','','Músicos','','C','VERSO 1
Venid glorificad a Dios, el Padre del Señor
En Cristo Él nos derramó su eterna bendición
Sin manchas puros en Su luz, nos destinó a ser
Sus hijos adoptados por la sangre de Jesús

CORO
Te daremos la gloria
Por Tu gracia, bondad y amor
Te daremos la gloria
¡Eres el Salvador!

VERSO 2
Venid glorificad a Dios, que en Cristo gracia da
Lavadas nuestras culpas son; tenemos redención
En Él Dios ya nos reveló Su eterna voluntad
Que sea Cristo el Señor; Su plan se cumplirá

VERSO 3
Venid glorificad a Dios, creyentes del Señor
El sello de Su Espíritu por fe tenemos hoy
Él garantiza nuestra fe hasta el día final
Nos uniremos a alabar a nuestro trino Dios',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Venid, glorificad a Dios')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1fPBJ0TJT-a6TBkDcpMk8Gqii2oiJOMOK/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Venid, glorificad a Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1fPBJ0TJT-a6TBkDcpMk8Gqii2oiJOMOK/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1DK0-dgfh0y-tS517jjk1ASc2R7gNL8F1/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Venid, glorificad a Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1DK0-dgfh0y-tS517jjk1ASc2R7gNL8F1/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1Qwp3sm0ndyeHJM5v-4Od_iWuvVfcyqoL/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Venid, glorificad a Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1Qwp3sm0ndyeHJM5v-4Od_iWuvVfcyqoL/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1Ac1rANq-XtoGlo65rcAE0Yp5ONON91_v/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Venid, glorificad a Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1Ac1rANq-XtoGlo65rcAE0Yp5ONON91_v/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN 'B'<>'' THEN 'B' ELSE musical_key END, lyrics='VERSO 1
Siendo en forma de Dios, Rey de toda la creación
De siervo se vistió
Hasta lo sumo se humilló, sufrió la muerte en sumisión
Horrenda muerte en una Cruz
Inmenso amor, le hizo descender a servir al pecador
Gracia sin igual Cristo demostró; dio su vida a mi favor

CORO
Pon en mí la misma mente que hubo en Cristo
Hazme un siervo para tu gloria
Tomaré mi cruz, te seguiré Jesús
Hazme un siervo para tu gloria

VERSO 2
Soberano e inmortal, coronado en majestad
Lavando mis pies
Inocente de maldad, mas cargó mi iniquidad
Tomando así mi lugar
Herido fue por mi transgresión y en silencio padeció
Por mi rebelión sangre derramó; por su muerte vivo yo', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Un siervo para tu gloria')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Un siervo para tu gloria','','exaltation','','','','Músicos','','B','VERSO 1
Siendo en forma de Dios, Rey de toda la creación
De siervo se vistió
Hasta lo sumo se humilló, sufrió la muerte en sumisión
Horrenda muerte en una Cruz
Inmenso amor, le hizo descender a servir al pecador
Gracia sin igual Cristo demostró; dio su vida a mi favor

CORO
Pon en mí la misma mente que hubo en Cristo
Hazme un siervo para tu gloria
Tomaré mi cruz, te seguiré Jesús
Hazme un siervo para tu gloria

VERSO 2
Soberano e inmortal, coronado en majestad
Lavando mis pies
Inocente de maldad, mas cargó mi iniquidad
Tomando así mi lugar
Herido fue por mi transgresión y en silencio padeció
Por mi rebelión sangre derramó; por su muerte vivo yo',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Un siervo para tu gloria')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1wfgrPTIzqsX-a_Q3o6i5g0NQ6k0jH5RJ/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Un siervo para tu gloria')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1wfgrPTIzqsX-a_Q3o6i5g0NQ6k0jH5RJ/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1ul0hvhjlS6g-Viiz0oKT1t2oH3C0_jg8/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Un siervo para tu gloria')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1ul0hvhjlS6g-Viiz0oKT1t2oH3C0_jg8/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1UDZNP4skt6PZhJdQ1b_AE0rxRghUJHaD/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Un siervo para tu gloria')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1UDZNP4skt6PZhJdQ1b_AE0rxRghUJHaD/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1mBWzJv83LdR9oBBDQa_ixCfMVICTzAzw/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Un siervo para tu gloria')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1mBWzJv83LdR9oBBDQa_ixCfMVICTzAzw/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO
Abre mis ojos, oh Cristo
Abre mis ojos, te pido
Yo quiero verte, yo quiero verte

CORO
Y contemplar tu majestad
Y el resplandor de tu gloria
Derrama tu amor y poder
Cuando cantamos Santo, Santo

ESTRIBILLO
/// Santo, Santo, Santo ///
Yo quiero verte
ALELUYA (AGNUS DEI)

VERSO
// Aleluya, Aleluya, reinas Tú, Poderoso Dios //
Aleluya, Aleluya

CORO
Santo, Santo, el Señor Dios Poderoso
Digno eres Tú, digno eres Tú
Tú eres Santo, Santo, el Señor Dios Poderoso
Digno eres Tú, digno eres Tú
Amén', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Abre mis ojos - Agnus Dei')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Abre mis ojos - Agnus Dei','','exaltation','','','','Músicos','','','VERSO
Abre mis ojos, oh Cristo
Abre mis ojos, te pido
Yo quiero verte, yo quiero verte

CORO
Y contemplar tu majestad
Y el resplandor de tu gloria
Derrama tu amor y poder
Cuando cantamos Santo, Santo

ESTRIBILLO
/// Santo, Santo, Santo ///
Yo quiero verte
ALELUYA (AGNUS DEI)

VERSO
// Aleluya, Aleluya, reinas Tú, Poderoso Dios //
Aleluya, Aleluya

CORO
Santo, Santo, el Señor Dios Poderoso
Digno eres Tú, digno eres Tú
Tú eres Santo, Santo, el Señor Dios Poderoso
Digno eres Tú, digno eres Tú
Amén',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Abre mis ojos - Agnus Dei')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1Ky_wzVemmrsCWp-4oU6sV_ELESkryU2m/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Abre mis ojos - Agnus Dei')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1Ky_wzVemmrsCWp-4oU6sV_ELESkryU2m/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/10uzbsZardYXWMPebHcZkalZ3sBBPL_nd/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Abre mis ojos - Agnus Dei')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/10uzbsZardYXWMPebHcZkalZ3sBBPL_nd/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO
Eres Tú la única razón de mi adoración, oh Jesús
Eres Tú la esperanza que anhelé tener, oh Jesús
Confié en Ti, me has ayudado
Tu salvación me has regalado
Hoy hay gozo en mi corazón, con mi canto te alabaré

CORO
// Te alabaré, te glorificaré,
Te alabaré mi buen Jesús //

ESTRIBILLO
// En todo tiempo te alabaré,
En todo tiempo te adoraré //', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Te alabaré mi buen Jesús')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Te alabaré mi buen Jesús','','exaltation','','','','Músicos','','','VERSO
Eres Tú la única razón de mi adoración, oh Jesús
Eres Tú la esperanza que anhelé tener, oh Jesús
Confié en Ti, me has ayudado
Tu salvación me has regalado
Hoy hay gozo en mi corazón, con mi canto te alabaré

CORO
// Te alabaré, te glorificaré,
Te alabaré mi buen Jesús //

ESTRIBILLO
// En todo tiempo te alabaré,
En todo tiempo te adoraré //',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Te alabaré mi buen Jesús')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1tm_wLEQ1T8M4lSuqka36VDLrerFl9xgN/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Te alabaré mi buen Jesús')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1tm_wLEQ1T8M4lSuqka36VDLrerFl9xgN/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1nFByRyN4BwB1hMj1xMbNNu4hbu7tEQmf/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Te alabaré mi buen Jesús')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1nFByRyN4BwB1hMj1xMbNNu4hbu7tEQmf/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Tu gracia me salvó, justificado soy
Ya no hay condenación soy libre en Ti
Cuando en mi transgresión la culpa me acusó
Tu amor me redimió, soy libre en Ti; soy libre en Ti

CORO
Gloria, Gloria, Aleluya, has perdonado mi maldad
Gloria, Gloria, Aleluya, Cristo, eres mi libertad
Soy libre en Ti

VERSO 2
Mi vida atrás dejé, no retrocederé
Jesús te seguiré, soy libre en Ti
Por tu camino iré confiando en tu Poder
Y a casa llegaré, soy libre en Ti; soy libre en Ti

PUENTE
// Libre en Ti, yo soy libre en Ti //
// Libres en Ti, libres en Ti //

FINAL
Un día te veré, la cruz recordaré
Tu gracia cantaré; soy libre en Ti', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Soy libre en Ti')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Soy libre en Ti','','exaltation','','','','Músicos','','','VERSO 1
Tu gracia me salvó, justificado soy
Ya no hay condenación soy libre en Ti
Cuando en mi transgresión la culpa me acusó
Tu amor me redimió, soy libre en Ti; soy libre en Ti

CORO
Gloria, Gloria, Aleluya, has perdonado mi maldad
Gloria, Gloria, Aleluya, Cristo, eres mi libertad
Soy libre en Ti

VERSO 2
Mi vida atrás dejé, no retrocederé
Jesús te seguiré, soy libre en Ti
Por tu camino iré confiando en tu Poder
Y a casa llegaré, soy libre en Ti; soy libre en Ti

PUENTE
// Libre en Ti, yo soy libre en Ti //
// Libres en Ti, libres en Ti //

FINAL
Un día te veré, la cruz recordaré
Tu gracia cantaré; soy libre en Ti',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Soy libre en Ti')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1oiYys3-Bmv929tRTDkGPK0oE14Kd9G3t/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Soy libre en Ti')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1oiYys3-Bmv929tRTDkGPK0oE14Kd9G3t/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1bpHftVsXRi3kNEnCQsyXmw_gdudhs5Xx/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Soy libre en Ti')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1bpHftVsXRi3kNEnCQsyXmw_gdudhs5Xx/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Somos el pueblo de Dios
Somos un pueblo especial
Llamados para anunciar
Las virtudes de Aquel
Que nos llamó a su luz

VERSO 2
Somos el pueblo de Dios
Su sangre nos redimió
Y su Espíritu dio
Para darnos poder
Y ser testigos de Él

CORO
Y llevaremos su gloria a cada pueblo y nación
Trayéndoles esperanza y nuevas de salvación
Y su amor nos impulsa, no nos podemos callar
Anunciaremos al mundo de su amor y verdad', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Somos el Pueblo de Dios')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Somos el Pueblo de Dios','','exaltation','','','','Músicos','','','VERSO 1
Somos el pueblo de Dios
Somos un pueblo especial
Llamados para anunciar
Las virtudes de Aquel
Que nos llamó a su luz

VERSO 2
Somos el pueblo de Dios
Su sangre nos redimió
Y su Espíritu dio
Para darnos poder
Y ser testigos de Él

CORO
Y llevaremos su gloria a cada pueblo y nación
Trayéndoles esperanza y nuevas de salvación
Y su amor nos impulsa, no nos podemos callar
Anunciaremos al mundo de su amor y verdad',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Somos el Pueblo de Dios')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1UgtyQDtYwKkWtTd-fUFWIP4w1dTy6J4V/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Somos el Pueblo de Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1UgtyQDtYwKkWtTd-fUFWIP4w1dTy6J4V/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/13G1RllqBdrjN4nV_-U4J5S0Hl0AKeGlc/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Somos el Pueblo de Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/13G1RllqBdrjN4nV_-U4J5S0Hl0AKeGlc/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN 'D'<>'' THEN 'D' ELSE musical_key END, lyrics='VERSO 1
Nos humillamos delante de nuestro Dios
Sacrificio agradable queremos ser
Hoy renunciamos a nuestra voluntad
Su Palabra es nuestra guía al caminar

CORO
Fuimos rescatados del pecado
Fuimos escogidos por su amor
// Serviremos al Señor //
Aunque se levanten enemigos
Aunque venga prueba o aflicción
// Serviremos al Señor //

VERSO 2
En obediencia, temor y gratitud
Nos rendimos ante aquel que nos llamó
Pueblo adquirido a precio de sangre
Para dar a conocer de su bondad

ESTRIBILLO
/// He decidido seguir a Cristo ///
// No vuelvo atrás //
CODA
No nos cansaremos
Señor, te seguiremos
No desmayaremosEQUIPO DE ALABANZA “IGLESIA BÍBLICA GRACIA INAGOTABLE”
Señor, te serviremos', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Serviremos al Señor')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Serviremos al Señor','','exaltation','','','','Músicos','','D','VERSO 1
Nos humillamos delante de nuestro Dios
Sacrificio agradable queremos ser
Hoy renunciamos a nuestra voluntad
Su Palabra es nuestra guía al caminar

CORO
Fuimos rescatados del pecado
Fuimos escogidos por su amor
// Serviremos al Señor //
Aunque se levanten enemigos
Aunque venga prueba o aflicción
// Serviremos al Señor //

VERSO 2
En obediencia, temor y gratitud
Nos rendimos ante aquel que nos llamó
Pueblo adquirido a precio de sangre
Para dar a conocer de su bondad

ESTRIBILLO
/// He decidido seguir a Cristo ///
// No vuelvo atrás //
CODA
No nos cansaremos
Señor, te seguiremos
No desmayaremosEQUIPO DE ALABANZA “IGLESIA BÍBLICA GRACIA INAGOTABLE”
Señor, te serviremos',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Serviremos al Señor')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1mUB2jjw5urESd80g1EUPkvatdY_oVK_8/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Serviremos al Señor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1mUB2jjw5urESd80g1EUPkvatdY_oVK_8/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1AfpWyKj5QoETthxCmsqrsCKNU7lOVvF6/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Serviremos al Señor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1AfpWyKj5QoETthxCmsqrsCKNU7lOVvF6/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1wPe3h4XcJXXLXpwEpRkr4XTefwx-c4Kc/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Serviremos al Señor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1wPe3h4XcJXXLXpwEpRkr4XTefwx-c4Kc/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1CjVatY1hrWPnG_JAmw02yxpE5lglRDxO/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Serviremos al Señor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1CjVatY1hrWPnG_JAmw02yxpE5lglRDxO/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN 'G'<>'' THEN 'G' ELSE musical_key END, lyrics='VERSO 1
Por encima del sol hay una vista real
De allí la vida se puede ver cómo es en verdad
Una visión celestial de todo lo terrenal
Toda la historia se ve a la luz de la eternidad

CORO
Quiero fijar mis ojos mucho más allá de lo que puedo ver
Miles de páginas me sirven de ventana para andar por fe
Mi Dios está su trono y lo gobierna todo
Puedo yo confiar pues Soberano es Él
Pueden subir las aguas, firme está mi alma cuando puedo ver

VERSO 2
Por encima del sol se puede ver redención
Todo lo viejo cambiando por una nueva creación
La más profunda aflicción luego se vuelve una nueva canción
Cuando yo puedo un destello ver de la gloria de Dios

PUENTE
// Por encima del sol, oh oh oh //

ESTRIBILLO
// Puedo pasar por el fuego, que soplen los vientos
Se agiten los mares, pues no hay sufrimiento
Que no de buen fruto de vida a su tiempo
Mientras yo espero //
Mis ojos están por encima del sol, oh oh oh

FINAL
Por encima del sol', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Por encima del sol')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Por encima del sol','','exaltation','','','','Músicos','','G','VERSO 1
Por encima del sol hay una vista real
De allí la vida se puede ver cómo es en verdad
Una visión celestial de todo lo terrenal
Toda la historia se ve a la luz de la eternidad

CORO
Quiero fijar mis ojos mucho más allá de lo que puedo ver
Miles de páginas me sirven de ventana para andar por fe
Mi Dios está su trono y lo gobierna todo
Puedo yo confiar pues Soberano es Él
Pueden subir las aguas, firme está mi alma cuando puedo ver

VERSO 2
Por encima del sol se puede ver redención
Todo lo viejo cambiando por una nueva creación
La más profunda aflicción luego se vuelve una nueva canción
Cuando yo puedo un destello ver de la gloria de Dios

PUENTE
// Por encima del sol, oh oh oh //

ESTRIBILLO
// Puedo pasar por el fuego, que soplen los vientos
Se agiten los mares, pues no hay sufrimiento
Que no de buen fruto de vida a su tiempo
Mientras yo espero //
Mis ojos están por encima del sol, oh oh oh

FINAL
Por encima del sol',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Por encima del sol')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1yw0UpnuACEDg-U4mPiDMnxsmXnkQ6PRA/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Por encima del sol')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1yw0UpnuACEDg-U4mPiDMnxsmXnkQ6PRA/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/14V9xaSiKyP1XD2lQZUkJCzDHk3eNSznD/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Por encima del sol')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/14V9xaSiKyP1XD2lQZUkJCzDHk3eNSznD/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1yFsg3hw5Sm8F0GEsqO_JJj3k_BgmB_yU/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Por encima del sol')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1yFsg3hw5Sm8F0GEsqO_JJj3k_BgmB_yU/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1SR8lQxIhVe-NWuurABUYy1nL4Xtu3uP7/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Por encima del sol')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1SR8lQxIhVe-NWuurABUYy1nL4Xtu3uP7/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN 'B♭'<>'' THEN 'B♭' ELSE musical_key END, lyrics='VERSO 1
¿Quién aviva el fuego de mil soles con poder
Que en los cielos arden? Nadie como Él
Nuestro Dios

VERSO 2
¿Quién gobierna el mundo? ¿Quién levanta y quita al rey?
¿Vence a sus rivales? Nadie como Él
Nuestro Dios, nuestro Dios

CORO 1
Santo, sólo Tú eres Santo
Sin igual en gloria, Santo Dios

VERSO 3
¿Quién bajó a salvarnos, detractores de Su Ley?
En Su amor nos llama; nadie como Él
Nuestro Dios, nuestro Dios

CORO 2
Santo, sólo Tú eres santo
Sin igual en gloria, incomparable
Digno, sólo Tú eres digno
Sólo a Ti adoramos, Santo Dios

PUENTE
Al que en el trono está
Él que era y pronto vendrá
Y al Cordero inmolado gloria', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Nuestro Dios')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Nuestro Dios','','exaltation','','','','Músicos','','B♭','VERSO 1
¿Quién aviva el fuego de mil soles con poder
Que en los cielos arden? Nadie como Él
Nuestro Dios

VERSO 2
¿Quién gobierna el mundo? ¿Quién levanta y quita al rey?
¿Vence a sus rivales? Nadie como Él
Nuestro Dios, nuestro Dios

CORO 1
Santo, sólo Tú eres Santo
Sin igual en gloria, Santo Dios

VERSO 3
¿Quién bajó a salvarnos, detractores de Su Ley?
En Su amor nos llama; nadie como Él
Nuestro Dios, nuestro Dios

CORO 2
Santo, sólo Tú eres santo
Sin igual en gloria, incomparable
Digno, sólo Tú eres digno
Sólo a Ti adoramos, Santo Dios

PUENTE
Al que en el trono está
Él que era y pronto vendrá
Y al Cordero inmolado gloria',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Nuestro Dios')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1oX48RY0d1igSrtLhIJdw0GUJGsiiMNVu/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Nuestro Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1oX48RY0d1igSrtLhIJdw0GUJGsiiMNVu/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1KHlbD2u0FwbNMFjB_jA9R8foPftNSpVa/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Nuestro Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1KHlbD2u0FwbNMFjB_jA9R8foPftNSpVa/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1RwwsYlOB6aPkUiW14ee-DOXIho1Cpz57/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Nuestro Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1RwwsYlOB6aPkUiW14ee-DOXIho1Cpz57/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN 'A'<>'' THEN 'A' ELSE musical_key END, lyrics='VERSO 1
Alaba el Nombre del Señor, Él reina con autoridad
En su trono celestial rodeado de alabanza está
Alaba a Dios por su poder, no hay otro como Él
Con trompeta alábale, canta y danza para Él

CORO
Todo lo que respira alabe a Dios, todo nuestro ser le alabe
Todo lo que respira alabe a Dios

VERSO 2
Alábale con música; su excelencia proclamad
Mira lo que ha hecho Dios; nuestros pecados Él cargó
Alábale con gran pasión, con mente, alma y corazón
Todo proviene de Él; sólo Él es Dios y Rey

PUENTE
/// Todo lo que respira alabe a Dios
Todo nuestro ser le alabe ///
Todo lo que respira alabe a DiosEQUIPO DE ALABANZA “IGLESIA BÍBLICA GRACIA INAGOTABLE”
A TI LA GLORIA

VERSO 1
Oh gran Señor, me asombra tu grandeza
Con solo hablar sostienes la creación
Harás cumplir siempre todos tus planes
Para traer la gloria para Ti

CORO
A Ti la gloria, gloria
Alzamos nuestras voces para adorar
A Ti la gloria, gloria
Daremos solo a Ti adoración

VERSO 2
Con gran poder Tú mueves las estrellas
El viento, el mar y todo lo que hay
En mi andar, mis gozos y tristezas
Orquestas Tú para dar gloria a Ti

VERSO 3
Son altos y profundos tus caminos
Bueno eres Tú y de esto cantaré
Que por amor tu Hijo entregaste
Confío en Ti y espero en Ti, mi Rey', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Mix Todo lo que respira - A Ti la gloria')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Mix Todo lo que respira - A Ti la gloria','','exaltation','','','','Músicos','','A','VERSO 1
Alaba el Nombre del Señor, Él reina con autoridad
En su trono celestial rodeado de alabanza está
Alaba a Dios por su poder, no hay otro como Él
Con trompeta alábale, canta y danza para Él

CORO
Todo lo que respira alabe a Dios, todo nuestro ser le alabe
Todo lo que respira alabe a Dios

VERSO 2
Alábale con música; su excelencia proclamad
Mira lo que ha hecho Dios; nuestros pecados Él cargó
Alábale con gran pasión, con mente, alma y corazón
Todo proviene de Él; sólo Él es Dios y Rey

PUENTE
/// Todo lo que respira alabe a Dios
Todo nuestro ser le alabe ///
Todo lo que respira alabe a DiosEQUIPO DE ALABANZA “IGLESIA BÍBLICA GRACIA INAGOTABLE”
A TI LA GLORIA

VERSO 1
Oh gran Señor, me asombra tu grandeza
Con solo hablar sostienes la creación
Harás cumplir siempre todos tus planes
Para traer la gloria para Ti

CORO
A Ti la gloria, gloria
Alzamos nuestras voces para adorar
A Ti la gloria, gloria
Daremos solo a Ti adoración

VERSO 2
Con gran poder Tú mueves las estrellas
El viento, el mar y todo lo que hay
En mi andar, mis gozos y tristezas
Orquestas Tú para dar gloria a Ti

VERSO 3
Son altos y profundos tus caminos
Bueno eres Tú y de esto cantaré
Que por amor tu Hijo entregaste
Confío en Ti y espero en Ti, mi Rey',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Mix Todo lo que respira - A Ti la gloria')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1rSIEyHA1RbAl08fhPbtMum22yePJejCb/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Todo lo que respira - A Ti la gloria')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1rSIEyHA1RbAl08fhPbtMum22yePJejCb/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1f18y3-VudJe_S4PoFblmjmo5seEdRt0Y/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Todo lo que respira - A Ti la gloria')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1f18y3-VudJe_S4PoFblmjmo5seEdRt0Y/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1swv_uWBd4hWM2c1-mpXL6pCM8-OoLnsl/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Todo lo que respira - A Ti la gloria')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1swv_uWBd4hWM2c1-mpXL6pCM8-OoLnsl/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1PeqIYYthVMJFEPwHhoHbGp3tTFfPj1RQ/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Todo lo que respira - A Ti la gloria')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1PeqIYYthVMJFEPwHhoHbGp3tTFfPj1RQ/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Mi fuerza y mi castillo has sido Tú, Señor
Torre fuerte contra la debilidad
De Ti, oh Dios, proviene todo mi sustento
Si desmayare, clamaré a Ti

CORO
Yo me fortalezco en Ti, Señor
Y en el poder de tu fuerza
Guíame a la roca más alta que yo
En tus manos seguro estaré

VERSO 2
Cuando a mí viniere como un río
El enemigo queriendo destruir
Tu Espíritu siempre está conmigo
Si desmayare, clamaré a TiEQUIPO DE ALABANZA “IGLESIA BÍBLICA GRACIA INAGOTABLE”
ERES TODOPODEROSO

VERSO
La única razón de mi adoración eres Tú, mi Jesús
El único motivo para vivir eres Tú, mi Señor
Mi única verdad está en Ti
Eres mi luz y mi salvación
Mi único amor eres Tú Señor
Y por siempre te alabaré

CORO
Tú eres Todopoderoso
Eres grande y majestuoso
Eres fuerte, invencible
Y no hay nadie como Tú', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Mix Mi fuerza y mi castillo - Eres Todopoderoso')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Mix Mi fuerza y mi castillo - Eres Todopoderoso','','exaltation','','','','Músicos','','','VERSO 1
Mi fuerza y mi castillo has sido Tú, Señor
Torre fuerte contra la debilidad
De Ti, oh Dios, proviene todo mi sustento
Si desmayare, clamaré a Ti

CORO
Yo me fortalezco en Ti, Señor
Y en el poder de tu fuerza
Guíame a la roca más alta que yo
En tus manos seguro estaré

VERSO 2
Cuando a mí viniere como un río
El enemigo queriendo destruir
Tu Espíritu siempre está conmigo
Si desmayare, clamaré a TiEQUIPO DE ALABANZA “IGLESIA BÍBLICA GRACIA INAGOTABLE”
ERES TODOPODEROSO

VERSO
La única razón de mi adoración eres Tú, mi Jesús
El único motivo para vivir eres Tú, mi Señor
Mi única verdad está en Ti
Eres mi luz y mi salvación
Mi único amor eres Tú Señor
Y por siempre te alabaré

CORO
Tú eres Todopoderoso
Eres grande y majestuoso
Eres fuerte, invencible
Y no hay nadie como Tú',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Mix Mi fuerza y mi castillo - Eres Todopoderoso')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1kV5w0FblYCkgJwwOumMqOpu5x8XbmsqS/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Mi fuerza y mi castillo - Eres Todopoderoso')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1kV5w0FblYCkgJwwOumMqOpu5x8XbmsqS/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1wrboUZk2b4_iDofMfPXodI7HhbBDQaU8/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Mi fuerza y mi castillo - Eres Todopoderoso')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1wrboUZk2b4_iDofMfPXodI7HhbBDQaU8/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1LuvVAwdwEG9viNO7_y-RKrHF_wqUpQFu/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Mi fuerza y mi castillo - Eres Todopoderoso')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1LuvVAwdwEG9viNO7_y-RKrHF_wqUpQFu/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1-LA7TsUdQZK-fepBiSdXrrfKr4hO4GU_/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Mix Mi fuerza y mi castillo - Eres Todopoderoso')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1-LA7TsUdQZK-fepBiSdXrrfKr4hO4GU_/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN 'A'<>'' THEN 'A' ELSE musical_key END, lyrics='VERSO 1
Cada día tu Nombre bendeciré
Moraré en tu gloria y esplendor
En tus maravillas meditaré
De tu gran poder proclamaré

PRE-CORO 1
De tu salvación diré
Y de tus bondades

CORO
Porque eres más grande de lo que imagino
Y más hermoso Dios de lo que he pensado
Oh, Tú eres grande y digno de alabar

VERSO 2
Las generaciones te cantarán
Tu misericordia alabarán
Cantaremos juntos del Salvador
Que vino y del pecado nos libró

PRE-CORO 2
Tú llenas nuestras vidas
Por siempre te alabaremos', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Más grande de lo que imagino')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Más grande de lo que imagino','','exaltation','','','','Músicos','','A','VERSO 1
Cada día tu Nombre bendeciré
Moraré en tu gloria y esplendor
En tus maravillas meditaré
De tu gran poder proclamaré

PRE-CORO 1
De tu salvación diré
Y de tus bondades

CORO
Porque eres más grande de lo que imagino
Y más hermoso Dios de lo que he pensado
Oh, Tú eres grande y digno de alabar

VERSO 2
Las generaciones te cantarán
Tu misericordia alabarán
Cantaremos juntos del Salvador
Que vino y del pecado nos libró

PRE-CORO 2
Tú llenas nuestras vidas
Por siempre te alabaremos',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Más grande de lo que imagino')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1IaP4qyVfZxah-oQ2yM0ZfO6q0vbOMbAO/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Más grande de lo que imagino')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1IaP4qyVfZxah-oQ2yM0ZfO6q0vbOMbAO/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1bp8fIDTqwQ0FiupFe252WboMJs9GgHqm/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Más grande de lo que imagino')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1bp8fIDTqwQ0FiupFe252WboMJs9GgHqm/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1TuZYJz4HqoJ3zCWiRE8HsVWigtmBpE2y/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Más grande de lo que imagino')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1TuZYJz4HqoJ3zCWiRE8HsVWigtmBpE2y/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1-OVj3Z_ZH2dmkBKg59btsbNI-EthRrQQ/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Más grande de lo que imagino')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1-OVj3Z_ZH2dmkBKg59btsbNI-EthRrQQ/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Mejor es un día en la casa de Dios
Que mil años lejos de Él
Prefiero un rincón en la casa de Dios
// Que todo el palacio de un rey //

CORO
Ven conmigo a la casa de Dios
Celebraremos juntos su amor
Haremos fiesta en honor de Aquel que nos amó
Estando aquí en la casa de Dios
Alegraremos su corazón
Le brindaremos ofrendas de obediencia y amor

PUENTE
En la casa de Dios

VERSO 2
Arde mi alma, arde de amor
Por el que me dio la vida
Por eso le anhela mi corazón
// Anhela de su compañía //', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('La casa de Dios')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'La casa de Dios','','exaltation','','','','Músicos','','','VERSO 1
Mejor es un día en la casa de Dios
Que mil años lejos de Él
Prefiero un rincón en la casa de Dios
// Que todo el palacio de un rey //

CORO
Ven conmigo a la casa de Dios
Celebraremos juntos su amor
Haremos fiesta en honor de Aquel que nos amó
Estando aquí en la casa de Dios
Alegraremos su corazón
Le brindaremos ofrendas de obediencia y amor

PUENTE
En la casa de Dios

VERSO 2
Arde mi alma, arde de amor
Por el que me dio la vida
Por eso le anhela mi corazón
// Anhela de su compañía //',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('La casa de Dios')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1eB1-812_1VbcMlBdtMPV7jXsXt7Kn4g7/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('La casa de Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1eB1-812_1VbcMlBdtMPV7jXsXt7Kn4g7/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1smjwRm5MZoxDlcZNTOwuilzGcRRUcTNM/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('La casa de Dios')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1smjwRm5MZoxDlcZNTOwuilzGcRRUcTNM/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN 'D'<>'' THEN 'D' ELSE musical_key END, lyrics='VERSO 1
Las cadenas de la muerte me quitó
Para mí ya no hay condenación, hay libertad, libertad
Siendo esclavo del pecado me libró
En la cruz compró mi redención y libertad, libertad

CORO
Rompió mis cadenas, me dio vida nueva
Y al fondo del mar echó mi maldad
Lavó mis pecados y me ha perdonado
Solo en el nombre de Jesús, hay libertad

VERSO 2
Yo proclamo al que en la cruz por mí murió
Y cambió mi duro corazón por libertad, libertad
El poder de su evangelio me salvó
Y no me avergüenzo del Señor mi libertad, libertad

ESTRIBILLO
//// Al que el Hijo, hace libre,
es libre en verdad ////', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Hay libertad')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Hay libertad','','exaltation','','','','Músicos','','D','VERSO 1
Las cadenas de la muerte me quitó
Para mí ya no hay condenación, hay libertad, libertad
Siendo esclavo del pecado me libró
En la cruz compró mi redención y libertad, libertad

CORO
Rompió mis cadenas, me dio vida nueva
Y al fondo del mar echó mi maldad
Lavó mis pecados y me ha perdonado
Solo en el nombre de Jesús, hay libertad

VERSO 2
Yo proclamo al que en la cruz por mí murió
Y cambió mi duro corazón por libertad, libertad
El poder de su evangelio me salvó
Y no me avergüenzo del Señor mi libertad, libertad

ESTRIBILLO
//// Al que el Hijo, hace libre,
es libre en verdad ////',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Hay libertad')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1xOlhJcmzOG5J44_SWRq2hbECv4R8ABxE/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Hay libertad')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1xOlhJcmzOG5J44_SWRq2hbECv4R8ABxE/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1iDhTDNv8aXIqBZZKy5idIMOCqVHPdlku/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Hay libertad')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1iDhTDNv8aXIqBZZKy5idIMOCqVHPdlku/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1m1gnhR3vU5RSEISK1I7G_GFeXPxQh0w2/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Hay libertad')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1m1gnhR3vU5RSEISK1I7G_GFeXPxQh0w2/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1L3XuVXrCV2MLLtTpjih7ULiqDi9Z6g_L/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Hay libertad')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1L3XuVXrCV2MLLtTpjih7ULiqDi9Z6g_L/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN 'B'<>'' THEN 'B' ELSE musical_key END, lyrics='VERSO 1
¿Quién rompe el poder del pecado?
Su amor es fuerte y poderoso
El Rey de gloria, El Rey de majestad

VERSO 2
Conmueve el mundo con su estruendo
Y nos asombra con maravillas
El Rey de gloria, El Rey de majestad

CORO
Gracia sublime es, perfecto es tu amor
Tomaste mi lugar, cargaste Tú mi cruz
Tu vida diste ahí y ahora libre soy
Jesús, te adoro por lo que hiciste en mí

VERSO 3
Pusiste en orden todo el caos
Nos adoptaste como tus hijos
El Rey de gloria, el Rey de majestad

VERSO 4
El que gobierna con su justicia
Y resplandece con su belleza
El Rey de gloria, el Rey de majestad

PUENTE
/// Digno es el Cordero de Dios
Digno es el Rey que la muerte venció ///
Digno es el Cordero de Dios
Digno, Digno', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Gracia sublime es')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Gracia sublime es','','exaltation','','','','Músicos','','B','VERSO 1
¿Quién rompe el poder del pecado?
Su amor es fuerte y poderoso
El Rey de gloria, El Rey de majestad

VERSO 2
Conmueve el mundo con su estruendo
Y nos asombra con maravillas
El Rey de gloria, El Rey de majestad

CORO
Gracia sublime es, perfecto es tu amor
Tomaste mi lugar, cargaste Tú mi cruz
Tu vida diste ahí y ahora libre soy
Jesús, te adoro por lo que hiciste en mí

VERSO 3
Pusiste en orden todo el caos
Nos adoptaste como tus hijos
El Rey de gloria, el Rey de majestad

VERSO 4
El que gobierna con su justicia
Y resplandece con su belleza
El Rey de gloria, el Rey de majestad

PUENTE
/// Digno es el Cordero de Dios
Digno es el Rey que la muerte venció ///
Digno es el Cordero de Dios
Digno, Digno',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Gracia sublime es')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1VXjBa1VPkmvFUZWFeO90rG2NBnExcjjT/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Gracia sublime es')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1VXjBa1VPkmvFUZWFeO90rG2NBnExcjjT/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1D_hTThvK92-NKOBpwjbPJ6KxBEXu5LoW/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Gracia sublime es')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1D_hTThvK92-NKOBpwjbPJ6KxBEXu5LoW/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1eWTxPdnzO144srskOPaZth8LOOuVHAM3/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Gracia sublime es')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1eWTxPdnzO144srskOPaZth8LOOuVHAM3/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN 'B♭'<>'' THEN 'B♭' ELSE musical_key END, lyrics='VERSO 1
El Dios que hizo los cielos y la tierra
Con el poder de Su palabra, y reina con autoridad
El Dios que aún los vientos le obedecen
Una palabra es suficiente para los muertos levantar
Nadie es como Él, oh gran Yo Soy

CORO
Tú eres el Dios que adoramos
Todopoderoso y soberano
Grande en misericordia y poder para salvar
Tu eres el Dios que adoramos
Quien derrotó la muerte y el pecado
Glorioso Redentor y Rey, Te adoramos

VERSO 2
El Dios que descendió desde Su trono
Para llevar sobre Sus hombros nuestra culpa y transgresión
Jesús, exaltado sobre todo
Nombre sobre todo nombre, sólo en Él hay salvación
Nadie es como Él, oh gran Yo Soy

ESTRIBILLO
// A Él sea la gloria y el poder,
todo es de Él y para Él //', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('El Dios que adoramos')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'El Dios que adoramos','','exaltation','','','','Músicos','','B♭','VERSO 1
El Dios que hizo los cielos y la tierra
Con el poder de Su palabra, y reina con autoridad
El Dios que aún los vientos le obedecen
Una palabra es suficiente para los muertos levantar
Nadie es como Él, oh gran Yo Soy

CORO
Tú eres el Dios que adoramos
Todopoderoso y soberano
Grande en misericordia y poder para salvar
Tu eres el Dios que adoramos
Quien derrotó la muerte y el pecado
Glorioso Redentor y Rey, Te adoramos

VERSO 2
El Dios que descendió desde Su trono
Para llevar sobre Sus hombros nuestra culpa y transgresión
Jesús, exaltado sobre todo
Nombre sobre todo nombre, sólo en Él hay salvación
Nadie es como Él, oh gran Yo Soy

ESTRIBILLO
// A Él sea la gloria y el poder,
todo es de Él y para Él //',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('El Dios que adoramos')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1V3-k6Ty8_eB993kOkFR-fRiBEGV0aq7g/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('El Dios que adoramos')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1V3-k6Ty8_eB993kOkFR-fRiBEGV0aq7g/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/15iAhGdjqogG2xOLB1WnhH6a9mpSlr6v1/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('El Dios que adoramos')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/15iAhGdjqogG2xOLB1WnhH6a9mpSlr6v1/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1qJUqF8en-52pDiEgbijk7f4fnlEfPCtQ/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('El Dios que adoramos')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1qJUqF8en-52pDiEgbijk7f4fnlEfPCtQ/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1j8TXqitrjnNRSCymmxYd9yEozZHZM_y1/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('El Dios que adoramos')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1j8TXqitrjnNRSCymmxYd9yEozZHZM_y1/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
¿Quién sino el Señor las estrellas creó y su luz limitó?
¿Quién sino el Señor, sol y luna formó; movimiento les dio?
¿Quién sino el Señor hace la lluvia venir, truenos rugir?
Tus obras grandes son

CORO
Dios Poderoso, Tú gobiernas la creación
Con Tu Palabra, Señor, Te exaltaremos
Dios Poderoso, de Ti canta la creación
Llenas todo Tú, Señor, te exaltaremos
Por siempre y siempre, oh Dios

VERSO 2
¿Quién sino el Señor ha soñado en el plan para al hombre salvar?
¿Quién sino el Señor limpiará al pecador con Su sangre y amor?
¿Quién sino el Señor puede dar vida y salvar por una cruz?
Tus planes grandes son

ESTRIBILLO
Todas las cosas vienen de Ti y por Ti, oh gran Yo Soy
Todo es Tuyo y para Ti, oh Señor; oh, gran Yo Soy
CODA
Te exaltaremos
// Por siempre y siempre oh Dios //', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Dios Poderoso')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Dios Poderoso','','exaltation','','','','Músicos','','','VERSO 1
¿Quién sino el Señor las estrellas creó y su luz limitó?
¿Quién sino el Señor, sol y luna formó; movimiento les dio?
¿Quién sino el Señor hace la lluvia venir, truenos rugir?
Tus obras grandes son

CORO
Dios Poderoso, Tú gobiernas la creación
Con Tu Palabra, Señor, Te exaltaremos
Dios Poderoso, de Ti canta la creación
Llenas todo Tú, Señor, te exaltaremos
Por siempre y siempre, oh Dios

VERSO 2
¿Quién sino el Señor ha soñado en el plan para al hombre salvar?
¿Quién sino el Señor limpiará al pecador con Su sangre y amor?
¿Quién sino el Señor puede dar vida y salvar por una cruz?
Tus planes grandes son

ESTRIBILLO
Todas las cosas vienen de Ti y por Ti, oh gran Yo Soy
Todo es Tuyo y para Ti, oh Señor; oh, gran Yo Soy
CODA
Te exaltaremos
// Por siempre y siempre oh Dios //',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Dios Poderoso')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1KBmf7kERvmQwE0WUd0FVSpETVdpEh-Wz/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Dios Poderoso')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1KBmf7kERvmQwE0WUd0FVSpETVdpEh-Wz/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1IP3lJCzyB9PoWJcjgNomphaIW-nzbAXD/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Dios Poderoso')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1IP3lJCzyB9PoWJcjgNomphaIW-nzbAXD/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1Aw-PAXTP9P_2h6D_oEjnjadaDmy3emWI/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Dios Poderoso')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1Aw-PAXTP9P_2h6D_oEjnjadaDmy3emWI/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1aWinlsd6yA1aD4RNtUIntx59DKqGUki3/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Dios Poderoso')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1aWinlsd6yA1aD4RNtUIntx59DKqGUki3/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Sin esperanza me encontraba yo
Muerto y perdido en mi transgresión
Hijo de ira, enemigo de Dios

VERSO 2
Mi corazón tu gloria rechazó
Endurecido por mi rebelión
Esclavo del pecado era mi condición

CORO
Mas Dios muestra su amor para mí
En que envió a su Hijo a morir
En la Cruz, su sangre limpió mi maldad
Mas Dios muestra su amor para mí
En que envió a su Hijo a morir
En la Cruz, la ira de Dios propició
Tomando mi lugar, tomando mi lugar

VERSO 3
En las tinieblas ciego anduve yo
En mi oscuridad, rumbo a la destrucción
Lejos de Cristo, separado de Dios

PUENTE
Gloria, oh, gloria, oh, gloria, oh
Gloria, oh, gloria, oh, gloria, oh', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Dios muestra su amor')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Dios muestra su amor','','exaltation','','','','Músicos','','','VERSO 1
Sin esperanza me encontraba yo
Muerto y perdido en mi transgresión
Hijo de ira, enemigo de Dios

VERSO 2
Mi corazón tu gloria rechazó
Endurecido por mi rebelión
Esclavo del pecado era mi condición

CORO
Mas Dios muestra su amor para mí
En que envió a su Hijo a morir
En la Cruz, su sangre limpió mi maldad
Mas Dios muestra su amor para mí
En que envió a su Hijo a morir
En la Cruz, la ira de Dios propició
Tomando mi lugar, tomando mi lugar

VERSO 3
En las tinieblas ciego anduve yo
En mi oscuridad, rumbo a la destrucción
Lejos de Cristo, separado de Dios

PUENTE
Gloria, oh, gloria, oh, gloria, oh
Gloria, oh, gloria, oh, gloria, oh',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Dios muestra su amor')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1kuj1Sp3oY5B-RJuuURZOsgd5nYamFBz4/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Dios muestra su amor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1kuj1Sp3oY5B-RJuuURZOsgd5nYamFBz4/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1OzZdxcyS0qiQcstSI_edqYqAYD-Rt7uN/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Dios muestra su amor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1OzZdxcyS0qiQcstSI_edqYqAYD-Rt7uN/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1vXHXHN56BFEvgiDWl9hUq1WWCEYLK8Lg/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Dios muestra su amor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1vXHXHN56BFEvgiDWl9hUq1WWCEYLK8Lg/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1leVvBd15Q9Bii4tCyqnpKoao7eoD0jym/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Dios muestra su amor')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1leVvBd15Q9Bii4tCyqnpKoao7eoD0jym/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN 'B♭'<>'' THEN 'B♭' ELSE musical_key END, lyrics='VERSO 1
Si nuestro descanso en el cielo está
¿Por qué temeremos la prueba o el mal?
Ten calma y recuerda: si llega el final
El viaje se acorta y nos lleva al hogar

CORO 2
Nuestra gloria Cristo es, nuestra esperanza fiel
Ten calma y recuerda: si llega el final
El viaje se acorta y nos lleva al hogar

VERSO 2
No busques el gozo en lo terrenal
Tampoco esperanza en lo temporal
Buscamos un reino y una ciudad
Fundada por Cristo y libre de mal

CORO 2
Nuestra gloria Cristo es, nuestra esperanza fiel
Buscamos un reino y una ciudad
Fundada por Cristo y libre de mal

VERSO 3
Si aumenta la angustia y crece el dolor
La gloria esperada es mucho mejor
No importa si hay penas o felicidad
¡La luz de Su rostro más fuerte será!

CORO 3
/// Nuestra gloria Cristo es, nuestra esperanza fiel ///
No importa si hay penas o felicidad
¡La luz de Su rostro más fuerte será!', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Cristo nuestra gloria')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Cristo nuestra gloria','','exaltation','','','','Músicos','','B♭','VERSO 1
Si nuestro descanso en el cielo está
¿Por qué temeremos la prueba o el mal?
Ten calma y recuerda: si llega el final
El viaje se acorta y nos lleva al hogar

CORO 2
Nuestra gloria Cristo es, nuestra esperanza fiel
Ten calma y recuerda: si llega el final
El viaje se acorta y nos lleva al hogar

VERSO 2
No busques el gozo en lo terrenal
Tampoco esperanza en lo temporal
Buscamos un reino y una ciudad
Fundada por Cristo y libre de mal

CORO 2
Nuestra gloria Cristo es, nuestra esperanza fiel
Buscamos un reino y una ciudad
Fundada por Cristo y libre de mal

VERSO 3
Si aumenta la angustia y crece el dolor
La gloria esperada es mucho mejor
No importa si hay penas o felicidad
¡La luz de Su rostro más fuerte será!

CORO 3
/// Nuestra gloria Cristo es, nuestra esperanza fiel ///
No importa si hay penas o felicidad
¡La luz de Su rostro más fuerte será!',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Cristo nuestra gloria')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1P6Olf9zF9brwt1R0kJ9DTDgagavHRe-A/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Cristo nuestra gloria')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1P6Olf9zF9brwt1R0kJ9DTDgagavHRe-A/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/14sw7WHrravCi2C3ga4ix1fqHKx4ow8fu/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Cristo nuestra gloria')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/14sw7WHrravCi2C3ga4ix1fqHKx4ow8fu/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1qZB10GnmjtedvIYdKyto_qkVdovDIkPv/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Cristo nuestra gloria')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1qZB10GnmjtedvIYdKyto_qkVdovDIkPv/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1HPeWnU-tWAqXo-jWMKUTWPOc0u9JQAFa/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Cristo nuestra gloria')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1HPeWnU-tWAqXo-jWMKUTWPOc0u9JQAFa/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO
Hoy te adoramos, hoy te cantamos
A una voz decimos Santo, Santo Dios
Hoy nos unimos y nos rendimos
Que tu reino venga ahora a este lugar

PRE-CORO
Padre nuestro, eres Santo
Tú que habitas en lo alto
Hoy venimos a exaltarte a Ti

CORO
Como en el cielo te adoramos sólo a Ti
Como en el cielo nos rendimos ante Ti
Tu voluntad haremos en la Tierra
Como lo es en el cielo
Ven, desciende y reina sólo Tú
Como en el cielo', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Como en el cielo (MSM)')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Como en el cielo (MSM)','','exaltation','','','','Músicos','','','VERSO
Hoy te adoramos, hoy te cantamos
A una voz decimos Santo, Santo Dios
Hoy nos unimos y nos rendimos
Que tu reino venga ahora a este lugar

PRE-CORO
Padre nuestro, eres Santo
Tú que habitas en lo alto
Hoy venimos a exaltarte a Ti

CORO
Como en el cielo te adoramos sólo a Ti
Como en el cielo nos rendimos ante Ti
Tu voluntad haremos en la Tierra
Como lo es en el cielo
Ven, desciende y reina sólo Tú
Como en el cielo',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Como en el cielo (MSM)')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1gBSN5a7jSKnI3yT3WfIvgVb1nETIWOO-/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Como en el cielo (MSM)')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1gBSN5a7jSKnI3yT3WfIvgVb1nETIWOO-/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1MBpqcBASsW5JKvhbFZop2KjbF0Z-8QTd/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Como en el cielo (MSM)')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1MBpqcBASsW5JKvhbFZop2KjbF0Z-8QTd/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN 'B'<>'' THEN 'B' ELSE musical_key END, lyrics='VERSO 1
Por Ti es mi clamor y sin ningún temor
en Ti puedo confiar, Bendito Jesús
Hoy puedo escuchar tu voz de sanidad
restaurando mi ser, Bendito Jesús

CORO
Mi deseo eres Tú, mi momento de amor
la alegría de vivir, Bendito Jesús
Eres mi fuente de amor
eres aire y eres sol
el latir del corazón, Bendito Jesús
Bendito amor de mi Señor

VERSO 2
Tu gracia y favor conmigo puedo ver
llenando hoy mi ser, Bendito Jesús
Y hoy mi voluntad se rinde a tu verdad
tu amor y tu bondad, Bendito Jesús', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Bendito Jesús')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Bendito Jesús','','exaltation','','','','Músicos','','B','VERSO 1
Por Ti es mi clamor y sin ningún temor
en Ti puedo confiar, Bendito Jesús
Hoy puedo escuchar tu voz de sanidad
restaurando mi ser, Bendito Jesús

CORO
Mi deseo eres Tú, mi momento de amor
la alegría de vivir, Bendito Jesús
Eres mi fuente de amor
eres aire y eres sol
el latir del corazón, Bendito Jesús
Bendito amor de mi Señor

VERSO 2
Tu gracia y favor conmigo puedo ver
llenando hoy mi ser, Bendito Jesús
Y hoy mi voluntad se rinde a tu verdad
tu amor y tu bondad, Bendito Jesús',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Bendito Jesús')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1NBkEoXUPQ7mjGIffN1IvlbL7gAsE7Dby/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Bendito Jesús')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1NBkEoXUPQ7mjGIffN1IvlbL7gAsE7Dby/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1wseAJkb_E8uPokZp6Tw9vMp9k7Xm7B2P/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Bendito Jesús')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1wseAJkb_E8uPokZp6Tw9vMp9k7Xm7B2P/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo general','private','https://drive.google.com/file/d/1n-MA2TWv7pMFdrUf-W5VtwzbXb7h94iX/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Bendito Jesús')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1n-MA2TWv7pMFdrUf-W5VtwzbXb7h94iX/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'audio','Demo con click','private','https://drive.google.com/file/d/1BqFgy-nMfVg5lT4PCgSBX24vWvql2yE-/view?usp=drivesdk','audio/mpeg',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Bendito Jesús')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1BqFgy-nMfVg5lT4PCgSBX24vWvql2yE-/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
UPDATE songs SET category='exaltation', instrumentation='Músicos', musical_key=CASE WHEN ''<>'' THEN '' ELSE musical_key END, lyrics='VERSO 1
Precioso, Precioso Dios
Amado, Amado Señor
Te adoramos Rey de verdad
Te exaltamos Príncipe de paz

VERSO 2
Hermoso, Hermoso Jesús
Tus ojos llenos de amor
Tu vida diste en la Cruz
Moriste pensando en mí

CORO
Tu Nombre exaltamos
Tu Nombre levantamos
El Nombre de Cristo
El Nombre de Cristo', published=1, updated_at=CAST(strftime('%s','now') AS INTEGER) WHERE id=(SELECT id FROM songs WHERE lower(trim(title))=lower(trim('Tu Nombre')) AND deleted_at IS NULL LIMIT 1);
--> statement-breakpoint
INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_at) SELECT 'Tu Nombre','','exaltation','','','','Músicos','','','VERSO 1
Precioso, Precioso Dios
Amado, Amado Señor
Te adoramos Rey de verdad
Te exaltamos Príncipe de paz

VERSO 2
Hermoso, Hermoso Jesús
Tus ojos llenos de amor
Tu vida diste en la Cruz
Moriste pensando en mí

CORO
Tu Nombre exaltamos
Tu Nombre levantamos
El Nombre de Cristo
El Nombre de Cristo',1,CAST(strftime('%s','now') AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM songs WHERE lower(trim(title))=lower(trim('Tu Nombre')) AND deleted_at IS NULL);
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'score','Letra completa','public','https://drive.google.com/file/d/1pA6KV8uLq1bJrAG1VNgW3pFjCJSXIDcO/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Tu Nombre')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1pA6KV8uLq1bJrAG1VNgW3pFjCJSXIDcO/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) SELECT id,'chords','Acordes','public','https://drive.google.com/file/d/1z3Vi8BAc8I73Kit2ceWBLjZ4jcq5hGvW/view?usp=drivesdk','application/pdf',CAST(strftime('%s','now') AS INTEGER) FROM songs WHERE lower(trim(title))=lower(trim('Tu Nombre')) AND deleted_at IS NULL AND NOT EXISTS (SELECT 1 FROM resources WHERE external_url='https://drive.google.com/file/d/1z3Vi8BAc8I73Kit2ceWBLjZ4jcq5hGvW/view?usp=drivesdk') LIMIT 1;
--> statement-breakpoint
INSERT OR REPLACE INTO app_meta (key,value) VALUES ('drive_import_2026_08_21','{"songs":179,"resources":614,"pdfVisibility":"public","audioVisibility":"private","source":"Google Drive read-only"}');
--> statement-breakpoint
INSERT INTO audit_log (actor_id,action,entity_type,entity_id,details,created_at) VALUES (NULL,'drive.import.completed','catalog',NULL,'{"songs":179,"resources":614,"excluded":["En las olas furiosas (acordes).pdf","Somos Iglesia (acordes).pdf","Dulce refugio (acordes).pdf","Él es el Rey (bronces).pdf","Somos iglesia (Eb) - Demo gral.mp3","Somos iglesia (Eb) - Click guia.mp3"]}',CAST(strftime('%s','now') AS INTEGER));

