export const APP_TITLE = 'Brigantinus Häusertest';

export const QUESTION_HINT = '(Falls nichts auf dich zutrifft, wähle das, dass am besten passt)';

export const CREDITS = {
  quizAuthor: 'M4lyk4',
  quizUrl: 'https://www.testedich.de/',
  worldAuthor: 'Asa Junix',
  worldName: 'Brigantinus',
  wikiUrl: 'https://brigantinus.wordpress.com/',
};

export const INTRO = {
  lead:
    'Heyyy Leute <3 Dieser Test ist für alle Harry-Potter-Fans, die bei dem „Brigantinus“-Projekt von Asa Junix mitmachen. In diesem Test könnt ihr herausfinden, in welches Haus von Brigantinus ihr eingeteilt werden würdet. Beachtet hierbei, dass dieser Test nur eine Einschätzung von mir ist, und beantwortet die Fragen bitte wahrheitsgemäß!',
  listLead: 'Zu den Ergebnissen gehören:',
  note: '(Das Haus der Nebel steht nicht zur Auswahl, da es verboten wurde.)',
};

// Reihenfolge ist verbindlich: Antwort 1 → Sturm, 2 → Wildnis, 3 → Tiefe, 4 → Geist, 5 → Zünfte.
export const HOUSES = [
  {
    id: 'sturm',
    name: 'Haus des Sturms',
    short: 'Sturm',
    crestBase: 'Crest-Sturm',
    scene: 'storm',
    accent: '#4f9bff',
    accentSoft: '#a8d2ff',
    gold: '#e8c77a',
    deep: '#06152e',
    motto: 'Wer wind sät, wird Sturm ernten.',
    focus: 'Elementarmagie, Kampf- und Verteidigungsmagie & Sport',
    founderLabel: 'Gründerinnen',
    founder: 'Die Schwestern Thea & Maria Meer',
    colors: 'Meeresblau/Gold',
    animal: 'Donnervogel',
    room:
      'Der Gemeinschaftsraum liegt weit oben in einem Turm. Drei Viertel der Außenwände sind Fenster mit Blick über Schloss, Insel und See; an der Decke ziehen Sturmwolken mit Blitzen vorbei, und der Kamin brennt dunkelblau.',
    takeaway:
      'Wo andere zögern, gehst du voran. Dein Platz ist dort, wo Mut, Tempo und Zusammenhalt zählen.',
  },
  {
    id: 'wildnis',
    name: 'Haus der Wildnis',
    short: 'Wildnis',
    crestBase: 'Crest-Wildnis',
    scene: 'wilderness',
    accent: '#58c58d',
    accentSoft: '#b2ebd0',
    gold: '#d9b37a',
    deep: '#071a12',
    motto: '',
    focus: 'Kräuterkunde, Zaubertränke, Heilungsmagie & magische Geschöpfe',
    founderLabel: 'Gründer',
    founder: 'Das Ehepaar Hildegard & Jonathan Tesliar',
    colors: 'Dunkelgrün/Braun',
    animal: 'Wolpertinger',
    room:
      'Der Gemeinschaftsraum liegt im Inneren eines Baumhauses mit Blick in einen magisch erweiterten Indoor-Wald. Eine Wendeltreppe windet sich um den Stamm zu einer Plattform, zwischen Moos, leuchtenden Pflanzen und schwebenden Lichtern hängen Hängematten.',
    takeaway:
      'Du siehst, was andere übersehen, und hilfst, bevor du fragst. Dein Platz ist dort, wo Lebendiges wächst und heilt.',
  },
  {
    id: 'tiefe',
    name: 'Haus der Tiefe',
    short: 'Tiefe',
    crestBase: 'Crest-Tiefe',
    scene: 'depth',
    accent: '#a9b8ff',
    accentSoft: '#d9e0ff',
    gold: '#d7dcec',
    deep: '#050817',
    motto: '',
    focus: 'Traummagie, Astralmagie, Astrologie, Sternsehen, Wahrsagen & Spiritualität',
    founderLabel: 'Gründerin',
    founder: 'Beatrice Marie von Friedrichshügel',
    colors: 'Nachtschwarz/Silber',
    animal: 'Nachtmahr',
    room:
      'Der Gemeinschaftsraum liegt in einem Turm einige Meter unter dem Wasserspiegel und ist innen größer als außen. Große Fenster blicken in den See, über den Sesseln spannt sich ein magischer Sternenhimmel.',
    takeaway:
      'Du liest zwischen den Zeilen und hörst, was unausgesprochen bleibt. Dein Platz ist dort, wo Stille und Weitblick zu Hause sind.',
  },
  {
    id: 'geist',
    name: 'Haus des Geistes',
    short: 'Geist',
    crestBase: 'Crest-Geist',
    scene: 'mind',
    accent: '#b28cff',
    accentSoft: '#e2d2ff',
    gold: '#ecd28f',
    deep: '#150d2a',
    motto: 'Es war einmal …',
    focus: 'Magische Theorie, Schriftmagie, Märchenkunde, Magisches Recht & Politik',
    founderLabel: 'Gründer',
    founder: 'Die Gebrüder Grimm',
    colors: 'Weiß/Violett',
    animal: 'Irrlicht',
    room:
      'Der Gemeinschaftsraum ist ein heller Marmorsaal in Weiß und Hellviolett mit Bücherregalen an den Säulen und fliegenden Büchern. In den großen Fenstern bewegen sich bunte Märchenszenen, und ein lilafarbenes Kaminfeuer wärmt den Raum.',
    takeaway:
      'Du willst nicht nur wissen, was richtig ist, sondern warum. Dein Platz ist dort, wo Geschichten und klare Gedanken weiterhelfen.',
  },
  {
    id: 'zuenfte',
    name: 'Haus der Zünfte',
    short: 'Zünfte',
    crestBase: 'Crest-Zuenfte',
    scene: 'crafts',
    accent: '#ff9652',
    accentSoft: '#ffd0ad',
    gold: '#d8b98c',
    deep: '#1b0d08',
    motto: '',
    focus: 'Schmieden von Gegenständen/Waffen, Runenkunst, Alchemie & Haushaltszauber',
    founderLabel: 'Gründer',
    founder: 'Der ruhige Halbzwerg Artur Baltasar Stein',
    colors: 'Rostrot/Metall',
    animal: 'Heinzelmännchen',
    room:
      'Der Gemeinschaftsraum ist ein großer Werkraum tief im Felsen unter der Insel. Alchemielabor, kleine Schmiede und Grubenlampen aus Metall und Glas füllen den Raum; überall sind Gravuren von Heinzelmännchen zu finden.',
    takeaway:
      'Du denkst mit den Händen und machst aus einer Idee etwas, das hält. Dein Platz ist dort, wo Geschick und Erfindergeist gefragt sind.',
  },
];

