import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { ALL_EXERCISES, LEARNING_UNITS } from '../data/latinCurriculum';
import { createFreshMausSeed, seededShuffle } from '../data/mausData';
import { VOCABULARY_LIST, VOCAB_LESSONS } from '../data/vocabularyData';
import { VOCAB_HINTS } from '../data/vocabHints';
import {
  extractGermanMeaningParts,
  stripMeaningNumbers,
} from '../data/vocabMeanings';
import { Exercise, UserProgress } from '../types/grammar';
import { useUndoHistory } from '../utils/undoContext';
import { ExerciseCard } from './ExerciseCard';
import { VocabTrainerView } from './VocabTrainerView';

const ALL_LESSON_NUMBERS = VOCAB_LESSONS.map((l) => l.lesson);

type ArenaMode = 'grammar' | 'vocab' | 'both';
type GrammarDomain =
  | 'all'
  | 'general'
  | 'cases'
  | 'verbs'
  | 'time'
  | 'specials'
  | 'traps';

const GRAMMAR_DOMAINS: { id: GrammarDomain; label: string }[] = [
  { id: 'all', label: 'Alle Bereiche' },
  { id: 'general', label: 'Allgemeine Grammatik & Satzbau' },
  { id: 'cases', label: 'Fälle, Deklination & Präpositionen' },
  { id: 'verbs', label: 'Verben, Konjugation & esse/posse' },
  { id: 'time', label: 'Zeitergänzungen & Römischer Tag' },
  { id: 'specials', label: 'Spezialfälle & Ausnahmen' },
  { id: 'traps', label: 'Typische Fallen' },
];

export function matchesGrammarDomain(ex: Exercise, domain: GrammarDomain): boolean {
  if (domain === 'all') return true;
  const cat = ex.category.toLowerCase();
  const unit = ex.unitId;

  if (domain === 'general') {
    return (
      unit === 'unit-01' ||
      unit === 'unit-02' ||
      cat.includes('satzbau') ||
      cat.includes('kng') ||
      cat.includes('fachwörter') ||
      cat.includes('grund') ||
      cat.includes('satzglieder') ||
      cat.includes('wortstellung') ||
      cat.includes('artikel')
    );
  }

  if (domain === 'cases') {
    return (
      unit === 'unit-03' ||
      unit === 'unit-05' ||
      unit === 'unit-09' ||
      unit === 'unit-10' ||
      cat.includes('kasus') ||
      cat.includes('präposition') ||
      cat.includes('deklination') ||
      cat.includes('vokativ') ||
      cat.includes('pronomen') ||
      cat.includes('dativus') ||
      cat.includes('ablativ') ||
      cat.includes('zeitergänzung')
    );
  }

  if (domain === 'verbs') {
    return (
      unit === 'unit-06' ||
      unit === 'unit-07' ||
      cat.includes('imperativ') ||
      cat.includes('konjugation') ||
      cat.includes('posse') ||
      cat.includes('esse') ||
      cat.includes('formen bilden')
    );
  }

  if (domain === 'time') {
    return (
      unit === 'unit-10' ||
      cat.includes('zeitergänzung') ||
      cat.includes('römischer tag') ||
      cat.includes('römische nacht')
    );
  }

  if (domain === 'specials') {
    return (
      cat.includes('spezialfall') ||
      cat.includes('ausnahme') ||
      cat.includes('besonderheit') ||
      cat.includes('vokativ') ||
      cat.includes('in / sub') ||
      cat.includes('misch') ||
      cat.includes('t/s-regel') ||
      cat.includes('dativus possessivus') ||
      cat.includes('ablativ ohne präposition') ||
      cat.includes('römischer tag') ||
      cat.includes('römische nacht')
    );
  }

  // 'traps'
  return (
    cat.includes('falle') ||
    cat.includes('sache vs. person') ||
    cat.includes('ablativ-vs.-akkusativ') ||
    cat.includes('neutrum-regel') ||
    cat.includes('ausnahme') ||
    cat.includes('verwechslung') ||
    cat.includes('misch')
  );
}

