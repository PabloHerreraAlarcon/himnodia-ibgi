export type SeedSong = {
  id: string;
  title: string;
  originalTitle: string;
  authors: string[];
  translator: string;
  year: number | null;
  key: string;
  keyName: string;
  bpm: number | null;
  themes: string[];
  musicians: string;
  scripture: string;
  history: string;
  directorNotes?: string;
  lyric: string[];
  category: 'hymn' | 'worship' | 'exaltation';
  youtubeUrl?: string | null;
};

export const seedSongs: SeedSong[] = [
  { id:'seed-1',title:'Santo, Santo, Santo',originalTitle:'Holy, Holy, Holy! Lord God Almighty!',authors:['Reginald Heber'],translator:'Juan Bautista Cabrera',year:1826,key:'D',keyName:'RE',bpm:72,themes:['Santidad de Dios','Trinidad','Adoración'],musicians:'Músicos',scripture:'Apocalipsis 4:8',history:'Reginald Heber escribió este himno para ser cantado el Domingo de Trinidad. Fue publicado de manera póstuma en 1826 y su texto recorre la adoración celestial de Apocalipsis, destacando la santidad y la naturaleza trinitaria de Dios.',lyric:['ESTROFA 1','Santo, santo, santo, Señor omnipotente,','siempre el labio mío loores te dará.','Santo, santo, santo, te adoro reverente,','Dios en tres personas, bendita Trinidad.','CORO','Amén, amén. La iglesia canta unida,','al Dios eterno gloria y honor.'],category:'hymn',youtubeUrl:'https://www.youtube.com/'},
  { id:'seed-2',title:'Castillo fuerte es nuestro Dios',originalTitle:'Ein feste Burg ist unser Gott',authors:['Martín Lutero'],translator:'Federico Fliedner',year:1529,key:'C',keyName:'DO',bpm:84,themes:['Confianza','Soberanía de Dios','Perseverancia'],musicians:'Instrumentistas',scripture:'Salmo 46',history:'Este himno de la Reforma desarrolla la imagen bíblica de Dios como refugio y fortaleza. Su texto y melodía se atribuyen a Martín Lutero y han acompañado a comunidades cristianas en épocas de oposición y renovación eclesial.',lyric:['ESTROFA 1','Castillo fuerte es nuestro Dios,','defensa y buen escudo;'],category:'hymn'},
  { id:'seed-3',title:'Oh, criaturas del Señor',originalTitle:'All Creatures of Our God and King',authors:['Francisco de Asís','William H. Draper'],translator:'Vicente Mendoza',year:1919,key:'E♭',keyName:'MI BEMOL',bpm:92,themes:['Creación','Alabanza','Providencia'],musicians:'Músicos',scripture:'Salmo 148',history:'William H. Draper parafraseó en 1919 el Cántico de las criaturas de Francisco de Asís. El himno convoca a toda la creación a reconocer al Creador y une la observación del mundo creado con la doxología congregacional.',lyric:['ESTROFA 1','Oh, criaturas del Señor,','cantad con toda vuestra voz.'],category:'hymn'},
  { id:'seed-4',title:'En Cristo solamente',originalTitle:'In Christ Alone',authors:['Keith Getty','Stuart Townend'],translator:'Equipo Himnodia IBGI',year:2001,key:'F',keyName:'FA',bpm:68,themes:['Evangelio','Cristología','Gracia'],musicians:'Voces + piano',scripture:'Colosenses 1:15–20',history:'Escrito a comienzos del siglo XXI, este himno moderno presenta de forma narrativa la encarnación, muerte y resurrección de Cristo. Su estructura busca que la congregación confiese conjuntamente el centro del evangelio.',lyric:['ESTROFA 1','En Cristo solamente está','mi fe, mi luz, mi fuerza y canción.'],category:'worship'},
];
