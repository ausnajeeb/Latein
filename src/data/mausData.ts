import { analyzeLatinVocab } from './vocabAnalyzer';
import {
  evaluateGermanMeaningInput,
  GermanMeaningEvaluation,
  stripMeaningNumbers,
} from './vocabMeanings';
import { VOCABULARY_LIST } from './vocabularyData';
import { VocabEntry } from '../types/grammar';

export type MausWordKind = 'verb' | 'noun' | 'adjective' | 'preposition';

export function createFreshMausSeed(prevSeed?: number): number {
  let next = 0;
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    next = (buf[0] & 0x7fffffff) || 1;
  } else {
    next = ((Math.floor(Math.random() * 0x7fffffff) ^ Date.now()) & 0x7fffffff) || 1;
  }
  if (prevSeed !== undefined && next === prevSeed) {
    next = ((next + 0x9e3779b9) & 0x7fffffff) || 2;
  }
  return next;
}

export function createMulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle<T>(items: readonly T[], seed: number): T[] {
  const arr = [...items];
  const rand = createMulberry32(seed);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export interface MausVerbItem {
  id: string;
  lesson: number;
  kind: 'verb';
  infinitive: string;
  firstPersonSg: string;
  german: string;
  conjugation:
    | 'a-Konjugation'
    | 'e-Konjugation'
    | 'Konsonantische Konjugation'
    | 'i-Konjugation'
    | 'Mischkonjugation'
    | 'Unregelmäßig';
  stem: string;
}

export interface MausNounItem {
  id: string;
  lesson: number;
  kind: 'noun';
  nominative: string;
  genitive: string;
  german: string;
  declension:
    | 'a-Deklination'
    | 'o-Deklination (m.)'
    | 'o-Deklination (n.)'
    | '3. Deklination';
  genus: 'm.' | 'f.' | 'n.';
  stem: string;
  numberRestriction: 'both' | 'singular-only' | 'plural-only';
  isNoxMixed?: boolean;
}

export interface MausAdjItem {
  id: string;
  lesson: number;
  kind: 'adjective';
  masc: string;
  fem: string;
  neut: string;
  german: string;
  note?: string;
}

export interface MausPrepItem {
  id: string;
  lesson: number;
  kind: 'preposition';
  prep: string;
  requiredCase: 'Akkusativ (+4)' | 'Ablativ (+6)' | 'Akkusativ oder Ablativ';
  german: string;
  hint: string;
}

export type MausWordItem = MausVerbItem | MausNounItem | MausAdjItem | MausPrepItem;

export type CaseId =
  | 'nom-sg'
  | 'gen-sg'
  | 'dat-sg'
  | 'akk-sg'
  | 'abl-sg'
  | 'nom-pl'
  | 'gen-pl'
  | 'dat-pl'
  | 'akk-pl'
  | 'abl-pl';

export const CASE_GRID_OPTIONS: { id: CaseId; label: string; short: string }[] = [
  { id: 'nom-sg', label: 'Nominativ Singular', short: 'Nom. Sg.' },
  { id: 'gen-sg', label: 'Genitiv Singular', short: 'Gen. Sg.' },
  { id: 'dat-sg', label: 'Dativ Singular', short: 'Dat. Sg.' },
  { id: 'akk-sg', label: 'Akkusativ Singular', short: 'Akk. Sg.' },
  { id: 'abl-sg', label: 'Ablativ Singular', short: 'Abl. Sg.' },
  { id: 'nom-pl', label: 'Nominativ Plural', short: 'Nom. Pl.' },
  { id: 'gen-pl', label: 'Genitiv Plural', short: 'Gen. Pl.' },
  { id: 'dat-pl', label: 'Dativ Plural', short: 'Dat. Pl.' },
  { id: 'akk-pl', label: 'Akkusativ Plural', short: 'Akk. Pl.' },
  { id: 'abl-pl', label: 'Ablativ Plural', short: 'Abl. Pl.' },
];

export interface MausFormDeterminationItem {
  id: string;
  lesson: number;
  form: string;
  baseEntry: string;
  german: string;
  declensionLabel: string;
  validCases: CaseId[];
  ambiguityExplanation: string;
}

export interface MausDeclensionRow {
  caseName: string;
  question: string;
  sgExpected?: string;
  plExpected?: string;
}

export interface MausNounTableTask {
  id: string;
  lesson: number;
  kind: 'noun-table';
  noun: MausNounItem;
  rows: MausDeclensionRow[];
  ambiguityNotes: string[];
}

export type RegularConjugation =
  | 'a-Konjugation'
  | 'e-Konjugation'
  | 'Konsonantische Konjugation'
  | 'i-Konjugation'
  | 'Mischkonjugation';

export interface MausVerbConjRow {
  person: string;
  expected: string;
  germanHint: string;
  isImperative?: boolean;
}

export interface MausVerbTableTask {
  id: string;
  lesson: number;
  kind: 'verb-table';
  verb: MausVerbItem;
  isKnownInSelectedLessons: boolean;
  rows: MausVerbConjRow[];
}

export type MausTableTask = MausNounTableTask | MausVerbTableTask;

export interface MausSentenceQuestion {
  id: string;
  lesson: number;
  latin: string;
  grammarFocus: string;
  correctTranslation: string;
  acceptedTranslations: string[];
  requiredMeaningGroups: string[][];
  wordBreakdown: { latin: string; info: string }[];
}

export function normalizeLatinText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[āá]/g, 'a')
    .replace(/[ēé]/g, 'e')
    .replace(/[īí]/g, 'i')
    .replace(/[ōó]/g, 'o')
    .replace(/[ūú]/g, 'u')
    .replace(/[?!.…„“"‚‘']/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function foldGermanComparison(raw: string): string {
  return normalizeLatinText(raw)
    .replace(/ä/g, 'a')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ß/g, 'ss')
    .replace(/ae/g, 'a')
    .replace(/oe/g, 'o')
    .replace(/ue/g, 'u');
}

export function evaluateMausGermanMeaning(
  userInput: string,
  officialGerman: string
): GermanMeaningEvaluation {
  return evaluateGermanMeaningInput(userInput, officialGerman);
}

export function isGermanMeaningMatch(userInput: string, officialGerman: string): boolean {
  return evaluateGermanMeaningInput(userInput, officialGerman).isCorrect;
}

export function buildMausWordItems(selectedLessons: number[]): MausWordItem[] {
  const pool = VOCABULARY_LIST.filter((v) => selectedLessons.includes(v.lesson));
  const items: MausWordItem[] = [];
  const seenPreps = new Set<string>();

  for (const entry of pool) {
    const item = convertEntryToMausWord(entry, seenPreps);
    if (item) items.push(item);
  }
  return items;
}

