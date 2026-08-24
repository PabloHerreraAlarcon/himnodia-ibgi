export type HymnResearchBatchItem = {
  id: number;
  title: string;
  authors?: ReadonlyArray<string>;
  originalTitle?: string;
  translator?: string;
  year?: number;
  scripture?: string;
  history?: string;
  sources: ReadonlyArray<{
    title: string;
    publisher: string;
    url: string;
    supports: string;
    notes: string;
  }>;
};

export const hymnResearchBatch1: ReadonlyArray<HymnResearchBatchItem> = [
  {
    id: 2,
    title: 'A cualquiera parte',
    scripture: 'Mateo 9:35; Mateo 28:16–20; Isaías 41:10',
    history: [
      'La ficha de la versión española en Hymnary identifica “A cualquiera parte” por su primera línea “A cualquiera parte sin temor iré” y la relaciona con el himno inglés “Anywhere with Jesus, I can safely go”. La autoridad del texto inglés registra a Jessie Brown Pounds y fecha el texto en 1887; la ficha española documenta además la participación autoral de Helen C. A. Dixon. La atribución exacta de cada estrofa debe confirmarse manualmente antes de cerrar la revisión.',
      'La melodía utilizada habitualmente fue compuesta por Daniel B. Towner y también está documentada en 1887. En sus distintas ediciones el himno aparece asociado con confianza, seguridad, guía y misión cristiana.',
      'Las referencias Mateo 9:35 y Mateo 28:16–20 proceden de las ediciones presbiterianas registradas por Hymnary; Isaías 41:10 aparece en la edición adventista. En conjunto, estas citas reflejan los dos ejes del texto: seguir a Jesús sin temor y estar dispuesto a ir donde él conduzca.',
    ].join('\n\n'),
    sources: [
      {
        title: 'A cualquiera parte — autoridad del texto español',
        publisher: 'Hymnary.org',
        url: 'https://hymnary.org/text/a_cualquiera_parte_sin_temor_ire',
        supports: 'primera línea, título inglés, autoría, traducción y referencias bíblicas',
        notes: 'La fuente registra al traductor como anónimo. Ese dato difiere del valor visible “Desconocido”; el repertorio se conserva sin cambios hasta revisión humana.',
      },
      {
        title: 'Anywhere With Jesus — autoridad del texto inglés',
        publisher: 'Hymnary.org',
        url: 'https://hymnary.org/text/anywhere_with_jesus_i_can_safely_pounds',
        supports: 'texto original, autoría y fecha de 1887',
        notes: 'La autoridad inglesa atribuye el texto base a Jessie Brown Pounds. La ficha española incorpora además a Helen C. A. Dixon; la distribución autoral requiere revisión manual.',
      },
      {
        title: 'Anywhere with Jesus — autoridad de la melodía',
        publisher: 'Hymnary.org',
        url: 'https://hymnary.org/tune/anywhere_with_jesus_towner',
        supports: 'compositor, fecha, métrica e instancias de la melodía',
        notes: 'Registra a Daniel B. Towner como compositor y 1887 como fecha de la melodía.',
      },
    ],
  },
  {
    id: 7,
    title: 'Al Dios de Abraham, loor',
    scripture: 'Romanos 2:14–15; Hebreos 11:8–16; Apocalipsis 4',
    history: [
      '“Al Dios de Abraham, loor” pertenece a una larga cadena de transmisión himnológica. La ficha española de Hymnary la vincula con el Yigdal, doxología judía basada en los artículos de fe de Maimónides y atribuida en su forma métrica medieval a Daniel ben Judah. Thomas Olivers preparó hacia 1770 una paráfrasis cristiana inglesa después de escuchar el canto del Yigdal en una sinagoga de Londres.',
      'La versión española documentada por Hymnary se asocia con George Paul Simmonds y con la melodía LEONI o YIGDAL. La edición Celebremos Su Gloria indica además que su cuarta estrofa fue preparada por el Comité de Celebremos en 1991. Como las atribuciones varían según la edición, los nombres ya presentes en el repertorio se mantienen intactos y las diferencias quedan señaladas únicamente para revisión.',
      'El himno exalta la eternidad, soberanía y fidelidad del Dios de Abraham, y culmina en la adoración celestial. Las referencias registradas para la edición de Celebremos Su Gloria —Romanos 2:14–15, Hebreos 11:8–16 y Apocalipsis 4— conectan el texto con la ley de Dios, la fe de Abraham y la alabanza ante el trono.',
    ].join('\n\n'),
    sources: [
      {
        title: 'Al Dios de Abraham, loor — autoridad del texto español',
        publisher: 'Hymnary.org',
        url: 'https://hymnary.org/text/al_dios_de_abraham_loor',
        supports: 'origen, paráfrasis, traducción, melodía, cuarta estrofa y referencias bíblicas',
        notes: 'Hymnary registra a Daniel ben Judah, Thomas Olivers y George P. Simmonds; Celebremos Su Gloria añade la estrofa 4 del Comité. Los datos existentes del repertorio no se reemplazan.',
      },
      {
        title: 'The God of Abraham Praise — autoridad del texto inglés',
        publisher: 'Hymnary.org',
        url: 'https://hymnary.org/text/the_god_of_abraham_praise_who_reigns',
        supports: 'origen en el Yigdal, historia de la paráfrasis, fecha aproximada y contexto bíblico',
        notes: 'Describe la transmisión desde el Yigdal y la paráfrasis cristiana de Thomas Olivers alrededor de 1770.',
      },
    ],
  },
  {
    id: 57,
    title: 'Allí en la Cruz',
    scripture: 'Gálatas 2:20; Colosenses 1:20',
    history: [
      '“Allí en la Cruz” corresponde a una versión española del himno inglés “Down at the Cross”, también conocido por el título “Glory to His Name”. Hymnary atribuye el texto inglés a Elisha A. Hoffman y lo fecha en 1878; la melodía GLORY TO HIS NAME se asocia con John H. Stockton.',
      'La atribución de la traducción a Vicente Mendoza aparece en el registro de textos de Hymnary y en himnarios españoles que conservan otras variantes de la traducción. Debido a que existen versiones castellanas con diferencias textuales, esta relación debe verificarse manualmente contra una edición histórica que contenga exactamente la letra utilizada en IBGI.',
      'La primera línea exacta “Allí en la cruz mi Jesús murió” está documentada en un estudio conservado por Memoria Chilena. El estudio indica que el himno ya era conocido por una congregación metodista de Valparaíso en 1909 y lo identifica como el número 168 de Himnos de Hoover y el 234 de Himnos Evangélicos para el Uso de las Congregaciones de 1912.',
      'El texto presenta la cruz como lugar de perdón, limpieza y testimonio de salvación. Hymnary vincula el himno con Gálatas 2:20 y Colosenses 1:20, pasajes centrados en la unión del creyente con Cristo crucificado y la reconciliación por medio de su sangre.',
    ].join('\n\n'),
    sources: [
      {
        title: 'Down at the Cross — autoridad del texto inglés',
        publisher: 'Hymnary.org',
        url: 'https://hymnary.org/text/down_at_the_cross_where_my_savior_di_dow',
        supports: 'autoría, fecha, melodía, temas y referencias bíblicas',
        notes: 'Registra a E. A. Hoffman, 1878, y la melodía GLORY TO HIS NAME de Stockton; varias ediciones la relacionan con Gálatas 2:20 y Colosenses 1:20.',
      },
      {
        title: 'Vicente P. Mendoza — registro de textos y traducciones',
        publisher: 'Hymnary.org',
        url: 'https://hymnary.org/person/Mendoza_V?tab=texts',
        supports: 'atribución de traducción de Down at the Cross',
        notes: 'El índice registra a Vicente Mendoza como traductor, pero no demuestra por sí solo que todas las variantes españolas sean idénticas a la letra local.',
      },
      {
        title: 'La música en el movimiento pentecostal de Chile (1909–1936)',
        publisher: 'Memoria Chilena, Biblioteca Nacional de Chile',
        url: 'https://www.memoriachilena.gob.cl/archivos2/pdfs/MC0054330.pdf',
        supports: 'primera línea exacta, uso histórico en Valparaíso y atribución de texto y música',
        notes: 'Documenta que “Allí en la cruz mi Jesús murió” ya era conocido en Valparaíso en 1909 y atribuye la letra a Hoffman y la música a Stockton.',
      },
      {
        title: 'Junto a la cruz — himnario español',
        publisher: 'Iglesia de Jesús Verdadero',
        url: 'https://tjc.org/es/wp-content/uploads/sites/46/2018/06/hymnbook_spanish.pdf',
        supports: 'título inglés, autor, traductor, compositor y referencia a Efesios 1:7',
        notes: 'Es una variante española distinta de la letra local; se usa solamente para corroborar créditos, no para reemplazar el texto del repertorio.',
      },
    ],
  },
  {
    id: 14,
    title: 'Dulce Comunión',
    sources: [
      {
        title: 'Dulce Comunión — autoridad del texto español',
        publisher: 'Hymnary.org',
        url: 'https://hymnary.org/text/dulce_comunion_la_que_gozo_ya',
        supports: 'autoría, traducción, melodía, primera línea e instancias bíblicas',
        notes: 'Confirma a E. A. Hoffman, Pedro Grado y la melodía SHOWALTER. La referencia existente y el contexto del repertorio se conservan sin cambios.',
      },
      {
        title: 'Leaning on the Everlasting Arms — autoridad del texto inglés',
        publisher: 'Hymnary.org',
        url: 'https://hymnary.org/text/what_a_fellowship_what_a_joy_divine',
        supports: 'título, autoría, fecha e inspiración en Deuteronomio 33:27',
        notes: 'Respalda la información y el contexto ya existentes; no se modificó ningún campo editorial.',
      },
      {
        title: 'SHOWALTER — autoridad de la melodía',
        publisher: 'Hymnary.org',
        url: 'https://hymnary.org/tune/showalter_showalter_33321',
        supports: 'compositor y datos de la melodía',
        notes: 'Registra a Anthony J. Showalter como compositor de la melodía.',
      },
    ],
  },
  {
    id: 3,
    title: 'Santo, Santo, Santo',
    sources: [
      {
        title: '¡Santo! ¡Santo! ¡Santo! Señor omnipotente — autoridad del texto español',
        publisher: 'Hymnary.org',
        url: 'https://hymnary.org/text/santo_santo_santo_senor_omnipotente',
        supports: 'autor, traductor, título inglés, melodía y referencias bíblicas',
        notes: 'Confirma a Reginald Heber, Juan Bautista Cabrera y la melodía NICAEA. La información existente se conserva íntegramente.',
      },
      {
        title: 'Holy, Holy, Holy! Lord God Almighty! — autoridad del texto inglés',
        publisher: 'Hymnary.org',
        url: 'https://hymnary.org/text/holy_holy_holy_lord_god_almighty_early',
        supports: 'autoría, publicación, contexto de Trinidad, melodía y alusiones bíblicas',
        notes: 'Documenta el texto de Heber para el Domingo de Trinidad y su relación con Isaías 6 y Apocalipsis 4. No se reemplazó el contexto local.',
      },
    ],
  },
] as const;
