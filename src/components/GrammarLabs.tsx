import React, { useMemo, useState } from 'react';
import { ArrowRight, Eye, EyeOff, RefreshCw } from 'lucide-react';
import { FACHWOERTER_LIST } from '../data/latinCurriculum';
import { FachwortEntry } from '../types/grammar';

interface GrammarLabProps {
  unitId: string;
}

/* -------------------------------------------------------------------------- */
/* Unit 01: Interactive 20 Fachwörter Lexicon                                 */
/* -------------------------------------------------------------------------- */
const LabFachwoerter: React.FC = () => {
  const [cat, setCat] = useState<'Alle' | FachwortEntry['category']>('Alle');
  const [query, setQuery] = useState('');
  const [hideGerman, setHideGerman] = useState(false);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FACHWOERTER_LIST.filter((item) => {
      const catMatch = cat === 'Alle' || item.category === cat;
      const textMatch =
        !q ||
        item.latin.toLowerCase().includes(q) ||
        item.german.toLowerCase().includes(q) ||
        item.example.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [cat, query]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          {(['Alle', 'Wortart', 'Satzglied', 'Verbform', 'Beugung'] as const).map(
            (c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  cat === c
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {c}
              </button>
            )
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            setHideGerman((v) => !v);
            setRevealed({});
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {hideGerman ? (
            <>
              <Eye className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
              <span>Abfrage aktiv (Deutsch aufdecken)</span>
            </>
          ) : (
            <>
              <EyeOff className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
              <span>Deutsch zum Testen verdecken</span>
            </>
          )}
        </button>
      </div>

      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Fachwort filtern (z. B. Adverb, Partizip, Kasus) …"
        className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-700 dark:focus:border-blue-400 focus:outline-none"
      />

      <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/70 text-left text-xs text-slate-500 dark:text-slate-400">
              <th className="py-2.5 px-4 font-medium">Lateinisch</th>
              <th className="py-2.5 px-4 font-medium">Deutsch</th>
              <th className="py-2.5 px-4 font-medium">Beispiel</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((item) => {
              const isHidden = hideGerman && !revealed[item.latin];
              return (
                <tr
                  key={item.latin}
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40"
                >
                  <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {item.latin}
                  </td>
                  <td className="py-2.5 px-4">
                    <button
                      type="button"
                      onClick={() =>
                        hideGerman &&
                        setRevealed((p) => ({
                          ...p,
                          [item.latin]: !p[item.latin],
                        }))
                      }
                      className={`text-left px-2 py-0.5 rounded transition-colors ${
                        hideGerman
                          ? 'cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-950/60'
                          : 'cursor-default'
                      } ${
                        isHidden
                          ? 'bg-slate-200 dark:bg-slate-700 text-transparent select-none'
                          : 'text-blue-800 dark:text-blue-300 font-medium'
                      }`}
                    >
                      {item.german}
                    </button>
                  </td>
                  <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">
                    {item.example}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Unit 02: Satz-Detektiv (Subjekt, Prädikat & verstecktes Subjekt)           */
/* -------------------------------------------------------------------------- */
interface SentenceData {
  id: string;
  german: string;
  tokens: {
    word: string;
    stem: string;
    ending: string;
    role: string;
    detail: string;
  }[];
  takeaway: string;
}

const SENTENCE_SAMPLES: SentenceData[] = [
  {
    id: 's1',
    german: 'Die Lehrerin fragt immer.',
    tokens: [
      {
        word: 'Magistra',
        stem: 'Magistr',
        ending: '-a',
        role: 'Subjekt (Nominativ Sg. f.)',
        detail: 'Endung -a in der a-Deklination = Einzahl weiblich (Wer? Die Lehrerin).',
      },
      {
        word: 'semper',
        stem: 'semper',
        ending: '',
        role: 'Adverb (Umstandswort)',
        detail: 'Unveränderliches Umstandswort = "immer".',
      },
      {
        word: 'interrogat',
        stem: 'interroga',
        ending: '-t',
        role: 'Prädikat (3. P. Singular)',
        detail: 'Endung -t stimmt in Zahl & Person genau mit "Magistra" (Sg.) überein.',
      },
    ],
    takeaway: 'Subjekt im Singular (-a) + Prädikat im Singular (-t).',
  },
  {
    id: 's2',
    german: 'Meine Freunde antworten.',
    tokens: [
      {
        word: 'Amici',
        stem: 'Amic',
        ending: '-i',
        role: 'Subjekt (Nominativ Pl. m.)',
        detail: 'Endung -i in der o-Deklination = Mehrzahl männlich (Wer? Die Freunde).',
      },
      {
        word: 'mei',
        stem: 'me',
        ending: '-i',
        role: 'Possessivpronomen (Nom. Pl. m.)',
        detail: 'Passt sich in KNG an "Amici" an (-i = meine).',
      },
      {
        word: 'respondent',
        stem: 'responde',
        ending: '-nt',
        role: 'Prädikat (3. P. Plural)',
        detail: 'Endung -nt passt zur Mehrzahl "Amici mei" (sie antworten).',
      },
    ],
    takeaway: 'Subjekt im Plural (-i) + Prädikat im Plural (-nt).',
  },
  {
    id: 's3',
    german: 'Oft lacht er.',
    tokens: [
      {
        word: 'Saepe',
        stem: 'Saepe',
        ending: '',
        role: 'Adverb',
        detail: 'Bedeutet "oft" – unveränderlich.',
      },
      {
        word: 'ridet',
        stem: 'ride',
        ending: '-t',
        role: 'Prädikat + verstecktes Subjekt!',
        detail: 'Hier steht kein eigenes Subjekt-Wort! Die Endung -t liefert direkt "er" (aus dem vorherigen Satz "Magister").',
      },
    ],
    takeaway: 'Kein Subjekt im Satz? Schau auf -t ("er/sie/es") oder -nt ("sie")!',
  },
];

const LabSentenceDetective: React.FC = () => {
  const [sampleIdx, setSampleIdx] = useState(0);
  const [activeTokenIdx, setActiveTokenIdx] = useState(0);

  const sample = SENTENCE_SAMPLES[sampleIdx];
  const activeToken = sample.tokens[activeTokenIdx] ?? sample.tokens[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg w-fit">
        {SENTENCE_SAMPLES.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              setSampleIdx(idx);
              setActiveTokenIdx(0);
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              sampleIdx === idx
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Satz {idx + 1}: {s.tokens.map((t) => t.word).join(' ')}
          </button>
        ))}
      </div>

      <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="text-xs text-slate-500 dark:text-slate-400">
          Klicke ein lateinisches Wort an, um Stamm, Endung & Satzfunktion zu prüfen:
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {sample.tokens.map((t, idx) => {
            const isSel = idx === activeTokenIdx;
            return (
              <button
                key={t.word}
                type="button"
                onClick={() => setActiveTokenIdx(idx)}
                className={`px-4 py-2.5 rounded-lg font-mono text-lg border transition-colors cursor-pointer ${
                  isSel
                    ? 'bg-blue-700 dark:bg-blue-600 text-white border-blue-700 dark:border-blue-600'
                    : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500'
                }`}
              >
                <span>{t.stem}</span>
                {t.ending && (
                  <span
                    className={`font-semibold underline decoration-2 underline-offset-4 ${
                      isSel ? 'text-blue-200' : 'text-blue-700 dark:text-blue-400'
                    }`}
                  >
                    {t.ending.replace('-', '')}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-blue-800 dark:text-blue-400">
              {activeToken.role}
            </span>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              Übersetzung: „{sample.german}“
            </span>
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300">
            {activeToken.detail}
          </p>
        </div>

        <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
          Merksatz: {sample.takeaway}
        </p>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Unit 03: Deklinations-Baukasten                                            */
/* -------------------------------------------------------------------------- */
interface NounModel {
  id: string;
  label: string;
  declension: string;
  stem: string;
  meaning: string;
  isNeuter?: boolean;
  forms: Record<
    'Sg' | 'Pl',
    Record<'Nom' | 'Gen' | 'Dat' | 'Akk' | 'Abl', [string, string]>
  >;
}

const NOUN_MODELS: NounModel[] = [
  {
    id: 'amica',
    label: 'amica, amicae f.',
    declension: 'a-Deklination (feminin)',
    stem: 'amic-',
    meaning: 'die Freundin',
    forms: {
      Sg: {
        Nom: ['amic', 'a'],
        Gen: ['amic', 'ae'],
        Dat: ['amic', 'ae'],
        Akk: ['amic', 'am'],
        Abl: ['amic', 'ā'],
      },
      Pl: {
        Nom: ['amic', 'ae'],
        Gen: ['amic', 'arum'],
        Dat: ['amic', 'is'],
        Akk: ['amic', 'as'],
        Abl: ['amic', 'is'],
      },
    },
  },
  {
    id: 'discipulus',
    label: 'discipulus, discipuli m.',
    declension: 'o-Deklination (maskulin)',
    stem: 'discipul-',
    meaning: 'der Schüler',
    forms: {
      Sg: {
        Nom: ['discipul', 'us'],
        Gen: ['discipul', 'i'],
        Dat: ['discipul', 'o'],
        Akk: ['discipul', 'um'],
        Abl: ['discipul', 'ō'],
      },
      Pl: {
        Nom: ['discipul', 'i'],
        Gen: ['discipul', 'orum'],
        Dat: ['discipul', 'is'],
        Akk: ['discipul', 'os'],
        Abl: ['discipul', 'is'],
      },
    },
  },
  {
    id: 'gaudium',
    label: 'gaudium, gaudii n.',
    declension: 'o-Deklination (neutrum)',
    stem: 'gaudi-',
    meaning: 'die Freude',
    isNeuter: true,
    forms: {
      Sg: {
        Nom: ['gaudi', 'um'],
        Gen: ['gaudi', 'i'],
        Dat: ['gaudi', 'o'],
        Akk: ['gaudi', 'um'],
        Abl: ['gaudi', 'ō'],
      },
      Pl: {
        Nom: ['gaudi', 'a'],
        Gen: ['gaudi', 'orum'],
        Dat: ['gaudi', 'is'],
        Akk: ['gaudi', 'a'],
        Abl: ['gaudi', 'is'],
      },
    },
  },
  {
    id: 'magister',
    label: 'magister, magistri m.',
    declension: 'o-Deklination (maskulin auf -er, e fällt weg)',
    stem: 'magistr-',
    meaning: 'der Lehrer',
    forms: {
      Sg: {
        Nom: ['magister', ''],
        Gen: ['magistr', 'i'],
        Dat: ['magistr', 'o'],
        Akk: ['magistr', 'um'],
        Abl: ['magistr', 'ō'],
      },
      Pl: {
        Nom: ['magistr', 'i'],
        Gen: ['magistr', 'orum'],
        Dat: ['magistr', 'is'],
        Akk: ['magistr', 'os'],
        Abl: ['magistr', 'is'],
      },
    },
  },
  {
    id: 'puer',
    label: 'puer, pueri m.',
    declension: 'o-Deklination (maskulin auf -er, e bleibt)',
    stem: 'puer-',
    meaning: 'der Bub / Junge',
    forms: {
      Sg: {
        Nom: ['puer', ''],
        Gen: ['puer', 'i'],
        Dat: ['puer', 'o'],
        Akk: ['puer', 'um'],
        Abl: ['puer', 'ō'],
      },
      Pl: {
        Nom: ['puer', 'i'],
        Gen: ['puer', 'orum'],
        Dat: ['puer', 'is'],
        Akk: ['puer', 'os'],
        Abl: ['puer', 'is'],
      },
    },
  },
];

const CASE_MEANINGS: Record<'Nom' | 'Gen' | 'Dat' | 'Akk' | 'Abl', string> = {
  Nom: 'Wer? Was? (Subjekt)',
  Gen: 'Wessen? (Attribut)',
  Dat: 'Wem? (Objekt O3)',
  Akk: 'Wen? Was? (Objekt O4)',
  Abl: 'Womit? Wodurch? Wo? (6. Fall)',
};

const LabDeclensionBuilder: React.FC = () => {
  const [nounId, setNounId] = useState('amica');
  const [numerus, setNumerus] = useState<'Sg' | 'Pl'>('Sg');
  const [kasus, setKasus] = useState<'Nom' | 'Gen' | 'Dat' | 'Akk' | 'Abl'>('Akk');

  const model = NOUN_MODELS.find((n) => n.id === nounId) ?? NOUN_MODELS[0];
  const [stemPart, endingPart] = model.forms[numerus][kasus];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {NOUN_MODELS.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setNounId(m.id)}
            className={`px-3 py-1.5 text-xs font-mono rounded-lg border transition-colors cursor-pointer ${
              nounId === m.id
                ? 'bg-blue-700 dark:bg-blue-600 text-white border-blue-700 dark:border-blue-600 font-semibold'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
        <div className="md:col-span-5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-4">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
              1. Zahl (Numerus) wählen
            </div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
              {(['Sg', 'Pl'] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setNumerus(n)}
                  className={`py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    numerus === n
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {n === 'Sg' ? 'Singular (Einzahl)' : 'Plural (Mehrzahl)'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
              2. Fall (Kasus) wählen
            </div>
            <div className="grid grid-cols-5 gap-1">
              {(['Nom', 'Gen', 'Dat', 'Akk', 'Abl'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKasus(k)}
                  className={`py-2 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                    kasus === k
                      ? 'bg-blue-700 dark:bg-blue-600 text-white border-blue-700 dark:border-blue-600'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="md:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{model.declension}</span>
            <span className="font-mono">Stamm: {model.stem}</span>
          </div>

          <div className="py-2">
            <div className="font-mono text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              <span>{stemPart}</span>
              {endingPart && (
                <span className="text-blue-700 dark:text-blue-400 underline decoration-2 underline-offset-4">
                  {endingPart}
                </span>
              )}
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
              {model.meaning} · <strong className="text-slate-900 dark:text-slate-100">{CASE_MEANINGS[kasus]}</strong>
            </p>
          </div>

          {model.isNeuter && (kasus === 'Nom' || kasus === 'Akk') && (
            <p className="text-xs text-blue-900 dark:text-blue-200 bg-blue-50 dark:bg-blue-950/60 rounded-lg px-3 py-2">
              Neutrum-Regel: Nominativ und Akkusativ sind immer identisch! (Sg.
              -um / Pl. -a)
            </p>
          )}
          {model.id === 'magister' && !(numerus === 'Sg' && kasus === 'Nom') && (
            <p className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 rounded-lg px-3 py-2">
              Genitiv-Trick: Von <span className="font-mono">magistri</span>{' '}
              streichst du <span className="font-mono">-i</span> weg → Stamm{' '}
              <span className="font-mono">magistr-</span> (ohne e!).
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Unit 04: Vokativ & Imperativ Umformer                                      */
/* -------------------------------------------------------------------------- */
const VOCATIVE_ITEMS = [
  {
    nom: 'Marcus',
    voc: 'Marce!',
    rule: 'o-Deklination auf -us → Endung wird zu -e',
  },
  {
    nom: 'Tullius',
    voc: 'Tulli!',
    rule: 'o-Deklination auf -ius → -us fällt weg, -i bleibt',
  },
  {
    nom: 'meus filius Brutus',
    voc: 'mi fili Brute!',
    rule: 'meus → mi · filius (-ius) → fili · Brutus (-us) → Brute',
  },
  {
    nom: 'Julia',
    voc: 'Julia!',
    rule: 'a-Deklination → keine Ausnahme, sieht aus wie der Nominativ',
  },
  {
    nom: 'Senator Cicero',
    voc: 'Senator Cicero!',
    rule: 'Keine -us/-ius-Endung → bleibt exakt wie der Nominativ',
  },
  {
    nom: 'discipuli',
    voc: 'discipuli!',
    rule: 'Im Plural gibt es nie eine Ausnahme → immer wie der Nominativ',
  },
];

const IMPERATIVE_ITEMS = [
  { verb: 'salvere', sg: 'salve!', pl: 'salvete!', meaning: 'Sei / Seid gegrüßt!' },
  { verb: 'avere', sg: 'ave!', pl: 'avete!', meaning: 'Sei / Seid gegrüßt!' },
  { verb: 'valere', sg: 'vale!', pl: 'valete!', meaning: 'Leb wohl! / Lebt wohl!' },
  { verb: 'intrare', sg: 'intra!', pl: 'intrate!', meaning: 'Tritt ein! / Tretet ein!' },
  { verb: 'esse', sg: 'es!', pl: 'este!', meaning: 'Sei! / Seid!' },
];

const LabVocativeImperative: React.FC = () => {
  const [isVocative, setIsVocative] = useState(true);
  const [impPlural, setImpPlural] = useState(false);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Vokativ-Umschalter
          </h4>
          <div className="flex p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setIsVocative(false)}
              className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                !isVocative
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Nominativ
            </button>
            <button
              type="button"
              onClick={() => setIsVocative(true)}
              className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                isVocative
                  ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Vokativ (Anrede)
            </button>
          </div>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
          {VOCATIVE_ITEMS.map((item) => (
            <div key={item.nom} className="p-3 space-y-0.5">
              <div className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                {isVocative ? (
                  <span className="text-blue-700 dark:text-blue-400">{item.voc}</span>
                ) : (
                  item.nom
                )}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {item.rule}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Imperativ-Umschalter
          </h4>
          <div className="flex p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setImpPlural(false)}
              className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                !impPlural
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Singular (1 Person)
            </button>
            <button
              type="button"
              onClick={() => setImpPlural(true)}
              className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                impPlural
                  ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Plural (+ -te)
            </button>
          </div>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
          {IMPERATIVE_ITEMS.map((item) => (
            <div
              key={item.verb}
              className="p-3 flex items-center justify-between gap-3"
            >
              <div>
                <div className="font-mono text-sm font-semibold text-blue-700 dark:text-blue-400">
                  {impPlural ? item.pl : item.sg}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Infinitiv: {item.verb}
                </div>
              </div>
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {item.meaning}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Unit 05: Präpositions-Kompass (in / sub & +4/+6)                           */
/* -------------------------------------------------------------------------- */
const PREP_ITEMS = [
  { latin: 'a, ab', meaning: 'von', caseType: 'abl' as const, example: 'ab amico (vom Freund)' },
  { latin: 'e, ex', meaning: 'aus, von', caseType: 'abl' as const, example: 'ex Italia (aus Italien)' },
  { latin: 'de', meaning: 'von, über', caseType: 'abl' as const, example: 'de Romanis (über die Römer)' },
  { latin: 'cum', meaning: 'mit', caseType: 'abl' as const, example: 'cum amico (mit dem Freund)' },
  { latin: 'sine', meaning: 'ohne', caseType: 'abl' as const, example: 'sine cura (ohne Sorge)' },
  { latin: 'pro', meaning: 'für', caseType: 'abl' as const, example: 'pro patria (für die Heimat)' },
  { latin: 'prae', meaning: 'vor', caseType: 'abl' as const, example: 'prae gaudio (vor Freude)' },
  { latin: 'ante', meaning: 'vor', caseType: 'akk' as const, example: 'ante scholam (vor der Schule)' },
  { latin: 'post', meaning: 'nach, hinter', caseType: 'akk' as const, example: 'post ludum (nach dem Spiel)' },
  { latin: 'per', meaning: 'durch', caseType: 'akk' as const, example: 'per vias Romae (durch die Straßen Roms)' },
  { latin: 'ad', meaning: 'zu, an, bei', caseType: 'akk' as const, example: 'ad amicum (zum Freund)' },
];

const LabPrepositions: React.FC = () => {
  const [caseFilter, setCaseFilter] = useState<'all' | 'abl' | 'akk'>('all');
  const [mode, setMode] = useState<'wohin' | 'wo'>('wohin');

  const visiblePreps = PREP_ITEMS.filter(
    (p) => caseFilter === 'all' || p.caseType === caseFilter
  );

  return (
    <div className="space-y-6">
      {/* Ablativ vs Akkusativ Interactive Explorer */}
      <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Welche Präposition steht mit welchem Fall?
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Der Ablativ besitzt <strong>nur diese 7 festen Präpositionen</strong>{' '}
              – alle anderen verlangen den Akkusativ!
            </p>
          </div>
          <div className="flex p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setCaseFilter('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                caseFilter === 'all'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Alle (11)
            </button>
            <button
              type="button"
              onClick={() => setCaseFilter('abl')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                caseFilter === 'abl'
                  ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Nur Ablativ (7)
            </button>
            <button
              type="button"
              onClick={() => setCaseFilter('akk')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                caseFilter === 'akk'
                  ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Akkusativ (+ alles andere)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {visiblePreps.map((p) => (
            <div
              key={p.latin}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3.5 space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-base font-semibold text-slate-900 dark:text-slate-100">
                  {p.latin}
                </span>
                <span className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                  {p.caseType === 'abl' ? '+ Ablativ (6.)' : '+ Akkusativ (4.)'}
                </span>
              </div>
              <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
                = {p.meaning}
              </div>
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {p.example}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* in & sub Wohin vs Wo */}
      <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Spezialfall <span className="font-mono">in</span> &amp;{' '}
              <span className="font-mono">sub</span>
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Entscheide mit der Frageprobe zwischen Richtung und Ort:
            </p>
          </div>
          <div className="flex p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setMode('wohin')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                mode === 'wohin'
                  ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Wohin? (+ Akkusativ)
            </button>
            <button
              type="button"
              onClick={() => setMode('wo')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                mode === 'wo'
                  ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Wo? (+ Ablativ)
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">
              {mode === 'wohin'
                ? 'Bewegung / Ziel (Frage: Wohin?)'
                : 'Ruhe / Standort (Frage: Wo?)'}
            </div>
            <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-100">
              ambulo in{' '}
              <span className="text-blue-700 dark:text-blue-400 underline decoration-2 underline-offset-4">
                {mode === 'wohin' ? 'Italiam' : 'Italia'}
              </span>
            </div>
            <div className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-1">
              {mode === 'wohin'
                ? 'Endung -am = Akkusativ (+4)'
                : 'Endung -a/-ā = Ablativ (+6)'}
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Deutsche Übersetzung
            </div>
            <div className="text-lg font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
              {mode === 'wohin'
                ? 'Ich spaziere nach Italien.'
                : 'Ich spaziere in Italien.'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Unit 06: 5-Konjugationen-Konjugator & Detektiv                             */
/* -------------------------------------------------------------------------- */
type ConjPalette = 'blue' | 'green' | 'fuchsia' | 'orange' | 'mixed';

interface VerbSpec {
  id: string;
  inf: string;
  infStem: string;
  infEnd: string;
  firstSg: string;
  meaning: string;
  type: string;
  palette: ConjPalette;
  rule: string;
  impSg: [string, string];
  impPl: [string, string];
  forms: [string, string][];
}

const VERB_SPECS: VerbSpec[] = [
  {
    id: 'narrare',
    inf: 'narrare',
    infStem: 'narr',
    infEnd: 'are',
    firstSg: 'narro',
    meaning: 'erzählen',
    type: 'a-Konjugation',
    palette: 'blue',
    rule: 'Infinitiv endet auf -are → a-Konjugation (Blau)',
    impSg: ['narr', 'a!'],
    impPl: ['narr', 'ate!'],
    forms: [
      ['narr', 'o'],
      ['narr', 'as'],
      ['narr', 'at'],
      ['narr', 'amus'],
      ['narr', 'atis'],
      ['narr', 'ant'],
    ],
  },
  {
    id: 'habere',
    inf: 'habere',
    infStem: 'hab',
    infEnd: 'ēre',
    firstSg: 'habeo',
    meaning: 'haben, halten',
    type: 'e-Konjugation',
    palette: 'green',
    rule: 'Infinitiv -ere + 1. P. Sg. -eo → e-Konjugation (Grün)',
    impSg: ['hab', 'e!'],
    impPl: ['hab', 'ete!'],
    forms: [
      ['hab', 'eo'],
      ['hab', 'es'],
      ['hab', 'et'],
      ['hab', 'emus'],
      ['hab', 'etis'],
      ['hab', 'ent'],
    ],
  },
  {
    id: 'mittere',
    inf: 'mittere',
    infStem: 'mitt',
    infEnd: 'ere',
    firstSg: 'mitto',
    meaning: 'schicken',
    type: 'Konsonantische Konjugation',
    palette: 'fuchsia',
    rule: 'Infinitiv -ere + 1. P. Sg. nur -o → Konsonantische Konjugation (Lila)',
    impSg: ['mitt', 'e!'],
    impPl: ['mitt', 'ite!'],
    forms: [
      ['mitt', 'o'],
      ['mitt', 'is'],
      ['mitt', 'it'],
      ['mitt', 'imus'],
      ['mitt', 'itis'],
      ['mitt', 'unt'],
    ],
  },
  {
    id: 'audire',
    inf: 'audire',
    infStem: 'aud',
    infEnd: 'ire',
    firstSg: 'audio',
    meaning: 'hören',
    type: 'i-Konjugation',
    palette: 'orange',
    rule: 'Infinitiv endet auf -ire → i-Konjugation (Orange)',
    impSg: ['aud', 'i!'],
    impPl: ['aud', 'ite!'],
    forms: [
      ['aud', 'io'],
      ['aud', 'is'],
      ['aud', 'it'],
      ['aud', 'imus'],
      ['aud', 'itis'],
      ['aud', 'iunt'],
    ],
  },
  {
    id: 'capere',
    inf: 'capere',
    infStem: 'cap',
    infEnd: 'ere',
    firstSg: 'capio',
    meaning: 'fangen, nehmen',
    type: 'Misch-Konjugation (Kons. + i)',
    palette: 'mixed',
    rule: 'Infinitiv & Imperativ wie Konsonantische (Lila) + Präsens wie i-Konjugation (Orange)',
    impSg: ['cap', 'e!'],
    impPl: ['cap', 'ite!'],
    forms: [
      ['cap', 'io'],
      ['cap', 'is'],
      ['cap', 'it'],
      ['cap', 'imus'],
      ['cap', 'itis'],
      ['cap', 'iunt'],
    ],
  },
  {
    id: 'amare',
    inf: 'amare',
    infStem: 'am',
    infEnd: 'are',
    firstSg: 'amo',
    meaning: 'lieben (Hausübung)',
    type: 'a-Konjugation',
    palette: 'blue',
    rule: 'Infinitiv auf -are → a-Konjugation (Blau)',
    impSg: ['am', 'a!'],
    impPl: ['am', 'ate!'],
    forms: [
      ['am', 'o'],
      ['am', 'as'],
      ['am', 'at'],
      ['am', 'amus'],
      ['am', 'atis'],
      ['am', 'ant'],
    ],
  },
  {
    id: 'ridere',
    inf: 'ridere',
    infStem: 'rid',
    infEnd: 'ēre',
    firstSg: 'rideo',
    meaning: 'lachen (Hausübung)',
    type: 'e-Konjugation',
    palette: 'green',
    rule: 'Infinitiv -ere + 1. P. Sg. -eo → e-Konjugation (Grün)',
    impSg: ['rid', 'e!'],
    impPl: ['rid', 'ete!'],
    forms: [
      ['rid', 'eo'],
      ['rid', 'es'],
      ['rid', 'et'],
      ['rid', 'emus'],
      ['rid', 'etis'],
      ['rid', 'ent'],
    ],
  },
  {
    id: 'monere',
    inf: 'monere',
    infStem: 'mon',
    infEnd: 'ēre',
    firstSg: 'moneo',
    meaning: 'mahnen (Hausübung)',
    type: 'e-Konjugation',
    palette: 'green',
    rule: 'Infinitiv -ere + 1. P. Sg. -eo → e-Konjugation (Grün)',
    impSg: ['mon', 'e!'],
    impPl: ['mon', 'ete!'],
    forms: [
      ['mon', 'eo'],
      ['mon', 'es'],
      ['mon', 'et'],
      ['mon', 'emus'],
      ['mon', 'etis'],
      ['mon', 'ent'],
    ],
  },
];

const PERSON_LABELS = [
  '1. Sg. (ich)',
  '2. Sg. (du)',
  '3. Sg. (er/sie/es)',
  '1. Pl. (wir)',
  '2. Pl. (ihr)',
  '3. Pl. (sie)',
];

const LAB_THEME: Record<'blue' | 'green' | 'fuchsia' | 'orange', { box: string; accent: string }> = {
  blue: {
    box: 'bg-blue-100/75 dark:bg-blue-950/55 border-blue-200 dark:border-blue-800/70',
    accent: 'text-blue-700 dark:text-blue-300',
  },
  green: {
    box: 'bg-green-100/75 dark:bg-green-950/50 border-green-200 dark:border-green-800/70',
    accent: 'text-green-700 dark:text-green-300',
  },
  fuchsia: {
    box: 'bg-fuchsia-100/75 dark:bg-fuchsia-950/50 border-fuchsia-200 dark:border-fuchsia-800/70',
    accent: 'text-fuchsia-700 dark:text-fuchsia-300',
  },
  orange: {
    box: 'bg-orange-100/80 dark:bg-orange-950/50 border-orange-200 dark:border-orange-800/70',
    accent: 'text-orange-700 dark:text-orange-300',
  },
};

const LabConjugationDetective: React.FC = () => {
  const [verbId, setVerbId] = useState('capere');
  const spec = VERB_SPECS.find((v) => v.id === verbId) ?? VERB_SPECS[0];

  const baseTone = spec.palette === 'mixed' ? 'fuchsia' : spec.palette;
  const presentTone = spec.palette === 'mixed' ? 'orange' : spec.palette;
  const baseStyle = LAB_THEME[baseTone];
  const presentStyle = LAB_THEME[presentTone];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {VERB_SPECS.map((v) => (
          <button
            key={v.id}
            type="button"
            onClick={() => setVerbId(v.id)}
            className={`px-3 py-1.5 text-xs font-mono rounded-lg border transition-colors cursor-pointer ${
              verbId === v.id
                ? 'bg-blue-700 dark:bg-blue-600 text-white border-blue-700 dark:border-blue-600 font-semibold'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
            }`}
          >
            {v.inf}, {v.firstSg}
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Erkannte Konjugation:{' '}
            </span>
            <strong className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {spec.type}
            </strong>
          </div>
          <span className="text-xs font-mono text-slate-600 dark:text-slate-300">
            {spec.rule}
          </span>
        </div>

        {/* Infinitiv & Imperativ Block (Lila bei Misch-Konjugation) */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Infinitiv &amp; Imperativ
            {spec.palette === 'mixed' && (
              <span className="ml-2 text-fuchsia-700 dark:text-fuchsia-300">
                (wie Konsonantische Konjugation — Lila)
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className={`border rounded-lg p-3 ${baseStyle.box}`}>
              <div className="text-xs text-slate-600 dark:text-slate-400">
                Infinitiv
              </div>
              <div className="font-mono text-lg font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                {spec.infStem}
                <span className={`${baseStyle.accent} underline decoration-2 underline-offset-4`}>
                  {spec.infEnd}
                </span>
              </div>
            </div>
            <div className={`border rounded-lg p-3 ${baseStyle.box}`}>
              <div className="text-xs text-slate-600 dark:text-slate-400">
                Imperativ Sg.
              </div>
              <div className="font-mono text-lg font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                {spec.impSg[0]}
                <span className={baseStyle.accent}>{spec.impSg[1]}</span>
              </div>
            </div>
            <div className={`border rounded-lg p-3 ${baseStyle.box}`}>
              <div className="text-xs text-slate-600 dark:text-slate-400">
                Imperativ Pl.
              </div>
              <div className="font-mono text-lg font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                {spec.impPl[0]}
                <span className={`${baseStyle.accent} underline decoration-2 underline-offset-4`}>
                  {spec.impPl[1]}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Präsens Block (Orange bei Misch-Konjugation) */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Präsens-Formen
            {spec.palette === 'mixed' && (
              <span className="ml-2 text-orange-700 dark:text-orange-300">
                (wie i-Konjugation — Orange)
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {spec.forms.map(([stem, ending], idx) => (
              <div
                key={PERSON_LABELS[idx]}
                className={`border rounded-lg p-3 ${presentStyle.box}`}
              >
                <div className="text-xs text-slate-600 dark:text-slate-400">
                  {PERSON_LABELS[idx]}
                </div>
                <div className="font-mono text-lg font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {stem}
                  <span className={`${presentStyle.accent} font-bold underline decoration-2 underline-offset-4`}>
                    {ending}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-slate-600 dark:text-slate-400">
          <span>
            Bedeutung:{' '}
            <strong className="text-slate-900 dark:text-slate-100">
              {spec.meaning}
            </strong>
          </span>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Unit 07: esse & posse Verschmelzungs-Simulator                             */
/* -------------------------------------------------------------------------- */
const POSSE_STEPS = [
  { person: '1. P. Sg. (ich kann)', esse: 'sum', prefix: 'pot-', merged: 'possum', changed: true, reason: 't vor s wird zu s → pot + sum = possum' },
  { person: '2. P. Sg. (du kannst)', esse: 'es', prefix: 'pot-', merged: 'potes', changed: false, reason: 'Vor Vokal e bleibt pot- unverändert → potes' },
  { person: '3. P. Sg. (er/sie/es kann)', esse: 'est', prefix: 'pot-', merged: 'potest', changed: false, reason: 'Vor Vokal e bleibt pot- unverändert → potest' },
  { person: '1. P. Pl. (wir können)', esse: 'sumus', prefix: 'pot-', merged: 'possumus', changed: true, reason: 't vor s wird zu s → pot + sumus = possumus' },
  { person: '2. P. Pl. (ihr könnt)', esse: 'estis', prefix: 'pot-', merged: 'potestis', changed: false, reason: 'Vor Vokal e bleibt pot- unverändert → potestis' },
  { person: '3. P. Pl. (sie können)', esse: 'sunt', prefix: 'pot-', merged: 'possunt', changed: true, reason: 't vor s wird zu s → pot + sunt = possunt' },
];

const LabPosseSimulator: React.FC = () => {
  const [idx, setIdx] = useState(0);
  const item = POSSE_STEPS[idx];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {POSSE_STEPS.map((s, i) => (
          <button
            key={s.merged}
            type="button"
            onClick={() => setIdx(i)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer transition-colors ${
              idx === i
                ? 'bg-blue-700 dark:bg-blue-600 text-white border-blue-700 dark:border-blue-600'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
            }`}
          >
            {s.person.split(' (')[0]}
          </button>
        ))}
      </div>

      <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="text-xs text-slate-500 dark:text-slate-400">
          {item.person}
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-2xl font-semibold">
          <span className="px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100">
            {item.prefix}
          </span>
          <span className="text-slate-400 dark:text-slate-500">+</span>
          <span className="px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100">
            {item.esse}
          </span>
          <ArrowRight className="w-5 h-5 text-blue-700 dark:text-blue-400" />
          <span className="px-4 py-1.5 bg-blue-700 dark:bg-blue-600 text-white rounded-lg">
            {item.merged}
          </span>
        </div>
        <p className="text-sm text-slate-700 dark:text-slate-300">
          <strong className="font-semibold text-slate-900 dark:text-slate-100">
            {item.changed ? 'Lautregel (t + s → ss): ' : 'Bleibt stabil: '}
          </strong>
          {item.reason}
        </p>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Unit 08: Pronomen- & cum-Baukasten                                         */
/* -------------------------------------------------------------------------- */
const PRONOUN_SPECS = [
  {
    id: '1sg',
    label: '1. Sg. (ich)',
    nom: 'ego',
    dat: 'mihi',
    akk: 'me',
    ablVon: 'a me',
    ablMit: 'mecum',
    poss: 'meus, -a, -um',
    possDeutsch: 'mein',
  },
  {
    id: '2sg',
    label: '2. Sg. (du)',
    nom: 'tu',
    dat: 'tibi',
    akk: 'te',
    ablVon: 'a te',
    ablMit: 'tecum',
    poss: 'tuus, -a, -um',
    possDeutsch: 'dein',
  },
  {
    id: '1pl',
    label: '1. Pl. (wir)',
    nom: 'nos',
    dat: 'nobis',
    akk: 'nos',
    ablVon: 'a nobis',
    ablMit: 'nobiscum',
    poss: 'noster, -tra, -trum',
    possDeutsch: 'unser',
  },
  {
    id: '2pl',
    label: '2. Pl. (ihr)',
    nom: 'vos',
    dat: 'vobis',
    akk: 'vos',
    ablVon: 'a vobis',
    ablMit: 'vobiscum',
    poss: 'vester, -tra, -trum',
    possDeutsch: 'euer',
  },
];

const LabPronounBuilder: React.FC = () => {
  const [personId, setPersonId] = useState('1pl');
  const spec = PRONOUN_SPECS.find((p) => p.id === personId) ?? PRONOUN_SPECS[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {PRONOUN_SPECS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPersonId(p.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
              personId === p.id
                ? 'bg-blue-700 dark:bg-blue-600 text-white border-blue-700 dark:border-blue-600 font-semibold'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Personalpronomen ({spec.label})
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">Nominativ (Betonung)</div>
              <div className="font-mono text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                {spec.nom}
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">Dativ (Wem?)</div>
              <div className="font-mono text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                {spec.dat}
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">Akkusativ (Wen?)</div>
              <div className="font-mono text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                {spec.akk}
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">Ablativ (von …)</div>
              <div className="font-mono text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                {spec.ablVon}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-blue-50/70 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800/70 rounded-xl p-5 space-y-1.5">
            <div className="text-xs font-semibold text-blue-800 dark:text-blue-300">
              Sonderregel: „mit“ → cum hängt hinten an!
            </div>
            <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-100">
              {spec.ablMit}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Merke: Sag niemals „cum {spec.ablVon.replace('a ', '')}“, sondern immer{' '}
              <span className="font-mono font-semibold">{spec.ablMit}</span>!
            </p>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-1.5">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Dazugehöriges Possessivpronomen ({spec.possDeutsch})
            </div>
            <div className="font-mono text-lg font-semibold text-slate-900 dark:text-slate-100">
              {spec.poss}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Passt sich in KNG immer an das Nomen an (wie bonus, -a, -um).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Unit 09: Kasus-Spezial-Labor (Mittelsablativ & Dativ des Besitzers)        */
/* -------------------------------------------------------------------------- */
const LabSpecialCases: React.FC = () => {
  const [instrumentMode, setInstrumentMode] = useState<'thing' | 'person'>('thing');
  const [freeTranslation, setFreeTranslation] = useState(false);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Ablativ ohne Präposition vs. cum („mit“)
          </h4>
          <div className="flex p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setInstrumentMode('thing')}
              className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                instrumentMode === 'thing'
                  ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Sache / Mittel
            </button>
            <button
              type="button"
              onClick={() => setInstrumentMode('person')}
              className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                instrumentMode === 'person'
                  ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Person (Begleitung)
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-2">
          <div className="font-mono text-lg font-semibold text-slate-900 dark:text-slate-100">
            {instrumentMode === 'thing' ? (
              <>
                Romani{' '}
                <span className="text-blue-700 dark:text-blue-400 underline decoration-2 underline-offset-4">
                  gladiis
                </span>{' '}
                pugnant.
              </>
            ) : (
              <>
                Obelix{' '}
                <span className="text-blue-700 dark:text-blue-400 underline decoration-2 underline-offset-4">
                  cum amico suo
                </span>{' '}
                in Romanos pugnat.
              </>
            )}
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300">
            {instrumentMode === 'thing'
              ? 'Die Römer kämpfen mit den Schwertern.'
              : 'Obelix kämpft mit seinem Freund gegen die Römer.'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
            {instrumentMode === 'thing'
              ? 'Ablativus instrumenti (Womit? Wodurch?) → KEIN "cum"!'
              : 'Personen sind kein Werkzeug → IMMER "cum + Ablativ"!'}
          </p>
        </div>
      </div>

      <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Dativus possessivus-Umformer
          </h4>
          <button
            type="button"
            onClick={() => setFreeTranslation((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-blue-700 dark:text-blue-400 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>
              {freeTranslation ? 'Wörtlich zeigen' : 'Mit „haben“ übersetzen'}
            </span>
          </button>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-2">
          <div className="font-mono text-lg font-semibold text-slate-900 dark:text-slate-100">
            <span className="text-blue-700 dark:text-blue-400">Romanis</span> sunt
            multi di et deae.
          </div>
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
            {freeTranslation
              ? 'Freies Deutsch: Die Römer haben viele Götter und Göttinnen.'
              : 'Wörtlich (Rohform): Den Römern sind viele Götter und Göttinnen.'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
            {freeTranslation
              ? 'Romanis (Dativ) wurde zum Subjekt ("Die Römer"), sunt wurde zu "haben"!'
              : 'Klicke oben rechts, um die freie Übersetzung mit "haben" zu sehen.'}
          </p>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Unit 10: Zeitergänzungen & Römischer Tag / Nachtwachen                     */
/* -------------------------------------------------------------------------- */
const TIME_EXPR_SAMPLES = [
  {
    id: 'quindecim',
    kind: 'akk' as const,
    latin: 'Romulus et Remus quindecim annos apud Larentiam vivunt.',
    focus: 'quindecim annos',
    german: 'Romulus & Remus leben fünfzehn Jahre (lang) bei Larentia.',
    question: 'Wie lange?',
    caseLabel: 'Akkusativ der Zeit (accusativus temporis)',
    note: 'Zeitdauer! Endung -os (Akk. Pl. m.) ohne Präposition.',
  },
  {
    id: 'anno15',
    kind: 'abl' as const,
    latin: 'Sed pueri anno decimo quinto Larentiam relinquunt.',
    focus: 'anno decimo quinto',
    german: 'Aber die Buben verlassen im fünfzehnten Jahr Larentia.',
    question: 'Wann?',
    caseLabel: 'Ablativ der Zeit (ablativus temporis)',
    note: 'Zeitpunkt! Im Deutschen „im“, im Lateinischen KEIN „in“!',
  },
  {
    id: 'vita',
    kind: 'akk' as const,
    latin: 'totam meam vitam',
    focus: 'totam meam vitam',
    german: 'mein ganzes Leben (lang)',
    question: 'Wie lange?',
    caseLabel: 'Akkusativ der Zeit (accusativus temporis)',
    note: 'Zeitspanne im Akkusativ Singular (-am).',
  },
  {
    id: 'horas',
    kind: 'akk' as const,
    latin: 'tres horas',
    focus: 'tres horas',
    german: 'drei Stunden (lang)',
    question: 'Wie lange?',
    caseLabel: 'Akkusativ der Zeit (accusativus temporis)',
    note: 'Zeitdauer im Akkusativ Plural (-as).',
  },
  {
    id: 'domini',
    kind: 'abl' as const,
    latin: 'anno Domini',
    focus: 'anno Domini',
    german: 'im Jahre des Herrn',
    question: 'Wann?',
    caseLabel: 'Ablativ der Zeit (ablativus temporis)',
    note: 'Zeitpunkt im Ablativ Singular (-o), kein „in“!',
  },
  {
    id: 'poenico',
    kind: 'abl' as const,
    latin: 'bello Poenico',
    focus: 'bello Poenico',
    german: 'im Punischen Krieg',
    question: 'Wann?',
    caseLabel: 'Ablativ der Zeit (ablativus temporis)',
    note: 'Zeitpunkt im Ablativ Singular (-o), kein „in“!',
  },
  {
    id: 'prima',
    kind: 'abl' as const,
    latin: 'prima hora',
    focus: 'prima hora',
    german: 'um / in der ersten Stunde',
    question: 'Wann?',
    caseLabel: 'Ablativ der Zeit (ablativus temporis)',
    note: 'Zeitpunkt im Ablativ Singular (-a/-ā), kein „in“!',
  },
];

const ROMAN_SEASONS = [
  {
    id: 'equinox',
    label: '21. März & 23. Sept.',
    subtitle: 'Tagundnachtgleiche',
    daylight: '12 moderne Stunden',
    hourMinutes: '60 Minuten',
    nightWatch: '3 Stunden (180 Min.)',
    explanation: 'Tag und Nacht sind gleich lang (je 12 moderne Stunden). Geteilt durch 12 römische Stunden ergibt exakt 60 Minuten pro Tagesstunde.',
  },
  {
    id: 'summer',
    label: '21. Juni',
    subtitle: 'Sommersonnenwende (längster Tag)',
    daylight: 'ca. 15 moderne Stunden (in Rom)',
    hourMinutes: 'ca. 75 Minuten',
    nightWatch: 'ca. 2 Std. 15 Min.',
    explanation: 'Weil der helle Tag länger ist, aber trotzdem in 12 Tagesstunden eingeteilt wird, dehnt sich jede Tagesstunde auf ca. 75 Minuten aus.',
  },
  {
    id: 'winter',
    label: '21. Dezember',
    subtitle: 'Wintersonnenwende (kürzester Tag)',
    daylight: 'ca. 9 moderne Stunden (in Rom)',
    hourMinutes: 'ca. 45 Minuten',
    nightWatch: 'ca. 3 Std. 45 Min.',
    explanation: 'Am kürzesten Tag bleiben nur ca. 9 Stunden Tageslicht – geteilt durch 12 römische Stunden schrumpft jede Tagesstunde auf ca. 45 Minuten.',
  },
];

const LabTimeExpressions: React.FC = () => {
  const [sampleId, setSampleId] = useState(TIME_EXPR_SAMPLES[0].id);
  const [seasonId, setSeasonId] = useState(ROMAN_SEASONS[0].id);
  const [dayOrNight, setDayOrNight] = useState<'dies' | 'nox'>('dies');

  const sample =
    TIME_EXPR_SAMPLES.find((s) => s.id === sampleId) ?? TIME_EXPR_SAMPLES[0];
  const season =
    ROMAN_SEASONS.find((s) => s.id === seasonId) ?? ROMAN_SEASONS[0];

  return (
    <div className="space-y-6">
      {/* Teil 1: Akkusativ vs. Ablativ der Zeit */}
      <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="space-y-1">
          <h4 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Zeitergänzungs-Prüfer: Wie lange? vs. Wann?
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Wähle ein Beispiel vom Merkblatt und prüfe Kasus, Frageprobe und die „ohne in“-Regel:
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {TIME_EXPR_SAMPLES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSampleId(item.id)}
              className={`px-3 py-1.5 text-xs font-mono rounded-lg border transition-colors cursor-pointer ${
                sampleId === item.id
                  ? 'bg-blue-700 dark:bg-blue-600 text-white border-blue-700 dark:border-blue-600 font-semibold'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {item.focus}
            </button>
          ))}
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-7 space-y-2">
            <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
              Frage: {sample.question} → {sample.caseLabel}
            </div>
            <div className="font-mono text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-100">
              {sample.latin}
            </div>
            <div className="text-sm text-slate-700 dark:text-slate-300">
              → {sample.german}
            </div>
          </div>

          <div className="md:col-span-5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg p-3.5 space-y-1">
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Merkhilfe
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {sample.note}
            </p>
          </div>
        </div>
      </div>

      {/* Teil 2: Römischer Tag (dies) & Nachtwachen (nox) */}
      <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Römischer Tag (dies) &amp; Römische Nacht (nox)
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Tag = immer 12 Stunden (hora prima bis hora duodecima) · Nacht = 4 Nachtwachen zu je 3 Stunden
            </p>
          </div>

          <div className="flex p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setDayOrNight('dies')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                dayOrNight === 'dies'
                  ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              DIES (Tag · 12 Std.)
            </button>
            <button
              type="button"
              onClick={() => setDayOrNight('nox')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                dayOrNight === 'nox'
                  ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              NOX (Nacht · 4 Wachen)
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {ROMAN_SEASONS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSeasonId(s.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                seasonId === s.id
                  ? 'bg-blue-700 dark:bg-blue-600 text-white border-blue-700 dark:border-blue-600 font-semibold'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {dayOrNight === 'dies' ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div className="bg-slate-50 dark:bg-slate-800/70 rounded-lg p-3 border border-slate-200 dark:border-slate-700">
                <div className="text-xs text-slate-500 dark:text-slate-400">Datum / Anlass</div>
                <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {season.label}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{season.subtitle}</div>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800/70 rounded-lg p-3 border border-slate-200 dark:border-slate-700">
                <div className="text-xs text-slate-500 dark:text-slate-400">Helles Tageslicht</div>
                <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {season.daylight}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">geteilt durch 12 Stunden</div>
              </div>
              <div className="bg-blue-50 dark:bg-blue-950/50 rounded-lg p-3 border border-blue-200 dark:border-blue-800">
                <div className="text-xs text-blue-700 dark:text-blue-400 font-medium">
                  Länge von 1 Tagesstunde
                </div>
                <div className="font-mono text-xl font-semibold text-blue-800 dark:text-blue-200 mt-0.5">
                  {season.hourMinutes}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
                <span>hora prima (Sonnenaufgang)</span>
                <span>Mittag (hora sexta)</span>
                <span>hora duodecima (Sonnenuntergang)</span>
              </div>
              <div className="grid grid-cols-12 gap-1">
                {Array.from({ length: 12 }, (_, idx) => (
                  <div
                    key={idx}
                    className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 rounded py-2 text-center text-xs font-mono font-semibold text-amber-800 dark:text-amber-300 tabular-nums"
                  >
                    {idx + 1}.
                  </div>
                ))}
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {season.explanation}
            </p>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              {[1, 2, 3, 4].map((w) => (
                <div
                  key={w}
                  className="bg-slate-900 dark:bg-slate-800 text-slate-100 rounded-lg p-3.5 border border-slate-700 space-y-1"
                >
                  <div className="text-xs text-blue-300 font-semibold">
                    {w}. Nachtwache
                  </div>
                  <div className="font-mono text-sm font-semibold">
                    3 röm. Nachtstunden
                  </div>
                  <div className="text-xs text-slate-400">
                    Dauer ({season.label.split('&')[0].trim()}): {season.nightWatch}
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Die römische Nacht (<span className="font-mono">nox</span>) von Sonnenuntergang bis Sonnenaufgang wird in genau <strong>4 Nachtwachen zu je 3 Stunden</strong> eingeteilt.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export const GrammarLab: React.FC<GrammarLabProps> = ({ unitId }) => {
  switch (unitId) {
    case 'unit-01':
      return <LabFachwoerter />;
    case 'unit-02':
      return <LabSentenceDetective />;
    case 'unit-03':
      return <LabDeclensionBuilder />;
    case 'unit-04':
      return <LabVocativeImperative />;
    case 'unit-05':
      return <LabPrepositions />;
    case 'unit-06':
      return <LabConjugationDetective />;
    case 'unit-07':
      return <LabPosseSimulator />;
    case 'unit-08':
      return <LabPronounBuilder />;
    case 'unit-09':
      return <LabSpecialCases />;
    case 'unit-10':
      return <LabTimeExpressions />;
    default:
      return null;
  }
};