function convertEntryToMausWord(
  entry: VocabEntry,
  seenPreps: Set<string>
): MausWordItem | null {
  const lat = entry.latin.trim();
  const low = lat.toLowerCase();

  // Prepositions
  if (
    low === 'in (ablativ)' ||
    low === 'in (akkusativ)' ||
    low === 'sub (ablativ)' ||
    low === 'sub (akkusativ)'
  ) {
    const prep = low.startsWith('in') ? 'in' : 'sub';
    const key = `${prep}-L${entry.lesson}`;
    if (seenPreps.has(key)) return null;
    seenPreps.add(key);
    return {
      id: `maus-prep-${entry.id}`,
      lesson: entry.lesson,
      kind: 'preposition',
      prep,
      requiredCase: 'Akkusativ oder Ablativ',
      german:
        prep === 'in'
          ? 'in, auf (Wo? +Abl.) / in, nach, gegen (Wohin? +Akk.)'
          : 'unter (Wo? +Abl.) / unter … hin (Wohin? +Akk.)',
      hint: 'Wechselpräposition: Wo? → Ablativ (+6), Wohin? → Akkusativ (+4).',
    };
  }

  if (
    low.includes('(ablativ)') ||
    ['de', 'cum', 'sine', 'pro', 'prae', 'a, ab', 'ex, e'].includes(low)
  ) {
    const prep = lat.replace(/\s*\([^)]*\)/, '').trim();
    return {
      id: `maus-prep-${entry.id}`,
      lesson: entry.lesson,
      kind: 'preposition',
      prep,
      requiredCase: 'Ablativ (+6)',
      german: entry.german,
      hint: 'Gehört zu den 7 festen Ablativ-Präpositionen (a/ab, e/ex, de, cum, sine, pro, prae).',
    };
  }

  if (
    low.includes('(akkusativ)') ||
    ['per', 'ante', 'post', 'ad', 'trans', 'apud', 'inter'].includes(low)
  ) {
    const prep = lat.replace(/\s*\([^)]*\)/, '').trim();
    return {
      id: `maus-prep-${entry.id}`,
      lesson: entry.lesson,
      kind: 'preposition',
      prep,
      requiredCase: 'Akkusativ (+4)',
      german: entry.german,
      hint: 'Steht immer mit dem Akkusativ (+4).',
    };
  }

  // Adjectives (Singular 3-ending)
  if (low === 'falsus') {
    return {
      id: `maus-adj-${entry.id}`,
      lesson: entry.lesson,
      kind: 'adjective',
      masc: 'falsus',
      fem: 'falsa',
      neut: 'falsum',
      german: entry.german,
    };
  }

  if (lat.includes(',')) {
    const parts = lat.split(',').map((s) => s.trim());
    if (
      parts.length === 3 &&
      (parts[2].endsWith('um') || parts[2].endsWith('ud')) &&
      !parts[0].endsWith('i') // exclude plural-only multi/nonnulli/ceteri/duo
    ) {
      return {
        id: `maus-adj-${entry.id}`,
        lesson: entry.lesson,
        kind: 'adjective',
        masc: parts[0],
        fem: parts[1],
        neut: parts[2],
        german: entry.german,
        note:
          parts[2] === 'aliud'
            ? 'Pronominaladjektiv (Gen. Sg. alterius/alius, Dat. Sg. alii).'
            : ['solus', 'unus', 'nullus'].includes(parts[0].toLowerCase())
              ? 'Pronominaladjektiv (Gen. Sg. -ius, Dat. Sg. -i).'
              : parts[0].endsWith('er')
                ? `Stamm „${parts[1].slice(0, -1)}-“ (das -e- fällt im Femininum & Neutrum weg).`
                : undefined,
      };
    }

    // Verbs
    const p0 = parts[0];
    const p1 = parts[1];
    if (
      parts.length === 2 &&
      (p0.endsWith('are') ||
        p0.endsWith('ere') ||
        p0.endsWith('ēre') ||
        p0.endsWith('ire') ||
        p0 === 'posse' ||
        p0 === 'bellum gerere')
    ) {
      if (p0 === 'posse') {
        return {
          id: `maus-verb-${entry.id}`,
          lesson: entry.lesson,
          kind: 'verb',
          infinitive: 'posse',
          firstPersonSg: 'possum',
          german: entry.german,
          conjugation: 'Unregelmäßig',
          stem: 'pot- / pos-',
        };
      }
      if (p0 === 'bellum gerere') {
        return {
          id: `maus-verb-${entry.id}`,
          lesson: entry.lesson,
          kind: 'verb',
          infinitive: 'bellum gerere',
          firstPersonSg: 'bellum gero',
          german: entry.german,
          conjugation: 'Konsonantische Konjugation',
          stem: 'ger-',
        };
      }
      const analysis = analyzeLatinVocab(entry);
      let conjugation: MausVerbItem['conjugation'] = 'Konsonantische Konjugation';
      if (analysis.morphClass.startsWith('a-Konj')) conjugation = 'a-Konjugation';
      else if (analysis.morphClass.startsWith('e-Konj')) conjugation = 'e-Konjugation';
      else if (analysis.morphClass.startsWith('i-Konj')) conjugation = 'i-Konjugation';
      else if (analysis.morphClass.startsWith('Misch')) conjugation = 'Mischkonjugation';

      return {
        id: `maus-verb-${entry.id}`,
        lesson: entry.lesson,
        kind: 'verb',
        infinitive: p0,
        firstPersonSg: p1,
        german: entry.german,
        conjugation,
        stem: analysis.stem,
      };
    }

    // Nouns (2-part: Nom, Gen)
    if (parts.length === 2 && !p0.startsWith('-')) {
      const nom = p0.replace(/\s*\([^)]*\)/g, '').trim();
      const gen = p1.trim();
      if (gen.endsWith('arum')) {
        return {
          id: `maus-noun-${entry.id}`,
          lesson: entry.lesson,
          kind: 'noun',
          nominative: nom,
          genitive: gen,
          german: entry.german,
          declension: 'a-Deklination',
          genus: 'f.',
          stem: gen.slice(0, -4),
          numberRestriction: 'plural-only',
        };
      }
      if (gen.endsWith('orum')) {
        const isNeut = nom.endsWith('a');
        return {
          id: `maus-noun-${entry.id}`,
          lesson: entry.lesson,
          kind: 'noun',
          nominative: nom,
          genitive: gen,
          german: entry.german,
          declension: isNeut ? 'o-Deklination (n.)' : 'o-Deklination (m.)',
          genus: isNeut ? 'n.' : 'm.',
          stem: gen.slice(0, -4),
          numberRestriction: 'plural-only',
        };
      }
      if (gen.endsWith('ae')) {
        return {
          id: `maus-noun-${entry.id}`,
          lesson: entry.lesson,
          kind: 'noun',
          nominative: nom,
          genitive: gen,
          german: entry.german,
          declension: 'a-Deklination',
          genus: 'f.',
          stem: gen.slice(0, -2),
          numberRestriction: nom === 'Roma' ? 'singular-only' : 'both',
        };
      }
      if (gen.endsWith('is')) {
        const nomLow = nom.toLowerCase();
        const isNeut = nomLow === 'flumen' || nomLow === 'nomen';
        const isFem = nomLow === 'nox' || nomLow === 'vox' || nomLow === 'iuno';
        return {
          id: `maus-noun-${entry.id}`,
          lesson: entry.lesson,
          kind: 'noun',
          nominative: nom,
          genitive: gen,
          german: entry.german,
          declension: '3. Deklination',
          genus: isNeut ? 'n.' : isFem ? 'f.' : 'm.',
          stem: gen.slice(0, -2),
          numberRestriction:
            nom === 'Caesar' || nom === 'Iuno' ? 'singular-only' : 'both',
          isNoxMixed: nomLow === 'nox',
        };
      }
      if (gen.endsWith('i')) {
        const isNeut = nom.endsWith('um');
        return {
          id: `maus-noun-${entry.id}`,
          lesson: entry.lesson,
          kind: 'noun',
          nominative: nom,
          genitive: gen,
          german: entry.german,
          declension: isNeut ? 'o-Deklination (n.)' : 'o-Deklination (m.)',
          genus: isNeut ? 'n.' : 'm.',
          stem: gen.slice(0, -1),
          numberRestriction: 'both',
        };
      }
    }

    if (low === 'deus, dei, dea, deae') {
      return {
        id: `maus-noun-${entry.id}`,
        lesson: entry.lesson,
        kind: 'noun',
        nominative: 'deus',
        genitive: 'dei',
        german: 'Gott',
        declension: 'o-Deklination (m.)',
        genus: 'm.',
        stem: 'de',
        numberRestriction: 'both',
      };
    }
  }

  // Special single entries
  if (low === 'esse') {
    return {
      id: `maus-verb-${entry.id}`,
      lesson: entry.lesson,
      kind: 'verb',
      infinitive: 'esse',
      firstPersonSg: 'sum',
      german: entry.german,
      conjugation: 'Unregelmäßig',
      stem: 'es- / s-',
    };
  }

  if (low === 'in animo habere') {
    return {
      id: `maus-verb-${entry.id}`,
      lesson: entry.lesson,
      kind: 'verb',
      infinitive: 'in animo habere',
      firstPersonSg: 'in animo habeo',
      german: entry.german,
      conjugation: 'e-Konjugation',
      stem: 'habe-',
    };
  }

  if (low === 'amphitheatrum') {
    return {
      id: `maus-noun-${entry.id}`,
      lesson: entry.lesson,
      kind: 'noun',
      nominative: 'amphitheatrum',
      genitive: 'amphitheatri',
      german: entry.german,
      declension: 'o-Deklination (n.)',
      genus: 'n.',
      stem: 'amphitheatr',
      numberRestriction: 'both',
    };
  }

  if (low === 'romani' || low === 'graeci') {
    const stem = low === 'romani' ? 'Roman' : 'Graec';
    return {
      id: `maus-noun-${entry.id}`,
      lesson: entry.lesson,
      kind: 'noun',
      nominative: lat,
      genitive: `${stem}orum`,
      german: entry.german,
      declension: 'o-Deklination (m.)',
      genus: 'm.',
      stem,
      numberRestriction: 'plural-only',
    };
  }

  return null;
}

export function getNounCaseFormsMap(noun: MausNounItem): Record<CaseId, string | null> {
  const s = noun.stem;
  const sgOnly = noun.numberRestriction === 'singular-only';
  const plOnly = noun.numberRestriction === 'plural-only';

  const map: Record<CaseId, string | null> = {
    'nom-sg': null,
    'gen-sg': null,
    'dat-sg': null,
    'akk-sg': null,
    'abl-sg': null,
    'nom-pl': null,
    'gen-pl': null,
    'dat-pl': null,
    'akk-pl': null,
    'abl-pl': null,
  };

  if (noun.declension === 'a-Deklination') {
    if (!plOnly) {
      map['nom-sg'] = `${s}a`;
      map['gen-sg'] = `${s}ae`;
      map['dat-sg'] = `${s}ae`;
      map['akk-sg'] = `${s}am`;
      map['abl-sg'] = `${s}a`;
    }
    if (!sgOnly) {
      map['nom-pl'] = `${s}ae`;
      map['gen-pl'] = `${s}arum`;
      map['dat-pl'] = `${s}is`;
      map['akk-pl'] = `${s}as`;
      map['abl-pl'] = `${s}is`;
    }
  } else if (noun.declension === 'o-Deklination (m.)') {
    if (!plOnly) {
      map['nom-sg'] = noun.nominative;
      map['gen-sg'] = `${s}i`;
      map['dat-sg'] = `${s}o`;
      map['akk-sg'] = `${s}um`;
      map['abl-sg'] = `${s}o`;
    }
    if (!sgOnly) {
      map['nom-pl'] = `${s}i`;
      map['gen-pl'] = `${s}orum`;
      map['dat-pl'] = `${s}is`;
      map['akk-pl'] = `${s}os`;
      map['abl-pl'] = `${s}is`;
    }
  } else if (noun.declension === 'o-Deklination (n.)') {
    if (!plOnly) {
      map['nom-sg'] = noun.nominative;
      map['gen-sg'] = `${s}i`;
      map['dat-sg'] = `${s}o`;
      map['akk-sg'] = noun.nominative;
      map['abl-sg'] = `${s}o`;
    }
    if (!sgOnly) {
      map['nom-pl'] = `${s}a`;
      map['gen-pl'] = `${s}orum`;
      map['dat-pl'] = `${s}is`;
      map['akk-pl'] = `${s}a`;
      map['abl-pl'] = `${s}is`;
    }
  } else {
    // 3. Deklination
    if (!plOnly) {
      map['nom-sg'] = noun.nominative;
      map['gen-sg'] = `${s}is`;
      map['dat-sg'] = `${s}i`;
      map['akk-sg'] = noun.genus === 'n.' ? noun.nominative : `${s}em`;
      map['abl-sg'] = `${s}e`;
    }
    if (!sgOnly) {
      map['nom-pl'] = noun.genus === 'n.' ? `${s}a` : `${s}es`;
      map['gen-pl'] = noun.isNoxMixed ? `${s}ium` : `${s}um`;
      map['dat-pl'] = `${s}ibus`;
      map['akk-pl'] = noun.genus === 'n.' ? `${s}a` : `${s}es`;
      map['abl-pl'] = `${s}ibus`;
    }
  }

  return map;
}

export function buildAmbiguityNotes(noun: MausNounItem): string[] {
  const forms = getNounCaseFormsMap(noun);
  const grouped = new Map<string, CaseId[]>();
  for (const opt of CASE_GRID_OPTIONS) {
    const val = forms[opt.id];
    if (!val) continue;
    const key = normalizeLatinText(val);
    const list = grouped.get(key) ?? [];
    list.push(opt.id);
    grouped.set(key, list);
  }

  const labelById = Object.fromEntries(CASE_GRID_OPTIONS.map((o) => [o.id, o.short]));
  const notes: string[] = [];
  for (const [, caseIds] of grouped.entries()) {
    if (caseIds.length >= 2) {
      const exampleForm = forms[caseIds[0]]!;
      const displayForm =
        noun.declension === 'a-Deklination' &&
        caseIds.includes('abl-sg') &&
        caseIds.includes('nom-sg')
          ? `${exampleForm} (Ablativ mit langem -ā)`
          : exampleForm;
      notes.push(
        `„${displayForm}“ hat ${caseIds.length} Möglichkeiten: ${caseIds
          .map((c) => labelById[c])
          .join(' / ')}`
      );
    }
  }
  return notes;
}

export function buildFormDeterminationItems(
  selectedLessons: number[],
  seed: number
): MausFormDeterminationItem[] {
  const words = buildMausWordItems(selectedLessons).filter(
    (w): w is MausNounItem => w.kind === 'noun'
  );
  if (words.length === 0) return [];

  const allCandidates: MausFormDeterminationItem[] = [];

  for (const noun of words) {
    const map = getNounCaseFormsMap(noun);
    const byForm = new Map<string, CaseId[]>();

    for (const opt of CASE_GRID_OPTIONS) {
      const f = map[opt.id];
      if (!f) continue;
      const list = byForm.get(f) ?? [];
      list.push(opt.id);
      byForm.set(f, list);
    }

    const labelById = Object.fromEntries(CASE_GRID_OPTIONS.map((o) => [o.id, o.label]));

    for (const [form, validCases] of byForm.entries()) {
      // Prioritize forms with >= 2 possibilities (and also include clear distinctive forms like -arum/-orum/-um)
      const isAmbiguous = validCases.length >= 2;
      const baseEntry = `${noun.nominative}, ${noun.genitive} (${noun.genus})`;
      const casesListText = validCases.map((c) => labelById[c]).join(' ODER ');

      let ambiguityExplanation = '';
      if (isAmbiguous) {
        ambiguityExplanation = `Achtung – hier gibt es ${validCases.length} Möglichkeiten: „${form}“ passt bei ${noun.declension} auf ${casesListText}.`;
        if (noun.declension === 'a-Deklination' && validCases.includes('abl-sg')) {
          ambiguityExplanation +=
            ' (Ohne Längenzeichen auf dem -a sind Nom. Sg. und Abl. Sg. gleich geschrieben; im Wörterbuch trägt der Abl. Sg. ein -ā.)';
        }
      } else {
        ambiguityExplanation = `Eindeutige Form (nur 1 Möglichkeit): „${form}“ ist ${casesListText} in der ${noun.declension}.`;
      }

      allCandidates.push({
        id: `form-${noun.id}-${form}`,
        lesson: noun.lesson,
        form,
        baseEntry,
        german: noun.german,
        declensionLabel: noun.declension,
        validCases,
        ambiguityExplanation,
      });
    }
  }

  // Prefer ambiguous forms (~75%) mixed with unambiguous forms (~25%)
  const ambiguous = seededShuffle(
    allCandidates.filter((c) => c.validCases.length >= 2),
    seed + 101
  );
  const unambiguous = seededShuffle(
    allCandidates.filter((c) => c.validCases.length === 1),
    seed + 211
  );

  const combined: MausFormDeterminationItem[] = [];
  const usedWords = new Set<string>();

  const pickDistinct = (pool: MausFormDeterminationItem[], maxTotal: number) => {
    for (const item of pool) {
      if (combined.length >= maxTotal) break;
      if (usedWords.has(item.baseEntry) && combined.length < Math.min(words.length, 10)) {
        continue;
      }
      usedWords.add(item.baseEntry);
      combined.push(item);
    }
  };

  pickDistinct(ambiguous, 12);
  pickDistinct(unambiguous, 16);
  if (combined.length < 16) {
    pickDistinct(ambiguous, 16);
  }

  return seededShuffle(combined, seed + 307);
}

