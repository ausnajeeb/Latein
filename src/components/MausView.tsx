import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Eye,
  HelpCircle,
  RotateCcw,
  Shuffle,
  Table2,
  XCircle,
} from 'lucide-react';
import {
  buildFiveConjugationsTasks,
  buildFormDeterminationItems,
  buildMausWordItems,
  buildNounTableTask,
  buildVerbTableTask,
  CASE_GRID_OPTIONS,
  CaseId,
  createFreshMausSeed,
  createMulberry32,
  evaluateGermanSentenceTranslation,
  evaluateMausGermanMeaning,
  FIVE_CONJUGATIONS,
  MAUS_SENTENCES,
  MausFormDeterminationItem,
  MausNounItem,
  MausSentenceQuestion,
  MausTableTask,
  MausVerbItem,
  MausWordItem,
  normalizeLatinText,
  RegularConjugation,
  seededShuffle,
} from '../data/mausData';
import {
  extractGermanMeaningParts,
  stripMeaningNumbers,
} from '../data/vocabMeanings';
import { VOCAB_LESSONS } from '../data/vocabularyData';
import { emitDesignAnswerEffect } from '../utils/designFeedback';
import { useUndoHistory } from '../utils/undoContext';

const ALL_LESSON_NUMBERS = VOCAB_LESSONS.map((l) => l.lesson);

type MausSectionMode = 'mix' | 'words' | 'forms' | 'tables' | 'conjugations' | 'sentences';
type CueMode = 'german' | 'latin' | 'mixed';

const CONJUGATION_OPTIONS: MausVerbItem['conjugation'][] = [
  'a-Konjugation',
  'e-Konjugation',
  'Konsonantische Konjugation',
  'i-Konjugation',
  'Mischkonjugation',
  'Unregelmäßig',
];

const DECLENSION_OPTIONS = [
  'a-Deklination',
  'o-Deklination',
  '3. Deklination',
] as const;

const GENUS_OPTIONS: { value: MausNounItem['genus']; label: string }[] = [
  { value: 'm.', label: 'Maskulin (m.)' },
  { value: 'f.', label: 'Feminin (f.)' },
  { value: 'n.', label: 'Neutrum (n.)' },
];

const PREP_CASE_OPTIONS = [
  'Akkusativ (+4)',
  'Ablativ (+6)',
  'Akkusativ oder Ablativ',
] as const;

type MixSectionKey = 'words' | 'forms' | 'tables' | 'conjugations' | 'sentences';

function hashSort<T>(items: T[], seed: number): T[] {
  return seededShuffle(items, seed);
}

function isLatinFieldMatch(userInput: string, expected: string): boolean {
  const u = normalizeLatinText(userInput);
  const e = normalizeLatinText(expected);
  if (!u || !e) return false;
  if (u === e) return true;
  // Also allow variant parts like "a, ab" -> "a" or "ab", "ex, e" -> "ex" or "e"
  if (e.includes(',')) {
    const parts = e.split(',').map((p) => p.trim());
    if (parts.includes(u)) return true;
  }
  return false;
}

