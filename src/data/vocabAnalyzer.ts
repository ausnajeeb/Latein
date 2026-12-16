import { VocabEntry } from '../types/grammar';

export interface VocabTableData {
  caption: string;
  headers: string[];
  rows: string[][];
  footnote?: string;
}

export interface VocabGrammarAnalysis {
  wordType: string;
  morphClass: string;
  genus?: string;
  stem: string;
  explanation: string;
  table: VocabTableData;
}

function buildFirstDeclRows(stem: string, isPluralOnly = false, isCitySingular = false): string[][] {
  if (isPluralOnly) {
    return [
      ['Nominativ (Wer? Was?)', `${stem}ae`],
      ['Genitiv (Wessen?)', `${stem}arum`],
      ['Dativ (Wem?)', `${stem}is`],
      ['Akkusativ (Wen? Was?)', `${stem}as`],
      ['Vokativ (Anrede)', `${stem}ae!`],
      ['Ablativ (Womit? Wo?)', `${stem}is`],
    ];
  }
  if (isCitySingular) {
    return [
      ['Nominativ (Wer? Was?)', `${stem}a`],
      ['Genitiv (Wessen?)', `${stem}ae`],
      ['Dativ (Wem?)', `${stem}ae`],
      ['Akkusativ (Wen? Was?)', `${stem}am`],
      ['Vokativ (Anrede)', `${stem}a!`],
      ['Ablativ (Woher? Womit?)', `${stem}ā`],
    ];
  }
  return [
    ['Nominativ (Wer? Was?)', `${stem}a`, `${stem}ae`],
    ['Genitiv (Wessen?)', `${stem}ae`, `${stem}arum`],
    ['Dativ (Wem?)', `${stem}ae`, `${stem}is`],
    ['Akkusativ (Wen? Was?)', `${stem}am`, `${stem}as`],
    ['Vokativ (Anrede)', `${stem}a!`, `${stem}ae!`],
    ['Ablativ (Womit? Wo?)', `${stem}ā`, `${stem}is`],
  ];
}

function buildSecondDeclMascRows(nom: string, stem: string): string[][] {
  const vocSg = nom.endsWith('ius')
    ? `${nom.slice(0, -3)}i!`
    : nom.endsWith('us')
      ? `${stem}e!`
      : `${nom}!`;

  return [
    ['Nominativ (Wer? Was?)', nom, `${stem}i`],
    ['Genitiv (Wessen?)', `${stem}i`, `${stem}orum`],
    ['Dativ (Wem?)', `${stem}o`, `${stem}is`],
    ['Akkusativ (Wen? Was?)', `${stem}um`, `${stem}os`],
    ['Vokativ (Anrede)', vocSg, `${stem}i!`],
    ['Ablativ (Womit? Wo?)', `${stem}ō`, `${stem}is`],
  ];
}

function buildSecondDeclNeutRows(nom: string, stem: string): string[][] {
  return [
    ['Nominativ (Wer? Was?)', nom, `${stem}a`],
    ['Genitiv (Wessen?)', `${stem}i`, `${stem}orum`],
    ['Dativ (Wem?)', `${stem}o`, `${stem}is`],
    ['Akkusativ (Wen? Was?)', nom, `${stem}a`],
    ['Vokativ (Anrede)', `${nom}!`, `${stem}a!`],
    ['Ablativ (Womit? Wo?)', `${stem}ō`, `${stem}is`],
  ];
}

function buildThirdDeclMascRows(nom: string, stem: string, singularOnly = false): string[][] {
  if (singularOnly) {
    return [
      ['Nominativ (Wer? Was?)', nom],
      ['Genitiv (Wessen?)', `${stem}is`],
      ['Dativ (Wem?)', `${stem}i`],
      ['Akkusativ (Wen? Was?)', `${stem}em`],
      ['Vokativ (Anrede)', `${nom}!`],
      ['Ablativ (Womit? Wo?)', `${stem}e`],
    ];
  }
  return [
    ['Nominativ (Wer? Was?)', nom, `${stem}es`],
    ['Genitiv (Wessen?)', `${stem}is`, `${stem}um`],
    ['Dativ (Wem?)', `${stem}i`, `${stem}ibus`],
    ['Akkusativ (Wen? Was?)', `${stem}em`, `${stem}es`],
    ['Vokativ (Anrede)', `${nom}!`, `${stem}es!`],
    ['Ablativ (Womit? Wo?)', `${stem}e`, `${stem}ibus`],
  ];
}

function buildThirdDeclNeutRows(nom: string, stem: string): string[][] {
  return [
    ['Nominativ (Wer? Was?)', nom, `${stem}a`],
    ['Genitiv (Wessen?)', `${stem}is`, `${stem}um`],
    ['Dativ (Wem?)', `${stem}i`, `${stem}ibus`],
    ['Akkusativ (Wen? Was?)', nom, `${stem}a`],
    ['Vokativ (Anrede)', `${nom}!`, `${stem}a!`],
    ['Ablativ (Womit? Wo?)', `${stem}e`, `${stem}ibus`],
  ];
}

function buildThirdDeclFemRows(
  nom: string,
  stem: string,
  singularOnly = false,
  genPlEnding = 'um'
): string[][] {
  if (singularOnly) {
    return [
      ['Nominativ (Wer? Was?)', nom],
      ['Genitiv (Wessen?)', `${stem}is`],
      ['Dativ (Wem?)', `${stem}i`],
      ['Akkusativ (Wen? Was?)', `${stem}em`],
      ['Vokativ (Anrede)', `${nom}!`],
      ['Ablativ (Womit? Wo?)', `${stem}e`],
    ];
  }
  return [
    ['Nominativ (Wer? Was?)', nom, `${stem}es`],
    ['Genitiv (Wessen?)', `${stem}is`, `${stem}${genPlEnding}`],
    ['Dativ (Wem?)', `${stem}i`, `${stem}ibus`],
    ['Akkusativ (Wen? Was?)', `${stem}em`, `${stem}es`],
    ['Vokativ (Anrede)', `${nom}!`, `${stem}es!`],
    ['Ablativ (Womit? Wo?)', `${stem}e`, `${stem}ibus`],
  ];
}

function buildPronominalAdjRows(nomMasc: string, stem: string): string[][] {
  return [
    ['Sg. Nom.', nomMasc, `${stem}a`, `${stem}um`],
    ['Sg. Gen.', `${stem}ius (!)`, `${stem}ius (!)`, `${stem}ius (!)`],
    ['Sg. Dat.', `${stem}i (!)`, `${stem}i (!)`, `${stem}i (!)`],
    ['Sg. Akk.', `${stem}um`, `${stem}am`, `${stem}um`],
    ['Sg. Abl.', `${stem}ō`, `${stem}ā`, `${stem}ō`],
    ['Pl. Nom.', `${stem}i`, `${stem}ae`, `${stem}a`],
    ['Pl. Gen.', `${stem}orum`, `${stem}arum`, `${stem}orum`],
    ['Pl. Dat.', `${stem}is`, `${stem}is`, `${stem}is`],
    ['Pl. Akk.', `${stem}os`, `${stem}as`, `${stem}a`],
    ['Pl. Abl.', `${stem}is`, `${stem}is`, `${stem}is`],
  ];
}

function buildThreeEndingAdjRows(
  nomMasc: string,
  stem: string,
  isPluralOnly = false,
  vocMasc?: string
): string[][] {
  if (isPluralOnly) {
    return [
      ['Pl. Nom.', `${stem}i`, `${stem}ae`, `${stem}a`],
      ['Pl. Gen.', `${stem}orum`, `${stem}arum`, `${stem}orum`],
      ['Pl. Dat.', `${stem}is`, `${stem}is`, `${stem}is`],
      ['Pl. Akk.', `${stem}os`, `${stem}as`, `${stem}a`],
      ['Pl. Abl.', `${stem}is`, `${stem}is`, `${stem}is`],
    ];
  }
  return [
    ['Sg. Nom.', nomMasc, `${stem}a`, `${stem}um`],
    ['Sg. Gen.', `${stem}i`, `${stem}ae`, `${stem}i`],
    ['Sg. Dat.', `${stem}o`, `${stem}ae`, `${stem}o`],
    ['Sg. Akk.', `${stem}um`, `${stem}am`, `${stem}um`],
    ['Sg. Vok.', vocMasc ?? (nomMasc.endsWith('us') ? `${stem}e!` : `${nomMasc}!`), `${stem}a!`, `${stem}um!`],
    ['Sg. Abl.', `${stem}ō`, `${stem}ā`, `${stem}ō`],
    ['Pl. Nom.', `${stem}i`, `${stem}ae`, `${stem}a`],
    ['Pl. Gen.', `${stem}orum`, `${stem}arum`, `${stem}orum`],
    ['Pl. Dat.', `${stem}is`, `${stem}is`, `${stem}is`],
    ['Pl. Akk.', `${stem}os`, `${stem}as`, `${stem}a`],
    ['Pl. Abl.', `${stem}is`, `${stem}is`, `${stem}is`],
  ];
}