export function buildNounTableTask(noun: MausNounItem): MausNounTableTask {
  const s = noun.stem;
  const sgOnly = noun.numberRestriction === 'singular-only';
  const plOnly = noun.numberRestriction === 'plural-only';
  const map = getNounCaseFormsMap(noun);

  const rows: MausDeclensionRow[] = [
    {
      caseName: 'Nominativ',
      question: 'Wer? Was?',
      sgExpected: plOnly ? undefined : (map['nom-sg'] ?? undefined),
      plExpected: sgOnly ? undefined : (map['nom-pl'] ?? undefined),
    },
    {
      caseName: 'Genitiv',
      question: 'Wessen?',
      sgExpected: plOnly ? undefined : (map['gen-sg'] ?? undefined),
      plExpected: sgOnly ? undefined : (map['gen-pl'] ?? undefined),
    },
    {
      caseName: 'Dativ',
      question: 'Wem?',
      sgExpected: plOnly ? undefined : (map['dat-sg'] ?? undefined),
      plExpected: sgOnly ? undefined : (map['dat-pl'] ?? undefined),
    },
    {
      caseName: 'Akkusativ',
      question: 'Wen? Was?',
      sgExpected: plOnly ? undefined : (map['akk-sg'] ?? undefined),
      plExpected: sgOnly ? undefined : (map['akk-pl'] ?? undefined),
    },
    {
      caseName: 'Ablativ',
      question: 'Womit? Wo? Wann?',
      sgExpected: plOnly ? undefined : (map['abl-sg'] ?? undefined),
      plExpected: sgOnly ? undefined : (map['abl-pl'] ?? undefined),
    },
  ];

  // Clean display stem check unused warning
  void s;

  return {
    id: `tbl-${noun.id}`,
    lesson: noun.lesson,
    kind: 'noun-table',
    noun,
    rows,
    ambiguityNotes: buildAmbiguityNotes(noun),
  };
}

export function buildVerbTableTask(
  verb: MausVerbItem,
  isKnownInSelectedLessons = true
): MausVerbTableTask {
  const cleanGerman = stripMeaningNumbers(verb.german);
  const gShort = cleanGerman
    .split(';')[0]
    .replace(/^\([^)]*\)\s*/, '')
    .trim();

  if (verb.infinitive === 'esse') {
    return {
      id: `tbl-${verb.id}`,
      lesson: verb.lesson,
      kind: 'verb-table',
      verb,
      isKnownInSelectedLessons,
      rows: [
        { person: 'Imperativ Sg.', expected: 'es!', germanHint: 'sei!', isImperative: true },
        { person: 'Imperativ Pl.', expected: 'este!', germanHint: 'seid!', isImperative: true },
        { person: '1. Person Sg.', expected: 'sum', germanHint: 'ich bin' },
        { person: '2. Person Sg.', expected: 'es', germanHint: 'du bist' },
        { person: '3. Person Sg.', expected: 'est', germanHint: 'er/sie/es ist' },
        { person: '1. Person Pl.', expected: 'sumus', germanHint: 'wir sind' },
        { person: '2. Person Pl.', expected: 'estis', germanHint: 'ihr seid' },
        { person: '3. Person Pl.', expected: 'sunt', germanHint: 'sie sind' },
      ],
    };
  }

  if (verb.infinitive === 'posse') {
    return {
      id: `tbl-${verb.id}`,
      lesson: verb.lesson,
      kind: 'verb-table',
      verb,
      isKnownInSelectedLessons,
      rows: [
        { person: '1. Person Sg.', expected: 'possum', germanHint: 'ich kann' },
        { person: '2. Person Sg.', expected: 'potes', germanHint: 'du kannst' },
        { person: '3. Person Sg.', expected: 'potest', germanHint: 'er/sie/es kann' },
        { person: '1. Person Pl.', expected: 'possumus', germanHint: 'wir können' },
        { person: '2. Person Pl.', expected: 'potestis', germanHint: 'ihr könnt' },
        { person: '3. Person Pl.', expected: 'possunt', germanHint: 'sie können' },
      ],
    };
  }

  const prefix = verb.infinitive.startsWith('bellum ')
    ? 'bellum '
    : verb.infinitive.startsWith('in animo ')
      ? 'in animo '
      : '';
  const baseInf = prefix ? verb.infinitive.slice(prefix.length) : verb.infinitive;
  const stem = baseInf.slice(0, -3);
  const infLower = baseInf.toLowerCase();

  let endings = ['o', 'is', 'it', 'imus', 'itis', 'unt'];
  let impSg = `${prefix}${stem}e!`;
  let impPl = `${prefix}${stem}ite!`;

  if (infLower === 'dicere') impSg = `${prefix}dic!`;
  else if (infLower === 'ducere') impSg = `${prefix}duc!`;
  else if (infLower === 'facere') impSg = `${prefix}fac!`;

  if (verb.conjugation === 'a-Konjugation') {
    endings = ['o', 'as', 'at', 'amus', 'atis', 'ant'];
    impSg = `${prefix}${stem}a!`;
    impPl = `${prefix}${stem}ate!`;
  } else if (verb.conjugation === 'e-Konjugation') {
    endings = ['eo', 'es', 'et', 'emus', 'etis', 'ent'];
    impSg = `${prefix}${stem}e!`;
    impPl = `${prefix}${stem}ete!`;
  } else if (verb.conjugation === 'i-Konjugation') {
    endings = ['io', 'is', 'it', 'imus', 'itis', 'iunt'];
    impSg = `${prefix}${stem}i!`;
    impPl = `${prefix}${stem}ite!`;
  } else if (verb.conjugation === 'Mischkonjugation') {
    endings = ['io', 'is', 'it', 'imus', 'itis', 'iunt'];
    // Imperativ bei Mischkonjugation wie konsonantische Konjugation (-e! / -ite!)
  }

  return {
    id: `tbl-${verb.id}`,
    lesson: verb.lesson,
    kind: 'verb-table',
    verb,
    isKnownInSelectedLessons,
    rows: [
      { person: 'Imperativ Sg.', expected: impSg, germanHint: `${gShort}! (1 Pers.)`, isImperative: true },
      { person: 'Imperativ Pl.', expected: impPl, germanHint: `${gShort}! (mehrere)`, isImperative: true },
      { person: '1. Person Sg.', expected: `${prefix}${stem}${endings[0]}`, germanHint: `ich (${gShort})` },
      { person: '2. Person Sg.', expected: `${prefix}${stem}${endings[1]}`, germanHint: `du (${gShort})` },
      { person: '3. Person Sg.', expected: `${prefix}${stem}${endings[2]}`, germanHint: `er/sie/es (${gShort})` },
      { person: '1. Person Pl.', expected: `${prefix}${stem}${endings[3]}`, germanHint: `wir (${gShort})` },
      { person: '2. Person Pl.', expected: `${prefix}${stem}${endings[4]}`, germanHint: `ihr (${gShort})` },
      { person: '3. Person Pl.', expected: `${prefix}${stem}${endings[5]}`, germanHint: `sie (${gShort})` },
    ],
  };
}

export const EXTRA_UNKNOWN_CONJUGATION_VERBS: MausVerbItem[] = [
  // a-Konjugation
  { id: 'ext-vocare', lesson: 0, kind: 'verb', infinitive: 'vocare', firstPersonSg: 'voco', german: 'rufen', conjugation: 'a-Konjugation', stem: 'voca-' },
  { id: 'ext-cantare', lesson: 0, kind: 'verb', infinitive: 'cantare', firstPersonSg: 'canto', german: 'singen', conjugation: 'a-Konjugation', stem: 'canta-' },
  { id: 'ext-rogare', lesson: 0, kind: 'verb', infinitive: 'rogare', firstPersonSg: 'rogo', german: 'bitten; fragen', conjugation: 'a-Konjugation', stem: 'roga-' },
  { id: 'ext-errare', lesson: 0, kind: 'verb', infinitive: 'errare', firstPersonSg: 'erro', german: 'umherirren; sich irren', conjugation: 'a-Konjugation', stem: 'erra-' },
  { id: 'ext-ornare', lesson: 0, kind: 'verb', infinitive: 'ornare', firstPersonSg: 'orno', german: 'schmücken', conjugation: 'a-Konjugation', stem: 'orna-' },

  // e-Konjugation
  { id: 'ext-tacere', lesson: 0, kind: 'verb', infinitive: 'tacere', firstPersonSg: 'taceo', german: 'schweigen', conjugation: 'e-Konjugation', stem: 'tace-' },
  { id: 'ext-debere', lesson: 0, kind: 'verb', infinitive: 'debere', firstPersonSg: 'debeo', german: 'müssen; schulden', conjugation: 'e-Konjugation', stem: 'debe-' },
  { id: 'ext-tenere', lesson: 0, kind: 'verb', infinitive: 'tenere', firstPersonSg: 'teneo', german: 'halten', conjugation: 'e-Konjugation', stem: 'tene-' },
  { id: 'ext-movere', lesson: 0, kind: 'verb', infinitive: 'movere', firstPersonSg: 'moveo', german: 'bewegen', conjugation: 'e-Konjugation', stem: 'move-' },
  { id: 'ext-studere', lesson: 0, kind: 'verb', infinitive: 'studere', firstPersonSg: 'studeo', german: 'sich bemühen', conjugation: 'e-Konjugation', stem: 'stude-' },

  // Konsonantische Konjugation
  { id: 'ext-scribere', lesson: 0, kind: 'verb', infinitive: 'scribere', firstPersonSg: 'scribo', german: 'schreiben', conjugation: 'Konsonantische Konjugation', stem: 'scrib-' },
  { id: 'ext-ducere', lesson: 0, kind: 'verb', infinitive: 'ducere', firstPersonSg: 'duco', german: 'führen', conjugation: 'Konsonantische Konjugation', stem: 'duc-' },
  { id: 'ext-agere', lesson: 0, kind: 'verb', infinitive: 'agere', firstPersonSg: 'ago', german: 'handeln; treiben', conjugation: 'Konsonantische Konjugation', stem: 'ag-' },
  { id: 'ext-currere', lesson: 0, kind: 'verb', infinitive: 'currere', firstPersonSg: 'curro', german: 'laufen', conjugation: 'Konsonantische Konjugation', stem: 'curr-' },
  { id: 'ext-cadere', lesson: 0, kind: 'verb', infinitive: 'cadere', firstPersonSg: 'cado', german: 'fallen', conjugation: 'Konsonantische Konjugation', stem: 'cad-' },

  // i-Konjugation
  { id: 'ext-punire', lesson: 0, kind: 'verb', infinitive: 'punire', firstPersonSg: 'punio', german: 'strafen', conjugation: 'i-Konjugation', stem: 'puni-' },
  { id: 'ext-munire', lesson: 0, kind: 'verb', infinitive: 'munire', firstPersonSg: 'munio', german: 'befestigen; schützen', conjugation: 'i-Konjugation', stem: 'muni-' },
  { id: 'ext-sentire', lesson: 0, kind: 'verb', infinitive: 'sentire', firstPersonSg: 'sentio', german: 'fühlen; merken', conjugation: 'i-Konjugation', stem: 'senti-' },
  { id: 'ext-aperire', lesson: 0, kind: 'verb', infinitive: 'aperire', firstPersonSg: 'aperio', german: 'öffnen', conjugation: 'i-Konjugation', stem: 'aperi-' },
  { id: 'ext-invenire', lesson: 0, kind: 'verb', infinitive: 'invenire', firstPersonSg: 'invenio', german: 'finden', conjugation: 'i-Konjugation', stem: 'inveni-' },

  // Mischkonjugation
  { id: 'ext-iacere', lesson: 0, kind: 'verb', infinitive: 'iacere', firstPersonSg: 'iacio', german: 'werfen', conjugation: 'Mischkonjugation', stem: 'iac-' },
  { id: 'ext-cupere', lesson: 0, kind: 'verb', infinitive: 'cupere', firstPersonSg: 'cupio', german: 'wünschen; begehren', conjugation: 'Mischkonjugation', stem: 'cup-' },
  { id: 'ext-aspicere', lesson: 0, kind: 'verb', infinitive: 'aspicere', firstPersonSg: 'aspicio', german: 'erblicken', conjugation: 'Mischkonjugation', stem: 'aspic-' },
  { id: 'ext-effugere', lesson: 0, kind: 'verb', infinitive: 'effugere', firstPersonSg: 'effugio', german: 'entfliehen', conjugation: 'Mischkonjugation', stem: 'effug-' },
  { id: 'ext-conficere', lesson: 0, kind: 'verb', infinitive: 'conficere', firstPersonSg: 'conficio', german: 'vollenden; anfertigen', conjugation: 'Mischkonjugation', stem: 'confic-' },
];

