import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Lightbulb,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { ALL_EXERCISES, LEARNING_UNITS } from '../data/latinCurriculum';
import { searchLexicon } from '../data/lexiconSearch';
import { DesignThemeId, getDesignThemeMeta } from '../data/designThemes';
import { NavSection, UnitTab, UserProgress, VocabEntry } from '../types/grammar';
import { ThemeMotifIcon } from './DesignAtmosphere';
import { VocabInspectorModal } from './VocabInspectorModal';

interface DashboardViewProps {
  progress: UserProgress;
  designTheme?: DesignThemeId;
  onOpenDesignPicker?: () => void;
  onOpenUnit: (unitId: string, tab?: UnitTab) => void;
  onNavigate: (section: NavSection) => void;
  onResetProgress: () => void;
}

interface SearchHit {
  label: string;
  detail: string;
  unitId: string;
  tab: UnitTab;
  vocabEntry?: VocabEntry;
  matchedForm?: string;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  progress,
  designTheme = 'roman',
  onOpenDesignPicker,
  onOpenUnit,
  onNavigate,
  onResetProgress,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [heroImgError, setHeroImgError] = useState(false);
  const [selectedVocabModal, setSelectedVocabModal] = useState<{
    vocab: VocabEntry;
    matchedForm?: string;
  } | null>(null);

  const totalExercises = ALL_EXERCISES.length;
  const completedCount = progress.completedExercises.length;
  const completionPct = Math.round((completedCount / totalExercises) * 100);

  const nextUnit = useMemo(() => {
    const firstIncomplete = LEARNING_UNITS.find((u) =>
      u.exercises.some((ex) => !progress.completedExercises.includes(ex.id))
    );
    return firstIncomplete ?? LEARNING_UNITS[0];
  }, [progress.completedExercises]);

