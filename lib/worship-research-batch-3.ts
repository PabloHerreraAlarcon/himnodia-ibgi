import type { HymnResearchBatchItem } from './hymn-research-batch-1';

const salvationAlbumSource = {
  title: 'La Salvación es del Señor — álbum oficial',
  publisher: 'Sovereign Grace Music',
  url: 'https://sovereigngracemusic.com/music/albums/la-salvacion-es-del-senor/',
  supports: 'contexto editorial, repertorio del álbum y fecha de publicación del 1 de diciembre de 2014',
  notes: 'La fecha del álbum se conserva como contexto fonográfico y no reemplaza el copyright propio de cada composición.',
} as const;

export const worshipResearchBatch3: ReadonlyArray<HymnResearchBatchItem> = [
  {
    id: 90,
    title: 'El amor de Cristo',
    authors: ['Joel Sczebel', 'Jordan Kauflin', 'Mark Altrogge'],
    originalTitle: "My Redeemer's Love",
    year: 2012,
    scripture: 'Salmo 23:1; Salmo 23:6; Salmo 36:5; Salmo 63:3; Salmo 94:18; Salmo 103:1–5; Salmo 103:11; Isaías 54:10; Filipenses 2:5–7',
    history: [
      '“El amor de Cristo” es la versión española de “My Redeemer’s Love”, obra de Joel Sczebel, Jordan Kauflin y Mark Altrogge. Sovereign Grace Music publica la letra española conservada en Himnodia y registra el copyright de la composición en 2012.',
      'La canción fue incluida posteriormente en el álbum “La Salvación es del Señor”, publicado en 2014. Esa fecha corresponde a la grabación del álbum y no sustituye el año de copyright de la obra.',
      'El texto presenta el amor de Cristo como una realidad más profunda que el pecado, firme en el sufrimiento y suficiente para sostener al creyente. Salmos 23, 36, 63, 94 y 103 desarrollan las imágenes de pastoreo, misericordia y sustento; Isaías 54:10 afirma la permanencia del pacto de paz; y Filipenses 2:5–7 sitúa ese amor en la humillación voluntaria de Cristo.',
    ].join('\n\n'),
    sources: [
      {
        title: 'El amor de Cristo — letra, créditos y referencias oficiales',
        publisher: 'Sovereign Grace Music',
        url: 'https://sovereigngracemusic.com/music/songs/el-amor-de-cristo/',
        supports: 'título original, tres autores, copyright de 2012, letra española y referencias bíblicas',
        notes: 'La letra coincide con la versión conservada. La página no identifica al traductor español.',
      },
      salvationAlbumSource,
    ],
  },
  {
    id: 96,
    title: 'La gloria de la Cruz',
    authors: ['Bob Kauflin'],
    originalTitle: 'The Glory of the Cross',
    year: 2000,
    scripture: 'Romanos 3:19–26; Romanos 4:1–8; Romanos 11:32–36; 2 Corintios 5:21; Filipenses 3:7–11; 1 Juan 4:9–10',
    history: [
      '“La gloria de la Cruz” es la versión española de “The Glory of the Cross”, con música y letra de Bob Kauflin. Sovereign Grace Music registra el copyright de la obra en 2000 y publica una versión española que coincide con la letra conservada en Himnodia.',
      'La fuente editorial no atribuye de forma explícita la traducción española. Por esa razón el campo traductor permanece vacío, sin convertir la publicación de la versión en una atribución no documentada.',
      'La canción contempla la cruz como manifestación conjunta de la justicia, la gracia y el amor de Dios. Romanos 3:19–26 y 4:1–8 explican la justificación del pecador; 2 Corintios 5:21 presenta el intercambio de pecado y justicia; Filipenses 3:7–11 centra la vida cristiana en conocer a Cristo; y 1 Juan 4:9–10 define el amor por el envío propiciatorio del Hijo.',
    ].join('\n\n'),
    sources: [
      {
        title: 'La gloria de la cruz — versión española oficial',
        publisher: 'Sovereign Grace Music',
        url: 'https://sovereigngracemusic.com/music/songs/la-gloria-de-la-cruz-the-glory-of-the-cross/',
        supports: 'título original, Bob Kauflin, copyright de 2000, letra española y referencias bíblicas',
        notes: 'La letra coincide con la ficha. La página no publica un crédito inequívoco de traducción.',
      },
      {
        title: 'The Glory of the Cross — obra original',
        publisher: 'Sovereign Grace Music',
        url: 'https://sovereigngracemusic.com/music/songs/the-glory-of-the-cross/',
        supports: 'título inglés, autoría, copyright de 2000, letra original y relación con la versión española',
        notes: 'Permite contrastar la edición española con la obra original de la misma editorial.',
      },
    ],
  },
  {
    id: 102,
    title: 'Glorioso intercambio',
    authors: ['Federico Álvarez', 'Jonathan Jerez', 'José R. Peña'],
    year: 2014,
    scripture: '2 Samuel 7:18; Romanos 4:5–8; Romanos 5:5–8; 2 Corintios 5:21; Gálatas 4:4–6; Efesios 2:4–7; 1 Timoteo 1:15–16',
    history: [
      '“Glorioso intercambio” es una obra original en español de Federico Álvarez, Jonathan Jerez y José R. Peña. Sovereign Grace Music publica la letra conservada en Himnodia y registra el copyright de 2014.',
      'La canción forma parte del álbum “La Salvación es del Señor”, publicado el 1 de diciembre de 2014. Al tratarse de una obra compuesta en español, no se completan artificialmente los campos título original ni traductor.',
      'El texto desarrolla el intercambio del evangelio: Cristo carga la culpa del pecador y le concede su justicia, adopción y vida nueva. Romanos 4:5–8, 5:5–8 y 2 Corintios 5:21 fundamentan la justificación; Gálatas 4:4–6 presenta la adopción; Efesios 2:4–7 describe la salvación por misericordia; y 1 Timoteo 1:15–16 destaca la gracia mostrada al pecador.',
    ].join('\n\n'),
    sources: [
      {
        title: 'Glorioso intercambio — letra, créditos y referencias oficiales',
        publisher: 'Sovereign Grace Music',
        url: 'https://sovereigngracemusic.com/music/songs/glorioso-intercambio/',
        supports: 'tres autores, copyright de 2014, letra española y referencias bíblicas',
        notes: 'Fuente editorial primaria para la obra original en español.',
      },
      salvationAlbumSource,
    ],
  },
  {
    id: 109,
    title: 'La Salvación es del Señor',
    authors: ['Federico Álvarez', 'Jonathan Jerez', 'José R. Peña'],
    year: 2014,
    scripture: 'Éxodo 15:2; Salmo 27:3; Salmo 62:5–7; 2 Corintios 1:20; 2 Corintios 4:7–9; 1 Pedro 2:24; 1 Juan 4:18',
    history: [
      '“La Salvación es del Señor” es una obra original en español de Federico Álvarez, Jonathan Jerez y José R. Peña. La edición oficial conserva la misma letra de Himnodia y registra el copyright de 2014.',
      'La obra da título al álbum conjunto del equipo de adoración de La IBI y Sovereign Grace Music, publicado el 1 de diciembre de 2014. Por ser una composición en español, los campos título original y traductor permanecen vacíos.',
      'La letra une confianza en medio del sufrimiento con la obra sustitutiva de Cristo. Éxodo 15:2 y Salmos 27 y 62 presentan a Dios como salvación, fortaleza y roca; 2 Corintios 1:20 y 4:7–9 sostienen la confianza en sus promesas; 1 Pedro 2:24 explica que Cristo llevó el pecado; y 1 Juan 4:18 relaciona el amor perfecto con la expulsión del temor.',
    ].join('\n\n'),
    sources: [
      {
        title: 'La salvación es del Señor — letra, créditos y referencias oficiales',
        publisher: 'Sovereign Grace Music',
        url: 'https://sovereigngracemusic.com/music/songs/la-salvacion-es-del-senor/',
        supports: 'tres autores, copyright de 2014, letra española y referencias bíblicas',
        notes: 'Fuente editorial primaria para la obra original en español.',
      },
      salvationAlbumSource,
    ],
  },
  {
    id: 118,
    title: 'Nombre sobre todo',
    authors: ['Jonathan Jerez', 'Sarah Jerez'],
    year: 2014,
    scripture: 'Filipenses 2:10–11; Apocalipsis 1:8; Apocalipsis 1:12–18; Apocalipsis 4; Apocalipsis 5:6; Apocalipsis 5:9; Apocalipsis 7:9–12',
    history: [
      '“Nombre sobre todo” es una obra original en español con música y letra de Jonathan Jerez y Sarah Jerez. Sovereign Grace Music publica la letra conservada en Himnodia y registra el copyright de 2014.',
      'La canción fue incluida en el álbum “La Salvación es del Señor”, publicado en 2014. No se añaden título original ni traductor porque las fuentes la documentan como composición original en español.',
      'El texto reúne imágenes de la adoración celestial, la santidad del Cordero y el reinado definitivo de Cristo. Filipenses 2:10–11 anuncia que toda rodilla se doblará y toda lengua confesará; Apocalipsis 1 presenta al Alfa y Omega y al Hijo glorificado; y Apocalipsis 4, 5 y 7 describe el trono, el Cordero vencedor y la multitud de toda lengua y nación.',
    ].join('\n\n'),
    sources: [
      {
        title: 'Nombre sobre todo — letra, créditos y referencias oficiales',
        publisher: 'Sovereign Grace Music',
        url: 'https://sovereigngracemusic.com/music/songs/nombre-sobre-todo/',
        supports: 'Jonathan Jerez, Sarah Jerez, copyright de 2014, letra española y referencias bíblicas',
        notes: 'Fuente editorial primaria para la obra original en español.',
      },
      salvationAlbumSource,
    ],
  },
] as const;