function buildVerbRows(
  conjType: 'a' | 'e' | 'kons' | 'i' | 'misch',
  stem: string,
  inf: string,
  german: string
): string[][] {
  const gBase = german
    .replace(/\d+\)\s*/g, '')
    .split(';')[0]
    .replace(/^\([^)]*\)\s*/, '')
    .trim();
  const infLower = inf.toLowerCase();
  const impSgOverride =
    infLower === 'dicere' ? 'dic!' : infLower === 'facere' ? 'fac!' : undefined;
  if (conjType === 'a') {
    return [
      ['Infinitiv', inf, `(zu) ${gBase}`],
      ['Imperativ Sg.', `${stem}a!`, `${gBase}! (zu einer Person)`],
      ['Imperativ Pl.', `${stem}ate!`, `${gBase}! (zu mehreren)`],
      ['1. P. Sg.', `${stem}o`, `ich ${gBase}`],
      ['2. P. Sg.', `${stem}as`, `du ${gBase}`],
      ['3. P. Sg.', `${stem}at`, `er/sie/es ${gBase}`],
      ['1. P. Pl.', `${stem}amus`, `wir ${gBase}`],
      ['2. P. Pl.', `${stem}atis`, `ihr ${gBase}`],
      ['3. P. Pl.', `${stem}ant`, `sie ${gBase}`],
    ];
  }
  if (conjType === 'e') {
    return [
      ['Infinitiv', inf, `(zu) ${gBase}`],
      ['Imperativ Sg.', `${stem}e!`, `${gBase}! (zu einer Person)`],
      ['Imperativ Pl.', `${stem}ete!`, `${gBase}! (zu mehreren)`],
      ['1. P. Sg.', `${stem}eo`, `ich ${gBase}`],
      ['2. P. Sg.', `${stem}es`, `du ${gBase}`],
      ['3. P. Sg.', `${stem}et`, `er/sie/es ${gBase}`],
      ['1. P. Pl.', `${stem}emus`, `wir ${gBase}`],
      ['2. P. Pl.', `${stem}etis`, `ihr ${gBase}`],
      ['3. P. Pl.', `${stem}ent`, `sie ${gBase}`],
    ];
  }
  if (conjType === 'i') {
    return [
      ['Infinitiv', inf, `(zu) ${gBase}`],
      ['Imperativ Sg.', `${stem}i!`, `${gBase}! (zu einer Person)`],
      ['Imperativ Pl.', `${stem}ite!`, `${gBase}! (zu mehreren)`],
      ['1. P. Sg.', `${stem}io`, `ich ${gBase}`],
      ['2. P. Sg.', `${stem}is`, `du ${gBase}`],
      ['3. P. Sg.', `${stem}it`, `er/sie/es ${gBase}`],
      ['1. P. Pl.', `${stem}imus`, `wir ${gBase}`],
      ['2. P. Pl.', `${stem}itis`, `ihr ${gBase}`],
      ['3. P. Pl.', `${stem}iunt`, `sie ${gBase}`],
    ];
  }
  if (conjType === 'misch') {
    return [
      ['Infinitiv', inf, `(zu) ${gBase} (wie Kons.)`],
      ['Imperativ Sg.', impSgOverride ?? `${stem}e!`, `${gBase}! (${impSgOverride ? 'Kurzform!' : 'wie Kons.'})`],
      ['Imperativ Pl.', `${stem}ite!`, `${gBase}! (wie Kons.)`],
      ['1. P. Sg.', `${stem}io`, `ich: ${gBase} (wie i-Konj.)`],
      ['2. P. Sg.', `${stem}is`, `du: ${gBase} (wie i-Konj.)`],
      ['3. P. Sg.', `${stem}it`, `er/sie/es: ${gBase} (wie i-Konj.)`],
      ['1. P. Pl.', `${stem}imus`, `wir: ${gBase} (wie i-Konj.)`],
      ['2. P. Pl.', `${stem}itis`, `ihr: ${gBase} (wie i-Konj.)`],
      ['3. P. Pl.', `${stem}iunt`, `sie: ${gBase} (wie i-Konj.)`],
    ];
  }
  // Konsonantische Konjugation
  return [
    ['Infinitiv', inf, `(zu) ${gBase}`],
    ['Imperativ Sg.', impSgOverride ?? `${stem}e!`, `${gBase}!${impSgOverride ? ' (Kurzform!)' : ' (zu einer Person)'}`],
    ['Imperativ Pl.', `${stem}ite!`, `${gBase}! (zu mehreren)`],
    ['1. P. Sg.', `${stem}o`, `ich: ${gBase}`],
    ['2. P. Sg.', `${stem}is`, `du: ${gBase}`],
    ['3. P. Sg.', `${stem}it`, `er/sie/es: ${gBase}`],
    ['1. P. Pl.', `${stem}imus`, `wir: ${gBase}`],
    ['2. P. Pl.', `${stem}itis`, `ihr: ${gBase}`],
    ['3. P. Pl.', `${stem}unt`, `sie: ${gBase}`],
  ];
}

const ESSE_ROWS: string[][] = [
  ['Infinitiv', 'esse', 'sein'],
  ['Imperativ Sg.', 'es!', 'sei!'],
  ['Imperativ Pl.', 'este!', 'seid!'],
  ['1. P. Sg.', 'sum', 'ich bin'],
  ['2. P. Sg.', 'es', 'du bist'],
  ['3. P. Sg.', 'est', 'er/sie/es ist'],
  ['1. P. Pl.', 'sumus', 'wir sind'],
  ['2. P. Pl.', 'estis', 'ihr seid'],
  ['3. P. Pl.', 'sunt', 'sie sind'],
];

const POSSE_ROWS: string[][] = [
  ['Infinitiv', 'posse', 'können'],
  ['Imperativ', '–', '(kein Imperativ)'],
  ['1. P. Sg.', 'possum', 'ich kann (t + s → ss)'],
  ['2. P. Sg.', 'potes', 'du kannst (pot- + es)'],
  ['3. P. Sg.', 'potest', 'er/sie/es kann (pot- + est)'],
  ['1. P. Pl.', 'possumus', 'wir können (t + s → ss)'],
  ['2. P. Pl.', 'potestis', 'ihr könnt (pot- + estis)'],
  ['3. P. Pl.', 'possunt', 'sie können (t + s → ss)'],
];

