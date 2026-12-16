import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { LEARNING_UNITS } from '../data/latinCurriculum';
import { UnitTab, UserProgress } from '../types/grammar';
import { ConjugationMatrix } from './ConjugationMatrix';
import { ExerciseCard } from './ExerciseCard';
import { GrammarLab } from './GrammarLabs';

interface UnitWorkspaceProps {
  activeUnitId: string;
  activeTab: UnitTab;
  progress: UserProgress;
  onSelectUnit: (unitId: string) => void;
  onSelectTab: (tab: UnitTab) => void;
  onExerciseResult: (exerciseId: string, isCorrect: boolean) => void;
  onBackToDashboard: () => void;
}

const TABS: { id: UnitTab; label: string; icon: React.ReactNode }[] = [
  { id: 'explain', label: 'Erklärung & Vereinfachung', icon: <BookOpen className="w-4 h-4" /> },
  { id: 'lab', label: 'Interaktiver Baukasten', icon: <SlidersHorizontal className="w-4 h-4" /> },
  { id: 'tips', label: 'Tipps & Stolperfallen', icon: <Lightbulb className="w-4 h-4" /> },
  { id: 'practice', label: 'Übungen', icon: <CheckCircle2 className="w-4 h-4" /> },
];

export const UnitWorkspace: React.FC<UnitWorkspaceProps> = ({
  activeUnitId,
  activeTab,
  progress,
  onSelectUnit,
  onSelectTab,
  onExerciseResult,
  onBackToDashboard,
}) => {
  const unitIdx = LEARNING_UNITS.findIndex((u) => u.id === activeUnitId);
  const unit = LEARNING_UNITS[unitIdx >= 0 ? unitIdx : 0];
  const prevUnit = unitIdx > 0 ? LEARNING_UNITS[unitIdx - 1] : null;
  const nextUnit =
    unitIdx < LEARNING_UNITS.length - 1 ? LEARNING_UNITS[unitIdx + 1] : null;

  const solvedInUnit = unit.exercises.filter((ex) =>
    progress.completedExercises.includes(ex.id)
  ).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Persistent Quick-Jump Unit Rail */}
        <aside className="lg:col-span-3 lg:sticky lg:top-24 space-y-3">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Zurück zur Übersicht</span>
          </button>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3">
            <div className="px-2.5 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
              Alle Lerneinheiten
            </div>
            <nav aria-label="Lerneinheiten" className="space-y-0.5 mt-1">
              {LEARNING_UNITS.map((item) => {
                const isSelected = item.id === unit.id;
                const done = item.exercises.filter((ex) =>
                  progress.completedExercises.includes(ex.id)
                ).length;
                const allDone = done === item.exercises.length;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectUnit(item.id)}
                    className={`w-full text-left px-2.5 py-2 rounded-lg text-sm transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 font-semibold'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <span className="truncate">
                      <span className="font-mono text-xs text-slate-400 dark:text-slate-500 mr-2">
                        {item.number}
                      </span>
                      {item.shortTitle}
                    </span>
                    <span className="text-xs font-mono tabular-nums shrink-0 text-slate-400 dark:text-slate-500">
                      {allDone ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        `${done}/${item.exercises.length}`
                      )}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Learning Stage */}
        <main className="lg:col-span-9 space-y-6">
          {/* Unit Header */}
          <header className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>
                Einheit {unit.number} von{' '}
                {String(LEARNING_UNITS.length).padStart(2, '0')} ·{' '}
                {unit.sourceTopics.join(' · ')}
              </span>
              <span className="font-mono tabular-nums font-medium text-slate-700 dark:text-slate-300">
                {solvedInUnit}/{unit.exercises.length} Übungen gelöst
              </span>
            </div>

            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100">
                {unit.number}. {unit.title}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-1.5">
                {unit.subtitle}
              </p>
            </div>

            <div className="bg-blue-50/70 dark:bg-blue-950/50 rounded-lg px-4 py-3 text-sm text-slate-800 dark:text-slate-200">
              <strong className="font-semibold text-blue-900 dark:text-blue-300">
                Auf den Punkt gebracht:{' '}
              </strong>
              {unit.keyTakeaway}
            </div>

            {/* Segmented Mode Tabs */}
            <div
              role="tablist"
              aria-label="Ansichten der Lerneinheit"
              className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg w-fit"
            >
              {TABS.map((t) => {
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onSelectTab(t.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 font-semibold shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {t.icon}
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </header>

          {/* Tab 1: Explanation & Simplification */}
          {activeTab === 'explain' && (
            <div className="space-y-6">
              {unit.rules.map((rule, idx) => (
                <section
                  key={rule.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-7 space-y-5"
                >
                  <div className="space-y-2">
                    <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
                      0{idx + 1}. {rule.title}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      <strong className="font-semibold text-slate-800 dark:text-slate-100">
                        Aus deiner Mitschrift:{' '}
                      </strong>
                      {rule.noteText}
                    </p>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-800/70 rounded-lg px-4 py-3.5 text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                    <strong className="font-semibold text-blue-800 dark:text-blue-400">
                      Einfach erklärt:{' '}
                    </strong>
                    {rule.simpleSummary}
                  </div>

                  {rule.id === 'u6-five' ? (
                    <ConjugationMatrix />
                  ) : (
                    rule.table && (
                      <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                        {rule.table.caption && (
                          <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300">
                            {rule.table.caption}
                          </div>
                        )}
                        <table className="w-full text-sm border-collapse">
                          <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-xs text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900">
                              {rule.table.headers.map((h, hIdx) => (
                                <th key={`${h}-${hIdx}`} className="py-2.5 px-4 font-semibold">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                            {rule.table.rows.map((row, rIdx) => (
                              <tr
                                key={rIdx}
                                className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                              >
                                {row.map((cell, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className={`py-2.5 px-4 ${
                                      cIdx === 0
                                        ? 'font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap'
                                        : 'font-mono text-slate-900 dark:text-slate-100'
                                    }`}
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )
                  )}

                  {rule.examples.length > 0 && (
                    <div className="space-y-2.5">
                      <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Beispiele aus deinem Heft
                      </h3>
                      <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
                        {rule.examples.map((ex, eIdx) => (
                          <div
                            key={eIdx}
                            className="p-3.5 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                          >
                            <div className="space-y-0.5">
                              <div className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                                {ex.latin}
                              </div>
                              <div className="text-sm text-slate-600 dark:text-slate-300">
                                → {ex.german}
                              </div>
                            </div>
                            {(ex.highlight || ex.note) && (
                              <div className="text-xs text-blue-800 dark:text-blue-400 sm:text-right">
                                {ex.highlight && (
                                  <div className="font-mono font-semibold">
                                    {ex.highlight}
                                  </div>
                                )}
                                {ex.note && (
                                  <div className="text-slate-500 dark:text-slate-400">
                                    {ex.note}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </section>
              ))}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onSelectTab('lab')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 rounded-lg transition-colors cursor-pointer"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>Jetzt im interaktiven Baukasten testen</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectTab('practice')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors cursor-pointer"
                >
                  <span>Direkt zu den Übungen</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Tab 2: Interactive Lab */}
          {activeTab === 'lab' && (
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-7 space-y-5">
              <div>
                <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
                  {unit.labTitle}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  {unit.labDescription}
                </p>
              </div>
              <GrammarLab unitId={unit.id} />
            </section>
          )}

          {/* Tab 3: Tips, Tricks & Traps */}
          {activeTab === 'tips' && (
            <section className="space-y-4">
              {unit.tips.map((tip) => (
                <article
                  key={tip.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-2.5"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    {tip.kind === 'trap' ? (
                      <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
                        <AlertTriangle className="w-4 h-4" />
                        <span>Häufige Stolperfalle</span>
                      </span>
                    ) : tip.kind === 'trick' ? (
                      <span className="inline-flex items-center gap-1.5 text-blue-700 dark:text-blue-400">
                        <Sparkles className="w-4 h-4" />
                        <span>Merktrick / Eselsbrücke</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Goldene Regel</span>
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {tip.title}
                  </h3>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {tip.body}
                  </p>
                  {tip.formula && (
                    <div className="font-mono text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg px-3.5 py-2.5">
                      {tip.formula}
                    </div>
                  )}
                </article>
              ))}
            </section>
          )}

          {/* Tab 4: Unit Exercises */}
          {activeTab === 'practice' && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
                  Übungen zu Einheit {unit.number}
                </h2>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {solvedInUnit}/{unit.exercises.length} gelöst
                </span>
              </div>
              {unit.exercises.map((ex, idx) => (
                <ExerciseCard
                  key={ex.id}
                  exercise={ex}
                  indexLabel={`Aufgabe ${idx + 1}`}
                  isAlreadyCompleted={progress.completedExercises.includes(ex.id)}
                  onResult={onExerciseResult}
                />
              ))}
            </section>
          )}

          {/* Footer Navigation Between Units */}
          <footer className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
            {prevUnit ? (
              <button
                type="button"
                onClick={() => onSelectUnit(prevUnit.id)}
                className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>
                  {prevUnit.number}. {prevUnit.shortTitle}
                </span>
              </button>
            ) : (
              <span />
            )}

            {nextUnit && (
              <button
                type="button"
                onClick={() => onSelectUnit(nextUnit.id)}
                className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 cursor-pointer"
              >
                <span>
                  Nächste: {nextUnit.number}. {nextUnit.shortTitle}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </footer>
        </main>
      </div>
    </div>
  );
};