export const FIVE_CONJUGATIONS: RegularConjugation[] = [
  'a-Konjugation',
  'e-Konjugation',
  'Konsonantische Konjugation',
  'i-Konjugation',
  'Mischkonjugation',
];

function deterministicVerbSort(items: MausVerbItem[], seed: number): MausVerbItem[] {
  return seededShuffle(items, seed);
}

function dedupeSingleWordRegularVerbs(items: MausVerbItem[]): MausVerbItem[] {
  const seenInf = new Set<string>();
  const out: MausVerbItem[] = [];
  for (const v of items) {
    if (v.conjugation === 'Unregelmäßig') continue;
    if (v.infinitive.includes(' ')) continue; // skip multi-word idioms like 'bellum gerere'
    const key = normalizeLatinText(v.infinitive);
    if (seenInf.has(key)) continue;
    seenInf.add(key);
    out.push(v);
  }
  return out;
}

function balanceAcrossConjugations(items: MausVerbItem[], seed: number): MausVerbItem[] {
  const byConj = new Map<RegularConjugation, MausVerbItem[]>();
  FIVE_CONJUGATIONS.forEach((conj, idx) => {
    byConj.set(
      conj,
      deterministicVerbSort(
        items.filter((v) => v.conjugation === conj),
        seed + idx * 37
      )
    );
  });
  const orderedConjs = seededShuffle(FIVE_CONJUGATIONS, seed + 401);
  const result: MausVerbItem[] = [];
  let idx = 0;
  while (result.length < items.length) {
    let pushed = false;
    for (const conj of orderedConjs) {
      const bucket = byConj.get(conj)!;
      if (idx < bucket.length) {
        result.push(bucket[idx]);
        pushed = true;
      }
    }
    if (!pushed) break;
    idx++;
  }
  return result;
}

export function buildFiveConjugationsTasks(
  selectedLessons: number[],
  seed: number,
  mixMode: 'mixed' | 'known' | 'unknown' = 'mixed',
  conjFilter: 'all' | RegularConjugation = 'all'
): MausVerbTableTask[] {
  const allKnownCandidates = dedupeSingleWordRegularVerbs(
    buildMausWordItems(selectedLessons).filter((w): w is MausVerbItem => w.kind === 'verb')
  );
  const knownInfSet = new Set(allKnownCandidates.map((v) => normalizeLatinText(v.infinitive)));

  const unselectedLessons = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(
    (l) => !selectedLessons.includes(l)
  );
  const unselectedLessonVerbs = dedupeSingleWordRegularVerbs(
    buildMausWordItems(unselectedLessons).filter((w): w is MausVerbItem => w.kind === 'verb')
  ).filter((v) => !knownInfSet.has(normalizeLatinText(v.infinitive)));

  const extraUnknown = EXTRA_UNKNOWN_CONJUGATION_VERBS.filter(
    (v) => !knownInfSet.has(normalizeLatinText(v.infinitive))
  );

  // Combine unselected-lesson verbs (like legere when L7 is not selected) + extra unknown verbs
  const allUnknownCandidates = dedupeSingleWordRegularVerbs([
    ...unselectedLessonVerbs,
    ...extraUnknown,
  ]);

  const filterByConj = (list: MausVerbItem[]) =>
    conjFilter === 'all' ? list : list.filter((v) => v.conjugation === conjFilter);

  const knownBalanced = balanceAcrossConjugations(filterByConj(allKnownCandidates), seed);
  const unknownBalanced = balanceAcrossConjugations(filterByConj(allUnknownCandidates), seed + 7);

  if (mixMode === 'known') {
    return knownBalanced.slice(0, 10).map((v) => buildVerbTableTask(v, true));
  }
  if (mixMode === 'unknown') {
    return unknownBalanced.slice(0, 10).map((v) => buildVerbTableTask(v, false));
  }

  // When a specific conjugation is selected, simply interleave known & unknown
  if (conjFilter !== 'all') {
    const combined: MausVerbTableTask[] = [];
    const maxLen = Math.max(knownBalanced.length, unknownBalanced.length);
    for (let i = 0; i < maxLen && combined.length < 10; i++) {
      if (i < knownBalanced.length) {
        combined.push(buildVerbTableTask(knownBalanced[i], true));
      }
      if (combined.length >= 10) break;
      if (i < unknownBalanced.length) {
        combined.push(buildVerbTableTask(unknownBalanced[i], false));
      }
    }
    return combined;
  }

  // For 'all' conjugations in 'mixed' mode: build rounds of up to 5 tasks so every
  // 5-task block covers all 5 conjugations with a balanced mix of known & unknown verbs.
  const knownByConj = new Map<RegularConjugation, MausVerbItem[]>();
  const unknownByConj = new Map<RegularConjugation, MausVerbItem[]>();
  FIVE_CONJUGATIONS.forEach((conj, idx) => {
    knownByConj.set(
      conj,
      deterministicVerbSort(
        allKnownCandidates.filter((v) => v.conjugation === conj),
        seed + idx * 43 + 17
      )
    );
    unknownByConj.set(
      conj,
      deterministicVerbSort(
        allUnknownCandidates.filter((v) => v.conjugation === conj),
        seed + idx * 59 + 83
      )
    );
  });

  const combined: MausVerbTableTask[] = [];
  const rand = createMulberry32(seed + 773);
  for (let round = 0; round < 3 && combined.length < 10; round++) {
    const orderedConjs = seededShuffle(FIVE_CONJUGATIONS, seed + round * 131 + 401);
    const picks: { verb: MausVerbItem; isKnown: boolean }[] = [];
    const availableBoth: RegularConjugation[] = [];
    let roundKnownCount = 0;
    let roundUnknownCount = 0;

    const pickedByConj = new Map<RegularConjugation, { verb: MausVerbItem; isKnown: boolean }>();

    // Pass 1: assign conjugations where only known or only unknown is left
    for (const conj of orderedConjs) {
      const kList = knownByConj.get(conj)!;
      const uList = unknownByConj.get(conj)!;
      const hasK = kList.length > 0;
      const hasU = uList.length > 0;
      if (hasK && hasU) {
        availableBoth.push(conj);
      } else if (hasK) {
        const verb = kList.shift()!;
        pickedByConj.set(conj, { verb, isKnown: true });
        roundKnownCount++;
      } else if (hasU) {
        const verb = uList.shift()!;
        pickedByConj.set(conj, { verb, isKnown: false });
        roundUnknownCount++;
      }
    }

    // Pass 2: for conjugations with both pools available, pick randomly while keeping ~50/50 balance
    const shuffledBoth = seededShuffle(availableBoth, seed + round * 193 + 509);
    for (const conj of shuffledBoth) {
      const kList = knownByConj.get(conj)!;
      const uList = unknownByConj.get(conj)!;
      let pickKnown: boolean;
      if (roundKnownCount < roundUnknownCount) {
        pickKnown = true;
      } else if (roundUnknownCount < roundKnownCount) {
        pickKnown = false;
      } else {
        pickKnown = rand() < 0.5;
      }
      if (pickKnown && kList.length > 0) {
        pickedByConj.set(conj, { verb: kList.shift()!, isKnown: true });
        roundKnownCount++;
      } else if (uList.length > 0) {
        pickedByConj.set(conj, { verb: uList.shift()!, isKnown: false });
        roundUnknownCount++;
      }
    }

    for (const conj of orderedConjs) {
      const entry = pickedByConj.get(conj);
      if (entry) picks.push(entry);
    }

    if (picks.length === 0) break;

    for (const p of picks) {
      if (combined.length >= 10) break;
      combined.push(buildVerbTableTask(p.verb, p.isKnown));
    }
  }

  return combined;
}