  const searchHits = useMemo<SearchHit[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    const exactOrPrefixHits: SearchHit[] = [];
    const otherHits: SearchHit[] = [];

    const lexiconHits = searchLexicon(searchQuery, 'all', 12);
    for (const lHit of lexiconHits) {
      const formSuffix = lHit.matchedForm ? ` · Form: ${lHit.matchedForm}` : '';
      const hit: SearchHit = {
        label: `${lHit.entry.latin} — ${lHit.entry.german}`,
        detail: `${lHit.scopeLabel} · ${lHit.analysis.wordType} · ${lHit.analysis.morphClass}${formSuffix}`,
        unitId: 'vocab-section',
        tab: 'explain',
        vocabEntry: lHit.entry,
        matchedForm: lHit.matchedForm,
      };
      if (lHit.score >= 70) {
        exactOrPrefixHits.push(hit);
      } else {
        otherHits.push(hit);
      }
    }

    for (const unit of LEARNING_UNITS) {
      const unitMatch =
        unit.title.toLowerCase().includes(q) ||
        unit.subtitle.toLowerCase().includes(q) ||
        unit.keyTakeaway.toLowerCase().includes(q) ||
        unit.sourceTopics.some((t) => t.toLowerCase().includes(q));

      if (unitMatch) {
        const hit: SearchHit = {
          label: `${unit.number}. ${unit.title}`,
          detail: `Grammatik · ${unit.subtitle}`,
          unitId: unit.id,
          tab: 'explain',
        };
        if (unit.title.toLowerCase().includes(q) || unit.shortTitle.toLowerCase().includes(q)) {
          exactOrPrefixHits.push(hit);
        } else {
          otherHits.push(hit);
        }
      }

      for (const rule of unit.rules) {
        const matchesRule =
          rule.title.toLowerCase().includes(q) ||
          rule.simpleSummary.toLowerCase().includes(q) ||
          rule.examples.some(
            (ex) =>
              ex.latin.toLowerCase().includes(q) ||
              ex.german.toLowerCase().includes(q)
          );
        if (matchesRule) {
          otherHits.push({
            label: rule.title,
            detail: `Grammatik · Einheit ${unit.number} (${unit.shortTitle})`,
            unitId: unit.id,
            tab: 'explain',
          });
        }
      }

      for (const tip of unit.tips) {
        if (
          tip.title.toLowerCase().includes(q) ||
          tip.body.toLowerCase().includes(q)
        ) {
          otherHits.push({
            label: tip.title,
            detail: `Merktrick · Einheit ${unit.number}`,
            unitId: unit.id,
            tab: 'tips',
          });
        }
      }
    }

    return [...exactOrPrefixHits, ...otherHits].slice(0, 12);
  }, [searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
      {/* Split Editorial Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                Latium · Roma · Imperium Romanum
              </p>
              {onOpenDesignPicker && (() => {
                const activeMeta = getDesignThemeMeta(designTheme);
                return (
                  <button
                    type="button"
                    onClick={onOpenDesignPicker}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-blue-800 dark:text-blue-200 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 rounded-lg transition-colors cursor-pointer"
                  >
                    <ThemeMotifIcon motifType={activeMeta.motifType} className="w-3.5 h-3.5" />
                    <span>{activeMeta.name} · Design</span>
                  </button>
                );
              })()}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold tracking-tight text-slate-900 dark:text-slate-100 leading-[1.15] [text-wrap:balance] max-w-2xl">
              Aus einer Landschaft am Tiber in die ganze Welt: Die Sprache Roms.
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              Vor über 2.000 Jahren war Latein nur die Sprache der Region{' '}
              <strong className="font-semibold text-slate-800 dark:text-slate-100">
                Latium
              </strong>{' '}
              (heute Lazio) rund um die Hauptstadt{' '}
              <strong className="font-semibold text-slate-800 dark:text-slate-100">
                Roma
              </strong>
              . Mit den Straßen, Foren und Thermen des Römischen Reiches
              wanderte diese Sprache durch ganz Europa – ihre Spuren stecken bis
              heute in unseren Wörtern, in romanischen Sprachen und sogar in
              Vereinen wie <span className="font-medium">S.S. Lazio</span> und{' '}
              <span className="font-medium">AS Roma</span>.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="bg-slate-50 dark:bg-slate-800/70 rounded-lg px-3.5 py-2.5 border border-slate-200/70 dark:border-slate-800">
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Latium → Roma
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Aus der Region am Tiber entstand das Weltreich der Römer.
                </div>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800/70 rounded-lg px-3.5 py-2.5 border border-slate-200/70 dark:border-slate-800">
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Forum &amp; Thermen
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Römer diskutierten auf dem Forum und erholten sich in den Thermen.
                </div>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800/70 rounded-lg px-3.5 py-2.5 border border-slate-200/70 dark:border-slate-800">
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Ohne Artikel
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Römer sparten Wörter: Keine Artikel, alle Infos am Wortende.
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onOpenUnit(nextUnit.id, 'explain')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-700 dark:focus-visible:outline-blue-400 focus-visible:outline-offset-2"
            >
              <span>Weiter mit Einheit {nextUnit.number}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('vocab')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              <span>Vokabeln üben (L1–9)</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('maus')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ClipboardCheck className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              <span>MAUS-Aufgaben</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('cheatsheet')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Compass className="w-4 h-4 text-slate-600 dark:text-slate-300" />
              <span>Tabellenübersicht</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 bg-slate-100 dark:bg-slate-800 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 relative min-h-[220px]">
          {!heroImgError ? (
            <img
              src="/src/assets/images/hero_roman_study_1796748710769.jpg"
              alt="Klassische römische Architektur und Studiertisch mit Wachstafel und Griffel"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="w-full h-full lg:h-full object-cover dark:brightness-90 dark:contrast-105"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-100 to-blue-50 dark:from-slate-800 dark:to-slate-900">
              <BookOpen className="w-10 h-10 text-blue-700 dark:text-blue-400 mb-3" />
              <p className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Tabula Latina
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Grundlagen der lateinischen Grammatik
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Full-Width Progress & Quick Search Strip */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 4-Metric Progress Summary */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Dein Lernstand
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Fortschritt wird automatisch lokal im Browser gespeichert.
              </p>
            </div>
            {completedCount > 0 && (
              <button
                type="button"
                onClick={onResetProgress}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Zurücksetzen</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Gelöste Aufgaben
              </div>
              <div className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-100 font-mono tabular-nums">
                {completedCount}/{totalExercises}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Gesamtfortschritt
              </div>
              <div className="mt-1 text-2xl font-semibold text-blue-700 dark:text-blue-400 font-mono tabular-nums">
                {completionPct}%
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Angesehene Einheiten
              </div>
              <div className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-100 font-mono tabular-nums">
                {progress.visitedUnits.length}/{LEARNING_UNITS.length}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Aktuelle Serie
              </div>
              <div className="mt-1 text-2xl font-semibold text-emerald-700 dark:text-emerald-400 font-mono tabular-nums">
                {progress.streak}
              </div>
            </div>
          </div>

          <div className="mt-4 h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-700 dark:bg-blue-500 transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>

        {/* Blitzsuche */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
          <label
            htmlFor="grammar-search"
            className="block font-display text-lg font-semibold text-slate-900 dark:text-slate-100 mb-1"
          >
            Grammatik- &amp; Vokabel-Suche
          </label>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
            Begriff, Endung, Vokabel oder gebeugte Form eingeben (z. B. Vokativ, vivunt, dies, posse).
          </p>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="grammar-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Suchen nach Grammatik, Vokabel (gelernt & neu) oder Form …"
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-700 dark:focus:border-blue-400 focus:outline-none"
            />
          </div>

          {searchQuery.trim().length > 0 && (
            <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800/80 max-h-56 overflow-y-auto">
              {searchHits.length === 0 ? (
                <p className="p-3 text-xs text-slate-500 dark:text-slate-400">
                  Kein Treffer für „{searchQuery}“. Probiere z. B. „Ablativ“,
                  „vivunt“, „dies“ oder „posse“.
                </p>
              ) : (
                searchHits.map((hit, idx) => (
                  <button
                    key={`${hit.unitId}-${idx}`}
                    type="button"
                    onClick={() => {
                      if (hit.vocabEntry) {
                        setSelectedVocabModal({
                          vocab: hit.vocabEntry,
                          matchedForm: hit.matchedForm,
                        });
                      } else if (hit.unitId === 'vocab-section') {
                        onNavigate('vocab');
                      } else {
                        onOpenUnit(hit.unitId, hit.tab);
                      }
                    }}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-white dark:hover:bg-slate-800 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {hit.label}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {hit.detail}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </section>

      {/* 8 Learning Units Quick-Access Grid */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-100">
              Schnellzugriff auf alle {LEARNING_UNITS.length} Lerneinheiten
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Springe direkt in die Erklärung, öffne den interaktiven Baukasten
              oder starte die Übungen.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('arena')}
            className="text-sm font-semibold text-blue-700 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Alle {totalExercises} Grammatik-Aufgaben trainieren
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {LEARNING_UNITS.map((unit) => {
            const unitDone = unit.exercises.filter((ex) =>
              progress.completedExercises.includes(ex.id)
            ).length;
            const unitTotal = unit.exercises.length;
            const isMastered = unitDone === unitTotal;
            const isVisited = progress.visitedUnits.includes(unit.id);

            return (
              <article
                key={unit.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-5 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      Einheit {unit.number} · {unit.sourceTopics.join(' · ')}
                    </span>
                    <span className="font-mono tabular-nums font-medium shrink-0 flex items-center gap-1.5">
                      {isMastered ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Gemeistert ({unitDone}/{unitTotal})</span>
                        </span>
                      ) : (
                        <span className="text-slate-600 dark:text-slate-400">
                          {unitDone}/{unitTotal} gelöst
                          {isVisited && unitDone === 0 ? ' · Gestartet' : ''}
                        </span>
                      )}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
                      <button
                        type="button"
                        onClick={() => onOpenUnit(unit.id, 'explain')}
                        className="text-left hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
                      >
                        {unit.number}. {unit.title}
                      </button>
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                      {unit.subtitle}
                    </p>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/70 rounded-lg px-3.5 py-2.5 leading-relaxed">
                    <strong className="font-semibold text-slate-800 dark:text-slate-100">
                      Kurzformel:{' '}
                    </strong>
                    {unit.keyTakeaway}
                  </p>
                </div>

                {/* Direct 1-click actions per unit */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenUnit(unit.id, 'explain')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Erklärung</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenUnit(unit.id, 'lab')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Baukasten</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenUnit(unit.id, 'tips')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    <span>Merktricks</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenUnit(unit.id, 'practice')}
                    className="ml-auto inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100 hover:text-blue-700 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Üben</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {selectedVocabModal && (
        <VocabInspectorModal
          vocab={selectedVocabModal.vocab}
          matchedForm={selectedVocabModal.matchedForm}
          onClose={() => setSelectedVocabModal(null)}
          onGoToTrainer={() => {
            setSelectedVocabModal(null);
            onNavigate('vocab');
          }}
        />
      )}
    </div>
  );
};