/* -------------------------------------------------------------------------- */
/* 1. Stammformen & Wortarten Card                                            */
/* -------------------------------------------------------------------------- */
const MausWordCard: React.FC<{
  item: MausWordItem;
  cueSide: 'german' | 'latin';
  indexNumber: number;
  onScored: (id: string, ok: boolean) => void;
}> = ({ item, cueSide, indexNumber, onScored }) => {
  const [fieldA, setFieldA] = useState('');
  const [fieldB, setFieldB] = useState('');
  const [fieldC, setFieldC] = useState('');
  const [fieldD, setFieldD] = useState('');
  const [fieldE, setFieldE] = useState('');
  const [checked, setChecked] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const kindLabel =
    item.kind === 'verb'
      ? 'Verb'
      : item.kind === 'noun'
        ? 'Nomen (Substantiv)'
        : item.kind === 'adjective'
          ? 'Adjektiv (Singular)'
          : 'Präposition';

  const handleReset = () => {
    setFieldA('');
    setFieldB('');
    setFieldC('');
    setFieldD('');
    setFieldE('');
    setChecked(false);
    setRevealed(false);
  };

  const cleanGerman = useMemo(() => stripMeaningNumbers(item.german), [item.german]);
  const meaningCount = useMemo(
    () => extractGermanMeaningParts(item.german).length,
    [item.german]
  );

  // Evaluate German meaning field (supports 1 or multiple translations + shows missing ones)
  const germanEval = useMemo(() => {
    const rawVal = item.kind === 'adjective' ? fieldD : fieldC;
    return evaluateMausGermanMeaning(rawVal, item.german);
  }, [item.kind, item.german, fieldC, fieldD]);

  // Compute field correctness cleanly
  const checkResults = useMemo(() => {
    if (item.kind === 'verb') {
      const infOk = cueSide === 'latin' ? true : isLatinFieldMatch(fieldA, item.infinitive);
      const sgOk = isLatinFieldMatch(fieldB, item.firstPersonSg);
      const gerOk = cueSide === 'german' ? true : germanEval.isCorrect;
      const conjOk = fieldD === item.conjugation;
      return {
        results: [infOk, sgOk, gerOk, conjOk],
        allOk: infOk && sgOk && gerOk && conjOk,
      };
    }
    if (item.kind === 'noun') {
      const nomOk = cueSide === 'latin' ? true : isLatinFieldMatch(fieldA, item.nominative);
      const genOk = isLatinFieldMatch(fieldB, item.genitive);
      const gerOk = cueSide === 'german' ? true : germanEval.isCorrect;
      const expectedDecl = item.declension.startsWith('o-Deklination')
        ? 'o-Deklination'
        : item.declension;
      const declOk = fieldD === expectedDecl;
      const genusOk = fieldE === item.genus;
      return {
        results: [nomOk, genOk, gerOk, declOk, genusOk],
        allOk: nomOk && genOk && gerOk && declOk && genusOk,
      };
    }
    if (item.kind === 'adjective') {
      const mOk = cueSide === 'latin' ? true : isLatinFieldMatch(fieldA, item.masc);
      const fOk = isLatinFieldMatch(fieldB, item.fem);
      const nOk = isLatinFieldMatch(fieldC, item.neut);
      const gerOk = cueSide === 'german' ? true : germanEval.isCorrect;
      return {
        results: [mOk, fOk, nOk, gerOk],
        allOk: mOk && fOk && nOk && gerOk,
      };
    }
    // Preposition
    const prepOk = cueSide === 'latin' ? true : isLatinFieldMatch(fieldA, item.prep);
    const caseOk = fieldB === item.requiredCase;
    const gerOk = cueSide === 'german' ? true : germanEval.isCorrect;
    return {
      results: [prepOk, caseOk, gerOk],
      allOk: prepOk && caseOk && gerOk,
    };
  }, [item, cueSide, fieldA, fieldB, fieldC, fieldD, fieldE, germanEval.isCorrect]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setChecked(true);
    onScored(item.id, checkResults.allOk);
  };

  const handleReveal = () => {
    if (item.kind === 'verb') {
      setFieldA(item.infinitive);
      setFieldB(item.firstPersonSg);
      setFieldC(cleanGerman);
      setFieldD(item.conjugation);
    } else if (item.kind === 'noun') {
      setFieldA(item.nominative);
      setFieldB(item.genitive);
      setFieldC(cleanGerman);
      setFieldD(
        item.declension.startsWith('o-Deklination')
          ? 'o-Deklination'
          : item.declension
      );
      setFieldE(item.genus);
    } else if (item.kind === 'adjective') {
      setFieldA(item.masc);
      setFieldB(item.fem);
      setFieldC(item.neut);
      setFieldD(cleanGerman);
    } else {
      setFieldA(item.prep);
      setFieldB(item.requiredCase);
      setFieldC(cleanGerman);
    }
    setRevealed(true);
    setChecked(true);
  };

  const renderFieldStatus = (
    idx: number,
    expected: string,
    extraMissingMeanings?: string[]
  ) => {
    if (!checked) return null;
    const ok = checkResults.results[idx];
    return (
      <div
        className={`mt-1 text-xs space-y-0.5 ${
          ok
            ? 'text-emerald-700 dark:text-emerald-400'
            : 'text-rose-700 dark:text-rose-400'
        }`}
      >
        <div className="flex items-center gap-1">
          {ok ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>Richtig</span>
            </>
          ) : (
            <>
              <XCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Lösung: {expected}</span>
            </>
          )}
        </div>
        {ok && !revealed && extraMissingMeanings && extraMissingMeanings.length > 0 && (
          <div className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
            Weitere Übersetzungen: {extraMissingMeanings.join(' · ')}
          </div>
        )}
      </div>
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span>
          Aufgabe {indexNumber} · Lektion {item.lesson} ·{' '}
          <strong className="font-semibold text-blue-700 dark:text-blue-400">
            {kindLabel}
          </strong>
        </span>
        {checked && (
          <span
            className={`font-semibold inline-flex items-center gap-1 ${
              checkResults.allOk
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-rose-700 dark:text-rose-400'
            }`}
          >
            {checkResults.allOk ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Komplett richtig</span>
              </>
            ) : (
              <>
                <XCircle className="w-3.5 h-3.5" />
                <span>{revealed ? 'Lösung aufgedeckt' : 'Prüfe die Markierungen'}</span>
              </>
            )}
          </span>
        )}
      </div>

      {/* Prompt Header */}
      <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 rounded-lg px-4 py-3">
        <div className="text-xs text-slate-500 dark:text-slate-400">
          Vorgegeben ({cueSide === 'german' ? 'Deutsche Bedeutung' : 'Lateinische Grundform'}):
        </div>
        <div className="text-lg font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
          {cueSide === 'german'
            ? cleanGerman
            : item.kind === 'verb'
              ? item.infinitive
              : item.kind === 'noun'
                ? item.nominative
                : item.kind === 'adjective'
                  ? item.masc
                  : item.prep}
        </div>
        {cueSide === 'latin' && meaningCount > 1 && (
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Mehrere Bedeutungen möglich – eine reicht, du kannst aber auch mehrere (mit Komma) eintragen.
          </div>
        )}
      </div>

      {/* Fields by Word Type */}
      {item.kind === 'verb' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              1. Infinitiv
            </label>
            <input
              type="text"
              value={cueSide === 'latin' ? item.infinitive : fieldA}
              disabled={cueSide === 'latin' || revealed}
              onChange={(e) => setFieldA(e.target.value)}
              placeholder="z. B. venire"
              className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 disabled:opacity-75 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-700 dark:focus:border-blue-400 focus:outline-none"
            />
            {cueSide !== 'latin' && renderFieldStatus(0, item.infinitive)}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              2. 1. Person Sg. (Präsens)
            </label>
            <input
              type="text"
              value={fieldB}
              disabled={revealed}
              onChange={(e) => setFieldB(e.target.value)}
              placeholder="z. B. venio"
              className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 disabled:opacity-75 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-700 dark:focus:border-blue-400 focus:outline-none"
            />
            {renderFieldStatus(1, item.firstPersonSg)}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              3. Deutsche Bedeutung
            </label>
            <input
              type="text"
              value={cueSide === 'german' ? cleanGerman : fieldC}
              disabled={cueSide === 'german' || revealed}
              onChange={(e) => setFieldC(e.target.value)}
              placeholder={meaningCount > 1 ? '1 oder mehrere Bedeutungen …' : 'Bedeutung …'}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 disabled:opacity-75 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-700 dark:focus:border-blue-400 focus:outline-none"
            />
            {cueSide !== 'german' &&
              renderFieldStatus(2, cleanGerman, germanEval.missingMeanings)}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              4. Konjugationsart
            </label>
            <select
              value={fieldD}
              disabled={revealed}
              onChange={(e) => setFieldD(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 disabled:opacity-75 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-700 dark:focus:border-blue-400 focus:outline-none"
            >
              <option value="">Bitte wählen …</option>
              {CONJUGATION_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            {renderFieldStatus(3, item.conjugation)}
          </div>
        </div>
      )}

      {item.kind === 'noun' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              1. Nominativ ({item.numberRestriction === 'plural-only' ? 'Pl.' : 'Sg.'})
            </label>
            <input
              type="text"
              value={cueSide === 'latin' ? item.nominative : fieldA}
              disabled={cueSide === 'latin' || revealed}
              onChange={(e) => setFieldA(e.target.value)}
              placeholder="z. B. amica"
              className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 disabled:opacity-75 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-700 dark:focus:border-blue-400 focus:outline-none"
            />
            {cueSide !== 'latin' && renderFieldStatus(0, item.nominative)}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              2. Genitiv ({item.numberRestriction === 'plural-only' ? 'Pl.' : 'Sg.'})
            </label>
            <input
              type="text"
              value={fieldB}
              disabled={revealed}
              onChange={(e) => setFieldB(e.target.value)}
              placeholder="z. B. amicae"
              className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 disabled:opacity-75 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-700 dark:focus:border-blue-400 focus:outline-none"
            />
            {renderFieldStatus(1, item.genitive)}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              3. Deutsche Übersetzung
            </label>
            <input
              type="text"
              value={cueSide === 'german' ? cleanGerman : fieldC}
              disabled={cueSide === 'german' || revealed}
              onChange={(e) => setFieldC(e.target.value)}
              placeholder={meaningCount > 1 ? '1 oder mehrere Übersetzungen …' : 'Übersetzung …'}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 disabled:opacity-75 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-700 dark:focus:border-blue-400 focus:outline-none"
            />
            {cueSide !== 'german' &&
              renderFieldStatus(2, cleanGerman, germanEval.missingMeanings)}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              4. Deklinationsart
            </label>
            <select
              value={fieldD}
              disabled={revealed}
              onChange={(e) => setFieldD(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 disabled:opacity-75 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-700 dark:focus:border-blue-400 focus:outline-none"
            >
              <option value="">Bitte wählen …</option>
              {DECLENSION_OPTIONS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            {renderFieldStatus(
              3,
              item.declension.startsWith('o-Deklination')
                ? 'o-Deklination'
                : item.declension
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              5. Geschlecht (Genus)
            </label>
            <select
              value={fieldE}
              disabled={revealed}
              onChange={(e) => setFieldE(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 disabled:opacity-75 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-700 dark:focus:border-blue-400 focus:outline-none"
            >
              <option value="">Geschlecht …</option>
              {GENUS_OPTIONS.map((g) => (
                <option key={g.value} value={g.value}>
                  {g.label}
                </option>
              ))}
            </select>
            {renderFieldStatus(
              4,
              GENUS_OPTIONS.find((g) => g.value === item.genus)?.label ?? item.genus
            )}
          </div>
        </div>
      )}

      {item.kind === 'adjective' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                1. Maskulin (Sg.)
              </label>
              <input
                type="text"
                value={cueSide === 'latin' ? item.masc : fieldA}
                disabled={cueSide === 'latin' || revealed}
                onChange={(e) => setFieldA(e.target.value)}
                placeholder="z. B. bonus"
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 disabled:opacity-75 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-700 dark:focus:border-blue-400 focus:outline-none"
              />
              {cueSide !== 'latin' && renderFieldStatus(0, item.masc)}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                2. Feminin (Sg.)
              </label>
              <input
                type="text"
                value={fieldB}
                disabled={revealed}
                onChange={(e) => setFieldB(e.target.value)}
                placeholder="z. B. bona"
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 disabled:opacity-75 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-700 dark:focus:border-blue-400 focus:outline-none"
              />
              {renderFieldStatus(1, item.fem)}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                3. Neutrum (Sg.)
              </label>
              <input
                type="text"
                value={fieldC}
                disabled={revealed}
                onChange={(e) => setFieldC(e.target.value)}
                placeholder="z. B. bonum"
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 disabled:opacity-75 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-700 dark:focus:border-blue-400 focus:outline-none"
              />
              {renderFieldStatus(2, item.neut)}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                4. Deutsche Bedeutung
              </label>
              <input
                type="text"
                value={cueSide === 'german' ? cleanGerman : fieldD}
                disabled={cueSide === 'german' || revealed}
                onChange={(e) => setFieldD(e.target.value)}
                placeholder={meaningCount > 1 ? '1 oder mehrere Bedeutungen …' : 'Bedeutung …'}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 disabled:opacity-75 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-700 dark:focus:border-blue-400 focus:outline-none"
              />
              {cueSide !== 'german' &&
                renderFieldStatus(3, cleanGerman, germanEval.missingMeanings)}
            </div>
          </div>
          {checked && item.note && (
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Hinweis: {item.note}
            </p>
          )}
        </div>
      )}

      {item.kind === 'preposition' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                1. Präposition
              </label>
              <input
                type="text"
                value={cueSide === 'latin' ? item.prep : fieldA}
                disabled={cueSide === 'latin' || revealed}
                onChange={(e) => setFieldA(e.target.value)}
                placeholder="z. B. cum"
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 disabled:opacity-75 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-700 dark:focus:border-blue-400 focus:outline-none"
              />
              {cueSide !== 'latin' && renderFieldStatus(0, item.prep)}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                2. Verlangter Fall (Kasus)
              </label>
              <select
                value={fieldB}
                disabled={revealed}
                onChange={(e) => setFieldB(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 disabled:opacity-75 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-700 dark:focus:border-blue-400 focus:outline-none"
              >
                <option value="">Fall wählen …</option>
                {PREP_CASE_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {renderFieldStatus(1, item.requiredCase)}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                3. Deutsche Bedeutung
              </label>
              <input
                type="text"
                value={cueSide === 'german' ? cleanGerman : fieldC}
                disabled={cueSide === 'german' || revealed}
                onChange={(e) => setFieldC(e.target.value)}
                placeholder={meaningCount > 1 ? '1 oder mehrere Bedeutungen …' : 'Bedeutung …'}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 disabled:opacity-75 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-700 dark:focus:border-blue-400 focus:outline-none"
              />
              {cueSide !== 'german' &&
                renderFieldStatus(2, cleanGerman, germanEval.missingMeanings)}
            </div>
          </div>
          {checked && (
            <p className="text-xs text-slate-600 dark:text-slate-400">{item.hint}</p>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors cursor-pointer"
          >
            Prüfen
          </button>
          <button
            type="button"
            onClick={handleReveal}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Lösung zeigen</span>
          </button>
        </div>

        {(checked || revealed) && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Neu versuchen</span>
          </button>
        )}
      </div>
    </form>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Formen bestimmen (inkl. mehrdeutiger Endungen / 2+ Möglichkeiten!)      */
/* -------------------------------------------------------------------------- */
const MausFormCard: React.FC<{
  item: MausFormDeterminationItem;
  indexNumber: number;
  onScored: (id: string, ok: boolean) => void;
}> = ({ item, indexNumber, onScored }) => {
  const [selected, setSelected] = useState<CaseId[]>([]);
  const [checked, setChecked] = useState(false);

  const toggleCase = (id: CaseId) => {
    if (checked) return;
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const isExactMatch = useMemo(() => {
    if (selected.length !== item.validCases.length) return false;
    return item.validCases.every((c) => selected.includes(c));
  }, [selected, item.validCases]);

  const handleCheck = () => {
    setChecked(true);
    onScored(item.id, isExactMatch);
  };

  const handleReset = () => {
    setSelected([]);
    setChecked(false);
  };

  const sgOptions = CASE_GRID_OPTIONS.slice(0, 5);
  const plOptions = CASE_GRID_OPTIONS.slice(5, 10);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span>
          Aufgabe {indexNumber} · Lektion {item.lesson} · Formenbestimmung ({item.declensionLabel})
        </span>
        <span className="font-mono text-slate-600 dark:text-slate-300">
          Grundform: {item.baseEntry} ({stripMeaningNumbers(item.german)})
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 rounded-lg px-4 py-3.5">
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Bestimme alle möglichen Fälle (Kasus + Numerus) für:
          </div>
          <div className="text-2xl font-mono font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
            {item.form}
          </div>
        </div>
        <div className="text-xs text-slate-600 dark:text-slate-300 max-w-xs">
          Tipp: Wenn eine Endung mehrfach vorkommt, wähle{' '}
          <strong className="font-semibold">alle Möglichkeiten</strong> (z. B. 2 oder 3
          Felder) aus.
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { title: 'Singular', options: sgOptions },
          { title: 'Plural', options: plOptions },
        ].map((group) => (
          <div key={group.title} className="space-y-2">
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {group.title}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {group.options.map((opt) => {
                const isPicked = selected.includes(opt.id);
                const isValid = item.validCases.includes(opt.id);

                let style =
                  'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700';
                if (!checked && isPicked) {
                  style =
                    'bg-blue-50 dark:bg-blue-950/70 border-blue-600 dark:border-blue-500 text-blue-900 dark:text-blue-200 font-semibold';
                } else if (checked) {
                  if (isValid && isPicked) {
                    style =
                      'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-semibold';
                  } else if (isValid && !isPicked) {
                    style =
                      'bg-amber-50 dark:bg-amber-950/50 border-amber-500 text-amber-900 dark:text-amber-200 font-semibold';
                  } else if (!isValid && isPicked) {
                    style =
                      'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-900 dark:text-rose-200 font-semibold';
                  }
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={isPicked}
                    disabled={checked}
                    onClick={() => toggleCase(opt.id)}
                    className={`flex items-center justify-between gap-2 px-3 py-2 text-xs rounded-lg border transition-colors cursor-pointer disabled:cursor-default ${style}`}
                  >
                    <span>{opt.label}</span>
                    {checked && isValid && (
                      <span className="text-[11px]">✓</span>
                    )}
                    {checked && !isValid && isPicked && (
                      <span className="text-[11px]">✗</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {checked && (
        <div
          className={`flex items-start gap-2.5 rounded-lg p-3.5 text-sm border ${
            isExactMatch
              ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-200 border-emerald-200/70 dark:border-emerald-900'
              : 'bg-amber-50 dark:bg-amber-950/50 text-amber-950 dark:text-amber-200 border-amber-200/70 dark:border-amber-900'
          }`}
        >
          {isExactMatch ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 mt-0.5 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-amber-700 dark:text-amber-400 mt-0.5 shrink-0" />
          )}
          <div className="space-y-1">
            <div className="font-semibold">
              {isExactMatch
                ? 'Alle Möglichkeiten richtig erkannt!'
                : 'Fast – achte auf alle möglichen Fälle (grün/gelb markiert):'}
            </div>
            <p className="text-xs leading-relaxed">{item.ambiguityExplanation}</p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        <button
          type="button"
          disabled={selected.length === 0 || checked}
          onClick={handleCheck}
          className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:bg-slate-300 dark:disabled:bg-slate-700 rounded-lg transition-colors cursor-pointer"
        >
          Auswahl prüfen ({selected.length} gewählt)
        </button>

        {checked && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Neu versuchen</span>
          </button>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Durchdeklinieren (Sg./Pl.) & Konjugieren (Präsens) Card                 */
/* -------------------------------------------------------------------------- */
const PRONOUN_CUE_BY_PERSON: Record<string, string> = {
  'Imperativ Sg.': 'Befehl (1 Person)',
  'Imperativ Pl.': 'Befehl (mehrere)',
  '1. Person Sg.': 'ich …',
  '2. Person Sg.': 'du …',
  '3. Person Sg.': 'er / sie / es …',
  '1. Person Pl.': 'wir …',
  '2. Person Pl.': 'ihr …',
  '3. Person Pl.': 'sie …',
};

const MausTableCard: React.FC<{
  task: MausTableTask;
  indexNumber: number;
  includeImperative?: boolean;
  onScored: (id: string, ok: boolean) => void;
}> = ({ task, indexNumber, includeImperative = false, onScored }) => {
  const defaultScope =
    task.kind === 'noun-table'
      ? task.noun.numberRestriction === 'plural-only'
        ? 'pl'
        : task.noun.numberRestriction === 'singular-only'
          ? 'sg'
          : 'both'
      : 'both';

  const [scope, setScope] = useState<'sg' | 'pl' | 'both'>(defaultScope);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);

  const visibleVerbRows = useMemo(() => {
    if (task.kind !== 'verb-table') return [];
    return task.rows.filter((r) => includeImperative || !r.isImperative);
  }, [task, includeImperative]);

  const setVal = (key: string, val: string) => {
    setInputs((prev) => ({ ...prev, [key]: val }));
  };

  const resetAll = () => {
    setInputs({});
    setChecked(false);
  };

  const activeCells = useMemo(() => {
    const cells: { key: string; expected: string }[] = [];
    if (task.kind === 'noun-table') {
      task.rows.forEach((r, idx) => {
        if ((scope === 'sg' || scope === 'both') && r.sgExpected) {
          cells.push({ key: `sg-${idx}`, expected: r.sgExpected });
        }
        if ((scope === 'pl' || scope === 'both') && r.plExpected) {
          cells.push({ key: `pl-${idx}`, expected: r.plExpected });
        }
      });
    } else {
      visibleVerbRows.forEach((r, idx) => {
        cells.push({ key: `v-${idx}`, expected: r.expected });
      });
    }
    return cells;
  }, [task, scope, visibleVerbRows]);

  const scoreInfo = useMemo(() => {
    let okCount = 0;
    for (const c of activeCells) {
      if (isLatinFieldMatch(inputs[c.key] ?? '', c.expected)) {
        okCount++;
      }
    }
    return {
      okCount,
      total: activeCells.length,
      allOk: activeCells.length > 0 && okCount === activeCells.length,
    };
  }, [activeCells, inputs]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setChecked(true);
    onScored(task.id, scoreInfo.allOk);
  };

  const handleReveal = () => {
    const next: Record<string, string> = {};
    for (const c of activeCells) {
      next[c.key] = c.expected;
    }
    setInputs(next);
    setChecked(true);
  };

  const displayVerbInfinitive =
    task.kind === 'verb-table'
      ? task.verb.infinitive.replace(/[ēé]/g, 'e')
      : '';

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        {task.kind === 'noun-table' ? (
          <div className="space-y-0.5">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Aufgabe {indexNumber} · Lektion {task.lesson} ·{' '}
              <strong className="font-semibold text-blue-700 dark:text-blue-400">
                Durchdeklinieren ({task.noun.declension})
              </strong>
            </p>
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              {`${task.noun.nominative}, ${task.noun.genitive} (${task.noun.genus}) — „${stripMeaningNumbers(task.noun.german)}“`}
            </h3>
          </div>
        ) : (
          <div className="space-y-2 flex-1 min-w-[240px]">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Aufgabe {indexNumber} ·{' '}
              {task.lesson > 0
                ? `Lektion ${task.lesson}`
                : 'Unbekanntes Verb (außerhalb L1–9)'}{' '}
              ·{' '}
              <strong className="font-semibold text-blue-700 dark:text-blue-400">
                {task.isKnownInSelectedLessons
                  ? 'Bekanntes Verb (nur Infinitiv vorgegeben)'
                  : 'Unbekanntes Verb (Konjugationsart + Infinitiv)'}
              </strong>
            </p>

            {task.isKnownInSelectedLessons ? (
              <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Vorgabe (1 Information · aus deinen gewählten Lektionen):
                  </div>
                  <div className="font-mono text-xl font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                    {displayVerbInfinitive}
                  </div>
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 max-w-xs">
                  Erkenne die Konjugation selbstständig und konjugiere durch.
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 rounded-lg px-4 py-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    1. Information · Konjugationsart
                  </div>
                  <div className="text-base font-semibold text-blue-700 dark:text-blue-400 mt-0.5">
                    {task.verb.conjugation}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    2. Information · Infinitiv
                  </div>
                  <div className="font-mono text-xl font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                    {displayVerbInfinitive}
                  </div>
                </div>
              </div>
            )}

            {checked && (
              <div className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700 rounded-md px-3 py-2">
                <span className="font-semibold">Auflösung:</span>{' '}
                <span className="font-mono">
                  {task.verb.infinitive}, {task.verb.firstPersonSg}
                </span>{' '}
                ({task.verb.conjugation}) — „{stripMeaningNumbers(task.verb.german)}“
              </div>
            )}
          </div>
        )}

        {task.kind === 'noun-table' && task.noun.numberRestriction === 'both' && (
          <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs">
            {(
              [
                { id: 'sg', label: 'Nur Singular' },
                { id: 'pl', label: 'Nur Plural' },
                { id: 'both', label: 'Sg. & Pl.' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setScope(opt.id);
                  setChecked(false);
                }}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  scope === opt.id
                    ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs font-semibold'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
        {task.kind === 'noun-table' ? (
          <table className="w-full text-sm border-collapse">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-left text-xs text-slate-600 dark:text-slate-300">
              <tr>
                <th className="py-2.5 px-3.5 font-semibold">Fall (Frage)</th>
                {(scope === 'sg' || scope === 'both') &&
                  task.noun.numberRestriction !== 'plural-only' && (
                    <th className="py-2.5 px-3.5 font-semibold">Singular</th>
                  )}
                {(scope === 'pl' || scope === 'both') &&
                  task.noun.numberRestriction !== 'singular-only' && (
                    <th className="py-2.5 px-3.5 font-semibold">Plural</th>
                  )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {task.rows.map((row, idx) => {
                const showSg =
                  (scope === 'sg' || scope === 'both') && Boolean(row.sgExpected);
                const showPl =
                  (scope === 'pl' || scope === 'both') && Boolean(row.plExpected);
                return (
                  <tr key={row.caseName}>
                    <td className="py-2 px-3.5 align-top">
                      <div className="font-semibold text-slate-900 dark:text-slate-100 text-xs sm:text-sm">
                        {row.caseName}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {row.question}
                      </div>
                    </td>
                    {showSg && row.sgExpected && (
                      <td className="py-2 px-3.5 align-top">
                        <input
                          type="text"
                          value={inputs[`sg-${idx}`] ?? ''}
                          onChange={(e) => setVal(`sg-${idx}`, e.target.value)}
                          placeholder="Singular-Form …"
                          className={`w-full px-2.5 py-1.5 text-sm font-mono rounded-md border focus:outline-none ${
                            checked
                              ? isLatinFieldMatch(inputs[`sg-${idx}`] ?? '', row.sgExpected)
                                ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-400 text-emerald-950 dark:text-emerald-200'
                                : 'bg-rose-50/80 dark:bg-rose-950/40 border-rose-400 text-rose-950 dark:text-rose-200'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-600'
                          }`}
                        />
                        {checked &&
                          !isLatinFieldMatch(inputs[`sg-${idx}`] ?? '', row.sgExpected) && (
                            <div className="text-[11px] font-mono text-rose-700 dark:text-rose-400 mt-1">
                              → {row.sgExpected}
                            </div>
                          )}
                      </td>
                    )}
                    {showPl && row.plExpected && (
                      <td className="py-2 px-3.5 align-top">
                        <input
                          type="text"
                          value={inputs[`pl-${idx}`] ?? ''}
                          onChange={(e) => setVal(`pl-${idx}`, e.target.value)}
                          placeholder="Plural-Form …"
                          className={`w-full px-2.5 py-1.5 text-sm font-mono rounded-md border focus:outline-none ${
                            checked
                              ? isLatinFieldMatch(inputs[`pl-${idx}`] ?? '', row.plExpected)
                                ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-400 text-emerald-950 dark:text-emerald-200'
                                : 'bg-rose-50/80 dark:bg-rose-950/40 border-rose-400 text-rose-950 dark:text-rose-200'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-600'
                          }`}
                        />
                        {checked &&
                          !isLatinFieldMatch(inputs[`pl-${idx}`] ?? '', row.plExpected) && (
                            <div className="text-[11px] font-mono text-rose-700 dark:text-rose-400 mt-1">
                              → {row.plExpected}
                            </div>
                          )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-sm border-collapse">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-left text-xs text-slate-600 dark:text-slate-300">
              <tr>
                <th className="py-2.5 px-3.5 font-semibold">Person</th>
                <th className="py-2.5 px-3.5 font-semibold">Lateinische Form</th>
                <th className="py-2.5 px-3.5 font-semibold">Übersetzungshilfe</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {visibleVerbRows.map((row, idx) => {
                const ok = isLatinFieldMatch(inputs[`v-${idx}`] ?? '', row.expected);
                return (
                  <tr key={row.person}>
                    <td className="py-2 px-3.5 font-semibold text-xs sm:text-sm text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {row.person}
                    </td>
                    <td className="py-2 px-3.5">
                      <input
                        type="text"
                        value={inputs[`v-${idx}`] ?? ''}
                        onChange={(e) => setVal(`v-${idx}`, e.target.value)}
                        placeholder="Latein …"
                        className={`w-full px-2.5 py-1.5 text-sm font-mono rounded-md border focus:outline-none ${
                          checked
                            ? ok
                              ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-400 text-emerald-950 dark:text-emerald-200'
                              : 'bg-rose-50/80 dark:bg-rose-950/40 border-rose-400 text-rose-950 dark:text-rose-200'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-600'
                        }`}
                      />
                      {checked && !ok && (
                        <div className="text-[11px] font-mono text-rose-700 dark:text-rose-400 mt-1">
                          → {row.expected}
                        </div>
                      )}
                    </td>
                    <td className="py-2 px-3.5 text-xs text-slate-500 dark:text-slate-400">
                      {checked
                        ? row.germanHint
                        : PRONOUN_CUE_BY_PERSON[row.person] ?? row.germanHint}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {checked && task.kind === 'noun-table' && task.ambiguityNotes.length > 0 && (
        <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg p-3.5 text-xs text-slate-700 dark:text-slate-300 space-y-1">
          <div className="font-semibold text-slate-900 dark:text-slate-100">
            Mehrdeutige Endungen (Formgleichheiten in dieser Deklination):
          </div>
          <ul className="list-disc pl-4 space-y-0.5">
            {task.ambiguityNotes.map((note, nIdx) => (
              <li key={`${note}-${nIdx}`}>{note}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors cursor-pointer"
          >
            Tabelle prüfen
          </button>
          <button
            type="button"
            onClick={handleReveal}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Musterlösung eintragen</span>
          </button>
          {checked && (
            <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 ml-1">
              {scoreInfo.okCount}/{scoreInfo.total} Formen richtig
            </span>
          )}
        </div>

        {checked && (
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Leeren</span>
          </button>
        )}
      </div>
    </form>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. Satz-Übersetzung Card                                                   */
/* -------------------------------------------------------------------------- */
const MausSentenceCard: React.FC<{
  sentence: MausSentenceQuestion;
  indexNumber: number;
  onScored: (id: string, ok: boolean) => void;
}> = ({ sentence, indexNumber, onScored }) => {
  const [translation, setTranslation] = useState('');
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [result, setResult] = useState<{
    checked: boolean;
    isCorrect: boolean;
    matchedCount: number;
    totalGroups: number;
  } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const evalRes = evaluateGermanSentenceTranslation(translation, sentence);
    setResult({
      checked: true,
      isCorrect: evalRes.isCorrect,
      matchedCount: evalRes.matchedCount,
      totalGroups: evalRes.totalGroups,
    });
    onScored(sentence.id, evalRes.isCorrect);
  };

  const handleShowSolution = () => {
    setResult({
      checked: true,
      isCorrect: false,
      matchedCount: 0,
      totalGroups: sentence.requiredMeaningGroups.length,
    });
    setShowBreakdown(true);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span>
          Aufgabe {indexNumber} · Lektion {sentence.lesson} · Satzübersetzung
        </span>
        <span className="font-medium text-slate-600 dark:text-slate-300">
          Fokus: {sentence.grammarFocus}
        </span>
      </div>

      <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 rounded-lg px-4 py-3.5">
        <p className="font-display text-lg sm:text-xl font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
          {sentence.latin}
        </p>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
          Deine deutsche Übersetzung:
        </label>
        <textarea
          rows={2}
          value={translation}
          onChange={(e) => setTranslation(e.target.value)}
          placeholder="Übersetze den ganzen Satz ins Deutsche …"
          className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-700 dark:focus:border-blue-400 focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="submit"
            disabled={!translation.trim()}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:bg-slate-300 dark:disabled:bg-slate-700 rounded-lg transition-colors cursor-pointer"
          >
            Übersetzung prüfen
          </button>
          <button
            type="button"
            onClick={handleShowSolution}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Musterlösung zeigen</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowBreakdown((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-blue-700 dark:hover:text-blue-400 cursor-pointer"
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>{showBreakdown ? 'Wort-Hilfe ausblenden' : 'Wort-für-Wort-Hilfe'}</span>
        </button>
      </div>

      {showBreakdown && (
        <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg p-3.5 space-y-2">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            Grammatische Zerlegung:
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {sentence.wordBreakdown.map((wb, wbIdx) => (
              <div
                key={`${wb.latin}-${wbIdx}`}
                className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 rounded-md px-3 py-1.5"
              >
                <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                  {wb.latin}
                </span>{' '}
                <span className="text-slate-600 dark:text-slate-400">— {wb.info}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {result && (
        <div
          className={`flex items-start gap-2.5 rounded-lg p-3.5 text-sm border ${
            result.isCorrect
              ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-200 border-emerald-200/70 dark:border-emerald-900'
              : 'bg-amber-50 dark:bg-amber-950/50 text-amber-950 dark:text-amber-200 border-amber-200/70 dark:border-amber-900'
          }`}
        >
          {result.isCorrect ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 mt-0.5 shrink-0" />
          ) : (
            <BookOpen className="w-4 h-4 text-amber-700 dark:text-amber-400 mt-0.5 shrink-0" />
          )}
          <div className="space-y-1">
            <div className="font-semibold">
              {result.isCorrect
                ? `Sehr gut! (${result.matchedCount}/${result.totalGroups} Sinnbausteine getroffen)`
                : 'Musterlösung zum Vergleichen:'}
            </div>
            <p className="text-sm font-medium">{sentence.correctTranslation}</p>
          </div>
        </div>
      )}
    </form>
  );
};

/* -------------------------------------------------------------------------- */
/* Main MAUS-Aufgaben View                                                    */
/* -------------------------------------------------------------------------- */
const MAUS_PREFS_STORAGE_KEY = 'tabula-latina-maus-prefs-v1';

interface MausPrefsSnapshot {
  selectedLessons: number[];
  sectionMode: MausSectionMode;
  cueMode: CueMode;
  conjMixMode: 'mixed' | 'known' | 'unknown';
  conjFilter: 'all' | RegularConjugation;
  includeImperative: boolean;
}

function loadMausPrefs(): MausPrefsSnapshot {
  const validLessons = new Set(ALL_LESSON_NUMBERS);
  const validSections = new Set<MausSectionMode>([
    'mix',
    'words',
    'forms',
    'tables',
    'conjugations',
    'sentences',
  ]);
  const validCues = new Set<CueMode>(['mixed', 'german', 'latin']);
  const validMix = new Set<'mixed' | 'known' | 'unknown'>([
    'mixed',
    'known',
    'unknown',
  ]);
  const validConjFilters = new Set<'all' | RegularConjugation>([
    'all',
    ...FIVE_CONJUGATIONS,
  ]);

  try {
    const raw = localStorage.getItem(MAUS_PREFS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<MausPrefsSnapshot>;
      return {
        selectedLessons: Array.isArray(parsed.selectedLessons)
          ? parsed.selectedLessons.filter((l) => validLessons.has(l))
          : ALL_LESSON_NUMBERS,
        sectionMode:
          parsed.sectionMode && validSections.has(parsed.sectionMode)
            ? parsed.sectionMode
            : 'mix',
        cueMode:
          parsed.cueMode && validCues.has(parsed.cueMode)
            ? parsed.cueMode
            : 'mixed',
        conjMixMode:
          parsed.conjMixMode && validMix.has(parsed.conjMixMode)
            ? parsed.conjMixMode
            : 'mixed',
        conjFilter:
          parsed.conjFilter && validConjFilters.has(parsed.conjFilter)
            ? parsed.conjFilter
            : 'all',
        includeImperative: Boolean(parsed.includeImperative),
      };
    }
  } catch {
    // Ignore storage errors
  }

  return {
    selectedLessons: ALL_LESSON_NUMBERS,
    sectionMode: 'mix',
    cueMode: 'mixed',
    conjMixMode: 'mixed',
    conjFilter: 'all',
    includeImperative: false,
  };
}

export const MausView: React.FC = () => {
  const [initialPrefs] = useState<MausPrefsSnapshot>(loadMausPrefs);
  const [selectedLessons, setSelectedLessons] = useState<number[]>(
    initialPrefs.selectedLessons
  );
  const [sectionMode, setSectionMode] = useState<MausSectionMode>(
    initialPrefs.sectionMode
  );
  const [cueMode, setCueMode] = useState<CueMode>(initialPrefs.cueMode);
  const [conjMixMode, setConjMixMode] = useState<'mixed' | 'known' | 'unknown'>(
    initialPrefs.conjMixMode
  );
  const [conjFilter, setConjFilter] = useState<'all' | RegularConjugation>(
    initialPrefs.conjFilter
  );
  const [includeImperative, setIncludeImperative] = useState<boolean>(
    initialPrefs.includeImperative
  );
  const [seed, setSeed] = useState<number>(() => createFreshMausSeed());
  const [scoredMap, setScoredMap] = useState<Record<string, boolean>>({});
  const { canUndo, canRedo, undo, redo, pushAction } = useUndoHistory();

  useEffect(() => {
    try {
      const prefs: MausPrefsSnapshot = {
        selectedLessons,
        sectionMode,
        cueMode,
        conjMixMode,
        conjFilter,
        includeImperative,
      };
      localStorage.setItem(MAUS_PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage errors
    }
  }, [
    selectedLessons,
    sectionMode,
    cueMode,
    conjMixMode,
    conjFilter,
    includeImperative,
  ]);

  const toggleLesson = (lesson: number) => {
    setSelectedLessons((prev) =>
      prev.includes(lesson)
        ? prev.filter((item) => item !== lesson)
        : [...prev, lesson].sort((a, b) => a - b)
    );
  };

  const handleScored = (id: string, ok: boolean) => {
    setScoredMap((prev) => ({ ...prev, [id]: ok }));
    emitDesignAnswerEffect(ok ? 'correct' : 'wrong');
  };

  const wordItems = useMemo(() => {
    const all = buildMausWordItems(selectedLessons);
    const verbs = hashSort(
      all.filter((w) => w.kind === 'verb'),
      seed + 11
    );
    const nouns = hashSort(
      all.filter((w) => w.kind === 'noun'),
      seed + 23
    );
    const adjs = hashSort(
      all.filter((w) => w.kind === 'adjective'),
      seed + 37
    );
    const preps = hashSort(
      all.filter((w) => w.kind === 'preposition'),
      seed + 53
    );

    const buckets = seededShuffle([verbs, nouns, adjs, preps], seed + 71);
    const interleaved: MausWordItem[] = [];
    const maxLen = Math.max(verbs.length, nouns.length, adjs.length, preps.length);
    for (let i = 0; i < maxLen; i++) {
      for (const bucket of buckets) {
        if (i < bucket.length) interleaved.push(bucket[i]);
      }
    }
    return interleaved.slice(0, 20);
  }, [selectedLessons, seed]);

  const wordCueSides = useMemo(() => {
    const rand = createMulberry32(seed + 89);
    return wordItems.map(() => (rand() < 0.5 ? ('german' as const) : ('latin' as const)));
  }, [wordItems, seed]);

  const formItems = useMemo(
    () => buildFormDeterminationItems(selectedLessons, seed),
    [selectedLessons, seed]
  );

  const nounTableTasks = useMemo(() => {
    const all = buildMausWordItems(selectedLessons);
    return hashSort(
      all.filter((w): w is MausNounItem => w.kind === 'noun'),
      seed + 137
    ).map(buildNounTableTask);
  }, [selectedLessons, seed]);

  const tableTasks = useMemo(() => {
    const all = buildMausWordItems(selectedLessons);
    const nouns = nounTableTasks;
    const verbs = hashSort(
      all.filter((w): w is MausVerbItem => w.kind === 'verb'),
      seed + 173
    ).map((v) => buildVerbTableTask(v, true));

    const rand = createMulberry32(seed + 199);
    const nounFirst = rand() < 0.5;
    const combined: MausTableTask[] = [];
    const maxLen = Math.max(nouns.length, verbs.length);
    for (let i = 0; i < maxLen; i++) {
      if (nounFirst) {
        if (i < nouns.length) combined.push(nouns[i]);
        if (i < verbs.length) combined.push(verbs[i]);
      } else {
        if (i < verbs.length) combined.push(verbs[i]);
        if (i < nouns.length) combined.push(nouns[i]);
      }
    }
    return combined.slice(0, 10);
  }, [selectedLessons, seed, nounTableTasks]);

  const conjugationTasks = useMemo(
    () => buildFiveConjugationsTasks(selectedLessons, seed, conjMixMode, conjFilter),
    [selectedLessons, seed, conjMixMode, conjFilter]
  );

  const mixProfile = useMemo(() => {
    const rand = createMulberry32(seed + 701);
    const baseOrder: MixSectionKey[] = [
      'words',
      'forms',
      'tables',
      'conjugations',
      'sentences',
    ];
    return {
      sectionOrder: seededShuffle(baseOrder, seed + 601),
      wordsCount: rand() < 0.5 ? 5 : 6,
      formsCount: rand() < 0.5 ? 3 : 4,
      tablesCount: rand() < 0.45 ? 1 : 2,
      conjugationsCount: rand() < 0.35 ? 4 : 5,
      sentencesCount: rand() < 0.5 ? 3 : 4,
    };
  }, [seed]);

  const mixConjugationTasks = useMemo(
    () =>
      buildFiveConjugationsTasks(selectedLessons, seed, 'mixed', 'all').slice(
        0,
        mixProfile.conjugationsCount
      ),
    [selectedLessons, seed, mixProfile.conjugationsCount]
  );

  const sentenceItems = useMemo(() => {
    const filtered = MAUS_SENTENCES.filter((s) => selectedLessons.includes(s.lesson));
    return hashSort(filtered, seed + 503);
  }, [selectedLessons, seed]);

  const solvedCount = Object.values(scoredMap).filter(Boolean).length;
  const attemptedCount = Object.keys(scoredMap).length;

  const isAllSelected = selectedLessons.length === ALL_LESSON_NUMBERS.length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Header */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 flex flex-wrap items-end justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
            Schriftliche Mitarbeitsüberprüfung · Lektion 1 bis 9
          </p>
          <h1 className="font-display text-3xl font-semibold text-slate-900 dark:text-slate-100">
            MAUS-Aufgaben
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Trainiere genau die Aufgabenformate deiner schriftlichen
            Mitarbeitsüberprüfung: Stammformen nach Wortart (Verb, Nomen,
            Adjektiv, Präposition), mehrdeutige Nomen-Endungen (2+
            Möglichkeiten), komplettes Durchdeklinieren/Konjugieren sowie ganze
            Übersetzungssätze passend zu deinen gewählten Lektionen.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-sm">
          <div className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-2.5">
            <span className="text-slate-500 dark:text-slate-400">MAUS-Check: </span>
            <strong className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
              {solvedCount}/{attemptedCount} richtig
            </strong>
          </div>
          <button
            type="button"
            disabled={!canUndo}
            onClick={undo}
            title="Schritt zurück (Strg+Z)"
            className="inline-flex items-center gap-1 px-3 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-45 rounded-lg cursor-pointer disabled:cursor-default whitespace-nowrap"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Zurück</span>
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={redo}
            title="Schritt vorwärts (Strg+Y)"
            className="inline-flex items-center gap-1 px-3 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-45 rounded-lg cursor-pointer disabled:cursor-default whitespace-nowrap"
          >
            <span>Vorwärts</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              const prevSeed = seed;
              const prevScored = { ...scoredMap };
              const nextSeed = createFreshMausSeed(seed);
              setSeed(nextSeed);
              setScoredMap({});
              pushAction({
                id: `maus-mix-${Date.now()}`,
                label: 'Neue MAUS generieren',
                undo: () => {
                  setSeed(prevSeed);
                  setScoredMap(prevScored);
                },
                redo: () => {
                  setSeed(nextSeed);
                  setScoredMap({});
                },
              });
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Shuffle className="w-4 h-4" />
            <span>Neue MAUS generieren</span>
          </button>
        </div>
      </section>

      {/* Multi-Select Lesson Filter + Task Mode Controls */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-5">
        {/* Lesson Multi-Select */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              Welche Lektionen sollen in der MAUS drankommen? (Mehrfachauswahl)
            </span>
            <span className="font-mono text-slate-500 dark:text-slate-400">
              {selectedLessons.length}/{ALL_LESSON_NUMBERS.length} Lektionen aktiv
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedLessons(ALL_LESSON_NUMBERS)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                isAllSelected
                  ? 'bg-blue-700 dark:bg-blue-600 text-white border-blue-700 dark:border-blue-600 font-semibold'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              Alle (L1–9)
            </button>

            {selectedLessons.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedLessons([])}
                className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                Auswahl leeren
              </button>
            )}

            {VOCAB_LESSONS.map((l) => {
              const active = selectedLessons.includes(l.lesson);
              return (
                <button
                  key={l.lesson}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleLesson(l.lesson)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-800 dark:text-blue-200 border-blue-500 dark:border-blue-500 font-semibold'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                  }`}
                >
                  <span
                    className={`w-3.5 h-3.5 rounded-xs border flex items-center justify-center ${
                      active
                        ? 'bg-blue-700 dark:bg-blue-500 border-blue-700 dark:border-blue-500 text-white'
                        : 'border-slate-300 dark:border-slate-600'
                    }`}
                  >
                    {active && <Check className="w-2.5 h-2.5" strokeWidth={3} />}
                  </span>
                  <span>
                    {l.label} ({l.count})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Task Type Tabs + Cue Mode */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'mix', label: 'MAUS-Mix (Alle Formate)' },
                { id: 'words', label: 'Stammformen (V · N · Adj · Präp)' },
                { id: 'forms', label: 'Fälle bestimmen (2+ Möglichkeiten)' },
                { id: 'tables', label: 'Durchdeklinieren & Konjugieren' },
                { id: 'conjugations', label: '5 Konjugationen (Durchkonjugieren)' },
                { id: 'sentences', label: 'Sätze übersetzen' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSectionMode(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                  sectionMode === tab.id
                    ? 'bg-blue-700 dark:bg-blue-600 text-white border-blue-700 dark:border-blue-600 font-semibold'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {(sectionMode === 'mix' || sectionMode === 'words') && (
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-slate-500 dark:text-slate-400">Vorgabe:</span>
              <div className="flex p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                {(
                  [
                    { id: 'mixed', label: 'Gemischt' },
                    { id: 'german', label: 'Deutsch' },
                    { id: 'latin', label: 'Latein' },
                  ] as const
                ).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCueMode(c.id)}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      cueMode === c.id
                        ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs font-semibold'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sub-controls for 5 Konjugationen */}
        {sectionMode === 'conjugations' && (
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  Verben-Auswahl:
                </span>
                <div className="flex flex-wrap p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                  {(
                    [
                      { id: 'mixed', label: 'Gemischt (Bekannt & Unbekannt)' },
                      { id: 'known', label: 'Nur bekannte (nur Infinitiv)' },
                      { id: 'unknown', label: 'Nur unbekannte (Konjugation + Infinitiv)' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setConjMixMode(m.id)}
                      className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        conjMixMode === m.id
                          ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs font-semibold'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeImperative}
                  onChange={(e) => setIncludeImperative(e.target.checked)}
                  className="rounded border-slate-300 dark:border-slate-600 text-blue-700 focus:ring-blue-600"
                />
                <span>Imperativ Sg. &amp; Pl. mitabfragen</span>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-slate-500 dark:text-slate-400 mr-1">
                Konjugation:
              </span>
              <button
                type="button"
                onClick={() => setConjFilter('all')}
                className={`px-2.5 py-1 rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                  conjFilter === 'all'
                    ? 'bg-blue-700 dark:bg-blue-600 text-white border-blue-700 dark:border-blue-600 font-semibold'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                Alle 5 Konjugationen
              </button>
              {FIVE_CONJUGATIONS.map((conj) => (
                <button
                  key={conj}
                  type="button"
                  onClick={() => setConjFilter(conj)}
                  className={`px-2.5 py-1 rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                    conjFilter === conj
                      ? 'bg-blue-700 dark:bg-blue-600 text-white border-blue-700 dark:border-blue-600 font-semibold'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  {conj}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Empty Lesson Selection State */}
      {selectedLessons.length === 0 && sectionMode !== 'conjugations' ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
          <ClipboardCheck className="w-10 h-10 text-blue-700 dark:text-blue-400 mx-auto" />
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
            Keine Lektion ausgewählt
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Wähle oben mindestens eine Lektion (z. B. Lektion 7 &amp; 8), damit deine
            MAUS-Aufgaben zusammengestellt werden.
          </p>
          <button
            type="button"
            onClick={() => setSelectedLessons(ALL_LESSON_NUMBERS)}
            className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg cursor-pointer"
          >
            Alle Lektionen (1–9) auswählen
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {(sectionMode === 'mix'
            ? mixProfile.sectionOrder.filter(
                (key) => key !== 'tables' || nounTableTasks.length > 0
              )
            : ([sectionMode] as MixSectionKey[])
          ).map((activeKey, sectionIdx) => {
            const teilPrefix = sectionMode === 'mix' ? `Teil ${sectionIdx + 1}: ` : '';

            if (activeKey === 'words') {
              const items =
                sectionMode === 'mix'
                  ? wordItems.slice(0, mixProfile.wordsCount)
                  : wordItems;
              return (
                <section key="sec-words" className="space-y-4">
                  <div className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2.5">
                    <div>
                      <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
                        {teilPrefix}Stammformen &amp; Wortarten (Verb · Nomen · Adjektiv · Präposition)
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Verb: Infinitiv, 1. P. Sg., Deutsch, Konjugation · Nomen: Nom., Gen., Deutsch, Deklination, Geschlecht (m./f./n.) · Adjektiv: m./f./n., Deutsch · Präposition: Fall, Deutsch.
                      </p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    {items.map((item, idx) => {
                      const cueSide: 'german' | 'latin' =
                        cueMode === 'mixed'
                          ? (wordCueSides[idx] ?? 'german')
                          : cueMode;
                      return (
                        <MausWordCard
                          key={`${item.id}-${seed}-${cueMode}-${cueSide}`}
                          item={item}
                          cueSide={cueSide}
                          indexNumber={idx + 1}
                          onScored={handleScored}
                        />
                      );
                    })}
                  </div>
                </section>
              );
            }

            if (activeKey === 'forms') {
              const items =
                sectionMode === 'mix'
                  ? formItems.slice(0, mixProfile.formsCount)
                  : formItems;
              return (
                <section key="sec-forms" className="space-y-4">
                  <div className="border-b border-slate-200 dark:border-slate-800 pb-2.5">
                    <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
                      {teilPrefix}Nomen-Formen bestimmen (inkl. zwei oder mehr Möglichkeiten)
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Weil Endungen wie -ae, -i, -o, -is, -a, -es oder -ibus zu mehreren Fällen gehören können, gibst du hier alle möglichen Fälle an.
                    </p>
                  </div>
                  <div className="space-y-4">
                    {items.map((item, idx) => (
                      <MausFormCard
                        key={`${item.id}-${seed}`}
                        item={item}
                        indexNumber={idx + 1}
                        onScored={handleScored}
                      />
                    ))}
                  </div>
                </section>
              );
            }

            if (activeKey === 'tables') {
              const items =
                sectionMode === 'mix'
                  ? nounTableTasks.slice(0, mixProfile.tablesCount)
                  : tableTasks;
              return (
                <section key="sec-tables" className="space-y-4">
                  <div className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2.5">
                    <div>
                      <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                        <Table2 className="w-5 h-5 text-blue-700 dark:text-blue-400" />
                        <span>
                          {sectionMode === 'mix'
                            ? `${teilPrefix}Durchdeklinieren (Nomen Sg. / Pl.)`
                            : 'Durchdeklinieren (Sg. / Pl.) & Konjugieren (Präsens)'}
                        </span>
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {sectionMode === 'mix'
                          ? 'Beuge Nomen aus deinen gewählten Lektionen vollständig in Singular und/oder Plural.'
                          : 'Beuge Nomen vollständig in Singular und/oder Plural und konjugiere Verben aus deinen gewählten Lektionen selbstständig anhand des Infinitivs.'}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    {items.map((task, idx) => (
                      <MausTableCard
                        key={`${task.id}-${seed}-${
                          task.kind === 'verb-table'
                            ? task.isKnownInSelectedLessons
                              ? 'k'
                              : 'u'
                            : 'n'
                        }`}
                        task={task}
                        indexNumber={idx + 1}
                        includeImperative={includeImperative}
                        onScored={handleScored}
                      />
                    ))}
                  </div>
                </section>
              );
            }

            if (activeKey === 'conjugations') {
              const items =
                sectionMode === 'mix' ? mixConjugationTasks : conjugationTasks;
              return (
                <section key="sec-conjugations" className="space-y-4">
                  <div className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2.5">
                    <div>
                      <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                        <Table2 className="w-5 h-5 text-blue-700 dark:text-blue-400" />
                        <span>{teilPrefix}Die 5 Konjugationen (Durchkonjugieren)</span>
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Bei bekannten Verben (aus deinen gewählten Lektionen) ist nur der Infinitiv vorgegeben. Bei unbekannten Verben (nicht in deinen gewählten Lektionen) stehen immer 2 Informationen: Konjugationsart + Infinitiv.
                      </p>
                    </div>
                    {sectionMode === 'mix' && (
                      <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={includeImperative}
                          onChange={(e) => setIncludeImperative(e.target.checked)}
                          className="rounded border-slate-300 dark:border-slate-600 text-blue-700 focus:ring-blue-600"
                        />
                        <span>Imperativ Sg. &amp; Pl. mitabfragen</span>
                      </label>
                    )}
                  </div>

                  {sectionMode === 'conjugations' && items.length === 0 ? (
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center space-y-2.5">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        Für diese Filterkombination gibt es in den gewählten Lektionen keine passenden Verben.
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        Wähle oben weitere Lektionen aus (z. B. Lektion 7–9 für Konsonantische, i- und Mischkonjugation) oder schalte auf „Gemischt“ bzw. „Nur unbekannte“.
                      </p>
                      <button
                        type="button"
                        onClick={() => setConjMixMode('mixed')}
                        className="px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg cursor-pointer"
                      >
                        Auf „Gemischt“ umschalten
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {items.map((task, idx) => (
                        <MausTableCard
                          key={`${task.id}-${seed}-${
                            sectionMode === 'mix' ? 'mix' : `${conjMixMode}-${conjFilter}`
                          }-${task.isKnownInSelectedLessons ? 'k' : 'u'}-${
                            includeImperative ? 'imp' : 'noimp'
                          }`}
                          task={task}
                          indexNumber={idx + 1}
                          includeImperative={includeImperative}
                          onScored={handleScored}
                        />
                      ))}
                    </div>
                  )}
                </section>
              );
            }

            // sentences
            const sentences =
              sectionMode === 'mix'
                ? sentenceItems.slice(0, mixProfile.sentencesCount)
                : sentenceItems;
            return (
              <section key="sec-sentences" className="space-y-4">
                <div className="border-b border-slate-200 dark:border-slate-800 pb-2.5">
                  <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
                    {teilPrefix}Sätze übersetzen (Wortschatz deiner ausgewählten Lektionen + Vorwissen)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Jeder Satz verwendet ausschließlich Vokabeln aus den gewählten oder früheren Lektionen – keine unbekannten Wörter aus späteren Kapiteln.
                  </p>
                </div>
                <div className="space-y-4">
                  {sentences.map((sentence, idx) => (
                    <MausSentenceCard
                      key={`${sentence.id}-${seed}`}
                      sentence={sentence}
                      indexNumber={idx + 1}
                      onScored={handleScored}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
