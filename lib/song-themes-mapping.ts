// Himnodia IBGI — Catálogo canónico de temáticas teológicas y litúrgicas
// Estandarización aprobada: 28 temáticas universales para la narrativa del evangelio

export type CanonicalThemeName =
  | 'Santidad y Majestad de Dios'
  | 'Soberanía y Providencia'
  | 'Creación y Sustento'
  | 'Fidelidad e Inmutabilidad'
  | 'Amor y Misericordia de Dios'
  | 'Trinidad y Obra del Espíritu Santo'
  | 'Confesión y Arrepentimiento'
  | 'Gracia y Redención'
  | 'Perdón y Reconciliación'
  | 'Justificación por la Fe'
  | 'Seguridad de la Salvación'
  | 'Identidad y Adopción en Cristo'
  | 'Encarnación de Cristo'
  | 'Cruz y Expiación'
  | 'Resurrección y Victoria'
  | 'Exaltación y Reinado de Cristo'
  | 'Intercesión y Sacerdocio de Cristo'
  | 'Refugio y Descanso en Dios'
  | 'Consolación en la Aflicción'
  | 'Lucha de la Fe y Firmeza Cristiana'
  | 'Ánimo Congregacional'
  | 'Gratitud y Alabanza'
  | 'Oración y Búsqueda de Dios'
  | 'Consagración y Discipulado'
  | 'La Palabra de Dios'
  | 'Misión y Proclamación del Evangelio'
  | 'La Iglesia y la Comunión de los Santos'
  | 'Segunda Venida y Gloria Eterna';

export interface SongThemeMapping {
  readonly id: number;
  readonly title: string;
  readonly category: 'hymn' | 'worship' | 'exaltation';
  readonly themes: readonly CanonicalThemeName[];
}

export const canonicalThemesList: readonly { name: CanonicalThemeName; slug: string }[] = [
  { name: 'Santidad y Majestad de Dios', slug: 'santidad-y-majestad-de-dios' },
  { name: 'Soberanía y Providencia', slug: 'soberania-y-providencia' },
  { name: 'Creación y Sustento', slug: 'creacion-y-sustento' },
  { name: 'Fidelidad e Inmutabilidad', slug: 'fidelidad-e-inmutabilidad' },
  { name: 'Amor y Misericordia de Dios', slug: 'amor-y-misericordia-de-dios' },
  { name: 'Trinidad y Obra del Espíritu Santo', slug: 'trinidad-y-obra-del-espiritu-santo' },
  { name: 'Confesión y Arrepentimiento', slug: 'confesion-y-arrepentimiento' },
  { name: 'Gracia y Redención', slug: 'gracia-y-redencion' },
  { name: 'Perdón y Reconciliación', slug: 'perdon-y-reconciliacion' },
  { name: 'Justificación por la Fe', slug: 'justificacion-por-la-fe' },
  { name: 'Seguridad de la Salvación', slug: 'seguridad-de-la-salvacion' },
  { name: 'Identidad y Adopción en Cristo', slug: 'identidad-y-adopcion-en-cristo' },
  { name: 'Encarnación de Cristo', slug: 'encarnacion-de-cristo' },
  { name: 'Cruz y Expiación', slug: 'cruz-y-expiacion' },
  { name: 'Resurrección y Victoria', slug: 'resurreccion-y-victoria' },
  { name: 'Exaltación y Reinado de Cristo', slug: 'exaltacion-y-reinado-de-cristo' },
  { name: 'Intercesión y Sacerdocio de Cristo', slug: 'intercesion-y-sacerdocio-de-cristo' },
  { name: 'Refugio y Descanso en Dios', slug: 'refugio-y-descanso-en-dios' },
  { name: 'Consolación en la Aflicción', slug: 'consolacion-en-la-afliccion' },
  { name: 'Lucha de la Fe y Firmeza Cristiana', slug: 'lucha-de-la-fe-y-firmeza-cristiana' },
  { name: 'Ánimo Congregacional', slug: 'animo-congregacional' },
  { name: 'Gratitud y Alabanza', slug: 'gratitud-y-alabanza' },
  { name: 'Oración y Búsqueda de Dios', slug: 'oracion-y-busqueda-de-dios' },
  { name: 'Consagración y Discipulado', slug: 'consagracion-y-discipulado' },
  { name: 'La Palabra de Dios', slug: 'la-palabra-de-dios' },
  { name: 'Misión y Proclamación del Evangelio', slug: 'mision-y-proclamacion-del-evangelio' },
  { name: 'La Iglesia y la Comunión de los Santos', slug: 'la-iglesia-y-la-comunion-de-los-santos' },
  { name: 'Segunda Venida y Gloria Eterna', slug: 'segunda-venida-y-gloria-eterna' },
] as const;

