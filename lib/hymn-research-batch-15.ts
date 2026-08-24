import type { HymnResearchBatchItem } from './hymn-research-batch-1';

export const hymnResearchBatch15: ReadonlyArray<HymnResearchBatchItem> = [
  {
    id: 64,
    title: 'Mix Himnos Grata Certeza',
    scripture: 'Salmo 51:10–12; Efesios 1:13–14; Efesios 2:4–7; Romanos 8:15–17; Apocalipsis 22:17',
    history: [
      'Esta ficha reúne dos himnos independientes: “Grata certeza” y “Fuente de la vida eterna”. Para evitar que un único campo bibliográfico mezcle responsabilidades distintas, autor, título original, traductor y año permanecen vacíos; los créditos de cada obra se documentan por separado en esta reseña y en sus fuentes.',
      '“Grata certeza” corresponde a “Blessed Assurance”, escrito por Fanny Crosby con melodía de Phoebe Palmer Knapp en 1873. Hymnary identifica esta versión española por su primera línea exacta y registra al traductor como anónimo. El texto celebra la seguridad de pertenecer a Cristo, la herencia de salvación y la anticipación de la gloria.',
      '“Fuente de la vida eterna” es una adaptación española relacionada con “Come, Thou Fount of Every Blessing”, texto de Robert Robinson publicado en 1758. La versión española se atribuye a Tomás M. Westrup y suele cantarse con la melodía NETTLETON, asociada con la colección de John Wyeth de 1813. Su texto pide que Dios llene el corazón de verdad, santidad, obediencia, humildad, amor y fe.',
      'Efesios 1:13–14 y Romanos 8:15–17 fundamentan la seguridad y herencia expresadas en “Grata certeza”. Salmo 51:10–12 pide un corazón renovado y la presencia del Espíritu; Efesios 2:4–7 presenta la abundancia de la gracia; y Apocalipsis 22:17 emplea la imagen de la fuente ofrecida gratuitamente.',
    ].join('\n\n'),
    sources: [
      {
        title: 'Grata certeza — autoridad del texto español',
        publisher: 'Hymnary.org',
        url: 'https://hymnary.org/text/grata_certeza_soy_de_jesus',
        supports: 'primera línea, título inglés, Fanny Crosby y traductor anónimo',
        notes: 'Documenta solo la primera obra del mix; no se vuelcan sus créditos en campos que representarían toda la ficha.',
      },
      {
        title: 'Grata certeza — historia de Fanny Crosby y Phoebe Palmer Knapp',
        publisher: 'Edificación Cristiana',
        url: 'https://edificacioncristiana.com/wp-content/uploads/2021/03/Revista-EC-No-260.pdf',
        supports: 'creación de letra y melodía en 1873 y contexto histórico de “Blessed Assurance”',
        notes: 'Se usa para documentar la primera obra del conjunto.',
      },
      {
        title: 'Fuente de la vida eterna — partitura histórica',
        publisher: 'PDHymns',
        url: 'https://www.pdhymns.com/SheetMusic/Spanish/A_Shaped/A-H/F_Shaped/Fuente%20de%20la%20Vida%20Eterna_Come%20Thou%20Fount%20Of%20Every%20Blessing.pdf',
        supports: 'Robert Robinson, 1758, traducción de T. M. Westrup y música de John Wyeth, 1813',
        notes: 'Documenta la segunda obra del mix con créditos separados.',
      },
      {
        title: 'Fuente de la vida eterna — Himno 290',
        publisher: 'Himnario Adventista',
        url: 'https://partituriazs.com/wp-content/uploads/2021/07/Himnario-Adventista-2009-con-Mu%CC%81sica.pdf',
        supports: 'letra española, Robert Robinson, Tomás M. Westrup y melodía NETTLETON/John Wyeth',
        notes: 'Corrobora de manera independiente la segunda obra y sus créditos.',
      },
    ],
  },
  {
    id: 70,
    title: 'Vagando en soledad',
    scripture: 'Salmo 18:1–3; Salmo 46:1; Juan 15:13–15; Colosenses 1:13–14; 2 Corintios 1:3–4',
    history: [
      '“Vagando en soledad”, identificado por la primera línea “Vagando en soledad, vagando en ansiedad”, está documentado en grabaciones y transcripciones asociadas con Coros Unidos. La canción formó parte del álbum “Glorioso Encuentro”, cuya edición original se sitúa en 2001; las plataformas consultadas muestran además reediciones de 2016 y 2023.',
      'Una publicación fonográfica de 2016 menciona los nombres Enrique Buendía y Ulises Corredor, pero no aclara de forma suficiente el papel editorial de cada uno. Por prudencia esos nombres quedan en las fuentes y no se trasladan al campo autor hasta verificar los créditos oficiales de la obra. Las fechas localizadas corresponden a grabaciones o reediciones y tampoco se usan como fecha de composición.',
      'El texto narra el paso de soledad y ansiedad a esperanza, transformación y alabanza. Salmo 18:1–3 y Salmo 46:1 presentan a Dios como roca, fortaleza, refugio y socorro; Juan 15:13–15 desarrolla la amistad con Cristo; Colosenses 1:13–14 habla de salvación y traslado desde las tinieblas; y 2 Corintios 1:3–4 presenta a Dios como fuente de consuelo.',
    ].join('\n\n'),
    sources: [
      {
        title: 'Vagando en soledad — letra y acordes',
        publisher: 'LaCuerda.net',
        url: 'https://chords.lacuerda.net/coros_unidos/vagando_en_soledad',
        supports: 'primera línea, dos estrofas, coro y asociación con Coros Unidos',
        notes: 'Confirma la versión textual, pero no presenta créditos autorales.',
      },
      {
        title: 'Vagando en Soledad — edición fonográfica de 2016',
        publisher: 'Coros Unidos / YouTube',
        url: 'https://www.youtube.com/watch?v=sPOE3zzGcyw',
        supports: 'intérprete, álbum, fecha de reedición y mención de Enrique Buendía y Ulises Corredor',
        notes: 'La descripción no define con precisión el rol de cada nombre; la atribución queda pendiente.',
      },
      {
        title: 'Vagando en Soledad — ficha de la grabación',
        publisher: 'Spotify',
        url: 'https://open.spotify.com/intl-es/track/7gvLrppeonVDt5GgmAgvmy',
        supports: 'título, intérprete, álbum y edición de 2016',
        notes: 'La fecha documenta una edición musical, no la composición.',
      },
      {
        title: 'Glorioso Encuentro — discografía',
        publisher: 'Full Música Cristiana',
        url: 'https://www.fullmusicacristiana.net/coros-unidos/glorioso-encuentro',
        supports: 'presencia del canto en el álbum y fecha original de 2001',
        notes: 'Se usa como antecedente de circulación; no demuestra autoría ni fecha de escritura.',
      },
    ],
  },
] as const;