interface PracticeArenaProps {
  progress: UserProgress;
  onExerciseResult: (exerciseId: string, isCorrect: boolean) => void;
}

const ARENA_STORAGE_KEY = 'tabula-latina-arena-v1';

interface ArenaSnapshot {
  arenaMode: ArenaMode;
  unitFilter: string;
  domainFilter: GrammarDomain;
  selectedLessons: number[];
  onlyOpen: boolean;
  seed: number;
  solvedVocabIds: string[];
}

function loadArenaSnapshot(): ArenaSnapshot {
  const validDomains = new Set<GrammarDomain>(GRAMMAR_DOMAINS.map((d) => d.id));
  const validLessons = new Set(ALL_LESSON_NUMBERS);
  try {
    const raw = localStorage.getItem(ARENA_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ArenaSnapshot>;
      const arenaMode: ArenaMode =
        parsed.arenaMode === 'vocab' || parsed.arenaMode === 'both'
          ? parsed.arenaMode
          : 'grammar';
      const unitFilter =
        typeof parsed.unitFilter === 'string' ? parsed.unitFilter : 'all';
      const domainFilter: GrammarDomain =
        parsed.domainFilter && validDomains.has(parsed.domainFilter)
          ? parsed.domainFilter
          : 'all';
      const selectedLessons = Array.isArray(parsed.selectedLessons)
        ? parsed.selectedLessons.filter((l) => validLessons.has(l))
        : ALL_LESSON_NUMBERS;
      const onlyOpen = Boolean(parsed.onlyOpen);
      const seed =
        typeof parsed.seed === 'number' && parsed.seed > 0
          ? parsed.seed
          : createFreshMausSeed();
      const solvedVocabIds = Array.isArray(parsed.solvedVocabIds)
        ? parsed.solvedVocabIds.filter((id) => typeof id === 'string')
        : [];
      return {
        arenaMode,
        unitFilter,
        domainFilter,
        selectedLessons,
        onlyOpen,
        seed,
        solvedVocabIds,
      };
    }
  } catch {
    // Ignore storage errors
  }
  return {
    arenaMode: 'grammar',
    unitFilter: 'all',
    domainFilter: 'all',
    selectedLessons: ALL_LESSON_NUMBERS,
    onlyOpen: false,
    seed: createFreshMausSeed(),
    solvedVocabIds: [],
  };
}