export const songThemesMapping: readonly SongThemeMapping[] = [
  {
    "id": 1,
    "title": "Maravillosa gracia",
    "category": "hymn",
    "themes": [
      "Gracia y Redención",
      "Perdón y Reconciliación",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 2,
    "title": "A cualquiera parte",
    "category": "hymn",
    "themes": [
      "Consagración y Discipulado",
      "Misión y Proclamación del Evangelio",
      "Refugio y Descanso en Dios"
    ]
  },
  {
    "id": 3,
    "title": "Santo, Santo, Santo",
    "category": "hymn",
    "themes": [
      "Santidad y Majestad de Dios",
      "Trinidad y Obra del Espíritu Santo",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 7,
    "title": "Al Dios de Abraham, loor",
    "category": "hymn",
    "themes": [
      "Santidad y Majestad de Dios",
      "Trinidad y Obra del Espíritu Santo",
      "Fidelidad e Inmutabilidad"
    ]
  },
  {
    "id": 8,
    "title": "El oro y la plata",
    "category": "hymn",
    "themes": [
      "Cruz y Expiación",
      "Gracia y Redención",
      "Seguridad de la Salvación"
    ]
  },
  {
    "id": 9,
    "title": "A nuestro Padre Dios",
    "category": "hymn",
    "themes": [
      "Trinidad y Obra del Espíritu Santo",
      "Cruz y Expiación",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 10,
    "title": "Sembraré la simiente preciosa",
    "category": "hymn",
    "themes": [
      "Misión y Proclamación del Evangelio",
      "Consagración y Discipulado",
      "Segunda Venida y Gloria Eterna"
    ]
  },
  {
    "id": 11,
    "title": "El que habita al abrigo de Dios",
    "category": "hymn",
    "themes": [
      "Refugio y Descanso en Dios",
      "Fidelidad e Inmutabilidad",
      "Seguridad de la Salvación"
    ]
  },
  {
    "id": 12,
    "title": "Salvado, tan gran privilegio",
    "category": "hymn",
    "themes": [
      "Identidad y Adopción en Cristo",
      "Consagración y Discipulado",
      "Gracia y Redención"
    ]
  },
  {
    "id": 13,
    "title": "Cariñoso Salvador",
    "category": "hymn",
    "themes": [
      "Refugio y Descanso en Dios",
      "Consolación en la Aflicción",
      "Amor y Misericordia de Dios"
    ]
  },
  {
    "id": 14,
    "title": "Dulce Comunión",
    "category": "hymn",
    "themes": [
      "Refugio y Descanso en Dios",
      "Seguridad de la Salvación",
      "Consolación en la Aflicción"
    ]
  },
  {
    "id": 15,
    "title": "Quieres ser salvo",
    "category": "hymn",
    "themes": [
      "Cruz y Expiación",
      "Gracia y Redención",
      "Lucha de la Fe y Firmeza Cristiana"
    ]
  },
  {
    "id": 16,
    "title": "Muchas cosas preciosas",
    "category": "hymn",
    "themes": [
      "Segunda Venida y Gloria Eterna",
      "Ánimo Congregacional"
    ]
  },
  {
    "id": 17,
    "title": "Oíd un son en alta esfera",
    "category": "hymn",
    "themes": [
      "Encarnación de Cristo",
      "Santidad y Majestad de Dios",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 18,
    "title": "Noche de paz",
    "category": "hymn",
    "themes": [
      "Encarnación de Cristo",
      "Amor y Misericordia de Dios",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 19,
    "title": "Es Jesucristo mi todo",
    "category": "hymn",
    "themes": [
      "Exaltación y Reinado de Cristo",
      "Cruz y Expiación",
      "Consagración y Discipulado"
    ]
  },
  {
    "id": 20,
    "title": "Dad loor a Dios",
    "category": "hymn",
    "themes": [
      "Encarnación de Cristo",
      "Cruz y Expiación",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 21,
    "title": "Suenen dulces himnos",
    "category": "hymn",
    "themes": [
      "Encarnación de Cristo",
      "Gratitud y Alabanza",
      "Ánimo Congregacional"
    ]
  },
  {
    "id": 22,
    "title": "Lejos de mi Padre Dios",
    "category": "hymn",
    "themes": [
      "Gracia y Redención",
      "Amor y Misericordia de Dios",
      "Refugio y Descanso en Dios"
    ]
  },
  {
    "id": 23,
    "title": "Vagaba yo en la oscuridad",
    "category": "hymn",
    "themes": [
      "Perdón y Reconciliación",
      "Cruz y Expiación",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 24,
    "title": "Él vive en mí",
    "category": "hymn",
    "themes": [
      "Identidad y Adopción en Cristo",
      "Cruz y Expiación",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 25,
    "title": "Sin Ti, Señor",
    "category": "hymn",
    "themes": [
      "Creación y Sustento",
      "Oración y Búsqueda de Dios",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 26,
    "title": "Sólo Dios lo pudo hacer",
    "category": "hymn",
    "themes": [
      "Creación y Sustento",
      "Soberanía y Providencia",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 27,
    "title": "Sólo en Dios",
    "category": "hymn",
    "themes": [
      "Oración y Búsqueda de Dios",
      "Refugio y Descanso en Dios",
      "Perdón y Reconciliación"
    ]
  },
  {
    "id": 28,
    "title": "Tan triste y tan lejos",
    "category": "hymn",
    "themes": [
      "Confesión y Arrepentimiento",
      "Cruz y Expiación",
      "Refugio y Descanso en Dios"
    ]
  },
  {
    "id": 29,
    "title": "Un día mi Señor Jesus",
    "category": "hymn",
    "themes": [
      "Segunda Venida y Gloria Eterna",
      "Exaltación y Reinado de Cristo",
      "Ánimo Congregacional"
    ]
  },
  {
    "id": 30,
    "title": "Cuán gloriosa será la mañana",
    "category": "hymn",
    "themes": [
      "Segunda Venida y Gloria Eterna",
      "Ánimo Congregacional",
      "Consolación en la Aflicción"
    ]
  },
  {
    "id": 31,
    "title": "El Cordero Inmolado",
    "category": "hymn",
    "themes": [
      "Cruz y Expiación",
      "Perdón y Reconciliación",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 32,
    "title": "En horas tristes",
    "category": "hymn",
    "themes": [
      "Consolación en la Aflicción",
      "Refugio y Descanso en Dios",
      "Fidelidad e Inmutabilidad"
    ]
  },
  {
    "id": 33,
    "title": "En la vergonzosa Cruz",
    "category": "hymn",
    "themes": [
      "Cruz y Expiación",
      "Consagración y Discipulado",
      "Perdón y Reconciliación"
    ]
  },
  {
    "id": 34,
    "title": "Oh, amor de Dios",
    "category": "hymn",
    "themes": [
      "Amor y Misericordia de Dios",
      "Cruz y Expiación",
      "Fidelidad e Inmutabilidad"
    ]
  },
  {
    "id": 35,
    "title": "Por mí sufrió el Salvador",
    "category": "hymn",
    "themes": [
      "Cruz y Expiación",
      "Justificación por la Fe",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 36,
    "title": "Un día Cristo volverá",
    "category": "hymn",
    "themes": [
      "Segunda Venida y Gloria Eterna",
      "Fidelidad e Inmutabilidad",
      "Ánimo Congregacional"
    ]
  },
  {
    "id": 37,
    "title": "Un Salvador",
    "category": "hymn",
    "themes": [
      "Gracia y Redención",
      "Cruz y Expiación",
      "Refugio y Descanso en Dios"
    ]
  },
  {
    "id": 38,
    "title": "Oh, yo quiero andar con Cristo",
    "category": "hymn",
    "themes": [
      "Consagración y Discipulado",
      "Refugio y Descanso en Dios",
      "Misión y Proclamación del Evangelio"
    ]
  },
  {
    "id": 39,
    "title": "Son verdades reveladas",
    "category": "hymn",
    "themes": [
      "Creación y Sustento",
      "Trinidad y Obra del Espíritu Santo",
      "Cruz y Expiación"
    ]
  },
  {
    "id": 40,
    "title": "Jesús es mi Rey Soberano",
    "category": "hymn",
    "themes": [
      "Exaltación y Reinado de Cristo",
      "Amor y Misericordia de Dios",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 41,
    "title": "Hay un canto nuevo",
    "category": "hymn",
    "themes": [
      "Refugio y Descanso en Dios",
      "Gratitud y Alabanza",
      "Ánimo Congregacional"
    ]
  },
  {
    "id": 42,
    "title": "Hubo Uno",
    "category": "hymn",
    "themes": [
      "Cruz y Expiación",
      "Amor y Misericordia de Dios",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 43,
    "title": "El Calvario",
    "category": "hymn",
    "themes": [
      "Cruz y Expiación",
      "Perdón y Reconciliación",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 44,
    "title": "Día de victoria",
    "category": "hymn",
    "themes": [
      "Lucha de la Fe y Firmeza Cristiana",
      "Resurrección y Victoria",
      "Segunda Venida y Gloria Eterna"
    ]
  },
  {
    "id": 45,
    "title": "Ando con gozo",
    "category": "hymn",
    "themes": [
      "Ánimo Congregacional",
      "Consolación en la Aflicción",
      "Refugio y Descanso en Dios"
    ]
  },
  {
    "id": 46,
    "title": "En tinieblas de maldad",
    "category": "hymn",
    "themes": [
      "Confesión y Arrepentimiento",
      "Cruz y Expiación",
      "Gracia y Redención"
    ]
  },
  {
    "id": 47,
    "title": "Oh, Cristo amado",
    "category": "hymn",
    "themes": [
      "Consagración y Discipulado",
      "Oración y Búsqueda de Dios",
      "Amor y Misericordia de Dios"
    ]
  },
  {
    "id": 48,
    "title": "Cristo me ayuda por Él a vivir",
    "category": "hymn",
    "themes": [
      "Consagración y Discipulado",
      "Lucha de la Fe y Firmeza Cristiana",
      "Fidelidad e Inmutabilidad"
    ]
  },
  {
    "id": 49,
    "title": "Cuán glorioso es el cambio",
    "category": "hymn",
    "themes": [
      "Perdón y Reconciliación",
      "Identidad y Adopción en Cristo",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 50,
    "title": "En Jesucristo, mártir de paz",
    "category": "hymn",
    "themes": [
      "Refugio y Descanso en Dios",
      "Fidelidad e Inmutabilidad",
      "Soberanía y Providencia"
    ]
  },
  {
    "id": 51,
    "title": "En el fondo de mi alma",
    "category": "hymn",
    "themes": [
      "Refugio y Descanso en Dios",
      "Consolación en la Aflicción",
      "Amor y Misericordia de Dios"
    ]
  },
  {
    "id": 52,
    "title": "Pronto vendrá Jesucristo",
    "category": "hymn",
    "themes": [
      "Segunda Venida y Gloria Eterna",
      "Ánimo Congregacional"
    ]
  },
  {
    "id": 53,
    "title": "Honra y gloria",
    "category": "hymn",
    "themes": [
      "Exaltación y Reinado de Cristo",
      "Resurrección y Victoria",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 54,
    "title": "Me hirió el pecado",
    "category": "hymn",
    "themes": [
      "Confesión y Arrepentimiento",
      "Cruz y Expiación",
      "Perdón y Reconciliación"
    ]
  },
  {
    "id": 55,
    "title": "El Señor resucitó",
    "category": "hymn",
    "themes": [
      "Resurrección y Victoria",
      "Exaltación y Reinado de Cristo",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 56,
    "title": "Cuando combatido",
    "category": "hymn",
    "themes": [
      "Trinidad y Obra del Espíritu Santo",
      "Santidad y Majestad de Dios",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 57,
    "title": "Allí en la Cruz",
    "category": "hymn",
    "themes": [
      "Cruz y Expiación",
      "Perdón y Reconciliación",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 58,
    "title": "Oh, qué Amigo nos es Cristo",
    "category": "hymn",
    "themes": [
      "Oración y Búsqueda de Dios",
      "Consolación en la Aflicción",
      "Refugio y Descanso en Dios"
    ]
  },
  {
    "id": 59,
    "title": "La diestra del Excelso",
    "category": "hymn",
    "themes": [
      "Lucha de la Fe y Firmeza Cristiana",
      "Soberanía y Providencia",
      "Ánimo Congregacional"
    ]
  },
  {
    "id": 60,
    "title": "Mirad al Salvador",
    "category": "hymn",
    "themes": [
      "Cruz y Expiación",
      "Confesión y Arrepentimiento",
      "Gracia y Redención"
    ]
  },
  {
    "id": 61,
    "title": "Cuán firme cimiento",
    "category": "hymn",
    "themes": [
      "La Palabra de Dios",
      "Fidelidad e Inmutabilidad",
      "Seguridad de la Salvación"
    ]
  },
  {
    "id": 62,
    "title": "Alma mía, no delires",
    "category": "hymn",
    "themes": [
      "Consolación en la Aflicción",
      "Refugio y Descanso en Dios",
      "Fidelidad e Inmutabilidad"
    ]
  },
  {
    "id": 63,
    "title": "Oh, tu fidelidad",
    "category": "hymn",
    "themes": [
      "Fidelidad e Inmutabilidad",
      "Creación y Sustento",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 64,
    "title": "Mix Himnos Grata Certeza",
    "category": "hymn",
    "themes": [
      "Seguridad de la Salvación",
      "Gracia y Redención",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 65,
    "title": "Jesús es mi salvación",
    "category": "hymn",
    "themes": [
      "Lucha de la Fe y Firmeza Cristiana",
      "Refugio y Descanso en Dios",
      "Seguridad de la Salvación"
    ]
  },
  {
    "id": 66,
    "title": "No me alcanzará la vida",
    "category": "hymn",
    "themes": [
      "Gratitud y Alabanza",
      "Gracia y Redención",
      "Consagración y Discipulado"
    ]
  },
  {
    "id": 67,
    "title": "Mora en mi vida",
    "category": "hymn",
    "themes": [
      "Consagración y Discipulado",
      "Oración y Búsqueda de Dios",
      "Refugio y Descanso en Dios"
    ]
  },
  {
    "id": 68,
    "title": "Te mereces toda gloria",
    "category": "hymn",
    "themes": [
      "Refugio y Descanso en Dios",
      "Fidelidad e Inmutabilidad",
      "Soberanía y Providencia"
    ]
  },
  {
    "id": 69,
    "title": "Grande es tu amor",
    "category": "hymn",
    "themes": [
      "Oración y Búsqueda de Dios",
      "Fidelidad e Inmutabilidad",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 70,
    "title": "Vagando en soledad",
    "category": "hymn",
    "themes": [
      "Identidad y Adopción en Cristo",
      "Cruz y Expiación",
      "Seguridad de la Salvación"
    ]
  },
  {
    "id": 71,
    "title": "Su gracia es mayor",
    "category": "hymn",
    "themes": [
      "Gracia y Redención",
      "Consagración y Discipulado",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 72,
    "title": "La razón de mi vida",
    "category": "hymn",
    "themes": [
      "Gracia y Redención",
      "Seguridad de la Salvación",
      "Perdón y Reconciliación"
    ]
  },
  {
    "id": 73,
    "title": "Conmigo va",
    "category": "hymn",
    "themes": [
      "Fidelidad e Inmutabilidad",
      "Consolación en la Aflicción",
      "Refugio y Descanso en Dios"
    ]
  },
  {
    "id": 74,
    "title": "Con cruel dolor",
    "category": "hymn",
    "themes": [
      "Cruz y Expiación",
      "Amor y Misericordia de Dios",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 75,
    "title": "A Ti, oh Dios",
    "category": "hymn",
    "themes": [
      "Oración y Búsqueda de Dios",
      "Santidad y Majestad de Dios",
      "Refugio y Descanso en Dios"
    ]
  },
  {
    "id": 76,
    "title": "La Visión",
    "category": "worship",
    "themes": [
      "Santidad y Majestad de Dios",
      "Confesión y Arrepentimiento",
      "Consagración y Discipulado"
    ]
  },
  {
    "id": 77,
    "title": "Digno eres Señor",
    "category": "worship",
    "themes": [
      "Cruz y Expiación",
      "Exaltación y Reinado de Cristo",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 78,
    "title": "Ante el trono celestial",
    "category": "worship",
    "themes": [
      "Intercesión y Sacerdocio de Cristo",
      "Justificación por la Fe",
      "Seguridad de la Salvación"
    ]
  },
  {
    "id": 79,
    "title": "Dios, el más grande",
    "category": "worship",
    "themes": [
      "Santidad y Majestad de Dios",
      "Soberanía y Providencia",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 80,
    "title": "Por las llagas de Jesús",
    "category": "worship",
    "themes": [
      "Cruz y Expiación",
      "Perdón y Reconciliación",
      "Consolación en la Aflicción"
    ]
  },
  {
    "id": 81,
    "title": "En el monte Calvario",
    "category": "worship",
    "themes": [
      "Cruz y Expiación",
      "Consagración y Discipulado",
      "Segunda Venida y Gloria Eterna"
    ]
  },
  {
    "id": 82,
    "title": "Él vive hoy",
    "category": "worship",
    "themes": [
      "Resurrección y Victoria",
      "Justificación por la Fe",
      "Segunda Venida y Gloria Eterna"
    ]
  },
  {
    "id": 83,
    "title": "Él es digno",
    "category": "worship",
    "themes": [
      "Exaltación y Reinado de Cristo",
      "Creación y Sustento",
      "Segunda Venida y Gloria Eterna"
    ]
  },
  {
    "id": 84,
    "title": "La bondad de Dios",
    "category": "worship",
    "themes": [
      "Fidelidad e Inmutabilidad",
      "Amor y Misericordia de Dios",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 85,
    "title": "Es nuestro Dios",
    "category": "worship",
    "themes": [
      "Exaltación y Reinado de Cristo",
      "Cruz y Expiación",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 86,
    "title": "Sangre que me da la paz",
    "category": "worship",
    "themes": [
      "Cruz y Expiación",
      "Perdón y Reconciliación",
      "Refugio y Descanso en Dios"
    ]
  },
  {
    "id": 87,
    "title": "Contempla a Dios",
    "category": "worship",
    "themes": [
      "Santidad y Majestad de Dios",
      "Creación y Sustento",
      "Exaltación y Reinado de Cristo"
    ]
  },
  {
    "id": 88,
    "title": "Creo en Dios",
    "category": "worship",
    "themes": [
      "Creación y Sustento",
      "Fidelidad e Inmutabilidad",
      "Justificación por la Fe"
    ]
  },
  {
    "id": 89,
    "title": "Por siempre",
    "category": "worship",
    "themes": [
      "Resurrección y Victoria",
      "Cruz y Expiación",
      "Exaltación y Reinado de Cristo"
    ]
  },
  {
    "id": 90,
    "title": "El amor de Cristo",
    "category": "worship",
    "themes": [
      "Amor y Misericordia de Dios",
      "Cruz y Expiación",
      "Seguridad de la Salvación"
    ]
  },
  {
    "id": 91,
    "title": "Pon tu mirada",
    "category": "worship",
    "themes": [
      "Exaltación y Reinado de Cristo",
      "Consagración y Discipulado",
      "Refugio y Descanso en Dios"
    ]
  },
  {
    "id": 92,
    "title": "Revelación",
    "category": "worship",
    "themes": [
      "Santidad y Majestad de Dios",
      "Exaltación y Reinado de Cristo",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 93,
    "title": "Exaltado sobre todo",
    "category": "worship",
    "themes": [
      "Encarnación de Cristo",
      "Cruz y Expiación",
      "Exaltación y Reinado de Cristo"
    ]
  },
  {
    "id": 94,
    "title": "Rey de reyes",
    "category": "worship",
    "themes": [
      "Encarnación de Cristo",
      "Cruz y Expiación",
      "Resurrección y Victoria"
    ]
  },
  {
    "id": 95,
    "title": "Sublime gracia",
    "category": "worship",
    "themes": [
      "Gracia y Redención",
      "Seguridad de la Salvación",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 96,
    "title": "La gloria de la Cruz",
    "category": "worship",
    "themes": [
      "Cruz y Expiación",
      "Gracia y Redención",
      "Justificación por la Fe"
    ]
  },
  {
    "id": 97,
    "title": "Grande es tu fidelidad",
    "category": "worship",
    "themes": [
      "Fidelidad e Inmutabilidad",
      "Creación y Sustento",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 98,
    "title": "A quién iré",
    "category": "worship",
    "themes": [
      "Refugio y Descanso en Dios",
      "Consolación en la Aflicción",
      "Oración y Búsqueda de Dios"
    ]
  },
  {
    "id": 99,
    "title": "Mi esperanza está en Jesús (BT)",
    "category": "worship",
    "themes": [
      "Cruz y Expiación",
      "Resurrección y Victoria",
      "Justificación por la Fe"
    ]
  },
  {
    "id": 100,
    "title": "Poderoso Dios (MW)",
    "category": "worship",
    "themes": [
      "Santidad y Majestad de Dios",
      "Exaltación y Reinado de Cristo",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 101,
    "title": "Lavada por siempre",
    "category": "worship",
    "themes": [
      "Confesión y Arrepentimiento",
      "Cruz y Expiación",
      "Perdón y Reconciliación"
    ]
  },
  {
    "id": 102,
    "title": "Glorioso intercambio",
    "category": "worship",
    "themes": [
      "Justificación por la Fe",
      "Cruz y Expiación",
      "Gracia y Redención"
    ]
  },
  {
    "id": 103,
    "title": "Recibimos",
    "category": "worship",
    "themes": [
      "Cruz y Expiación",
      "Gracia y Redención",
      "Consagración y Discipulado"
    ]
  },
  {
    "id": 104,
    "title": "Hermoso nombre",
    "category": "worship",
    "themes": [
      "Exaltación y Reinado de Cristo",
      "Encarnación de Cristo",
      "Resurrección y Victoria"
    ]
  },
  {
    "id": 105,
    "title": "Mi anhelo",
    "category": "worship",
    "themes": [
      "Oración y Búsqueda de Dios",
      "Consagración y Discipulado",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 106,
    "title": "Al estar ante ti",
    "category": "worship",
    "themes": [
      "Santidad y Majestad de Dios",
      "Gratitud y Alabanza",
      "Oración y Búsqueda de Dios"
    ]
  },
  {
    "id": 107,
    "title": "Soberano Dios",
    "category": "worship",
    "themes": [
      "Soberanía y Providencia",
      "Consolación en la Aflicción",
      "Fidelidad e Inmutabilidad"
    ]
  },
  {
    "id": 108,
    "title": "Con tu sangre",
    "category": "worship",
    "themes": [
      "Cruz y Expiación",
      "Exaltación y Reinado de Cristo",
      "La Iglesia y la Comunión de los Santos"
    ]
  },
  {
    "id": 109,
    "title": "La Salvación es del Señor",
    "category": "worship",
    "themes": [
      "Seguridad de la Salvación",
      "Lucha de la Fe y Firmeza Cristiana",
      "Soberanía y Providencia"
    ]
  },
  {
    "id": 110,
    "title": "Digno eres de gloria",
    "category": "worship",
    "themes": [
      "Santidad y Majestad de Dios",
      "Gratitud y Alabanza",
      "Exaltación y Reinado de Cristo"
    ]
  },
  {
    "id": 111,
    "title": "Como el ciervo",
    "category": "worship",
    "themes": [
      "Oración y Búsqueda de Dios",
      "Consagración y Discipulado",
      "Refugio y Descanso en Dios"
    ]
  },
  {
    "id": 112,
    "title": "Tu Nombre es Santo",
    "category": "worship",
    "themes": [
      "Santidad y Majestad de Dios",
      "Oración y Búsqueda de Dios",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 113,
    "title": "Señor, mi Redentor y Roca",
    "category": "worship",
    "themes": [
      "Refugio y Descanso en Dios",
      "Cruz y Expiación",
      "Consagración y Discipulado"
    ]
  },
  {
    "id": 114,
    "title": "Santo por siempre",
    "category": "worship",
    "themes": [
      "Santidad y Majestad de Dios",
      "Exaltación y Reinado de Cristo",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 115,
    "title": "Rojo fue tu amor",
    "category": "worship",
    "themes": [
      "Cruz y Expiación",
      "Amor y Misericordia de Dios",
      "Gracia y Redención"
    ]
  },
  {
    "id": 116,
    "title": "Quien dices que soy",
    "category": "worship",
    "themes": [
      "Identidad y Adopción en Cristo",
      "Gracia y Redención",
      "Seguridad de la Salvación"
    ]
  },
  {
    "id": 117,
    "title": "Precioso Jesús",
    "category": "worship",
    "themes": [
      "Cruz y Expiación",
      "Gratitud y Alabanza",
      "Amor y Misericordia de Dios"
    ]
  },
  {
    "id": 118,
    "title": "Nombre sobre todo",
    "category": "worship",
    "themes": [
      "Exaltación y Reinado de Cristo",
      "Santidad y Majestad de Dios",
      "Segunda Venida y Gloria Eterna"
    ]
  },
  {
    "id": 119,
    "title": "No soy yo, sino Cristo en mí",
    "category": "worship",
    "themes": [
      "Identidad y Adopción en Cristo",
      "Consagración y Discipulado",
      "Gracia y Redención"
    ]
  },
  {
    "id": 120,
    "title": "Mi plenitud",
    "category": "worship",
    "themes": [
      "Consagración y Discipulado",
      "Refugio y Descanso en Dios",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 121,
    "title": "Lo único que quiero",
    "category": "worship",
    "themes": [
      "Oración y Búsqueda de Dios",
      "Consagración y Discipulado"
    ]
  },
  {
    "id": 122,
    "title": "Haznos uno",
    "category": "worship",
    "themes": [
      "La Iglesia y la Comunión de los Santos",
      "Oración y Búsqueda de Dios",
      "Consagración y Discipulado"
    ]
  },
  {
    "id": 123,
    "title": "Eres mi respirar",
    "category": "worship",
    "themes": [
      "Oración y Búsqueda de Dios",
      "Refugio y Descanso en Dios",
      "Consagración y Discipulado"
    ]
  },
  {
    "id": 124,
    "title": "Dios de lo imposible",
    "category": "worship",
    "themes": [
      "Soberanía y Providencia",
      "Fidelidad e Inmutabilidad",
      "Refugio y Descanso en Dios"
    ]
  },
  {
    "id": 125,
    "title": "Digno de alabar",
    "category": "worship",
    "themes": [
      "Cruz y Expiación",
      "Gratitud y Alabanza",
      "Gracia y Redención"
    ]
  },
  {
    "id": 126,
    "title": "De tal manera",
    "category": "worship",
    "themes": [
      "Amor y Misericordia de Dios",
      "Cruz y Expiación",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 127,
    "title": "Cuán grande es Dios",
    "category": "worship",
    "themes": [
      "Santidad y Majestad de Dios",
      "Creación y Sustento",
      "Trinidad y Obra del Espíritu Santo"
    ]
  },
  {
    "id": 128,
    "title": "Cristo volverá",
    "category": "worship",
    "themes": [
      "Segunda Venida y Gloria Eterna",
      "Ánimo Congregacional",
      "Exaltación y Reinado de Cristo"
    ]
  },
  {
    "id": 129,
    "title": "Con mis manos levantadas",
    "category": "worship",
    "themes": [
      "Gratitud y Alabanza",
      "Consagración y Discipulado",
      "Oración y Búsqueda de Dios"
    ]
  },
  {
    "id": 130,
    "title": "Canción de la Trinidad",
    "category": "worship",
    "themes": [
      "Trinidad y Obra del Espíritu Santo",
      "Santidad y Majestad de Dios",
      "Soberanía y Providencia"
    ]
  },
  {
    "id": 131,
    "title": "Aquí estoy",
    "category": "worship",
    "themes": [
      "Consagración y Discipulado",
      "Gratitud y Alabanza",
      "Oración y Búsqueda de Dios"
    ]
  },
  {
    "id": 132,
    "title": "Alabaré al Señor",
    "category": "worship",
    "themes": [
      "Cruz y Expiación",
      "Resurrección y Victoria",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 133,
    "title": "A Ti sea la gloria",
    "category": "worship",
    "themes": [
      "Creación y Sustento",
      "Soberanía y Providencia",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 134,
    "title": "Al que está sentado en el trono",
    "category": "worship",
    "themes": [
      "Santidad y Majestad de Dios",
      "Exaltación y Reinado de Cristo",
      "Oración y Búsqueda de Dios"
    ]
  },
  {
    "id": 135,
    "title": "Que los cielos",
    "category": "worship",
    "themes": [
      "Santidad y Majestad de Dios",
      "Exaltación y Reinado de Cristo",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 136,
    "title": "Canción de la Reforma",
    "category": "exaltation",
    "themes": [
      "La Palabra de Dios",
      "Justificación por la Fe",
      "Misión y Proclamación del Evangelio"
    ]
  },
  {
    "id": 137,
    "title": "Gracias Dios",
    "category": "exaltation",
    "themes": [
      "Trinidad y Obra del Espíritu Santo",
      "Santidad y Majestad de Dios",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 138,
    "title": "Mix Nos ha nacido - Abre mis ojos - Tu eres Santo",
    "category": "exaltation",
    "themes": [
      "Exaltación y Reinado de Cristo",
      "Resurrección y Victoria",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 139,
    "title": "Venid fieles todos",
    "category": "exaltation",
    "themes": [
      "Encarnación de Cristo",
      "Gratitud y Alabanza",
      "Ánimo Congregacional"
    ]
  },
  {
    "id": 140,
    "title": "Mix Hay libertad - Nada en la tierra",
    "category": "exaltation",
    "themes": [
      "Lucha de la Fe y Firmeza Cristiana",
      "Refugio y Descanso en Dios",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 141,
    "title": "Quién es como nuestro Dios",
    "category": "exaltation",
    "themes": [
      "Santidad y Majestad de Dios",
      "Gratitud y Alabanza",
      "La Iglesia y la Comunión de los Santos"
    ]
  },
  {
    "id": 142,
    "title": "Tu Palabra (PSG)",
    "category": "exaltation",
    "themes": [
      "La Palabra de Dios",
      "Consagración y Discipulado",
      "Oración y Búsqueda de Dios"
    ]
  },
  {
    "id": 143,
    "title": "Por fe",
    "category": "exaltation",
    "themes": [
      "La Iglesia y la Comunión de los Santos",
      "Misión y Proclamación del Evangelio",
      "Seguridad de la Salvación"
    ]
  },
  {
    "id": 144,
    "title": "Mix Grande y Fuerte es Él - Mi Dios es grande y fuerte",
    "category": "exaltation",
    "themes": [
      "Fidelidad e Inmutabilidad",
      "Amor y Misericordia de Dios",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 145,
    "title": "Mix Soy libre en Ti - Mi esperanza EEJ",
    "category": "exaltation",
    "themes": [
      "Justificación por la Fe",
      "Cruz y Expiación",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 146,
    "title": "Mil voces",
    "category": "exaltation",
    "themes": [
      "Exaltación y Reinado de Cristo",
      "Santidad y Majestad de Dios",
      "Ánimo Congregacional"
    ]
  },
  {
    "id": 147,
    "title": "Todo lo que creó el Rey",
    "category": "exaltation",
    "themes": [
      "Creación y Sustento",
      "Santidad y Majestad de Dios",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 148,
    "title": "Mix Te alabaré mi buen Jesús - Bueno es alabar",
    "category": "exaltation",
    "themes": [
      "Gratitud y Alabanza",
      "Consagración y Discipulado",
      "Ánimo Congregacional"
    ]
  },
  {
    "id": 149,
    "title": "Bueno es alabar",
    "category": "exaltation",
    "themes": [
      "Soberanía y Providencia",
      "Santidad y Majestad de Dios",
      "Fidelidad e Inmutabilidad"
    ]
  },
  {
    "id": 150,
    "title": "Mix Celebrad a Cristo - Quiero alegrarme",
    "category": "exaltation",
    "themes": [
      "Gratitud y Alabanza",
      "Creación y Sustento",
      "Ánimo Congregacional"
    ]
  },
  {
    "id": 151,
    "title": "Mi alma te canta",
    "category": "exaltation",
    "themes": [
      "Refugio y Descanso en Dios",
      "Consolación en la Aflicción",
      "Seguridad de la Salvación"
    ]
  },
  {
    "id": 152,
    "title": "Jesús el Mesías",
    "category": "exaltation",
    "themes": [
      "Santidad y Majestad de Dios",
      "Gratitud y Alabanza",
      "Soberanía y Providencia"
    ]
  },
  {
    "id": 153,
    "title": "Mi esperanza está en Jesús (IBI)",
    "category": "exaltation",
    "themes": [
      "Santidad y Majestad de Dios",
      "Oración y Búsqueda de Dios"
    ]
  },
  {
    "id": 154,
    "title": "Poderoso Dios (PSG)",
    "category": "exaltation",
    "themes": [
      "Santidad y Majestad de Dios",
      "Creación y Sustento",
      "Soberanía y Providencia"
    ]
  },
  {
    "id": 155,
    "title": "Tu Palabra (JCA)",
    "category": "exaltation",
    "themes": [
      "La Palabra de Dios",
      "Consagración y Discipulado",
      "Refugio y Descanso en Dios"
    ]
  },
  {
    "id": 156,
    "title": "Alabemos al Señor",
    "category": "exaltation",
    "themes": [
      "Ánimo Congregacional",
      "Gratitud y Alabanza",
      "La Iglesia y la Comunión de los Santos"
    ]
  },
  {
    "id": 157,
    "title": "Nada en la tierra",
    "category": "exaltation",
    "themes": [
      "Amor y Misericordia de Dios",
      "Seguridad de la Salvación",
      "Consolación en la Aflicción"
    ]
  },
  {
    "id": 159,
    "title": "Mix Has cambiado - Un adorador",
    "category": "exaltation",
    "themes": [
      "Cruz y Expiación",
      "Justificación por la Fe",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 160,
    "title": "Vine a adorarte",
    "category": "exaltation",
    "themes": [
      "Encarnación de Cristo",
      "Cruz y Expiación",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 161,
    "title": "Venid, glorificad a Dios",
    "category": "exaltation",
    "themes": [
      "Trinidad y Obra del Espíritu Santo",
      "Santidad y Majestad de Dios",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 162,
    "title": "Un siervo para tu gloria",
    "category": "exaltation",
    "themes": [
      "Encarnación de Cristo",
      "Consagración y Discipulado",
      "Cruz y Expiación"
    ]
  },
  {
    "id": 163,
    "title": "Abre mis ojos - Agnus Dei",
    "category": "exaltation",
    "themes": [
      "Gracia y Redención",
      "Cruz y Expiación",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 164,
    "title": "Te alabaré mi buen Jesús",
    "category": "exaltation",
    "themes": [
      "Gratitud y Alabanza",
      "Consagración y Discipulado"
    ]
  },
  {
    "id": 165,
    "title": "Soy libre en Ti",
    "category": "exaltation",
    "themes": [
      "Justificación por la Fe",
      "Identidad y Adopción en Cristo",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 166,
    "title": "Somos el Pueblo de Dios",
    "category": "exaltation",
    "themes": [
      "La Iglesia y la Comunión de los Santos",
      "Misión y Proclamación del Evangelio",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 167,
    "title": "Serviremos al Señor",
    "category": "exaltation",
    "themes": [
      "Consagración y Discipulado",
      "La Iglesia y la Comunión de los Santos",
      "Fidelidad e Inmutabilidad"
    ]
  },
  {
    "id": 168,
    "title": "Por encima del sol",
    "category": "exaltation",
    "themes": [
      "Segunda Venida y Gloria Eterna",
      "Consolación en la Aflicción",
      "Refugio y Descanso en Dios"
    ]
  },
  {
    "id": 169,
    "title": "Nuestro Dios",
    "category": "exaltation",
    "themes": [
      "Santidad y Majestad de Dios",
      "Creación y Sustento",
      "Exaltación y Reinado de Cristo"
    ]
  },
  {
    "id": 170,
    "title": "Mix Todo lo que respira - A Ti la gloria",
    "category": "exaltation",
    "themes": [
      "Gratitud y Alabanza",
      "Exaltación y Reinado de Cristo",
      "Ánimo Congregacional"
    ]
  },
  {
    "id": 171,
    "title": "Mix Mi fuerza y mi castillo - Eres Todopoderoso",
    "category": "exaltation",
    "themes": [
      "Cruz y Expiación",
      "Justificación por la Fe",
      "Seguridad de la Salvación"
    ]
  },
  {
    "id": 172,
    "title": "Más grande de lo que imagino",
    "category": "exaltation",
    "themes": [
      "Santidad y Majestad de Dios",
      "Gratitud y Alabanza",
      "Soberanía y Providencia"
    ]
  },
  {
    "id": 173,
    "title": "La casa de Dios",
    "category": "exaltation",
    "themes": [
      "Refugio y Descanso en Dios",
      "Lucha de la Fe y Firmeza Cristiana",
      "Fidelidad e Inmutabilidad"
    ]
  },
  {
    "id": 174,
    "title": "Hay libertad",
    "category": "exaltation",
    "themes": [
      "Gracia y Redención",
      "Justificación por la Fe",
      "Perdón y Reconciliación"
    ]
  },
  {
    "id": 175,
    "title": "Gracia sublime es",
    "category": "exaltation",
    "themes": [
      "Gracia y Redención",
      "Amor y Misericordia de Dios",
      "Seguridad de la Salvación"
    ]
  },
  {
    "id": 176,
    "title": "El Dios que adoramos",
    "category": "exaltation",
    "themes": [
      "Cruz y Expiación",
      "Gratitud y Alabanza",
      "Amor y Misericordia de Dios"
    ]
  },
  {
    "id": 177,
    "title": "Dios Poderoso",
    "category": "exaltation",
    "themes": [
      "Encarnación de Cristo",
      "Santidad y Majestad de Dios",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 178,
    "title": "Dios muestra su amor",
    "category": "exaltation",
    "themes": [
      "Gratitud y Alabanza",
      "La Iglesia y la Comunión de los Santos",
      "Ánimo Congregacional"
    ]
  },
  {
    "id": 179,
    "title": "Cristo nuestra gloria",
    "category": "exaltation",
    "themes": [
      "Gracia y Redención",
      "Soberanía y Providencia",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 180,
    "title": "Como en el cielo (MSM)",
    "category": "exaltation",
    "themes": [
      "Seguridad de la Salvación",
      "Justificación por la Fe",
      "Refugio y Descanso en Dios"
    ]
  },
  {
    "id": 181,
    "title": "Bendito Jesús",
    "category": "exaltation",
    "themes": [
      "Exaltación y Reinado de Cristo",
      "Cruz y Expiación",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 182,
    "title": "Tu Nombre",
    "category": "exaltation",
    "themes": [
      "Santidad y Majestad de Dios",
      "Oración y Búsqueda de Dios",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 183,
    "title": "Cristo, nuestro jefe",
    "category": "hymn",
    "themes": [
      "Lucha de la Fe y Firmeza Cristiana",
      "Exaltación y Reinado de Cristo",
      "Ánimo Congregacional"
    ]
  },
  {
    "id": 184,
    "title": "TEST",
    "category": "hymn",
    "themes": [
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 185,
    "title": "Dios cuidará de Ti",
    "category": "hymn",
    "themes": [
      "Gratitud y Alabanza",
      "Gracia y Redención"
    ]
  },
  {
    "id": 186,
    "title": "Somos Iglesia",
    "category": "worship",
    "themes": [
      "La Iglesia y la Comunión de los Santos",
      "Identidad y Adopción en Cristo",
      "Misión y Proclamación del Evangelio"
    ]
  },
  {
    "id": 187,
    "title": "Todo lo pagó",
    "category": "hymn",
    "themes": [
      "Cruz y Expiación",
      "Gracia y Redención",
      "Justificación por la Fe"
    ]
  },
  {
    "id": 188,
    "title": "Vivo por Cristo",
    "category": "hymn",
    "themes": [
      "Consagración y Discipulado",
      "Identidad y Adopción en Cristo",
      "Fidelidad e Inmutabilidad"
    ]
  },
  {
    "id": 189,
    "title": "Qué bella historia",
    "category": "hymn",
    "themes": [
      "Encarnación de Cristo",
      "Amor y Misericordia de Dios",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 190,
    "title": "Victoria en Cristo",
    "category": "hymn",
    "themes": [
      "Resurrección y Victoria",
      "Cruz y Expiación",
      "Gratitud y Alabanza"
    ]
  },
  {
    "id": 191,
    "title": "Glorioso eres Jesús",
    "category": "exaltation",
    "themes": [
      "Exaltación y Reinado de Cristo",
      "Santidad y Majestad de Dios",
      "Creación y Sustento"
    ]
  },
  {
    "id": 192,
    "title": "Mi alma esperará",
    "category": "worship",
    "themes": [
      "Refugio y Descanso en Dios",
      "Lucha de la Fe y Firmeza Cristiana",
      "Fidelidad e Inmutabilidad"
    ]
  },
  {
    "id": 193,
    "title": "A combatir",
    "category": "hymn",
    "themes": [
      "Lucha de la Fe y Firmeza Cristiana",
      "Ánimo Congregacional",
      "Exaltación y Reinado de Cristo"
    ]
  },
  {
    "id": 194,
    "title": "En las olas furiosas",
    "category": "hymn",
    "themes": [
      "Refugio y Descanso en Dios",
      "Consolación en la Aflicción",
      "Fidelidad e Inmutabilidad"
    ]
  },
  {
    "id": 195,
    "title": "Dulce refugio",
    "category": "worship",
    "themes": [
      "Refugio y Descanso en Dios",
      "Consolación en la Aflicción",
      "Amor y Misericordia de Dios"
    ]
  },
  {
    "id": 196,
    "title": "Firmes y adelante",
    "category": "hymn",
    "themes": [
      "Lucha de la Fe y Firmeza Cristiana",
      "Ánimo Congregacional",
      "La Iglesia y la Comunión de los Santos"
    ]
  },
  {
    "id": 197,
    "title": "Soy sano",
    "category": "exaltation",
    "themes": [
      "Cruz y Expiación",
      "Gratitud y Alabanza",
      "Consolación en la Aflicción"
    ]
  },
  {
    "id": 198,
    "title": "Él es el Rey",
    "category": "exaltation",
    "themes": [
      "Exaltación y Reinado de Cristo",
      "Santidad y Majestad de Dios",
      "Gratitud y Alabanza"
    ]
  }
] as const;
