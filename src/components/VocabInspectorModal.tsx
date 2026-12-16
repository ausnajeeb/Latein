import React from 'react';
import { X, Layers, ArrowRight } from 'lucide-react';
import { VocabEntry } from '../types/grammar';
import { analyzeLatinVocab } from '../data/vocabAnalyzer';

interface VocabInspectorModalProps {
  vocab: VocabEntry;
  matchedForm?: string;
  onClose: () => void;
  onGoToTrainer: () => void;
}

interface VocabAnalysisContentProps {
  vocab: VocabEntry;
  matchedForm?: string;
  compact?: boolean;
}

export const VocabAnalysisContent: React.FC<VocabAnalysisContentProps> = ({
  vocab,
  matchedForm,
  compact = false,
}) => {
  const analysis = analyzeLatinVocab(vocab);
  const scopeText =
    vocab.lesson > 0
      ? `Lektion ${vocab.lesson}`
      : vocab.sourceNote ?? 'Website-Wortschatz (ohne Lektion)';

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="space-y-1.5">
        <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
          Vokabel- &amp; Grammatik-Analyse · {scopeText}
        </div>
        <h2
          id="vocab-modal-title"
          className={`font-display font-semibold text-slate-900 dark:text-slate-100 font-mono ${
            compact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'
          }`}
        >
          {vocab.latin}
        </h2>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
          Deutsche Bedeutung:{' '}
          <strong className="text-slate-900 dark:text-slate-100">{vocab.german}</strong>
        </p>
        {matchedForm && (
          <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
            Gefunden über gebeugte Form: <span className="font-mono font-semibold">{matchedForm}</span>
          </p>
        )}
      </div>

      {/* Wortart & Beugungsart */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
        <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">Wortart</div>
          <div className="font-semibold text-slate-900 dark:text-slate-100">
            {analysis.wordType}
          </div>
        </div>
        <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Beugungsart (Deklination / Konjugation)
          </div>
          <div className="font-semibold text-slate-900 dark:text-slate-100">
            {analysis.morphClass}
          </div>
        </div>
      </div>

      {/* Stamm & Erklärung */}
      <div className="bg-blue-50/70 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800/70 rounded-xl p-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-blue-800 dark:text-blue-300">
            Grammatikalische Erklärung &amp; Wortstamm
          </span>
          {analysis.genus && (
            <span className="font-medium text-blue-900 dark:text-blue-200">
              Genus: {analysis.genus}
            </span>
          )}
        </div>
        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {analysis.explanation}
        </p>
        {analysis.stem && (
          <div className="pt-1 text-xs">
            <span className="text-slate-500 dark:text-slate-400">Wortstamm / Basisform: </span>
            <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
              {analysis.stem}
            </span>
          </div>
        )}
      </div>

      {/* Echte Beugungstabelle (Deklination / Konjugation) */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
          {analysis.table.caption}
        </div>
        <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl">
          <table className="w-full text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-left text-xs text-slate-600 dark:text-slate-300">
                {analysis.table.headers.map((header, hIdx) => (
                  <th key={hIdx} className="py-2.5 px-3 font-semibold whitespace-nowrap">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
              {analysis.table.rows.map((row, rIdx) => {
                const isPluralDivider = row[0] === 'Pl. Nom.' && rIdx > 0;
                return (
                  <tr
                    key={rIdx}
                    className={`hover:bg-slate-50/70 dark:hover:bg-slate-800/40 ${
                      isPluralDivider ? 'border-t-2 border-slate-200 dark:border-slate-700' : ''
                    }`}
                  >
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`py-2 px-3 ${
                          cIdx === 0
                            ? 'font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap'
                            : analysis.table.headers[cIdx]?.toLowerCase().includes('deutsch') ||
                                analysis.table.headers[cIdx]?.toLowerCase().includes('bedeutung')
                              ? 'text-slate-700 dark:text-slate-300'
                              : 'font-mono font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap'
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {analysis.table.footnote && (
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed pt-0.5">
            {analysis.table.footnote}
          </p>
        )}
      </div>
    </div>
  );
};

export const VocabInspectorModal: React.FC<VocabInspectorModalProps> = ({
  vocab,
  matchedForm,
  onClose,
  onGoToTrainer,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="vocab-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
    >
      <div className="design-enter bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full p-6 sm:p-8 space-y-5 shadow-xl relative max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Modal schließen"
          className="absolute right-4 top-4 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <VocabAnalysisContent vocab={vocab} matchedForm={matchedForm} />

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg cursor-pointer"
          >
            Schließen
          </button>
          {vocab.lesson > 0 && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoToTrainer();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg cursor-pointer"
            >
              <Layers className="w-4 h-4" />
              <span>Im Vokabeltrainer üben</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