export const MAUS_SENTENCES: MausSentenceQuestion[] = [
  // Lektion 1
  {
    id: 'ms-1-1',
    lesson: 1,
    latin: 'Discipulae bonae hic sedent et libenter laborant.',
    grammarFocus: 'a-Deklination (Pl.) & a-/e-Konjugation',
    correctTranslation: 'Die guten Schülerinnen sitzen hier und arbeiten gern.',
    acceptedTranslations: [
      'die guten schulerinnen sitzen hier und arbeiten gern',
      'gute schulerinnen sitzen hier und arbeiten gern',
    ],
    requiredMeaningGroups: [['schuelerinnen', 'schulerinnen', 'schülerinnen'], ['sitzen'], ['hier'], ['arbeiten'], ['gern']],
    wordBreakdown: [
      { latin: 'Discipulae bonae', info: 'Nom. Pl. f. · die guten Schülerinnen' },
      { latin: 'hic', info: 'Adverb · hier' },
      { latin: 'sedent', info: '3. P. Pl. (e-Konj.) · sie sitzen' },
      { latin: 'et', info: 'Konjunktion · und' },
      { latin: 'libenter', info: 'Adverb · gern' },
      { latin: 'laborant', info: '3. P. Pl. (a-Konj.) · sie arbeiten' },
    ],
  },
  {
    id: 'ms-1-2',
    lesson: 1,
    latin: 'Amicus meus saepe ridet, sed nunc non gaudet.',
    grammarFocus: 'o-Deklination (m.) & Präsens',
    correctTranslation: 'Mein Freund lacht oft, aber jetzt freut er sich nicht.',
    acceptedTranslations: [
      'mein freund lacht oft aber jetzt freut er sich nicht',
      'mein freund lacht oft aber nun freut er sich nicht',
    ],
    requiredMeaningGroups: [['freund'], ['lacht'], ['oft'], ['aber'], ['jetzt', 'nun'], ['nicht'], ['freut']],
    wordBreakdown: [
      { latin: 'Amicus meus', info: 'Nom. Sg. m. · mein Freund' },
      { latin: 'saepe', info: 'Adverb · oft' },
      { latin: 'ridet', info: '3. P. Sg. (e-Konj.) · lacht' },
      { latin: 'sed', info: 'Konjunktion · aber' },
      { latin: 'nunc', info: 'Adverb · jetzt, nun' },
      { latin: 'non gaudet', info: '3. P. Sg. · freut sich nicht' },
    ],
  },
  {
    id: 'ms-1-3',
    lesson: 1,
    latin: 'Cur pensum magnum non laudatis, discipuli?',
    grammarFocus: 'Neutrum (Akk.) & Vokativ Plural',
    correctTranslation: 'Warum lobt ihr die große Aufgabe nicht, Schüler?',
    acceptedTranslations: [
      'warum lobt ihr die grosse aufgabe nicht schuler',
      'warum lobt ihr nicht die grosse aufgabe schuler',
    ],
    requiredMeaningGroups: [['warum'], ['lobt'], ['aufgabe'], ['gross', 'groß', 'grosse', 'große'], ['nicht'], ['schuler', 'schüler']],
    wordBreakdown: [
      { latin: 'Cur', info: 'Fragewort · warum?' },
      { latin: 'pensum magnum', info: 'Akk. Sg. n. · die große Aufgabe' },
      { latin: 'non laudatis', info: '2. P. Pl. · ihr lobt nicht' },
      { latin: 'discipuli', info: 'Vok. Pl. m. · (ihr) Schüler!' },
    ],
  },
  {
    id: 'ms-1-4',
    lesson: 1,
    latin: 'Amica bona diu interrogat, itaque discipulus respondet.',
    grammarFocus: 'Subjekt-Verb-Kongruenz & Konjunktion itaque',
    correctTranslation: 'Die gute Freundin fragt lange, deshalb antwortet der Schüler.',
    acceptedTranslations: [
      'die gute freundin fragt lange deshalb antwortet der schuler',
      'die gute freundin fragt lange daher antwortet der schuler',
    ],
    requiredMeaningGroups: [['freundin'], ['fragt'], ['lange'], ['deshalb', 'daher'], ['schuler', 'schüler'], ['antwortet']],
    wordBreakdown: [
      { latin: 'Amica bona', info: 'Nom. Sg. f. · die gute Freundin' },
      { latin: 'diu', info: 'Adverb · lange' },
      { latin: 'interrogat', info: '3. P. Sg. · fragt' },
      { latin: 'itaque', info: 'Konjunktion · deshalb, daher' },
      { latin: 'discipulus', info: 'Nom. Sg. m. · der Schüler' },
      { latin: 'respondet', info: '3. P. Sg. · antwortet' },
    ],
  },

  // Lektion 2
  {
    id: 'ms-2-1',
    lesson: 2,
    latin: 'Magister severus scholam intrat et pueros malos monet.',
    grammarFocus: 'Substantive auf -er & Akkusativ Plural',
    correctTranslation: 'Der strenge Lehrer betritt die Schule und ermahnt die schlechten Buben.',
    acceptedTranslations: [
      'der strenge lehrer betritt die schule und ermahnt die schlechten buben',
      'der strenge lehrer betritt die schule und mahnt die schlechten jungs',
    ],
    requiredMeaningGroups: [['lehrer'], ['strenge', 'streng'], ['betritt', 'tritt'], ['schule'], ['mahnt', 'ermahnt'], ['buben', 'jungen', 'jungs']],
    wordBreakdown: [
      { latin: 'Magister severus', info: 'Nom. Sg. m. · der strenge Lehrer' },
      { latin: 'scholam', info: 'Akk. Sg. f. · die Schule' },
      { latin: 'intrat', info: '3. P. Sg. · betritt' },
      { latin: 'pueros malos', info: 'Akk. Pl. m. · die schlechten Buben' },
      { latin: 'monet', info: '3. P. Sg. · (er-)mahnt' },
    ],
  },
  {
    id: 'ms-2-2',
    lesson: 2,
    latin: 'Puellae non solum linguam Latinam, sed etiam libros pulchros amant.',
    grammarFocus: 'Adjektive auf -er (-chra, -chrum) & KNG-Kongruenz',
    correctTranslation: 'Die Mädchen lieben nicht nur die lateinische Sprache, sondern auch die schönen Bücher.',
    acceptedTranslations: [
      'die madchen lieben nicht nur die lateinische sprache sondern auch die schonen bucher',
    ],
    requiredMeaningGroups: [['madchen', 'mädchen'], ['nicht nur'], ['lateinisch', 'lateinische'], ['sprache'], ['sondern auch'], ['schon', 'schönen', 'schonen'], ['bucher', 'bücher'], ['lieben']],
    wordBreakdown: [
      { latin: 'Puellae', info: 'Nom. Pl. f. · die Mädchen' },
      { latin: 'non solum … sed etiam', info: 'nicht nur … sondern auch' },
      { latin: 'linguam Latinam', info: 'Akk. Sg. f. · die lateinische Sprache' },
      { latin: 'libros pulchros', info: 'Akk. Pl. m. · die schönen Bücher' },
      { latin: 'amant', info: '3. P. Pl. · sie lieben' },
    ],
  },
  {
    id: 'ms-2-3',
    lesson: 2,
    latin: 'Cur magister iratus est? Quod discipuli verba tua non cogitant.',
    grammarFocus: 'Neutrum Plural (-a) & Begründungssatz mit quod',
    correctTranslation: 'Warum ist der Lehrer zornig? Weil die Schüler deine Worte nicht bedenken.',
    acceptedTranslations: [
      'warum ist der lehrer zornig weil die schuler deine worte nicht denken',
      'warum ist der lehrer zornig weil die schuler deine worte nicht bedenken',
    ],
    requiredMeaningGroups: [['warum'], ['lehrer'], ['zornig', 'entzürnt'], ['weil'], ['schuler', 'schüler'], ['worte', 'wörter'], ['denken', 'bedenken', 'nachdenken']],
    wordBreakdown: [
      { latin: 'Cur … iratus est?', info: 'Warum ist … zornig?' },
      { latin: 'Quod', info: 'Konjunktion · weil' },
      { latin: 'discipuli', info: 'Nom. Pl. m. · die Schüler' },
      { latin: 'verba tua', info: 'Akk. Pl. n. · deine Worte' },
      { latin: 'non cogitant', info: '3. P. Pl. · (be-)denken nicht' },
    ],
  },
  {
    id: 'ms-2-4',
    lesson: 2,
    latin: 'Magister bonus discipulos docet et verba pulchra exspectat.',
    grammarFocus: 'e-Konjugation (docere) & Akkusativobjekte',
    correctTranslation: 'Der gute Lehrer unterrichtet die Schüler und erwartet schöne Worte.',
    acceptedTranslations: [
      'der gute lehrer unterrichtet die schuler und erwartet schone worte',
      'der gute lehrer lehrt die schuler und erwartet schone worte',
    ],
    requiredMeaningGroups: [['lehrer'], ['unterrichtet', 'lehrt'], ['schuler', 'schüler'], ['erwartet'], ['schon', 'schöne'], ['worte', 'wörter']],
    wordBreakdown: [
      { latin: 'Magister bonus', info: 'Nom. Sg. m. · der gute Lehrer' },
      { latin: 'discipulos', info: 'Akk. Pl. m. · die Schüler' },
      { latin: 'docet', info: '3. P. Sg. (e-Konj.) · lehrt, unterrichtet' },
      { latin: 'verba pulchra', info: 'Akk. Pl. n. · schöne Worte' },
      { latin: 'exspectat', info: '3. P. Sg. · erwartet' },
    ],
  },

  // Lektion 3
  {
    id: 'ms-3-1',
    lesson: 3,
    latin: 'Multi viri puellaeque per vias claras ad forum ambulant.',
    grammarFocus: 'Präpositionen + Akk. (per, ad) & Enklitikon -que',
    correctTranslation: 'Viele Männer und Mädchen gehen durch die berühmten Straßen zum Forum.',
    acceptedTranslations: [
      'viele manner und madchen gehen durch die beruhmten strassen zum forum',
      'viele manner und madchen spazieren durch die hellen strassen zum marktplatz',
    ],
    requiredMeaningGroups: [['viele'], ['manner', 'männer'], ['madchen', 'mädchen'], ['durch'], ['strassen', 'straßen', 'wege'], ['zum', 'zu', 'an'], ['forum', 'marktplatz'], ['gehen', 'spazieren']],
    wordBreakdown: [
      { latin: 'Multi viri', info: 'Nom. Pl. m. · viele Männer' },
      { latin: 'puellaeque', info: '-que = „und“ vor puellae: und Mädchen' },
      { latin: 'per vias claras', info: 'per + Akk. · durch die berühmten/hellen Straßen' },
      { latin: 'ad forum', info: 'ad + Akk. · zum Forum / Marktplatz' },
      { latin: 'ambulant', info: '3. P. Pl. · sie gehen, spazieren' },
    ],
  },
  {
    id: 'ms-3-2',
    lesson: 3,
    latin: 'Videsne templum magnum ante curiam et statuas deorum?',
    grammarFocus: 'Fragepartikel -ne & Genitiv Plural (deorum)',
    correctTranslation: 'Siehst du den großen Tempel vor dem Rathaus und die Statuen der Götter?',
    acceptedTranslations: [
      'siehst du den grossen tempel vor dem rathaus und die statuen der gotter',
    ],
    requiredMeaningGroups: [['siehst'], ['du'], ['tempel'], ['vor'], ['rathaus', 'curia', 'kurie'], ['statuen'], ['gotter', 'götter']],
    wordBreakdown: [
      { latin: 'Videsne', info: '2. P. Sg. + Fragepartikel -ne · Siehst du?' },
      { latin: 'templum magnum', info: 'Akk. Sg. n. · den großen Tempel' },
      { latin: 'ante curiam', info: 'ante + Akk. · vor dem Rathaus' },
      { latin: 'statuas deorum', info: 'Akk. Pl. + Gen. Pl. · die Statuen der Götter' },
    ],
  },
  {
    id: 'ms-3-3',
    lesson: 3,
    latin: 'Magister pueris theatrum amphitheatrumque Romanum monstrat.',
    grammarFocus: 'Dativobjekt (pueris) & angehängtes -que',
    correctTranslation: 'Der Lehrer zeigt den Buben das Theater und das römische Amphitheater.',
    acceptedTranslations: [
      'der lehrer zeigt den buben das theater und das romische amphitheater',
    ],
    requiredMeaningGroups: [['lehrer'], ['zeigt'], ['buben', 'jungen'], ['theater'], ['amphitheater'], ['romisch', 'römische']],
    wordBreakdown: [
      { latin: 'Magister', info: 'Nom. Sg. m. · der Lehrer' },
      { latin: 'pueris', info: 'Dat. Pl. m. · den Buben (Wem?)' },
      { latin: 'theatrum amphitheatrumque', info: 'Akk. Sg. n. · Theater und Amphitheater' },
      { latin: 'monstrat', info: '3. P. Sg. · zeigt' },
    ],
  },
  {
    id: 'ms-3-4',
    lesson: 3,
    latin: 'Post spectaculum pulchrum amici ad basilicam ambulant.',
    grammarFocus: 'Präpositionen post & ad (+ Akkusativ)',
    correctTranslation: 'Nach dem schönen Schauspiel gehen die Freunde zur Basilika.',
    acceptedTranslations: [
      'nach dem schonen schauspiel gehen die freunde zur basilika',
    ],
    requiredMeaningGroups: [['nach'], ['schauspiel'], ['freunde'], ['zur', 'zu'], ['basilika', 'markthalle', 'gerichtshalle'], ['gehen', 'spazieren']],
    wordBreakdown: [
      { latin: 'Post spectaculum pulchrum', info: 'post + Akk. · nach dem schönen Schauspiel' },
      { latin: 'amici', info: 'Nom. Pl. m. · die Freunde' },
      { latin: 'ad basilicam', info: 'ad + Akk. · zur Basilika' },
      { latin: 'ambulant', info: '3. P. Pl. · gehen' },
    ],
  },

  // Lektion 4
  {
    id: 'ms-4-1',
    lesson: 4,
    latin: 'Retiarius gladio bestiam necat et Caesar vitam donat.',
    grammarFocus: 'Ablativ ohne cum (Mittel/Werkzeug) & 3. Deklination (Caesar)',
    correctTranslation: 'Der Netzkämpfer tötet die Bestie mit dem Schwert und der Kaiser schenkt das Leben.',
    acceptedTranslations: [
      'der netzkampfer totet die bestie mit dem schwert und der kaiser schenkt das leben',
    ],
    requiredMeaningGroups: [['netzkampfer', 'netzkämpfer'], ['totet', 'tötet'], ['bestie', 'tier'], ['schwert'], ['kaiser', 'caesar', 'cäsar'], ['leben'], ['schenkt']],
    wordBreakdown: [
      { latin: 'Retiarius', info: 'Nom. Sg. m. · der Netzkämpfer' },
      { latin: 'gladio', info: 'Abl. Sg. ohne cum (Womit?) · mit dem Schwert' },
      { latin: 'bestiam', info: 'Akk. Sg. f. · die Bestie' },
      { latin: 'necat', info: '3. P. Sg. · tötet' },
      { latin: 'Caesar', info: 'Nom. Sg. m. (3. Dekl.) · der Kaiser' },
      { latin: 'vitam donat', info: 'schenkt das Leben' },
    ],
  },
  {
    id: 'ms-4-2',
    lesson: 4,
    latin: 'Romani de spectaculo novo cum gaudio narrant.',
    grammarFocus: 'Ablativ-Präpositionen (de, cum + Abl.)',
    correctTranslation: 'Die Römer erzählen mit Freude über das neue Schauspiel.',
    acceptedTranslations: [
      'die romer erzahlen mit freude uber das neue schauspiel',
      'die romer erzahlen freudig von dem neuen schauspiel',
    ],
    requiredMeaningGroups: [['romer', 'römer'], ['erzahlen', 'erzählen'], ['freude'], ['schauspiel'], ['neu', 'neue', 'neuen']],
    wordBreakdown: [
      { latin: 'Romani', info: 'Nom. Pl. m. · die Römer' },
      { latin: 'de spectaculo novo', info: 'de + Abl. · über das neue Schauspiel' },
      { latin: 'cum gaudio', info: 'cum + Abl. · mit Freude' },
      { latin: 'narrant', info: '3. P. Pl. · erzählen' },
    ],
  },
  {
    id: 'ms-4-3',
    lesson: 4,
    latin: 'Si gladiatores bene pugnant, Caesar captivis vitam donat.',
    grammarFocus: '3. Deklination (gladiatores) & Bedingungssatz (si)',
    correctTranslation: 'Wenn die Gladiatoren gut kämpfen, schenkt der Kaiser den Gefangenen das Leben.',
    acceptedTranslations: [
      'wenn die gladiatoren gut kampfen schenkt der kaiser den gefangenen das leben',
    ],
    requiredMeaningGroups: [['wenn', 'falls'], ['gladiatoren', 'schwertkampfer', 'schwertkämpfer'], ['gut'], ['kampfen', 'kämpfen'], ['kaiser', 'caesar'], ['gefangenen'], ['leben'], ['schenkt']],
    wordBreakdown: [
      { latin: 'Si', info: 'Konjunktion · wenn, falls' },
      { latin: 'gladiatores', info: 'Nom. Pl. m. (3. Dekl.) · die Gladiatoren' },
      { latin: 'bene pugnant', info: 'Adverb + Verb · kämpfen gut' },
      { latin: 'captivis', info: 'Dat. Pl. m. · den Gefangenen' },
      { latin: 'vitam donat', info: 'schenkt das Leben' },
    ],
  },
  {
    id: 'ms-4-4',
    lesson: 4,
    latin: 'Alius gladiator retiarium superat, neque feminae gaudent.',
    grammarFocus: 'Pronominaladjektiv alius & neque (und nicht)',
    correctTranslation: 'Ein anderer Gladiator besiegt den Netzkämpfer, und die Frauen freuen sich nicht.',
    acceptedTranslations: [
      'ein anderer gladiator besiegt den netzkampfer und die frauen freuen sich nicht',
    ],
    requiredMeaningGroups: [['anderer', 'eine'], ['gladiator'], ['besiegt', 'ubertrifft', 'übertrifft'], ['netzkampfer', 'netzkämpfer'], ['frauen'], ['freuen']],
    wordBreakdown: [
      { latin: 'Alius gladiator', info: 'Nom. Sg. m. · ein anderer Gladiator' },
      { latin: 'retiarium', info: 'Akk. Sg. m. · den Netzkämpfer' },
      { latin: 'superat', info: '3. P. Sg. · besiegt' },
      { latin: 'neque', info: 'und nicht' },
      { latin: 'feminae gaudent', info: 'die Frauen freuen sich' },
    ],
  },

  // Lektion 5
  {
    id: 'ms-5-1',
    lesson: 5,
    latin: 'Nonne amici nobiscum in thermas properant et in caldario manent?',
    grammarFocus: 'nobiscum & Wechselpräposition in (Wohin? +Akk / Wo? +Abl)',
    correctTranslation: 'Eilen die Freunde nicht mit uns in die Thermen und bleiben im Warmbad?',
    acceptedTranslations: [
      'eilen die freunde nicht mit uns in die thermen und bleiben im warmbad',
    ],
    requiredMeaningGroups: [['freunde'], ['mit uns'], ['thermen'], ['eilen'], ['bleiben'], ['warmbad', 'caldarium']],
    wordBreakdown: [
      { latin: 'Nonne …?', info: 'Fragewort (erwartet „Ja“) · … nicht?' },
      { latin: 'nobiscum', info: 'Personalpronomen + angehängtes cum · mit uns' },
      { latin: 'in thermas', info: 'in + Akk. (Wohin?) · in die Thermen' },
      { latin: 'in caldario', info: 'in + Abl. (Wo?) · im Warmbad' },
    ],
  },
  {
    id: 'ms-5-2',
    lesson: 5,
    latin: 'Nobis magni libri sunt; num tu quoque nobiscum in bibliotheca manes?',
    grammarFocus: 'Dativus possessivus (nobis … sunt) & num? / quoque',
    correctTranslation: 'Wir haben große Bücher; bleibst etwa auch du mit uns in der Bibliothek?',
    acceptedTranslations: [
      'wir haben grosse bucher bleibst etwa auch du mit uns in der bibliothek',
      'uns gehoren grosse bucher bleibst du etwa auch mit uns in der bibliothek',
    ],
    requiredMeaningGroups: [['wir haben', 'uns gehoren', 'uns gehören'], ['grosse', 'große'], ['bucher', 'bücher'], ['etwa'], ['du'], ['mit uns'], ['bibliothek'], ['bleibst']],
    wordBreakdown: [
      { latin: 'Nobis magni libri sunt', info: 'Dativus possessivus · Wir haben große Bücher (wörtl. Uns sind…)' },
      { latin: 'num', info: 'Fragepartikel (erwartet „Nein“) · etwa?' },
      { latin: 'tu quoque', info: 'nachgestelltes quoque · auch du' },
      { latin: 'in bibliotheca', info: 'in + Abl. (Wo?) · in der Bibliothek' },
    ],
  },
  {
    id: 'ms-5-3',
    lesson: 5,
    latin: 'Licetne mihi tecum in palaestra laborare et in frigidarium intrare?',
    grammarFocus: 'licet + Dativ + Infinitiv & tecum / in + Abl. vs. Akk.',
    correctTranslation: 'Darf ich mit dir in der Sportanlage trainieren (arbeiten) und ins Kaltwasserbad hineingehen?',
    acceptedTranslations: [
      'darf ich mit dir in der sportanlage arbeiten und in das kaltwasserbad eintreten',
      'ist es mir erlaubt mit dir in der sportanlage zu arbeiten und ins kaltwasserbad einzutreten',
    ],
    requiredMeaningGroups: [['mir', 'ich', 'erlaubt', 'darf'], ['mit dir'], ['sportanlage', 'palaestra'], ['arbeiten', 'trainieren'], ['kaltwasserbad', 'frigidarium'], ['eintreten', 'gehen', 'hineingehen']],
    wordBreakdown: [
      { latin: 'Licetne mihi', info: 'unpersönlich + Dativ + -ne · Darf ich / Ist es mir erlaubt?' },
      { latin: 'tecum', info: 'Pronomen + cum · mit dir' },
      { latin: 'in palaestra', info: 'in + Abl. (Wo?) · in der Sportanlage' },
      { latin: 'in frigidarium intrare', info: 'in + Akk. (Wohin?) · ins Kaltwasserbad eintreten' },
    ],
  },
  {
    id: 'ms-5-4',
    lesson: 5,
    latin: 'Pueri in animo habent vobiscum ad aquam ambulare.',
    grammarFocus: 'in animo habere + Infinitiv & vobiscum',
    correctTranslation: 'Die Buben haben vor, mit euch zum Wasser zu gehen.',
    acceptedTranslations: [
      'die buben haben vor mit euch zum wasser zu gehen',
      'die jungen haben vor mit euch zum wasser zu spazieren',
    ],
    requiredMeaningGroups: [['buben', 'jungen'], ['vor', 'haben vor'], ['mit euch'], ['wasser'], ['gehen', 'spazieren']],
    wordBreakdown: [
      { latin: 'Pueri', info: 'Nom. Pl. m. · die Buben' },
      { latin: 'in animo habent', info: 'Wendung (3. P. Pl.) · sie haben vor' },
      { latin: 'vobiscum', info: 'Pronomen + cum · mit euch' },
      { latin: 'ad aquam', info: 'ad + Akk. · zum Wasser' },
    ],
  },

  // Lektion 6
  {
    id: 'ms-6-1',
    lesson: 6,
    latin: 'Liberi ad oppidum parvum appropinquant et duo templa magnifica vident.',
    grammarFocus: 'Pluralwort liberi & Zahlwort duo, duae, duo',
    correctTranslation: 'Die Kinder nähern sich der kleinen Stadt und sehen zwei prächtige Tempel.',
    acceptedTranslations: [
      'die kinder nahern sich der kleinen stadt und sehen zwei prachtige tempel',
      'die kinder nahern sich der kleinen stadt und sehen zwei grossartige tempel',
    ],
    requiredMeaningGroups: [['kinder'], ['nahern', 'nähern'], ['stadt'], ['klein', 'kleinen'], ['zwei'], ['tempel'], ['sehen']],
    wordBreakdown: [
      { latin: 'Liberi', info: 'Nom. Pl. m. (Pluralwort) · die Kinder' },
      { latin: 'ad oppidum parvum', info: 'ad + Akk. n. · an die kleine Stadt (sich nähern)' },
      { latin: 'duo templa magnifica', info: 'Akk. Pl. n. · zwei prächtige/großartige Tempel' },
      { latin: 'vident', info: '3. P. Pl. · sie sehen' },
    ],
  },
  {
    id: 'ms-6-2',
    lesson: 6,
    latin: 'Filius et filia trans viam properant; tamen auxilium portare non possunt.',
    grammarFocus: 'posse + Infinitiv & Präposition trans (+Akk.)',
    correctTranslation: 'Der Sohn und die Tochter eilen über die Straße; dennoch können sie keine Hilfe bringen.',
    acceptedTranslations: [
      'der sohn und die tochter eilen uber die strasse dennoch konnen sie hilfe nicht bringen',
      'der sohn und die tochter eilen uber die strasse trotzdem konnen sie keine hilfe bringen',
    ],
    requiredMeaningGroups: [['sohn'], ['tochter'], ['uber', 'über'], ['strasse', 'straße', 'weg'], ['eilen'], ['dennoch', 'trotzdem'], ['hilfe'], ['konnen', 'können']],
    wordBreakdown: [
      { latin: 'Filius et filia', info: 'Nom. Sg. · der Sohn und die Tochter' },
      { latin: 'trans viam', info: 'trans + Akk. · über die Straße' },
      { latin: 'tamen', info: 'Adverb · dennoch, trotzdem' },
      { latin: 'auxilium portare non possunt', info: 'posse + Inf. · können keine Hilfe bringen' },
    ],
  },
  {
    id: 'ms-6-3',
    lesson: 6,
    latin: 'Nonnulli viri oppida aedificant et dis templa grata donant.',
    grammarFocus: 'Kurzform dis (Dat. Pl. zu deus) & Neutrum Plural oppida',
    correctTranslation: 'Einige Männer erbauen Städte und schenken den Göttern angenehme Tempel.',
    acceptedTranslations: [
      'einige manner erbauen stadte und schenken den gottern angenehme tempel',
      'einige manner bauen stadte und schenken den gottern dankbare tempel',
    ],
    requiredMeaningGroups: [['einige'], ['manner', 'männer'], ['stadte', 'städte'], ['erbauen', 'bauen'], ['gottern', 'göttern'], ['tempel'], ['schenken']],
    wordBreakdown: [
      { latin: 'Nonnulli viri', info: 'Nom. Pl. m. · einige Männer' },
      { latin: 'oppida', info: 'Akk. Pl. n. · Städte' },
      { latin: 'dis', info: 'Dat. Pl. m. (Kurzform von deis) · den Göttern' },
      { latin: 'templa grata donant', info: 'schenken angenehme/willkommene Tempel' },
    ],
  },
  {
    id: 'ms-6-4',
    lesson: 6,
    latin: 'Romani trans terram alienam ambulare et oppidum expugnare possunt.',
    grammarFocus: 'posse (3. Pl. possunt) + Infinitive',
    correctTranslation: 'Die Römer können durch ein fremdes Land gehen und die Stadt erobern.',
    acceptedTranslations: [
      'die romer konnen uber ein fremdes land gehen und die stadt erobern',
    ],
    requiredMeaningGroups: [['romer', 'römer'], ['land', 'erde'], ['fremd', 'fremde', 'fremdes'], ['stadt'], ['erobern'], ['konnen', 'können']],
    wordBreakdown: [
      { latin: 'Romani', info: 'Nom. Pl. m. · die Römer' },
      { latin: 'trans terram alienam', info: 'trans + Akk. · über/durch ein fremdes Land' },
      { latin: 'ambulare et expugnare possunt', info: 'Infinitive + possunt · können gehen und erobern' },
    ],
  },

  // Lektion 7
  {
    id: 'ms-7-1',
    lesson: 7,
    latin: 'Nuntius subito venit et populo Romano consilium magnum dicit.',
    grammarFocus: 'i-Konjugation (venire) & kons. Konjugation (dicere)',
    correctTranslation: 'Der Bote kommt plötzlich und sagt dem römischen Volk einen großen Plan.',
    acceptedTranslations: [
      'der bote kommt plotzlich und sagt dem romischen volk einen grossen plan',
    ],
    requiredMeaningGroups: [['bote'], ['plotzlich', 'plötzlich'], ['kommt'], ['volk'], ['romisch', 'römischen'], ['plan', 'beschluss', 'rat'], ['sagt', 'nennt']],
    wordBreakdown: [
      { latin: 'Nuntius', info: 'Nom. Sg. m. · der Bote' },
      { latin: 'subito venit', info: 'Adverb + 3. P. Sg. (i-Konj.) · kommt plötzlich' },
      { latin: 'populo Romano', info: 'Dat. Sg. m. · dem römischen Volk' },
      { latin: 'consilium magnum dicit', info: 'Akk. Sg. n. + 3. P. Sg. · sagt einen großen Plan' },
    ],
  },
  {
    id: 'ms-7-2',
    lesson: 7,
    latin: 'Dum pueri domi libros legunt, viri arma capiunt et bellum gerunt.',
    grammarFocus: 'dum + Präsens, Lokativ domi, Mischkonjugation (capere)',
    correctTranslation: 'Während die Buben zu Hause Bücher lesen, ergreifen die Männer die Waffen und führen Krieg.',
    acceptedTranslations: [
      'wahrend die buben zu hause bucher lesen fassen die manner die waffen und fuhren krieg',
      'wahrend die buben zu hause bucher lesen nehmen die manner die waffen und fuhren krieg',
    ],
    requiredMeaningGroups: [['wahrend', 'während'], ['buben', 'jungen'], ['zu hause', 'zuhause'], ['bucher', 'bücher'], ['lesen'], ['waffen'], ['krieg']],
    wordBreakdown: [
      { latin: 'Dum … legunt', info: 'dum (+ Präsens) · während sie lesen' },
      { latin: 'domi', info: 'Lokativ ohne Präposition · zu Hause' },
      { latin: 'arma capiunt', info: 'Pluralwort n. + Mischkonj. (3. Pl.) · ergreifen die Waffen' },
      { latin: 'bellum gerunt', info: 'feste Wendung (3. Pl.) · führen Krieg' },
    ],
  },
  {
    id: 'ms-7-3',
    lesson: 7,
    latin: 'Amici nos adiuvant, nam iniuriam tolerare non possumus.',
    grammarFocus: 'Konjunktion nam & Akkusativobjekte (nos, iniuriam)',
    correctTranslation: 'Die Freunde unterstützen uns, denn wir können das Unrecht nicht ertragen.',
    acceptedTranslations: [
      'die freunde helfen uns denn wir konnen das unrecht nicht ertragen',
    ],
    requiredMeaningGroups: [['freunde'], ['unterstutzen', 'unterstützen', 'helfen'], ['uns'], ['denn', 'namlich', 'nämlich'], ['unrecht'], ['ertragen'], ['konnen', 'können']],
    wordBreakdown: [
      { latin: 'Amici', info: 'Nom. Pl. m. · die Freunde' },
      { latin: 'nos adiuvant', info: 'Akk. + 3. P. Pl. · unterstützen/helfen uns' },
      { latin: 'nam', info: 'Konjunktion · denn, nämlich' },
      { latin: 'iniuriam tolerare non possumus', info: 'können das Unrecht nicht ertragen' },
    ],
  },
  {
    id: 'ms-7-4',
    lesson: 7,
    latin: 'Multi viri oppidum relinquunt et domum contendunt, nam bellum parare necesse est.',
    grammarFocus: 'Richtungsakkusativ domum & necesse est',
    correctTranslation: 'Viele Männer verlassen die Stadt und eilen nach Hause, denn es ist notwendig, den Krieg vorzubereiten.',
    acceptedTranslations: [
      'viele manner verlassen die stadt und eilen nach hause denn es ist notwendig den krieg vorzubereiten',
    ],
    requiredMeaningGroups: [['viele'], ['manner', 'männer'], ['stadt'], ['verlassen'], ['nach hause'], ['eilen'], ['notwendig'], ['krieg'], ['vorzubereiten', 'vorbereiten']],
    wordBreakdown: [
      { latin: 'oppidum relinquunt', info: '3. P. Pl. (kons. Konj.) · verlassen die Stadt' },
      { latin: 'domum contendunt', info: 'Richtungsakk. ohne Präp. · eilen nach Hause' },
      { latin: 'bellum parare necesse est', info: 'es ist notwendig, den Krieg vorzubereiten' },
    ],
  },

  // Lektion 8
  {
    id: 'ms-8-1',
    lesson: 8,
    latin: 'Tres servi in castris dormiunt neque Caesari parent.',
    grammarFocus: 'Zahlwort tres, Pluralwort castra & parēre + Dativ',
    correctTranslation: 'Drei Sklaven schlafen im Lager und gehorchen dem Kaiser nicht.',
    acceptedTranslations: [
      'drei sklaven schlafen im lager und gehorchen dem kaiser nicht',
    ],
    requiredMeaningGroups: [['drei'], ['sklaven'], ['schlafen'], ['lager'], ['gehorchen'], ['kaiser', 'caesar'], ['nicht']],
    wordBreakdown: [
      { latin: 'Tres servi', info: 'Nom. Pl. m. · drei Sklaven' },
      { latin: 'in castris', info: 'in + Abl. Pl. (Pluralwort = Sg.!) · im Lager' },
      { latin: 'dormiunt', info: '3. P. Pl. (i-Konj.) · schlafen' },
      { latin: 'neque Caesari parent', info: 'parēre + Dativ · und gehorchen dem Kaiser nicht' },
    ],
  },
  {
    id: 'ms-8-2',
    lesson: 8,
    latin: 'Unus vir solus consilium capit et nullam culpam habet.',
    grammarFocus: 'Pronominaladjektive (unus, solus, nullus)',
    correctTranslation: 'Ein einziger Mann fasst allein einen Plan und hat keine Schuld.',
    acceptedTranslations: [
      'ein mann fasst allein einen plan und hat keine schuld',
      'ein einziger mann fasst allein den beschluss und hat keine schuld',
    ],
    requiredMeaningGroups: [['ein', 'einziger'], ['mann'], ['allein'], ['plan', 'beschluss'], ['fasst', 'nimmt'], ['keine'], ['schuld']],
    wordBreakdown: [
      { latin: 'Unus vir solus', info: 'Nom. Sg. m. · ein einziger Mann allein' },
      { latin: 'consilium capit', info: 'Mischkonj. (3. P. Sg.) · fasst einen Plan' },
      { latin: 'nullam culpam habet', info: 'Akk. Sg. f. · hat keine Schuld' },
    ],
  },
  {
    id: 'ms-8-3',
    lesson: 8,
    latin: 'Nisi servi bene laborant, familia non iam laeta est.',
    grammarFocus: 'Konjunktion nisi & non iam (nicht mehr)',
    correctTranslation: 'Wenn die Sklaven nicht gut arbeiten, ist die Familie nicht mehr fröhlich.',
    acceptedTranslations: [
      'wenn die sklaven nicht gut arbeiten ist die familie nicht mehr frohlich',
      'wenn die sklaven nicht gut arbeiten ist die familie nicht mehr froh',
    ],
    requiredMeaningGroups: [['wenn', 'außer', 'ausser'], ['nicht'], ['sklaven'], ['arbeiten'], ['familie'], ['nicht mehr'], ['froh', 'frohlich', 'fröhlich']],
    wordBreakdown: [
      { latin: 'Nisi', info: 'Konjunktion · wenn nicht' },
      { latin: 'servi bene laborant', info: 'die Sklaven arbeiten gut' },
      { latin: 'familia non iam laeta est', info: 'die Familie ist nicht mehr froh/fröhlich' },
    ],
  },
  {
    id: 'ms-8-4',
    lesson: 8,
    latin: 'Tres filii nostris amicis resistunt et servos malos ex oppido expellunt.',
    grammarFocus: 'resistere + Dativ & expellere (kons. Konjugation)',
    correctTranslation: 'Die drei Söhne widersetzen sich unseren Freunden und vertreiben die schlechten Sklaven aus der Stadt.',
    acceptedTranslations: [
      'drei sohne widersetzen sich unseren freunden und vertreiben die schlechten sklaven aus der stadt',
    ],
    requiredMeaningGroups: [['drei'], ['sohne', 'söhne'], ['widersetzen', 'widerstand'], ['freunden'], ['vertreiben', 'verjagen'], ['sklaven'], ['stadt']],
    wordBreakdown: [
      { latin: 'Tres filii', info: 'Nom. Pl. m. · (die) drei Söhne' },
      { latin: 'nostris amicis resistunt', info: 'resistere + Dat. · leisten unseren Freunden Widerstand / widersetzen sich' },
      { latin: 'ex oppido expellunt', info: 'ex + Abl. + kons. Konj. · vertreiben aus der Stadt' },
    ],
  },
  {
    id: 'ms-8-5',
    lesson: 8,
    latin: 'Tres servi tres horas in castris dormiunt.',
    grammarFocus: 'Akkusativ der Zeit (tres horas: Wie lange?) & Pluralwort castra',
    correctTranslation: 'Drei Sklaven schlafen drei Stunden lang im Lager.',
    acceptedTranslations: [
      'drei sklaven schlafen drei stunden lang im lager',
      'drei sklaven schlafen drei stunden im lager',
    ],
    requiredMeaningGroups: [['drei'], ['sklaven'], ['drei stunden'], ['lager'], ['schlafen']],
    wordBreakdown: [
      { latin: 'Tres servi', info: 'Nom. Pl. m. · drei Sklaven' },
      { latin: 'tres horas', info: 'Akkusativ der Zeit (Wie lange?) · drei Stunden (lang)' },
      { latin: 'in castris', info: 'in + Abl. Pl. (Wo?) · im Lager' },
      { latin: 'dormiunt', info: '3. P. Pl. (i-Konj.) · schlafen' },
    ],
  },
  {
    id: 'ms-8-6',
    lesson: 8,
    latin: 'Prima hora discipuli in schola bene laborant.',
    grammarFocus: 'Ablativ der Zeit (Prima hora: Wann?) ohne „in“',
    correctTranslation: 'In der ersten Stunde arbeiten die Schüler in der Schule gut.',
    acceptedTranslations: [
      'in der ersten stunde arbeiten die schuler in der schule gut',
      'um die erste stunde arbeiten die schuler in der schule gut',
    ],
    requiredMeaningGroups: [['ersten stunde', '1 stunde'], ['schuler', 'schüler'], ['schule'], ['gut'], ['arbeiten']],
    wordBreakdown: [
      { latin: 'Prima hora', info: 'Ablativ der Zeit (Wann?) ohne „in“ · in/um der ersten Stunde' },
      { latin: 'discipuli', info: 'Nom. Pl. m. · die Schüler' },
      { latin: 'in schola', info: 'in + Abl. (Wo?) · in der Schule' },
      { latin: 'bene laborant', info: 'Adv. + 3. P. Pl. · arbeiten gut' },
    ],
  },

  // Lektion 9
  {
    id: 'ms-9-1',
    lesson: 9,
    latin: 'Nox est, itaque Galli clam ascendunt et castra oppugnare constituunt.',
    grammarFocus: '3. Deklination (nox, Galli) & kons. Konj. (ascendere, constituere)',
    correctTranslation: 'Es ist Nacht, deshalb steigen die Gallier heimlich hinauf und beschließen, das Lager zu bestürmen.',
    acceptedTranslations: [
      'es ist nacht deshalb steigen die gallier heimlich hinauf und beschliessen das lager zu besturmen',
    ],
    requiredMeaningGroups: [['nacht'], ['deshalb', 'daher'], ['gallier'], ['heimlich'], ['hinauf', 'steigen'], ['beschliessen', 'beschließen', 'setzen fest'], ['lager'], ['besturmen', 'bestürmen', 'belagern']],
    wordBreakdown: [
      { latin: 'Nox est', info: '3. Dekl. f. · es ist Nacht' },
      { latin: 'Galli', info: 'Nom. Pl. m. · die Gallier' },
      { latin: 'clam ascendunt', info: 'Adv. + 3. Pl. · steigen heimlich hinauf' },
      { latin: 'castra oppugnare constituunt', info: 'beschließen, das Lager zu bestürmen' },
    ],
  },
  {
    id: 'ms-9-2',
    lesson: 9,
    latin: 'Quamquam canes dormiunt, clamorem audimus et statim milites adiuvamus.',
    grammarFocus: 'quamquam + 3. Deklination (canis, clamor, miles)',
    correctTranslation: 'Obwohl die Hunde schlafen, hören wir das Geschrei und unterstützen sofort die Soldaten.',
    acceptedTranslations: [
      'obwohl die hunde schlafen horen wir das geschrei und helfen sofort den soldaten',
    ],
    requiredMeaningGroups: [['obwohl'], ['hunde'], ['schlafen'], ['geschrei', 'larm', 'lärm'], ['horen', 'hören'], ['sofort', 'sogleich'], ['soldaten'], ['helfen', 'unterstutzen', 'unterstützen']],
    wordBreakdown: [
      { latin: 'Quamquam', info: 'Konjunktion · obwohl' },
      { latin: 'canes', info: 'Nom. Pl. m. (3. Dekl.) · die Hunde' },
      { latin: 'clamorem', info: 'Akk. Sg. m. (3. Dekl.) · das Geschrei / den Lärm' },
      { latin: 'milites', info: 'Akk. Pl. m. (3. Dekl.) · die Soldaten' },
    ],
  },
  {
    id: 'ms-9-3',
    lesson: 9,
    latin: 'Ceteri homines Gallos timent, sed milites nostri oppidum servant et magnam gloriam accipiunt.',
    grammarFocus: '3. Deklination (homines, milites) & Mischkonjugation (accipere)',
    correctTranslation: 'Die übrigen Menschen fürchten die Gallier, aber unsere Soldaten retten die Stadt und erhalten großen Ruhm.',
    acceptedTranslations: [
      'die ubrigen menschen furchten die gallier aber unsere soldaten retten die stadt und erhalten grossen ruhm',
    ],
    requiredMeaningGroups: [['ubrigen', 'übrigen'], ['menschen'], ['furchten', 'fürchten'], ['gallier'], ['soldaten'], ['retten', 'bewahren'], ['stadt'], ['ruhm', 'ehre'], ['erhalten', 'aufnehmen', 'annehmen']],
    wordBreakdown: [
      { latin: 'Ceteri homines', info: 'Nom. Pl. m. · die übrigen Menschen' },
      { latin: 'Gallos timent', info: 'Akk. Pl. + e-Konj. · fürchten die Gallier' },
      { latin: 'milites nostri', info: 'Nom. Pl. m. · unsere Soldaten' },
      { latin: 'magnam gloriam accipiunt', info: 'Mischkonj. (3. Pl.) · erhalten großen Ruhm' },
    ],
  },
  {
    id: 'ms-9-4',
    lesson: 9,
    latin: 'Canes voce et clamore carent, sed Iuno templum suum a Gallis servat.',
    grammarFocus: 'carēre + Ablativ (voce et clamore) & 3. Deklination (Iuno)',
    correctTranslation: 'Die Hunde sind frei von Stimme und Geschrei (haben keine Stimme und kein Geschrei), aber Juno rettet ihren Tempel vor den Galliern.',
    acceptedTranslations: [
      'die hunde haben keine stimme und kein geschrei aber juno rettet ihren tempel vor den galliern',
      'die hunde sind frei von stimme und geschrei aber juno rettet ihren tempel vor den galliern',
    ],
    requiredMeaningGroups: [['hunde'], ['stimme'], ['geschrei', 'larm', 'lärm'], ['juno', 'iuno'], ['tempel'], ['rettet', 'bewahrt'], ['galliern']],
    wordBreakdown: [
      { latin: 'Canes', info: 'Nom. Pl. m. · die Hunde' },
      { latin: 'voce et clamore carent', info: 'carēre + Abl. · haben keine Stimme und kein Geschrei / sind frei davon' },
      { latin: 'Iuno', info: 'Nom. Sg. f. (3. Dekl.) · Juno' },
      { latin: 'a Gallis servat', info: 'a/ab + Abl. · rettet vor den Galliern' },
    ],
  },
  {
    id: 'ms-9-5',
    lesson: 9,
    latin: 'Prima hora milites nostri castra occupant et tres horas cum Gallis pugnant.',
    grammarFocus: 'Ablativ der Zeit (Prima hora) vs. Akkusativ der Zeit (tres horas)',
    correctTranslation: 'In der ersten Stunde besetzen unsere Soldaten das Lager und kämpfen drei Stunden lang mit den Galliern.',
    acceptedTranslations: [
      'in der ersten stunde besetzen unsere soldaten das lager und kampfen drei stunden lang mit den galliern',
      'in der ersten stunde besetzen unsere soldaten das lager und kampfen drei stunden gegen die gallier',
    ],
    requiredMeaningGroups: [['ersten stunde', '1 stunde'], ['soldaten'], ['lager'], ['besetzen'], ['drei stunden'], ['galliern'], ['kampfen', 'kämpfen']],
    wordBreakdown: [
      { latin: 'Prima hora', info: 'Ablativ der Zeit (Wann?) ohne Präp. · in/um der ersten Stunde' },
      { latin: 'milites nostri', info: 'Nom. Pl. m. (3. Dekl.) · unsere Soldaten' },
      { latin: 'castra occupant', info: 'Pluralwort = Sg. · besetzen das Lager' },
      { latin: 'tres horas', info: 'Akkusativ der Zeit (Wie lange?) · drei Stunden (lang)' },
      { latin: 'cum Gallis pugnant', info: 'Person mit cum · kämpfen mit den Galliern' },
    ],
  },
];