function cleanVocabToken(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[āá]/g, 'a')
    .replace(/[ēé]/g, 'e')
    .replace(/[īí]/g, 'i')
    .replace(/[ōó]/g, 'o')
    .replace(/[ūú]/g, 'u')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\b\d+\)\s*/g, ' ')
    .replace(/[„“"‚‘'?!.…]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^-/, '');
}

function buildVocabQuizExercises(
  seed: number,
  selectedLessons: number[]
): Exercise[] {
  const pool = VOCABULARY_LIST.filter((v) =>
    selectedLessons.includes(v.lesson)
  );

  if (pool.length === 0) return [];

  const shuffled = seededShuffle(pool, seed + 19);
  const sample = shuffled.slice(0, Math.min(18, shuffled.length));

  return sample.map((entry, idx) => {
    const cleanEntryGerman = stripMeaningNumbers(entry.german);
    const meaningCount = extractGermanMeaningParts(entry.german).length;
    const entryHint = VOCAB_HINTS[entry.id];

    const laDeHintBase = entryHint?.laDe ?? 'Überlege in Ruhe die deutsche Bedeutung.';
    const laDeHint =
      meaningCount > 1
        ? `${laDeHintBase} (${meaningCount} Bedeutungen möglich – eine reicht.)`
        : laDeHintBase;
    const deLaHint =
      entryHint?.deLa ?? 'Überlege die lateinische Grundform (ohne Stammform-Spoil).';

    const variant = idx % 3;

    if (variant === 0) {
      // Multiple-Choice (LA -> DE)
      const distractorPool = seededShuffle(
        VOCABULARY_LIST.filter(
          (cand) =>
            cand.id !== entry.id &&
            stripMeaningNumbers(cand.german) !== cleanEntryGerman
        ),
        seed + idx * 31 + 7
      );
      const distractors: string[] = [];
      for (const cand of distractorPool) {
        if (distractors.length >= 3) break;
        const cleanCand = stripMeaningNumbers(cand.german);
        if (!distractors.includes(cleanCand)) {
          distractors.push(cleanCand);
        }
      }

      const options = seededShuffle(
        [cleanEntryGerman, ...distractors],
        seed + idx * 43 + 11
      );

      return {
        id: `vq-${entry.id}`,
        unitId: `vocab-L${entry.lesson}`,
        type: 'choice',
        category: `Vokabel · Lektion ${entry.lesson}`,
        prompt: `Was bedeutet „${entry.latin}“?`,
        latinContext: entry.latin,
        options,
        correctAnswer: cleanEntryGerman,
        hint: laDeHint,
        explanation: `${entry.latin} = ${cleanEntryGerman}.`,
      };
    }

    if (variant === 1) {
      // Typing (DE -> LA) — exact same Latin rules as Vokabeln & MAUS
      const cleaned = cleanVocabToken(entry.latin);
      const parts = cleaned
        .split(/[;,]|\s+\/\s+|\//)
        .map((p) => p.trim())
        .filter(Boolean);
      const acceptedAnswers = Array.from(new Set([cleaned, ...parts]));

      return {
        id: `vq-${entry.id}`,
        unitId: `vocab-L${entry.lesson}`,
        type: 'input',
        category: `Vokabel · Lektion ${entry.lesson}`,
        prompt: `Schreibe das lateinische Wort für „${cleanEntryGerman}“.`,
        correctAnswer: entry.latin,
        acceptedAnswers,
        inputPlaceholder: 'Lateinisches Wort eintippen …',
        hint: deLaHint,
        explanation: `Vollständige Vokabel: ${entry.latin} (${cleanEntryGerman}).`,
      };
    }

    // Typing (LA -> DE) — exact same multi-meaning German evaluation as Vokabeln & MAUS
    return {
      id: `vq-${entry.id}`,
      unitId: `vocab-L${entry.lesson}`,
      type: 'input',
      category: `Vokabel · Lektion ${entry.lesson}`,
      prompt: `Übersetze „${entry.latin}“ ins Deutsche.`,
      latinContext: entry.latin,
      correctAnswer: cleanEntryGerman,
      germanMeaningSource: entry.german,
      inputPlaceholder:
        meaningCount > 1
          ? 'Eine oder mehrere Bedeutungen eintippen …'
          : 'Deutsche Bedeutung eintippen …',
      hint: laDeHint,
      explanation: `${entry.latin} = ${cleanEntryGerman}.`,
    };
  });
}

export const PracticeArena: React.FC<PracticeArenaProps> = ({
  progress,
  onExerciseResult,
}) => {
  const initRef = useRef<ArenaSnapshot | null>(null);
  if (!initRef.current) {
    initRef.current = loadArenaSnapshot();
  }
  const init = initRef.current;

  const [arenaMode, setArenaMode] = useState<ArenaMode>(init.arenaMode);
  const [unitFilter, setUnitFilter] = useState<string>(init.unitFilter);
  const [domainFilter, setDomainFilter] = useState<GrammarDomain>(init.domainFilter);
  const [selectedLessons, setSelectedLessons] = useState<number[]>(init.selectedLessons);
  const [onlyOpen, setOnlyOpen] = useState<boolean>(init.onlyOpen);
  const [seed, setSeed] = useState<number>(init.seed);
  const [solvedVocabIds, setSolvedVocabIds] = useState<string[]>(init.solvedVocabIds);
  const [imgErr, setImgErr] = useState(false);

  const { canUndo, canRedo, undo, redo, registerCompletionRestorer } =
    useUndoHistory();

  useEffect(() => {
    return registerCompletionRestorer((exerciseId, shouldBeCompleted) => {
      if (!exerciseId.startsWith('vq-')) return;
      setSolvedVocabIds((prev) => {
        if (shouldBeCompleted) {
          return prev.includes(exerciseId) ? prev : [...prev, exerciseId];
        }
        return prev.filter((id) => id !== exerciseId);
      });
    });
  }, [registerCompletionRestorer]);

  useEffect(() => {
    try {
      const snapshot: ArenaSnapshot = {
        arenaMode,
        unitFilter,
        domainFilter,
        selectedLessons,
        onlyOpen,
        seed,
        solvedVocabIds,
      };
      localStorage.setItem(ARENA_STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Ignore storage errors
    }
  }, [
    arenaMode,
    unitFilter,
    domainFilter,
    selectedLessons,
    onlyOpen,
    seed,
    solvedVocabIds,
  ]);

  const toggleLesson = (lesson: number) => {
    setSelectedLessons((prev) =>
      prev.includes(lesson)
        ? prev.filter((item) => item !== lesson)
        : [...prev, lesson].sort((a, b) => a - b)
    );
  };

  const grammarExercises = useMemo(() => {
    let list =
      unitFilter === 'all'
        ? [...ALL_EXERCISES]
        : ALL_EXERCISES.filter((ex) => ex.unitId === unitFilter);

    if (domainFilter !== 'all') {
      list = list.filter((ex) => matchesGrammarDomain(ex, domainFilter));
    }

    if (onlyOpen) {
      list = list.filter((ex) => !progress.completedExercises.includes(ex.id));
    }

    return seededShuffle(list, seed + 41);
  }, [unitFilter, domainFilter, onlyOpen, progress.completedExercises, seed]);

  const mixedExercises = useMemo(() => {
    if (arenaMode !== 'both') return grammarExercises;

    const rawVocab = buildVocabQuizExercises(seed, selectedLessons);
    const filteredVocab = onlyOpen
      ? rawVocab.filter((ex) => !solvedVocabIds.includes(ex.id))
      : rawVocab;

    // Interleave grammar and vocabulary exercises cleanly
    const combined: Exercise[] = [];
    const maxLen = Math.max(grammarExercises.length, filteredVocab.length);
    for (let i = 0; i < maxLen; i++) {
      if (i < grammarExercises.length) combined.push(grammarExercises[i]);
      if (i < filteredVocab.length) combined.push(filteredVocab[i]);
    }
    return combined;
  }, [arenaMode, grammarExercises, selectedLessons, onlyOpen, seed, solvedVocabIds]);

  const handleArenaExerciseResult = (exerciseId: string, isCorrect: boolean) => {
    if (exerciseId.startsWith('vq-')) {
      if (isCorrect) {
        setSolvedVocabIds((prev) =>
          prev.includes(exerciseId) ? prev : [...prev, exerciseId]
        );
      }
      return;
    }
    onExerciseResult(exerciseId, isCorrect);
  };

  const activeExercises =
    arenaMode === 'both' ? mixedExercises : grammarExercises;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Arena Header with Laurel Tablet Visual */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Übungsarena · {ALL_EXERCISES.length} Grammatik-Aufgaben &amp;{' '}
              {VOCABULARY_LIST.length} Vokabeln (L1–9)
            </p>
            <h1 className="font-display text-3xl font-semibold text-slate-900 dark:text-slate-100">
              Die Übungsarena
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl">
              Wähle frei, ob du gezielt Grammatik (Satzbau, Fälle, Ausnahmen &amp;
              Konjugationen – ohne Vokabelabfrage), deinen Vokabeltrainer oder
              beides gemischt trainieren möchtest.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-2 border-t border-slate-100 dark:border-slate-800 text-sm">
            <div>
              <span className="text-slate-500 dark:text-slate-400">
                Grammatik gelöst:{' '}
              </span>
              <strong className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {progress.completedExercises.length}/{ALL_EXERCISES.length}
              </strong>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">
                Aktuelle Serie:{' '}
              </span>
              <strong className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                {progress.streak} richtig am Stück
              </strong>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 bg-slate-100 dark:bg-slate-800 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 min-h-[180px]">
          {!imgErr ? (
            <img
              src="/src/assets/images/arena_laurel_tablet_1796748710998.jpg"
              alt="Römische Wachstafel mit Griffel und Olivenzweig"
              referrerPolicy="no-referrer"
              onError={() => setImgErr(true)}
              className="w-full h-full lg:h-full object-cover dark:brightness-90 dark:contrast-105"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-slate-100 dark:bg-slate-800">
              <Award className="w-8 h-8 text-blue-700 dark:text-blue-400 mb-2" />
              <span className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Übungsarena
              </span>
            </div>
          )}
        </div>
      </section>

      {/* 3-Way Training Choice: Grammatik | Vokabeln | Beides */}
      <section aria-label="Trainingsbereich wählen" className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => setArenaMode('grammar')}
          className={`text-left p-4 rounded-xl border transition-colors cursor-pointer flex items-start gap-3 ${
            arenaMode === 'grammar'
              ? 'bg-blue-50/80 dark:bg-blue-950/60 border-blue-600 dark:border-blue-500 text-slate-900 dark:text-slate-100'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-300'
          }`}
        >
          <BookOpen
            className={`w-5 h-5 mt-0.5 shrink-0 ${
              arenaMode === 'grammar'
                ? 'text-blue-700 dark:text-blue-400'
                : 'text-slate-400 dark:text-slate-500'
            }`}
          />
          <div>
            <div className="text-sm font-semibold">Nur Grammatik</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {ALL_EXERCISES.length} Aufgaben zu Grammatik, Satzbau, Fällen, Ausnahmen &amp; Besonderheiten (ohne Vokabeln)
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setArenaMode('vocab')}
          className={`text-left p-4 rounded-xl border transition-colors cursor-pointer flex items-start gap-3 ${
            arenaMode === 'vocab'
              ? 'bg-blue-50/80 dark:bg-blue-950/60 border-blue-600 dark:border-blue-500 text-slate-900 dark:text-slate-100'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-300'
          }`}
        >
          <Layers
            className={`w-5 h-5 mt-0.5 shrink-0 ${
              arenaMode === 'vocab'
                ? 'text-blue-700 dark:text-blue-400'
                : 'text-slate-400 dark:text-slate-500'
            }`}
          />
          <div>
            <div className="text-sm font-semibold">Nur Vokabeln</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Karteikarten &amp; Eintippen für Lektion 1–9
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setArenaMode('both')}
          className={`text-left p-4 rounded-xl border transition-colors cursor-pointer flex items-start gap-3 ${
            arenaMode === 'both'
              ? 'bg-blue-50/80 dark:bg-blue-950/60 border-blue-600 dark:border-blue-500 text-slate-900 dark:text-slate-100'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-300'
          }`}
        >
          <Sparkles
            className={`w-5 h-5 mt-0.5 shrink-0 ${
              arenaMode === 'both'
                ? 'text-blue-700 dark:text-blue-400'
                : 'text-slate-400 dark:text-slate-500'
            }`}
          />
          <div>
            <div className="text-sm font-semibold">Beides (Grammatik &amp; Vokabeln)</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Abwechselnd Grammatik- und Vokabel-Fragen gemischt
            </div>
          </div>
        </button>
      </section>

      {/* Mode Content */}
      {arenaMode === 'vocab' ? (
        <VocabTrainerView embedded />
      ) : (
        <>
          {/* Filter Toolbar */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setUnitFilter('all');
                    setDomainFilter('all');
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                    unitFilter === 'all' && domainFilter === 'all'
                      ? 'bg-blue-700 dark:bg-blue-600 text-white border-blue-700 dark:border-blue-600'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  Alle Einheiten
                </button>
                {LEARNING_UNITS.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      setUnitFilter(u.id);
                      setDomainFilter('all');
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                      unitFilter === u.id
                        ? 'bg-blue-700 dark:bg-blue-600 text-white border-blue-700 dark:border-blue-600'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {u.number}. {u.shortTitle}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={!canUndo}
                  onClick={undo}
                  title="Letzten Schritt zurückholen (Strg+Z)"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-45 rounded-lg text-slate-700 dark:text-slate-300 cursor-pointer disabled:cursor-default whitespace-nowrap"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Zurück</span>
                </button>
                <button
                  type="button"
                  disabled={!canRedo}
                  onClick={redo}
                  title="Schritt wiederherstellen (Strg+Y)"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-45 rounded-lg text-slate-700 dark:text-slate-300 cursor-pointer disabled:cursor-default whitespace-nowrap"
                >
                  <span>Vorwärts</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setOnlyOpen((v) => !v)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                    onlyOpen
                      ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800 font-semibold'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  Nur ungelöste Aufgaben
                </button>

                <button
                  type="button"
                  onClick={() => setSeed((s) => createFreshMausSeed(s))}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-slate-700 dark:text-slate-300 cursor-pointer whitespace-nowrap"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Mischen</span>
                </button>
              </div>
            </div>

            {/* Grammar Domain / Topic Filter (mind. 10 Aufgaben pro Bereich) */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  Grammatikbereich / Fokus wählen (jeweils 10+ Aufgaben):
                </span>
                <span className="font-mono text-slate-500 dark:text-slate-400">
                  {grammarExercises.length} Grammatik-Aufgaben angezeigt
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {GRAMMAR_DOMAINS.map((dom) => {
                  const domCount = ALL_EXERCISES.filter((ex) =>
                    matchesGrammarDomain(ex, dom.id)
                  ).length;
                  const active = domainFilter === dom.id;
                  return (
                    <button
                      key={dom.id}
                      type="button"
                      onClick={() => {
                        setDomainFilter(dom.id);
                        if (dom.id !== 'all') {
                          setUnitFilter('all');
                        }
                      }}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-blue-700 dark:bg-blue-600 text-white border-blue-700 dark:border-blue-600 font-semibold'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      {dom.label} ({domCount})
                    </button>
                  );
                })}
              </div>
            </div>

            {arenaMode === 'both' && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    Vokabel-Lektionen wählen (Mehrfachauswahl):
                  </span>
                  <span className="font-mono text-slate-500 dark:text-slate-400">
                    {selectedLessons.length}/{ALL_LESSON_NUMBERS.length} Lektionen aktiv
                    {selectedLessons.length === 0 ? ' (nur Grammatik aktiv)' : ''}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedLessons(ALL_LESSON_NUMBERS)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                      selectedLessons.length === ALL_LESSON_NUMBERS.length
                        ? 'bg-blue-700 dark:bg-blue-600 text-white border-blue-700 dark:border-blue-600 font-semibold'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    Alle (L1–9)
                  </button>
                  {selectedLessons.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedLessons([])}
                      className="px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap"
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
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-800 dark:text-blue-200 border-blue-500 dark:border-blue-500 font-semibold'
                            : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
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
                        <span>{l.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Exercise List */}
          {activeExercises.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto" />
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
                Alle Aufgaben in dieser Auswahl gemeistert!
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Deaktiviere den Filter „Nur ungelöste Aufgaben“ oder wähle einen anderen Bereich, um weiterzutrainieren.
              </p>
              <button
                type="button"
                onClick={() => {
                  setOnlyOpen(false);
                  setUnitFilter('all');
                  setDomainFilter('all');
                  setSelectedLessons(ALL_LESSON_NUMBERS);
                }}
                className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg cursor-pointer"
              >
                Alle Aufgaben wieder anzeigen
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {activeExercises.map((ex, i) => {
                const isVocab = ex.id.startsWith('vq-');
                const unitLabel = isVocab
                  ? `Vokabeltrainer`
                  : ex.unitId.replace('unit-', 'Einheit ');
                const isDone = isVocab
                  ? solvedVocabIds.includes(ex.id)
                  : progress.completedExercises.includes(ex.id);

                return (
                  <ExerciseCard
                    key={`${ex.id}-${seed}`}
                    exercise={ex}
                    indexLabel={`${unitLabel} · Frage ${i + 1}`}
                    isAlreadyCompleted={isDone}
                    onResult={handleArenaExerciseResult}
                  />
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};