// Die zehn Songs sind fünf Antwortpaaren zugeordnet. Jedes Paar gehört zu genau einem Haus.
const SONG_CHOICES = [
  [
    { title: 'Run Boy Run', artist: 'Woodkid' },
    { title: 'Meddle About', artist: 'Chase Atlantic' },
  ],
  [
    { title: 'Dog Days Are Over', artist: 'Florence + The Machine' },
    { title: 'Riptide', artist: 'Vance Joy' },
  ],
  [
    { title: 'Runaway', artist: 'AURORA' },
    { title: 'The Night We Met', artist: 'Lord Huron' },
  ],
  [
    { title: 'Vienna', artist: 'Billy Joel' },
    { title: 'LABOUR', artist: 'Paris Paloma' },
  ],
  [
    { title: 'Human Nature', artist: 'Michael Jackson' },
    { title: 'Mastermind', artist: 'Taylor Swift' },
  ],
];

export const QUESTIONS = [
  {
    id: 'q1',
    topic: 'Freizeit',
    scene: 'island',
    shot: 1,
    text: 'Was ist eine Freizeitaktivität, die du gerne ausführst? 💌',
    choices: [
      'Sport & Wettbewerbe: Ich beweise mich gerne',
      'Gemeinnützige Arbeit & Spaziergänge: Ich helfe gerne anderen',
      'Meditieren & Musik hören: Ich habe gerne meine Ruhe',
      'Lesen & Schreiben: So kann ich mich am besten ausdrücken',
      'Zeichnen & Basteln: Ich erschaffe gerne Dinge',
    ],
  },
  {
    id: 'q2',
    topic: 'Schule',
    scene: 'mind',
    shot: 0,
    text: 'Was ist dein liebstes Muggel-Schulfach? 🏫',
    choices: [
      'Sport: Ich tobe mich gerne aus',
      'Biologie: Ich möchte mich selbst und andere verstehen',
      'Ethik/Religion: Es gibt so viel mehr zu entdecken',
      'Sprachen: Worte sagen mehr als Taten',
      'Kunst: Ich lasse meiner Kreativität freien Lauf',
    ],
  },
  {
    id: 'q3',
    topic: 'Traumberuf',
    scene: 'crafts',
    shot: 0,
    text: 'Was wäre dein Muggel-Traumberuf? 🎓',
    choices: [
      'Sportler, Feuerwehr, Polizei oder Pilot: Ich habe gerne Action',
      'Arzt, Zoologe, Gärtner oder Hebamme: Alles rund um die Natur',
      'Astrologe, Schauspieler, Musiker oder Fotograf: Ich drücke mich gerne kreativ aus',
      'Lehrer, Autor, Politiker oder Anwalt: Ich teile gerne mein Wissen',
      'Handwerker, Architekt, Maler oder Historiker: Ich bin die Säule, die alles zusammenhält',
    ],
  },
  {
    id: 'q4',
    topic: 'Musik',
    scene: 'depth',
    shot: 0,
    kind: 'songs',
    text: 'Wähle einen Song, den du magst oder der zu dir passt. 🎶',
    choices: SONG_CHOICES,
  },
  {
    id: 'q5',
    topic: 'Film & Serie',
    scene: 'wilderness',
    shot: 0,
    text: 'Was ist ein Film oder eine Serie, die du gerne guckst? 🎥',
    choices: [
      'Top Gun, Napola oder The Hunger Games',
      'Woodwalkers oder Fantastic Beasts',
      'Interstellar, Coraline oder The Truman Show',
      'Dead Poets Society oder Anne with an E',
      'Iron Man oder Little Women',
    ],
  },
  {
    id: 'q6',
    topic: 'Schwäche',
    scene: 'depth',
    shot: 1,
    text: 'Was ist deine Schwäche? 💔',
    choices: [
      'Hochmut oder Leichtsinn',
      'Naivität oder überfürsorglich',
      'Verschlossen oder Overthinking',
      'Perfektionismus oder Arroganz',
      'Nicht teamfähig oder Ungeduld',
    ],
  },
  {
    id: 'q7',
    topic: 'Filmgenre',
    scene: 'storm',
    shot: 0,
    text: 'Was ist dein Lieblingsfilmgenre? 🎭',
    choices: ['Action', 'Dokumentationen', 'Mystery', 'Romanzen', 'Science-Fiction'],
  },
  {
    id: 'q8',
    topic: 'Stärken',
    scene: 'storm',
    shot: 1,
    text: 'Welche Eigenschaften schätzen andere an dir am meisten? 💕',
    choices: [
      'Teamgeist & Ausdauer',
      'Mitgefühl & Ruhe',
      'Geduld & motivierend',
      'Gewissen & Gerechtigkeit',
      'Kreativität & Fleiß',
    ],
  },
  {
    id: 'q9',
    topic: 'Charakter',
    scene: 'mind',
    shot: 1,
    text: 'Welcher Harry-Potter-Charakter ist dir am ähnlichsten? 🪄',
    choices: [
      'Ginny Weasley',
      'Neville Longbottom',
      'Luna Lovegood',
      'Hermine Granger',
      'Fred & George Weasley',
    ],
  },
  {
    id: 'q10',
    topic: 'Lehrkräfte',
    scene: 'mind',
    shot: 2,
    text: 'Welchen Lehrer aus Harry Potter magst du am meisten? 👩‍🏫',
    choices: [
      'Filius Flitwick',
      'Pomona Sprout',
      'Sybill Trelawney',
      'Minerva McGonagall',
      'Severus Snape',
    ],
  },
  {
    id: 'q11',
    topic: 'Zauberspruch',
    scene: 'storm',
    shot: 2,
    text: 'Welchen Zauberspruch magst du am liebsten? 📖',
    choices: [
      'Expelliarmus oder Incendio',
      'Episkey oder Protego',
      'Revelio oder Expecto Patronum',
      'Obliviate oder Aparecium',
      'Reparo oder Accio',
    ],
  },
  {
    id: 'q12',
    topic: 'Ruf',
    scene: 'wilderness',
    shot: 1,
    text: 'Wie würdest du am wenigsten gern genannt werden? 🚩',
    choices: ['feige', 'selbstsüchtig', 'langweilig', 'dumm', 'faul'],
  },
  {
    id: 'q13',
    topic: 'Tasche',
    scene: 'crafts',
    shot: 1,
    text: 'Was findet man am ehesten in deiner Tasche? 🎒',
    choices: ['Feuerzeug', 'Erste Hilfe', 'Kopfhörer', 'Notizbuch', 'Taschenmesser'],
  },
  {
    id: 'q14',
    topic: 'Lieblingsort',
    scene: 'island',
    shot: 2,
    text: 'Wo hältst du dich am ehesten auf? 🏰',
    choices: [
      'Strand bei Gewitter',
      'Verwunschener Garten',
      'Astronomieturm bei Nacht',
      'Geheime Bibliothek',
      'Winkelgasse (hin und wieder vielleicht auch mal in der Nokturngasse 🤫)',
    ],
  },
  {
    id: 'q15',
    topic: 'Harry-Potter-Film',
    scene: 'mind',
    shot: 0,
    text: 'Was ist dein liebster Harry-Potter-Film? ⚡️',
    choices: [
      'Harry Potter und der Halbblutprinz (6)',
      'Harry Potter und der Gefangene von Askaban (3)',
      'Harry Potter und die Heiligtümer des Todes (7/8)',
      'Harry Potter und der Orden des Phönix (5)',
      'Harry Potter und der Feuerkelch (4)',
    ],
  },
  {
    id: 'q16',
    topic: 'Zitat',
    scene: 'island',
    shot: 0,
    text: 'Welchem dieser Zitate stimmst du am meisten zu? 📝',
    choices: [
      'Das Leben ist wie Fahrradfahren. Um das Gleichgewicht zu halten, musst du in Bewegung bleiben. Albert Einstein',
      'Schau tief in die Natur, und dann wirst du alles verstehen. Albert Einstein',
      'Irgendwo wartet etwas Unglaubliches darauf, entdeckt zu werden. Carl Sagan',
      'Bildung ist die mächtigste Waffe, die du verwenden kannst, um die Welt zu verändern. Nelson Mandela',
      'Ich bin nicht gescheitert. Ich habe nur 10.000 Wege gefunden, die nicht funktionieren. Thomas Edison',
    ],
  },
];

export const SONG_COUNT = SONG_CHOICES.flat().length;

export const SCENE_BY_HOUSE = Object.fromEntries(HOUSES.map((house) => [house.id, house.scene]));