export function evaluateGermanSentenceTranslation(
  userInput: string,
  sentence: MausSentenceQuestion
): { isCorrect: boolean; matchedCount: number; totalGroups: number; missedHints: string[] } {
  const norm = foldGermanComparison(userInput);
  if (!norm) {
    return {
      isCorrect: false,
      matchedCount: 0,
      totalGroups: sentence.requiredMeaningGroups.length,
      missedHints: sentence.requiredMeaningGroups.map((g) => g[0]),
    };
  }

  if (sentence.acceptedTranslations.some((t) => foldGermanComparison(t) === norm)) {
    return {
      isCorrect: true,
      matchedCount: sentence.requiredMeaningGroups.length,
      totalGroups: sentence.requiredMeaningGroups.length,
      missedHints: [],
    };
  }

  const missedHints: string[] = [];
  let matchedCount = 0;

  for (const group of sentence.requiredMeaningGroups) {
    const matched = group.some((token) => norm.includes(foldGermanComparison(token)));
    if (matched) {
      matchedCount++;
    } else {
      missedHints.push(group[0]);
    }
  }

  const totalGroups = sentence.requiredMeaningGroups.length;
  // Require at least ~75% of key semantic groups matched to count as correct
  const isCorrect = matchedCount >= Math.max(2, Math.ceil(totalGroups * 0.75));

  return { isCorrect, matchedCount, totalGroups, missedHints };
}