export function analyzeLatinVocab(vocab: VocabEntry): VocabGrammarAnalysis {
  const latin = vocab.latin.trim();
  const lower = latin.toLowerCase();
  const german = vocab.german;

  // 1. Enclitics
  if (lower.startsWith('-que')) {
    return {
      wordType: 'Enklitische Konjunktion (angehängtes Bindewort)',
      morphClass: 'Unveränderliches Enklitikon (keine Beugung)',
      stem: '-que',
      explanation:
        '„-que“ ist eine angehängte Konjunktion (kein Nomen nötig – es kann an jedes beliebige Wort angehängt werden) und bedeutet „und“. Im Deutschen übersetzt du das „und“ vor dem Wort mit dem -que.',
      table: {
        caption: 'Verwendung & Beispiele für -que',
        headers: ['Position', 'Lateinisches Beispiel', 'Deutsche Übersetzung'],
        rows: [
          ['An einem Nomen', 'pueri puellaeque', 'Jungen und Mädchen'],
          ['An einem Verb', 'venit videtque', 'er kommt und sieht'],
          ['An einem Eigennamen', 'senator populusque', 'der Senator und das Volk'],
        ],
      },
    };
  }

  if (lower.startsWith('-ne')) {
    return {
      wordType: 'Fragepartikel (Enklitikon)',
      morphClass: 'Unveränderliche Partikel (keine Beugung)',
      stem: '-ne',
      explanation:
        '„-ne“ wird an das allererste Wort eines Satzes angehängt und macht den Satz zu einer offenen Entscheidungsfrage (Ja/Nein-Frage). Es wird im Deutschen nicht wörtlich übersetzt, sondern durch die Frage-Satzstellung ausgedrückt.',
      table: {
        caption: 'Verwendung & Beispiele für -ne',
        headers: ['Regel', 'Lateinisches Beispiel', 'Deutsche Übersetzung'],
        rows: [
          ['Am Prädikat (1. Wort)', 'Venisne?', 'Kommst du?'],
          ['Bei „licet“', 'Licetne mihi videre?', 'Ist es mir erlaubt zu sehen?'],
        ],
      },
    };
  }

  // 2. Special case: post (hier: plus Ablativ) in L6 vs post (Akk.) in L3
  if (lower.startsWith('post (hier')) {
    return {
      wordType: 'Adverb / Präposition',
      morphClass: 'Unveränderlich (als Präposition +4; in „paulo post“ adverbial)',
      stem: 'post',
      explanation:
        'Als Präposition verlangt „post“ („nach, hinter“) immer den Akkusativ (+4). In der Zeitangabe „paulo post“ („wenig später“ = „um ein weniges später“) steht „post“ als Adverb („später“), und „paulo“ steht im Ablativ des Maßes.',
      table: {
        caption: 'Gebrauch von post',
        headers: ['Verwendung', 'Kasus', 'Beispiel'],
        rows: [
          ['Präposition (nach, hinter)', 'Akkusativ (+4)', 'post ludos (nach den Spielen)'],
          ['Adverb in „paulo post“', 'unveränderlich (+ Abl. des Maßes)', 'paulo post (wenig später)'],
        ],
      },
    };
  }

  // 3. Prepositions with variable case (in / sub)
  if (lower === 'in (ablativ)' || lower === 'in (akkusativ)' || lower === 'sub (ablativ)' || lower === 'sub (akkusativ)') {
    const prep = lower.startsWith('in') ? 'in' : 'sub';
    const isAbl = lower.includes('ablativ');
    return {
      wordType: 'Präposition (Wechselpräposition)',
      morphClass: isAbl
        ? 'Präposition mit Ablativ (+6 auf die Frage „Wo?“)'
        : 'Präposition mit Akkusativ (+4 auf die Frage „Wohin?“)',
      stem: prep,
      explanation:
        `„${prep}“ steht je nach Frage mit dem Akkusativ (Wohin? – Richtung/Bewegung) oder mit dem Ablativ (Wo? – Ort/Ruhe).`,
      table: {
        caption: `Kasuswahl bei „${prep}“`,
        headers: ['Frage', 'Verlangter Fall', 'Bedeutung & Beispiel'],
        rows:
          prep === 'in'
            ? [
                ['Wo? (Ort)', 'Ablativ (+6)', 'in, auf → ambulo in Italia (in Italien)'],
                ['Wohin? (Richtung)', 'Akkusativ (+4)', 'in, nach, gegen → ambulo in Italiam (nach Italien)'],
              ]
            : [
                ['Wo? (Ort)', 'Ablativ (+6)', 'unter → sub arbore (unter dem Baum)'],
                ['Wohin? (Richtung)', 'Akkusativ (+4)', 'unter … hin → sub mensam (unter den Tisch)'],
              ],
      },
    };
  }

  // 4. Prepositions with fixed Ablative (+6)
  if (
    lower.includes('(ablativ)') ||
    ['de', 'cum', 'sine', 'pro', 'prae', 'a, ab', 'ex, e'].includes(lower)
  ) {
    const cleanPrep = latin.replace(/\s*\([^)]*\)/, '').trim();
    return {
      wordType: 'Präposition',
      morphClass: 'Präposition mit Ablativ (+6)',
      stem: cleanPrep,
      explanation: `„${cleanPrep}“ gehört zu den genau 7 festen Präpositionen des Ablativs (a/ab, e/ex, de, cum, sine, pro, prae). Das zugehörige Nomen steht im Ablativ (+6).`,
      table: {
        caption: 'Rektion & Verwendung',
        headers: ['Präposition', 'Verlangter Fall', 'Bedeutung & Beispiel'],
        rows: [
          [cleanPrep, 'Ablativ (+6)', `${german} (z. B. ${cleanPrep.split(',')[0].trim()} amico)`],
        ],
      },
    };
  }

  // 5. Prepositions with Accusative (+4)
  if (
    lower.includes('(akkusativ)') ||
    ['per', 'ante', 'post', 'ad', 'trans', 'apud', 'inter'].includes(lower)
  ) {
    const cleanPrep = latin.replace(/\s*\([^)]*\)/, '').trim();
    return {
      wordType: 'Präposition',
      morphClass: 'Präposition mit Akkusativ (+4)',
      stem: cleanPrep,
      explanation: `„${cleanPrep}“ gehört nicht zu den 7 Ablativ-Präpositionen und steht daher wie alle anderen festen Präpositionen immer mit dem Akkusativ (+4).`,
      table: {
        caption: 'Rektion & Verwendung',
        headers: ['Präposition', 'Verlangter Fall', 'Bedeutung & Beispiel'],
        rows: [
          [cleanPrep, 'Akkusativ (+4)', `${german} (z. B. ${cleanPrep} Romanos)`],
        ],
      },
    };
  }

  // 6. Specific Pronouns & Question Pronouns
  if (['ego', 'mihi', 'me', 'nos', 'nobis', 'nobiscum'].includes(lower)) {
    return {
      wordType:
        lower === 'nobiscum'
          ? 'Personalpronomen + Präposition cum'
          : 'Personalpronomen (1. Person)',
      morphClass: 'Personalpronomen (unregelmäßig, ohne Genitiv der Person)',
      stem: lower.startsWith('no') ? 'nos / nob-' : 'ego / m-',
      explanation:
        'Personalpronomen der 1. Person (ich / wir). Einen Genitiv gibt es bei den Personalpronomen in unserer Formentabelle nicht; bei „cum“ hängt die Präposition hinten an (mecum, nobiscum).',
      table: {
        caption: 'Deklination der 1. Person (ich / wir)',
        headers: ['Kasus', '1. P. Singular (ich)', '1. P. Plural (wir)'],
        rows: [
          ['Nominativ (Wer?)', 'ego (ich)', 'nos (wir)'],
          ['Dativ (Wem?)', 'mihi (mir)', 'nobis (uns)'],
          ['Akkusativ (Wen?)', 'me (mich)', 'nos (uns)'],
          ['Ablativ (mit …)', 'a me / mecum (mit mir)', 'a nobis / nobiscum (mit uns)'],
        ],
      },
    };
  }

  if (['tu', 'tibi', 'te', 'vos', 'vobis', 'vobiscum'].includes(lower)) {
    return {
      wordType:
        lower === 'vobiscum'
          ? 'Personalpronomen + Präposition cum'
          : 'Personalpronomen (2. Person)',
      morphClass: 'Personalpronomen (unregelmäßig, ohne Genitiv der Person)',
      stem: lower.startsWith('vo') ? 'vos / vob-' : 'tu / t-',
      explanation:
        'Personalpronomen der 2. Person (du / ihr). Bei der Verbindung mit „cum“ hängt die Präposition hinten am Pronomen fest (tecum, vobiscum).',
      table: {
        caption: 'Deklination der 2. Person (du / ihr)',
        headers: ['Kasus', '2. P. Singular (du)', '2. P. Plural (ihr)'],
        rows: [
          ['Nominativ (Wer?)', 'tu (du)', 'vos (ihr)'],
          ['Dativ (Wem?)', 'tibi (dir)', 'vobis (euch)'],
          ['Akkusativ (Wen?)', 'te (dich)', 'vos (euch)'],
          ['Ablativ (mit …)', 'a te / tecum (mit dir)', 'a vobis / vobiscum (mit euch)'],
        ],
      },
    };
  }

  if (['sibi', 'se', 'secum'].includes(lower)) {
    return {
      wordType: lower === 'secum' ? 'Reflexivpronomen + cum' : 'Reflexivpronomen (3. Person)',
      morphClass: 'Reflexives Pronomen (bezieht sich aufs Subjekt)',
      stem: 's-',
      explanation:
        'Das Reflexivpronomen der 3. Person (sich) bezieht sich immer auf das Subjekt zurück und hat daher keinen Nominativ. Singular und Plural sind gleich.',
      table: {
        caption: 'Formen des Reflexivpronomens (3. Person)',
        headers: ['Kasus', 'Latein (Sg. & Pl.)', 'Deutsch'],
        rows: [
          ['Nominativ', '—', '(kein Nominativ)'],
          ['Dativ (Wem?)', 'sibi', 'sich'],
          ['Akkusativ (Wen?)', 'se', 'sich'],
          ['Ablativ (mit …)', 'a se / secum', 'mit sich / bei sich'],
        ],
      },
    };
  }

  if (lower === 'quis nostrum' || lower === 'quis vestrum') {
    const isNos = lower.includes('nostrum');
    return {
      wordType: 'Fragepronomen + Genitiv Plural des Personalpronomens',
      morphClass: 'Wortverbindung (Interrogativpronomen + Genitivus partitivus)',
      stem: isNos ? 'quis + nostrum' : 'quis + vestrum',
      explanation:
        '„quis“ fragt „wer?“ und wird mit dem teilenden Genitiv Plural von nos („nostrum“ = von uns) bzw. vos („vestrum“ = von euch) verbunden.',
      table: {
        caption: 'Bestandteile & Parallelform',
        headers: ['Ausdruck', 'Bestandteile', 'Bedeutung'],
        rows: [
          ['quis nostrum', 'quis (Nom.) + nostrum (Gen. Pl. zu nos)', 'wer von uns'],
          ['quis vestrum', 'quis (Nom.) + vestrum (Gen. Pl. zu vos)', 'wer von euch'],
        ],
      },
    };
  }

  if (lower === 'quis?' || lower === 'quid?' || lower === 'quem?') {
    return {
      wordType:
        lower === 'quem?'
          ? 'Interrogativpronomen (Akkusativ Singular zu quis?)'
          : 'Interrogativpronomen (Fragepronomen)',
      morphClass: 'Deklinierbares Fragepronomen (Person: quis / Sache: quid)',
      stem: 'qu-',
      explanation:
        lower === 'quem?'
          ? '„quem?“ (wen?) ist der Akkusativ Singular (Person) des Fragepronomens „quis?“ (wer?).'
          : '„quis?“ fragt nach einer Person („Wer?“), „quid?“ nach einer Sache („Was?“). Im Nominativ/Akkusativ wird zwischen Person und Sache unterschieden.',
      table: {
        caption: 'Deklination von quis? / quid?',
        headers: ['Kasus', 'Person (m./f.)', 'Sache (n.)'],
        rows: [
          ['Nominativ', 'quis? (wer?)', 'quid? (was?)'],
          ['Genitiv', 'cuius? (wessen?)', 'cuius?'],
          ['Dativ', 'cui? (wem?)', 'cui?'],
          ['Akkusativ', 'quem? (wen?)', 'quid? (was?)'],
          ['Ablativ', 'quo? (mit/von wem?)', 'quo? (womit?)'],
        ],
      },
    };
  }

  // 7. Special Verbs & Defective / Impersonal / Compound verbs
  if (lower === 'esse' || lower === 'est' || lower === 'sunt') {
    return {
      wordType:
        lower === 'esse'
          ? 'Verb (Zeitwort)'
          : `Verbform (${lower === 'est' ? '3. P. Sg.' : '3. P. Pl.'} Präsens von „esse“)` ,
      morphClass: 'Unregelmäßiges Verb (esse, sum)',
      stem: 'es- / s-',
      explanation:
        '„esse“ (sein) wird unregelmäßig konjugiert und bildet auch den Baustein für „posse“ (können). Im Imperativ lautet es „es!“ (Sg.) und „este!“ (Pl.).',
      table: {
        caption: 'Konjugation von esse (Präsens & Imperativ)',
        headers: ['Person / Form', 'Latein', 'Deutsch'],
        rows: ESSE_ROWS,
      },
    };
  }

  if (lower.startsWith('posse')) {
    return {
      wordType: 'Verb (Zeitwort)',
      morphClass: 'Unregelmäßiges Verb (Kompositum: pot- + esse)',
      stem: 'pot- / pos-',
      explanation:
        '„posse“ setzt sich aus „pot-“ und „esse“ zusammen. Steht bei „esse“ am Anfang ein s (sum, sumus, sunt), verschmilzt t + s zu ss (possum, possumus, possunt).',
      table: {
        caption: 'Konjugation von posse (Präsens)',
        headers: ['Person / Form', 'Latein', 'Deutsch & Bildung'],
        rows: POSSE_ROWS,
      },
    };
  }

  if (lower === 'salve/salvete') {
    return {
      wordType: 'Verb (Grußformel im Imperativ)',
      morphClass: 'e-Konjugation (salvēre, salveo)',
      stem: 'salve-',
      explanation:
        '„salve!“ (Sg.) und „salvete!“ (Pl.) sind die Imperative des Verbs „salvēre“ (gesund sein / gegrüßt sein) und werden als römische Begrüßung verwendet.',
      table: {
        caption: 'Imperativ & Grundformen von salvēre',
        headers: ['Form', 'Latein', 'Deutsch'],
        rows: [
          ['Infinitiv', 'salvēre', 'gesund sein / wohlauf sein'],
          ['Imperativ Sg.', 'salve!', 'sei gegrüßt! (zu einer Person)'],
          ['Imperativ Pl.', 'salvete!', 'seid gegrüßt! (zu mehreren)'],
        ],
      },
    };
  }

  if (lower === 'avēre' || lower === 'avere') {
    return {
      wordType: 'Verb (Grußformel / defektiv)',
      morphClass: 'e-Konjugation (avēre · fast nur im Imperativ)',
      stem: 'ave-',
      explanation:
        '„avēre“ wird fast ausschließlich im Imperativ als feierliche römische Begrüßung verwendet: „ave!“ (zu einer Person) und „avete!“ (zu mehreren).',
      table: {
        caption: 'Formen von avēre',
        headers: ['Form', 'Latein', 'Deutsch'],
        rows: [
          ['Infinitiv', 'avēre', 'wohlauf sein / gegrüßt sein'],
          ['Imperativ Sg.', 'ave!', 'sei gegrüßt! (zu einer Person)'],
          ['Imperativ Pl.', 'avete!', 'seid gegrüßt! (zu mehreren)'],
        ],
      },
    };
  }

  if (lower === 'inquit') {
    return {
      wordType: 'Verb (defektives Verb)',
      morphClass: 'Unregelmäßiges, unvollständiges Verb (nur eingeschränkte Formen)',
      stem: 'inqu-',
      explanation:
        '„inquit“ wird wie ein eingeschobenes „sagt er / sagte sie“ in der direkten Rede verwendet (oft nach den ersten Wörtern des Zitats). Es besitzt kein vollständiges Konjugationsschema.',
      table: {
        caption: 'Gebräuchliche Formen von inquit',
        headers: ['Person', 'Latein', 'Deutsch'],
        rows: [
          ['1. P. Sg.', 'inquam', 'sage ich'],
          ['3. P. Sg.', 'inquit', 'sagt / sagte er/sie'],
          ['3. P. Pl.', 'inquiunt', 'sagen sie'],
        ],
      },
    };
  }

  if (lower.startsWith('licet')) {
    return {
      wordType: 'Unpersönliches Verb',
      morphClass: 'e-Konjugation (licēre – nur 3. Person gebräuchlich)',
      stem: 'lice-',
      explanation:
        '„licet“ wird unpersönlich („es ist erlaubt / es ist möglich“) in der 3. Person mit einem Dativ der Person und Infinitiv verwendet (z. B. Licetne mihi videre? = Darf ich sehen?).',
      table: {
        caption: 'Formen von licēre (3. Person)',
        headers: ['Form', 'Latein', 'Deutsch'],
        rows: [
          ['Infinitiv', 'licēre', 'erlaubt sein'],
          ['3. P. Sg.', 'licet', 'es ist erlaubt / möglich'],
          ['3. P. Pl.', 'licent', 'sie sind erlaubt'],
        ],
      },
    };
  }

  if (lower === 'in animo habere') {
    return {
      wordType: 'Verbale Wendung (Präpositionalausdruck + Verb)',
      morphClass: 'e-Konjugation (habēre, habeo) + in animo',
      stem: 'habe-',
      explanation:
        'Wörtlich „im Sinn haben“ = „vorhaben“. Der Teil „in animo“ bleibt unverändert; nur das Verb „habēre“ (e-Konjugation) wird passend zur Person konjugiert.',
      table: {
        caption: 'Konjugation von in animo habēre',
        headers: ['Person / Form', 'Latein', 'Deutsch'],
        rows: [
          ['Infinitiv', 'in animo habēre', 'vorhaben'],
          ['1. P. Sg.', 'in animo habeo', 'ich habe vor'],
          ['2. P. Sg.', 'in animo habes', 'du hast vor'],
          ['3. P. Sg.', 'in animo habet', 'er/sie/es hat vor'],
          ['1. P. Pl.', 'in animo habemus', 'wir haben vor'],
          ['2. P. Pl.', 'in animo habetis', 'ihr habt vor'],
          ['3. P. Pl.', 'in animo habent', 'sie haben vor'],
        ],
      },
    };
  }

  if (lower === 'necesse est') {
    return {
      wordType: 'Unpersönlicher Ausdruck (Adjektiv + esse)',
      morphClass: 'Unveränderliches Prädikatsnomen „necesse“ + Kopula „est“',
      stem: 'necesse + es-',
      explanation:
        '„necesse est“ („es ist notwendig“) steht unpersönlich in der 3. Person Singular, meist gefolgt von einem Infinitiv oder AcI.',
      table: {
        caption: 'Verwendung von necesse est',
        headers: ['Form', 'Latein', 'Deutsch'],
        rows: [
          ['Präsens (3. P. Sg.)', 'necesse est', 'es ist notwendig'],
          ['Beispiel mit Infinitiv', 'Venire necesse est.', 'Es ist notwendig zu kommen.'],
        ],
      },
    };
  }

  if (lower === 'bellum gerere, gero') {
    return {
      wordType: 'Verbale Wendung (Nomen im Akk. + Verb)',
      morphClass: 'Konsonantische Konjugation (gerere, gero) + bellum (Akk.)',
      stem: 'ger-',
      explanation:
        'Feste Wortverbindung aus „bellum“ (Krieg, Akk. Sg.) und dem Verb „gerere“ (führen, konsonantische Konjugation). Nur „gerere“ wird konjugiert!',
      table: {
        caption: 'Konjugation von bellum gerere',
        headers: ['Person / Form', 'Latein', 'Deutsch'],
        rows: buildVerbRows('kons', 'ger', 'gerere', 'führen').map((r) => [
          r[0],
          `bellum ${r[1]}`,
          r[0] === 'Infinitiv' ? 'Krieg führen' : r[2].replace('führen', 'Krieg führen'),
        ]),
      },
    };
  }

  if (lower === 'domum' || lower === 'domi') {
    return {
      wordType: 'Ortsangabe (Kasusform von domus, f.)',
      morphClass:
        lower === 'domum'
          ? 'Richtungsakkusativ ohne Präposition (Wohin?)'
          : 'Lokativ ohne Präposition (Wo?)',
      genus: 'Feminin (domus, -us f.)',
      stem: 'dom-',
      explanation:
        'Bei „domus“ (Haus/Heimat) benutzen die Römer wie bei Städtenamen keine Präposition „in“ oder „ad“: „domum“ bedeutet „nach Hause“ (Wohin?), „domi“ bedeutet „zu Hause“ (Wo?).',
      table: {
        caption: 'Ortsangaben mit domus (ohne Präposition!)',
        headers: ['Frage', 'Lateinische Form', 'Bedeutung'],
        rows: [
          ['Wohin? (Richtung)', 'domum', 'nach Hause'],
          ['Wo? (Ort)', 'domi', 'zu Hause'],
          ['Woher? (Herkunft)', 'domo', 'von zu Hause'],
        ],
      },
    };
  }

  // 8. Adverbs, Conjunctions, Question words, Numerals (uninflected)
  if (
    [
      'hic', 'semper', 'saepe', 'nunc', 'non', 'diu', 'libenter', 'tum/tunc',
      'iam', 'ibi', 'certe', 'tam', 'solum', 'postremo', 'bene', 'ita',
      'iterum', 'minime', 'paulo post', 'deinde', 'quam',
      'subito', 'non iam', 'maxime', 'clam', 'statim',
    ].includes(lower)
  ) {
    return {
      wordType: 'Adverb (Umstandswort)',
      morphClass: 'Unveränderlich (wird nicht gebeugt)',
      stem: latin,
      explanation:
        'Dieses Adverb bleibt in jedem Satz völlig unverändert. Es beschreibt das Verb oder den ganzen Satz näher (Ort, Zeit, Art und Weise oder Verneinung).',
      table: {
        caption: 'Grammatik-Steckbrief',
        headers: ['Wort', 'Wortart & Beugung', 'Bedeutung'],
        rows: [[latin, 'Adverb (unveränderlich)', german]],
      },
    };
  }

  if (lower === 'multum') {
    return {
      wordType: 'Adverb / Indeklinables Neutrum',
      morphClass: 'Unveränderlich als Adverb („sehr, viel“)',
      stem: 'mult-',
      explanation:
        '„multum“ wird als Adverb („viel, sehr“) unverändert gebraucht – oder substantiviert als „viel (von etwas)“ mit dem Genitiv (z. B. multum temporis = viel Zeit).',
      table: {
        caption: 'Gebrauch von multum',
        headers: ['Form', 'Verwendung', 'Beispiel / Bedeutung'],
        rows: [
          ['multum (Adverb)', 'unveränderlich beim Verb', 'multum ridet (er lacht viel)'],
          ['multum + Genitiv', 'als Mengenangabe (Neutrum)', 'viel (von …)'],
        ],
      },
    };
  }

  if (
    lower === 'et' ||
    lower === 'sed' ||
    lower === 'itaque' ||
    lower === 'non solum - sed etiam' ||
    lower === 'etiam' ||
    lower === 'quod' ||
    lower === 'si' ||
    lower === 'neque / nec' ||
    lower === 'tamen' ||
    lower === 'ut' ||
    lower === 'nam' ||
    lower === 'dum (präsens)' ||
    lower === 'neque - neque (nec - nec)' ||
    lower === 'nisi' ||
    lower === 'quamquam' ||
    lower.startsWith('autem') ||
    lower.startsWith('quoque')
  ) {
    const cleanForm = latin.split('(')[0].trim();
    return {
      wordType: 'Konjunktion (Bindewort)',
      morphClass:
        lower === 'dum (präsens)'
          ? 'Unveränderlich (steht im Lateinischen immer mit Präsens!)'
          : 'Unveränderlich (wird nicht gebeugt)',
      stem: cleanForm,
      explanation:
        lower === 'dum (präsens)'
          ? '„dum“ („während“) ist eine unveränderliche Konjunktion. Besonderheit: Im Lateinischen steht nach „dum“ fast immer das Präsens, auch wenn man im Deutschen die Vergangenheit benutzt!'
          : lower.startsWith('autem') || lower.startsWith('quoque')
            ? `„${cleanForm}“ ist unveränderlich und steht im Lateinischen immer an zweiter Stelle nach dem betonten Wort (z. B. tu quoque = auch du; ego autem = ich aber).`
            : `„${cleanForm}“ verbindet als Konjunktion Wörter oder Sätze miteinander und wird weder dekliniert noch konjugiert.`,
      table: {
        caption: 'Grammatik-Steckbrief',
        headers: ['Wort', 'Wortart & Beugung', 'Bedeutung'],
        rows: [[cleanForm, 'Konjunktion (unveränderlich)', german]],
      },
    };
  }

  if (['cur', 'ubi?', 'nonne', 'num?'].includes(lower)) {
    const isPart = lower === 'nonne' || lower === 'num?';
    return {
      wordType: isPart ? 'Fragepartikel' : 'Frageadverb (Interrogativadverb)',
      morphClass: 'Unveränderlich (wird nicht gebeugt)',
      stem: latin.replace(/\?$/, ''),
      explanation:
        lower === 'nonne'
          ? '„nonne“ leitet eine Frage ein, auf die man die Antwort „Ja“ erwartet („…, nicht?“).'
          : lower === 'num?'
            ? '„num“ leitet eine Frage ein, auf die man die Antwort „Nein“ erwartet („etwa?“).'
            : 'Dieses Fragewort leitet einen Fragesatz ein und bleibt in jedem Fall unverändert.',
      table: {
        caption: 'Grammatik-Steckbrief',
        headers: ['Fragewort', 'Wortart & Beugung', 'Bedeutung'],
        rows: [[latin, isPart ? 'Fragepartikel (unveränderlich)' : 'Frageadverb (unveränderlich)', german]],
      },
    };
  }

  if (lower === 'sex' || lower === 'duodecim' || lower === 'quindecim') {
    const val = lower === 'sex' ? '6' : lower === 'duodecim' ? '12' : '15';
    return {
      wordType: 'Zahlwort (Kardinalzahl / Numerale)',
      morphClass: 'Unveränderliches Zahlwort (wird nicht dekliniert)',
      stem: latin,
      explanation:
        'Die lateinischen Zahlen von 4 (quattuor) bis 100 (centum) – also auch „sex“ (6), „duodecim“ (12) und „quindecim“ (15) – sind unveränderlich und passen sich keinem Fall an.',
      table: {
        caption: 'Grammatik-Steckbrief',
        headers: ['Zahlwort', 'Zahlenwert', 'Eigenschaft'],
        rows: [[latin, val, 'unveränderlich (indeklinabel)']],
      },
    };
  }

  if (lower === 'duo, duae, duo') {
    return {
      wordType: 'Zahlwort (Kardinalzahl / Numerale)',
      morphClass: 'Deklinierbares Zahlwort (nur Plural, m. / f. / n.)',
      genus: 'Alle 3 Geschlechter (m. / f. / n.)',
      stem: 'du-',
      explanation:
        'Im Gegensatz zu den meisten Zahlen wird „duo, duae, duo“ (zwei) im Plural in allen drei Geschlechtern nach seinen eigenen Mischformen gebeugt.',
      table: {
        caption: 'Deklination von duo, duae, duo (nur Plural)',
        headers: ['Kasus', 'Maskulin (m.)', 'Feminin (f.)', 'Neutrum (n.)'],
        rows: [
          ['Pl. Nom.', 'duo', 'duae', 'duo'],
          ['Pl. Gen.', 'duorum', 'duarum', 'duorum'],
          ['Pl. Dat.', 'duobus', 'duabus', 'duobus'],
          ['Pl. Akk.', 'duos (duo)', 'duas', 'duo'],
          ['Pl. Abl.', 'duobus', 'duabus', 'duobus'],
        ],
      },
    };
  }

  if (lower === 'tres, tria') {
    return {
      wordType: 'Zahlwort (Kardinalzahl / Numerale)',
      morphClass: 'Deklinierbares Zahlwort (i-Stamm, nur Plural: m./f. & n.)',
      genus: 'Maskulin/Feminin (tres) & Neutrum (tria)',
      stem: 'tr-',
      explanation:
        '„tres, tria“ (drei) wird im Plural dekliniert: Maskulin und Feminin haben dieselben Formen (tres), das Neutrum endet im Nom./Akk. auf -ia (tria).',
      table: {
        caption: 'Deklination von tres, tria (nur Plural)',
        headers: ['Kasus', 'Maskulin & Feminin (m./f.)', 'Neutrum (n.)'],
        rows: [
          ['Pl. Nom.', 'tres', 'tria'],
          ['Pl. Gen.', 'trium', 'trium'],
          ['Pl. Dat.', 'tribus', 'tribus'],
          ['Pl. Akk.', 'tres', 'tria'],
          ['Pl. Abl.', 'tribus', 'tribus'],
        ],
      },
    };
  }

  // 9. Special Adjectives (alius, solus/unus/nullus/totus, plural-only, falsus)
  if (
    lower === 'solus, sola, solum' ||
    lower === 'unus, una, unum' ||
    lower === 'nullus, nulla, nullum' ||
    lower === 'totus, tota, totum'
  ) {
    const p0 = latin.split(',')[0].trim();
    const stem = p0.slice(0, -2);
    return {
      wordType: lower.startsWith('unus') ? 'Zahlwort / Pronominaladjektiv' : 'Pronominaladjektiv',
      morphClass: 'Pronominale Deklination (Gen. Sg. auf -ius, Dat. Sg. auf -i)',
      genus: 'Alle 3 Geschlechter (m. / f. / n.)',
      stem,
      explanation: `„${latin}“ gehört zu den Pronominaladjektiven (Merkwort „unus nauta“): Im Genitiv Singular endet es auf „-ius“ (${stem}ius) und im Dativ Singular auf „-i“ (${stem}i) in allen drei Geschlechtern.`,
      table: {
        caption: `Deklination von ${latin}`,
        headers: ['Kasus', 'Maskulin (m.)', 'Feminin (f.)', 'Neutrum (n.)'],
        rows: buildPronominalAdjRows(p0, stem),
      },
    };
  }

  if (lower === 'alius, alia, aliud' || lower === 'alius - alius') {
    return {
      wordType: lower.includes('-') ? 'Wortpaar (Pronominaladjektiv)' : 'Pronominaladjektiv',
      morphClass: 'Pronominale Deklination (Gen. Sg. auf -ius, Dat. Sg. auf -i)',
      genus: 'Alle 3 Geschlechter (m. / f. / n.)',
      stem: 'ali-',
      explanation:
        '„alius, alia, aliud“ folgt grundsätzlich der a-/o-Deklination, hat aber im Genitiv Singular (-ius / alterius) und Dativ Singular (alii) besondere Pronominalendungen und im Neutrum Nom./Akk. Sg. „aliud“.',
      table: {
        caption: 'Deklination von alius, alia, aliud',
        headers: ['Kasus', 'Maskulin (m.)', 'Feminin (f.)', 'Neutrum (n.)'],
        rows: [
          ['Sg. Nom.', 'alius', 'alia', 'aliud'],
          ['Sg. Gen.', 'alterius (alius)', 'alterius (alius)', 'alterius (alius)'],
          ['Sg. Dat.', 'alii', 'alii', 'alii'],
          ['Sg. Akk.', 'alium', 'aliam', 'aliud'],
          ['Sg. Abl.', 'alio', 'aliā', 'alio'],
          ['Pl. Nom.', 'alii', 'aliae', 'alia'],
          ['Pl. Gen.', 'aliorum', 'aliarum', 'aliorum'],
          ['Pl. Dat.', 'aliis', 'aliis', 'aliis'],
          ['Pl. Akk.', 'alios', 'alias', 'alia'],
          ['Pl. Abl.', 'aliis', 'aliis', 'aliis'],
        ],
      },
    };
  }

  if (
    lower === 'multi, multae, multa' ||
    lower === 'nonnulli, nonnullae, nonnulla' ||
    lower === 'ceteri, ceterae, cetera'
  ) {
    const stem = lower.startsWith('multi') ? 'mult' : lower.startsWith('ceteri') ? 'ceter' : 'nonnull';
    return {
      wordType: lower.startsWith('nonnulli') ? 'Indefinitpronomen / Adjektiv (Plural)' : 'Adjektiv (Plural)',
      morphClass: 'a- & o-Deklination (Plural: m. / f. / n.)',
      genus: 'Alle 3 Geschlechter im Plural (m. / f. / n.)',
      stem,
      explanation: `Dieses Wort kommt in dieser Form im Plural vor und passt sich nach KNG in Kasus, Numerus und Genus (a-/o-Deklination) dem Bezugswort an.`,
      table: {
        caption: `Plural-Deklination von ${stem}i, ${stem}ae, ${stem}a`,
        headers: ['Kasus', 'Maskulin (m.)', 'Feminin (f.)', 'Neutrum (n.)'],
        rows: buildThreeEndingAdjRows(`${stem}us`, stem, true),
      },
    };
  }

  if (lower === 'falsus') {
    return {
      wordType: 'Adjektiv (Eigenschaftswort)',
      morphClass: 'a- & o-Deklination (3-endig: falsus, falsa, falsum)',
      genus: 'Alle 3 Geschlechter (m. / f. / n.)',
      stem: 'fals',
      explanation:
        '„falsus, falsa, falsum“ ist ein regelmäßiges dreiendiges Adjektiv der a- und o-Deklination und richtet sich nach KNG (Kasus, Numerus, Genus) nach seinem Bezugswort.',
      table: {
        caption: 'Deklination von falsus, falsa, falsum',
        headers: ['Kasus', 'Maskulin (m.)', 'Feminin (f.)', 'Neutrum (n.)'],
        rows: buildThreeEndingAdjRows('falsus', 'fals', false),
      },
    };
  }

  // 10. Regular Verbs: "<inf>, <1. P. Sg.>"
  if (latin.includes(',')) {
    const parts = latin.split(',').map((s) => s.trim());
    const p0 = parts[0] ?? '';
    const p1 = parts[1] ?? '';
    const p2 = parts[2] ?? '';

    // 3-ending Adjectives & Possessive Pronouns (e.g. bonus, bona, bonum | pulcher, pulchra, pulchrum | noster, nostra, nostrum)
    if (
      parts.length === 3 &&
      (p2.endsWith('um') || p2 === 'a, um')
    ) {
      const fem = p1.toLowerCase();
      const stem = fem.endsWith('a') ? fem.slice(0, -1) : p0.replace(/(us|er)$/, '');
      const isPossessive = ['meus', 'tuus', 'suus', 'noster', 'vester'].includes(p0.toLowerCase());
      const vocMasc = p0.toLowerCase() === 'meus' ? 'mi!' : undefined;

      return {
        wordType: isPossessive
          ? 'Possessivpronomen (besitzanzeigendes Fürwort)'
          : 'Adjektiv (Eigenschaftswort)',
        morphClass: p0.endsWith('er')
          ? 'a- & o-Deklination (3-endig auf -er, -ra, -rum)'
          : 'a- & o-Deklination (3-endig auf -us, -a, -um)',
        genus: 'Alle 3 Geschlechter (m. / f. / n.)',
        stem,
        explanation:
          p0.endsWith('er')
            ? `Dieses Wort wird in allen 3 Geschlechtern nach der a-/o-Deklination gebeugt. Beachte den echten Wortstamm „${stem}-“ aus der femininen Form „${p1}“ (das -e- aus „${p0}“ fällt weg!).`
            : isPossessive && p0.toLowerCase() === 'meus'
              ? `„meus, mea, meum“ passt sich wie ein Adjektiv der a-/o-Deklination an sein Bezugswort an. Besonderheit: Im Vokativ Singular maskulin lautet es „mi!“ (z. B. mi fili!).`
              : `Dieses Wort passt sich in Kasus, Numerus und Genus (KNG) dem Nomen an: maskulin & neutrum nach der o-Deklination, feminin nach der a-Deklination.`,
        table: {
          caption: `Vollständige Deklination von ${p0}, ${p1}, ${p2}`,
          headers: ['Kasus', 'Maskulin (m.)', 'Feminin (f.)', 'Neutrum (n.)'],
          rows: buildThreeEndingAdjRows(p0, stem, false, vocMasc),
        },
      };
    }

    // Verbs: Infinitive ends in -are, -ere, -ēre, -ire (and NOT a noun like liber/carcer)
    if (
      parts.length === 2 &&
      (p0.endsWith('are') || p0.endsWith('ere') || p0.endsWith('ēre') || p0.endsWith('ire'))
    ) {
      let conjType: 'a' | 'e' | 'kons' | 'i' | 'misch' = 'kons';
      let conjLabel = 'Konsonantische Konjugation (-ere, -o)';
      let verbStem = p0.slice(0, -3);

      if (p0.endsWith('are')) {
        conjType = 'a';
        conjLabel = 'a-Konjugation (-are, -o)';
        verbStem = p0.slice(0, -3);
      } else if (p0.endsWith('ire')) {
        conjType = 'i';
        conjLabel = 'i-Konjugation (-ire, -io)';
        verbStem = p0.slice(0, -3);
      } else if (p0.endsWith('ēre') || p1.endsWith('eo')) {
        conjType = 'e';
        conjLabel = 'e-Konjugation (-ēre, -eo)';
        verbStem = p0.slice(0, -3);
      } else if (p1.endsWith('io')) {
        conjType = 'misch';
        conjLabel = 'Misch-Konjugation (-ere, -io)';
        verbStem = p0.slice(0, -3);
      } else {
        conjType = 'kons';
        conjLabel = 'Konsonantische Konjugation (-ere, -o)';
        verbStem = p0.slice(0, -3);
      }

      const displayStem = conjType === 'a' ? `${verbStem}a-` : conjType === 'e' ? `${verbStem}e-` : conjType === 'i' ? `${verbStem}i-` : `${verbStem}-`;

      return {
        wordType: 'Verb (Zeitwort)',
        morphClass: conjLabel,
        stem: displayStem,
        explanation:
          conjType === 'misch'
            ? `Ein Misch-Verb vereint zwei Konjugationen: Infinitiv und Imperativ folgen der konsonantischen Konjugation (${p0}, ${verbStem}e!, ${verbStem}ite!), alle Präsensformen der i-Konjugation (${verbStem}io … ${verbStem}iunt).`
            : `Dieses Verb wird nach der ${conjLabel} konjugiert. Der Wortstamm lautet „${displayStem}“, daran werden die Personalendungen (-o, -s, -t, -mus, -tis, -nt) gehängt.`,
        table: {
          caption: `Konjugationstabelle: ${p0}, ${p1}`,
          headers: ['Person / Form', 'Latein', 'Deutsch'],
          rows: buildVerbRows(conjType, verbStem, p0, german),
        },
      };
    }

    // Special o-declension noun with irregular plural forms: deus, dei
    if (lower === 'deus, dei') {
      return {
        wordType: 'Substantiv (Nomen) – Maskulin',
        morphClass: 'o-Deklination (m.) mit Kurzformen im Plural',
        genus: 'Maskulin (m.)',
        stem: 'de-',
        explanation:
          'Maskulines Substantiv der o-Deklination („Gott“). Im Plural werden meistens die einsilbigen Kurzformen „di“ (Nominativ) und „dis“ (Dativ/Ablativ) statt dei/deis verwendet.',
        table: {
          caption: 'Deklination von deus, dei m. (Gott)',
          headers: ['Kasus', 'Singular', 'Plural'],
          rows: [
            ['Nominativ', 'deus', 'di (dei / dii)'],
            ['Genitiv', 'dei', 'deorum / deum'],
            ['Dativ', 'deo', 'dis (deis / diis)'],
            ['Akkusativ', 'deum', 'deos'],
            ['Ablativ', 'deō', 'dis (deis / diis)'],
          ],
        },
      };
    }

    // Special a-declension noun: dea, deae (deabus in Dat./Abl. Pl.)
    if (lower === 'dea, deae') {
      return {
        wordType: 'Substantiv (Nomen) – Feminin',
        morphClass: 'a-Deklination (f.)',
        genus: 'Feminin (f.)',
        stem: 'de-',
        explanation:
          'Feminines Substantiv der a-Deklination („Göttin“). Im Dativ und Ablativ Plural steht oft die Sonderform „deabus“, um sie von „deis/dis“ (den männlichen Göttern) zu unterscheiden.',
        table: {
          caption: 'Deklination von dea, deae f. (Göttin)',
          headers: ['Kasus', 'Singular', 'Plural'],
          rows: [
            ['Nominativ', 'dea', 'deae'],
            ['Genitiv', 'deae', 'dearum'],
            ['Dativ', 'deae', 'deabus (deis)'],
            ['Akkusativ', 'deam', 'deas'],
            ['Ablativ', 'deā', 'deabus (deis)'],
          ],
        },
      };
    }

    // 5th declension: dies, diei
    if (lower === 'dies, diei') {
      return {
        wordType: 'Substantiv (Nomen)',
        morphClass: '5. Deklination / e-Deklination (meist maskulin)',
        genus: 'Maskulin (m.; im Sg. bei „Frist/Termin“ auch f.)',
        stem: 'di-',
        explanation:
          '„dies, diei“ gehört zur 5. Deklination (e-Deklination, erkennbar an Gen. Sg. -ei). Es ist fast immer maskulin (z. B. der Tag).',
        table: {
          caption: 'Deklination von dies, diei m. (e-Deklination)',
          headers: ['Kasus', 'Singular', 'Plural'],
          rows: [
            ['Nominativ (Wer? Was?)', 'dies', 'dies'],
            ['Genitiv (Wessen?)', 'diei', 'dierum'],
            ['Dativ (Wem?)', 'diei', 'diebus'],
            ['Akkusativ (Wen? Was?)', 'diem', 'dies'],
            ['Vokativ (Anrede)', 'dies!', 'dies!'],
            ['Ablativ (Wann? Wo?)', 'die', 'diebus'],
          ],
        },
      };
    }

    // Nouns (1st, 2nd, 3rd declension)
    const rawNom = p0.replace(/\s*\([^)]*\)/g, '').trim();
    const gen = p1.trim();

    // Plural-only 1st declension (thermae, thermarum)
    if (gen.endsWith('arum')) {
      const stem = gen.slice(0, -4);
      return {
        wordType: 'Substantiv (Pluralwort / Pluraliatantum)',
        morphClass: 'a-Deklination (feminin, nur Plural)',
        genus: 'Feminin (f., nur Plural)',
        stem,
        explanation: `Dieses Substantiv wird nur im Plural verwendet. Streicht man vom Genitiv Plural „${gen}“ die Endung „-arum“ weg, erhält man den Wortstamm „${stem}-“.`,
        table: {
          caption: `Plural-Deklination von ${rawNom}, ${gen}`,
          headers: ['Kasus', 'Plural (nur Mehrzahl)'],
          rows: buildFirstDeclRows(stem, true),
        },
      };
    }

    // Plural-only 2nd declension (neuter: arma/castra vs masculine: liberi/Galli)
    if (gen.endsWith('orum')) {
      const stem = gen.slice(0, -4);
      const isNeuterPlural = rawNom.endsWith('a');
      if (isNeuterPlural) {
        return {
          wordType: 'Substantiv (Pluralwort / Pluraliatantum)',
          morphClass: 'o-Deklination (neutrum, nur Plural)',
          genus: 'Neutrum (n., nur Plural)',
          stem,
          explanation: `Dieses Neutrum-Substantiv wird nur im Plural verwendet (Neutrum-Regel: Nom. & Akk. Plural auf -a!). Streicht man vom Genitiv Plural „${gen}“ die Endung „-orum“ weg, erhält man den Wortstamm „${stem}-“.`,
          table: {
            caption: `Plural-Deklination von ${rawNom}, ${gen} n.`,
            headers: ['Kasus', 'Plural (nur Mehrzahl)'],
            rows: [
              ['Nominativ (Wer? Was?)', `${stem}a`],
              ['Genitiv (Wessen?)', `${stem}orum`],
              ['Dativ (Wem?)', `${stem}is`],
              ['Akkusativ (Wen? Was?)', `${stem}a`],
              ['Vokativ (Anrede)', `${stem}a!`],
              ['Ablativ (Womit? Wo?)', `${stem}is`],
            ],
          },
        };
      }
      const isProperPeople = rawNom === 'Galli';
      return {
        wordType: isProperPeople
          ? 'Eigenname / Völkername (Substantiv im Plural)'
          : 'Substantiv (Pluralwort / Pluraliatantum)',
        morphClass: 'o-Deklination (maskulin, nur Plural)',
        genus: 'Maskulin (m., nur Plural)',
        stem,
        explanation: `Dieses Substantiv wird nur im Plural verwendet. Streicht man vom Genitiv Plural „${gen}“ die Endung „-orum“ weg, erhält man den Wortstamm „${stem}-“.`,
        table: {
          caption: `Plural-Deklination von ${rawNom}, ${gen} m.`,
          headers: ['Kasus', 'Plural (nur Mehrzahl)'],
          rows: [
            ['Nominativ (Wer? Was?)', `${stem}i`],
            ['Genitiv (Wessen?)', `${stem}orum`],
            ['Dativ (Wem?)', `${stem}is`],
            ['Akkusativ (Wen? Was?)', `${stem}os`],
            ['Vokativ (Anrede)', `${stem}i!`],
            ['Ablativ (Womit? Wo?)', `${stem}is`],
          ],
        },
      };
    }

    // 1st declension (-a, -ae)
    if (gen.endsWith('ae')) {
      const stem = gen.slice(0, -2);
      const isCity = rawNom === 'Roma';
      const isProperSg = rawNom === 'Larentia' || rawNom === 'Julia' || rawNom === 'Italia';
      const isFilia = rawNom.toLowerCase() === 'filia';
      return {
        wordType: isCity
          ? 'Eigenname (Substantiv / Stadtname)'
          : isProperSg
            ? 'Eigenname (Substantiv im Singular)'
            : 'Substantiv (Nomen)',
        morphClass: isCity
          ? 'a-Deklination (feminin, Stadtname im Singular)'
          : isProperSg
            ? 'a-Deklination (feminin, Eigenname im Singular)'
            : 'a-Deklination (feminin)',
        genus: 'Feminin (f.)',
        stem,
        explanation: isCity
          ? `„Roma, Romae“ ist ein weiblicher Stadtname der a-Deklination (Stamm „Rom-“). Städtenamen stehen im Lateinischen im Singular; die Ortsangabe „in Rom“ heißt „Romae“ (Lokativ).`
          : `Substantiv der a-Deklination (feminin). Streicht man beim Genitiv Singular „${gen}“ die Endung „-ae“ weg, erhält man den Wortstamm „${stem}-“.`,
        table: {
          caption: isCity
            ? `Deklination von Roma, Romae f.`
            : `Deklination von ${rawNom}, ${gen} f.`,
          headers: isCity || isProperSg ? ['Kasus', 'Singular'] : ['Kasus', 'Singular', 'Plural'],
          rows: buildFirstDeclRows(stem, false, isCity || isProperSg),
          footnote: isFilia
            ? 'Besonderheit: Im Dativ/Ablativ Plural steht oft „filiabus“ zur Unterscheidung von „filiis“ (den Söhnen).'
            : isCity
              ? 'Hinweis: Bei Städtenamen steht auf die Frage „Wo?“ („in Rom“) der Lokativ „Romae“ ohne Präposition.'
              : undefined,
        },
      };
    }

    // 3rd declension (-is) — handle neutrum, feminin (konsonantisch / gemischt -ium), and maskulin
    if (gen.endsWith('is')) {
      const stem = gen.slice(0, -2);
      const nomLow = rawNom.toLowerCase();

      if (nomLow === 'flumen' || nomLow === 'nomen' || nomLow === 'tempus') {
        return {
          wordType: 'Substantiv (Nomen)',
          morphClass: '3. Deklination (konsonantisch, neutrum)',
          genus: 'Neutrum (n.)',
          stem,
          explanation: `Substantiv der 3. Deklination (neutrum, Stamm „${stem}-“ aus dem Genitiv „${gen}“). Neutrum-Regel: Nominativ & Akkusativ sind immer gleich (${rawNom} im Sg., ${stem}a im Pl.)!`,
          table: {
            caption: `Deklination von ${rawNom}, ${gen} n.`,
            headers: ['Kasus', 'Singular', 'Plural'],
            rows: buildThirdDeclNeutRows(rawNom, stem),
          },
        };
      }

      if (nomLow === 'nox' || nomLow === 'vox' || nomLow === 'iuno' || nomLow === 'potio') {
        const isIuno = nomLow === 'iuno';
        const isNox = nomLow === 'nox';
        return {
          wordType: isIuno ? 'Eigenname / Göttin (Substantiv)' : 'Substantiv (Nomen)',
          morphClass: isNox
            ? '3. Deklination (gemischt, feminin · Gen. Pl. -ium)'
            : '3. Deklination (konsonantisch, feminin)',
          genus: 'Feminin (f.)',
          stem,
          explanation: isNox
            ? `Substantiv der 3. Deklination (feminin, Stamm „noct-“ aus „noctis“). Besonderheit der gemischten Deklination: Der Genitiv Plural lautet „noctium“ (auf -ium)!`
            : `Substantiv der 3. Deklination (feminin, erkennbar an der Genitivendung „-is“). Streicht man „-is“ weg, erhält man den echten Wortstamm „${stem}-“.`,
          table: {
            caption: `Deklination von ${rawNom}, ${gen} f.`,
            headers: isIuno ? ['Kasus', 'Singular'] : ['Kasus', 'Singular', 'Plural'],
            rows: buildThirdDeclFemRows(rawNom, stem, isIuno, isNox ? 'ium' : 'um'),
          },
        };
      }

      const isProper = rawNom === 'Caesar' || rawNom === 'Cicero';
      return {
        wordType: isProper ? 'Eigenname / Titel (Substantiv)' : 'Substantiv (Nomen)',
        morphClass: '3. Deklination (konsonantisch, maskulin)',
        genus: 'Maskulin (m.)',
        stem,
        explanation: `Dieses Substantiv gehört zur 3. Deklination (erkennbar an der Genitiv-Singular-Endung „-is“). Streicht man „-is“ weg, bleibt der echte Wortstamm „${stem}-“.`,
        table: {
          caption: `Deklination von ${rawNom}, ${gen} m.`,
          headers: isProper ? ['Kasus', 'Singular'] : ['Kasus', 'Singular', 'Plural'],
          rows: buildThirdDeclMascRows(rawNom, stem, isProper),
        },
      };
    }

    // 2nd declension neuter (-um, -i)
    if (rawNom.endsWith('um') && gen.endsWith('i')) {
      const stem = gen.slice(0, -1);
      const isSingularProper = rawNom === 'Latium';
      const rows = buildSecondDeclNeutRows(rawNom, stem);
      return {
        wordType: isSingularProper ? 'Eigenname / Landschaft (Substantiv)' : 'Substantiv (Nomen)',
        morphClass: isSingularProper
          ? 'o-Deklination (neutrum, nur Singular)'
          : 'o-Deklination (neutrum)',
        genus: 'Neutrum (n.)',
        stem,
        explanation: `Substantiv der o-Deklination (neutrum). Aus dem Genitiv „${gen}“ (ohne -i) erhältst du den Stamm „${stem}-“. Goldene Neutrum-Regel: Nom. & Akk. sind immer gleich (-um im Sg.${isSingularProper ? '' : ', -a im Pl.'})!`,
        table: {
          caption: `Deklination von ${rawNom}, ${gen} n.`,
          headers: isSingularProper ? ['Kasus', 'Singular'] : ['Kasus', 'Singular', 'Plural'],
          rows: isSingularProper ? rows.map((r) => [r[0], r[1]]) : rows,
        },
      };
    }

    // 2nd declension masculine (-us / -er / -ir, -i)
    if (gen.endsWith('i')) {
      const stem = gen.slice(0, -1);
      const dropsE = rawNom.endsWith('er') && !stem.endsWith('er');
      const isProperMasc = ['Romulus', 'Remus', 'Marcus', 'Tullius', 'Brutus', 'Alexander'].includes(rawNom);
      const rows = buildSecondDeclMascRows(rawNom, stem);
      return {
        wordType: isProperMasc ? 'Eigenname (Substantiv im Singular)' : 'Substantiv (Nomen)',
        morphClass: isProperMasc
          ? 'o-Deklination (maskulin, Eigenname im Singular)'
          : 'o-Deklination (maskulin)',
        genus: 'Maskulin (m.)',
        stem,
        explanation: dropsE
          ? `Substantiv der o-Deklination (maskulin) auf -er. Erst der Genitiv „${gen}“ verrät den echten Wortstamm „${stem}-“ (das -e- fällt ab dem Genitiv weg!).`
          : rawNom.endsWith('ius')
            ? `Substantiv der o-Deklination (maskulin) auf -ius (Stamm „${stem}-“). Vokativ-Ausnahme: Namen auf -ius enden im Vokativ auf „-i!“ (${rawNom.slice(0, -3)}i!).`
            : `Substantiv der o-Deklination (maskulin). Streicht man beim Genitiv „${gen}“ das „-i“ weg, erhält man den echten Wortstamm „${stem}-“.`,
        table: {
          caption: `Deklination von ${rawNom}, ${gen} m.`,
          headers: isProperMasc ? ['Kasus', 'Singular'] : ['Kasus', 'Singular', 'Plural'],
          rows: isProperMasc ? rows.map((r) => [r[0], r[1]]) : rows,
        },
      };
    }
  }

  // 11. Single-word nouns without comma in vocab list
  if (lower === 'amphitheatrum') {
    const stem = 'amphitheatr';
    return {
      wordType: 'Substantiv (Nomen)',
      morphClass: 'o-Deklination (neutrum)',
      genus: 'Neutrum (n.)',
      stem,
      explanation:
        '„amphitheatrum“ (Gen. Sg. amphitheatri) gehört wie „theatrum“ zur o-Deklination (neutrum). Nominativ und Akkusativ sind im Singular (-um) und Plural (-a) jeweils identisch.',
      table: {
        caption: 'Deklination von amphitheatrum, amphitheatri n.',
        headers: ['Kasus', 'Singular', 'Plural'],
        rows: buildSecondDeclNeutRows('amphitheatrum', stem),
      },
    };
  }

  if (lower === 'romani' || lower === 'graeci') {
    const stem = lower === 'romani' ? 'Roman' : 'Graec';
    return {
      wordType: 'Eigenname / Völkername (Substantiv im Plural)',
      morphClass: 'o-Deklination (maskulin, Plural)',
      genus: 'Maskulin Plural (m. Pl.)',
      stem,
      explanation: `„${latin}“ steht im Nominativ Plural der o-Deklination und bezeichnet das Volk als Gesamtheit.`,
      table: {
        caption: `Plural-Deklination von ${latin}`,
        headers: ['Kasus', 'Plural'],
        rows: [
          ['Nominativ (Wer?)', `${stem}i`],
          ['Genitiv (Wessen?)', `${stem}orum`],
          ['Dativ (Wem?)', `${stem}is`],
          ['Akkusativ (Wen?)', `${stem}os`],
          ['Vokativ (Anrede)', `${stem}i!`],
          ['Ablativ (Womit? / mit wem?)', `${stem}is`],
        ],
      },
    };
  }

  if (lower === 'obelix') {
    return {
      wordType: 'Eigenname (gallischer Personenname)',
      morphClass: 'Unveränderlich in unseren Übungstexten (Nom. Sg. m.)',
      genus: 'Maskulin (m.)',
      stem: 'Obelix',
      explanation:
        '„Obelix“ ist ein moderner gallischer Eigenname aus den Übungsbeispielen zur Kasuslehre (Einheit 09: „Obelix cum amico suo pugnat.“) und wird in den Sätzen als Nominativ Subjekt genutzt.',
      table: {
        caption: 'Verwendung im Satz',
        headers: ['Form', 'Satzrolle', 'Beispiel'],
        rows: [['Obelix', 'Subjekt (Wer?)', 'Obelix cum amico suo pugnat.']],
      },
    };
  }

  if (lower.startsWith('di (dei') || lower.startsWith('dis (deis')) {
    return {
      wordType: `Substantiv (Pluralform von deus, dei m.)`,
      morphClass: 'o-Deklination (maskulin, unregelmäßiger Plural)',
      genus: 'Maskulin Plural (m. Pl.)',
      stem: 'd- / de-',
      explanation:
        'Unregelmäßige Pluralformen des Substantivs „deus, dei m.“ (Gott). Im Nominativ Plural steht meist „di“ (statt dei/dii), im Dativ und Ablativ Plural meist „dis“ (statt deis/diis).',
      table: {
        caption: 'Plural-Deklination von deus (die Götter)',
        headers: ['Kasus', 'Plural (Standard)', 'Nebenform'],
        rows: [
          ['Nom. Pl. (die Götter)', 'di', 'dei / dii'],
          ['Gen. Pl. (der Götter)', 'deorum', 'deum'],
          ['Dat. Pl. (den Göttern)', 'dis', 'deis / diis'],
          ['Akk. Pl. (die Götter)', 'deos', '—'],
          ['Abl. Pl. (mit/von den Göttern)', 'dis', 'deis / diis'],
        ],
      },
    };
  }

  // Fallback
  return {
    wordType: 'Lateinisches Wort',
    morphClass: 'Grundform',
    stem: latin,
    explanation: `Bedeutung: ${german}.`,
    table: {
      caption: 'Eintrag',
      headers: ['Latein', 'Deutsch'],
      rows: [[latin, german]],
    },
  };
}
