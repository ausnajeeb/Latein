import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  Layers,
  Search,
  X,
} from 'lucide-react';
import { ALL_LEXICON_ENTRIES } from '../data/vocabularyData';
import { LexiconScope, LexiconSearchHit, searchLexicon } from '../data/lexiconSearch';
import { VocabAnalysisContent } from './VocabInspectorModal';

interface LexiconDrawerProps {
  onGoToVocabTrainer: () => void;
}

const QUICK_LOOKUPS = ['leben', 'vivunt', 'Tag', 'Zaubertrank', 'Stunde', 'fünfzehn', 'können', 'mit'];

export const LexiconDrawer: React.FC<LexiconDrawerProps> = ({
  onGoToVocabTrainer,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<LexiconScope>('all');
  const [selectedHit, setSelectedHit] = useState<LexiconSearchHit | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      } else if (e.key === 'Escape' && isOpen) {
        if (selectedHit) {
          setSelectedHit(null);
        } else {
          setIsOpen(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, selectedHit]);

  useEffect(() => {
    if (isOpen) {
      const id = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 150);
      return () => window.clearTimeout(id);
    }
  }, [isOpen]);

  const hits = useMemo(() => {
    return searchLexicon(query, scope, 50);
  }, [query, scope]);

  const openLexicon = () => {
    setIsOpen(true);
  };

  return (
    <>
      {/* Persistent right-edge pull tab (visible across all areas of the site) */}
      {!isOpen && (
        <button
          type="button"
          onClick={openLexicon}
          aria-label="Deutsch-Latein-Lexikon öffnen"
          title="Deutsch-Latein-Lexikon öffnen (Strg+K)"
          className="fixed right-0 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center gap-2 py-3.5 px-2.5 bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white rounded-l-xl shadow-lg border border-r-0 border-blue-800/40 dark:border-blue-400/30 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-700 focus-visible:outline-offset-2"
        >
          <ChevronLeft className="w-4 h-4 shrink-0" />
          <BookOpen className="w-4 h-4 shrink-0" />
          <span
            className="text-xs font-semibold tracking-wide whitespace-nowrap"
            style={{ writingMode: 'vertical-rl' }}
          >
            Lexikon DE ↔ LA
          </span>
        </button>
      )}

      {/* Subtle backdrop */}
      {isOpen && (
        <div
          aria-hidden="true"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/35 backdrop-blur-[1px] transition-opacity duration-200"
        />
      )}

      {/* Slide-over right sidebar drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Deutsch-Latein-Lexikon"
        aria-hidden={!isOpen}
        className={`fixed top-0 right-0 bottom-0 z-50 w-full sm:w-[480px] lg:w-[540px] bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col transition-transform duration-200 ease-out ${
          isOpen ? 'translate-x-0 pointer-events-auto' : 'translate-x-full pointer-events-none'
        }`}
      >
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Deutsch ↔ Latein Lexikon
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {ALL_LEXICON_ENTRIES.length} Einträge (Lektion 1–9 + gesamter Website-Wortschatz)
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Lexikon schließen"
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sticky Search & Filter Controls */}
        <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 space-y-3 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedHit(null);
              }}
              placeholder="Deutsch, Latein oder gebeugte Form (z. B. leben, vivunt, Tag) …"
              className="w-full pl-10 pr-9 py-2.5 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-blue-700 dark:focus:border-blue-400 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedHit(null);
                  inputRef.current?.focus();
                }}
                aria-label="Suche leeren"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
              {(
                [
                  { id: 'all', label: 'Alle Wörter' },
                  { id: 'learned', label: 'Lektion 1–9' },
                  { id: 'extra', label: 'Ohne Lektion' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setScope(tab.id);
                    setSelectedHit(null);
                  }}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    scope === tab.id
                      ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 font-semibold shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {hits.length} Treffer
            </span>
          </div>
        </div>

        {/* Drawer Body: Detail Inspector OR Search Hit List */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {selectedHit ? (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => setSelectedHit(null)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Zurück zur Trefferliste</span>
              </button>

              <VocabAnalysisContent
                vocab={selectedHit.entry}
                matchedForm={selectedHit.matchedForm}
                compact
              />

              {selectedHit.entry.lesson > 0 && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      onGoToVocabTrainer();
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg cursor-pointer"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Im Vokabeltrainer üben</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {!query.trim() && (
                <div className="space-y-1.5">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Schnellsuche testen:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_LOOKUPS.map((word) => (
                      <button
                        key={word}
                        type="button"
                        onClick={() => setQuery(word)}
                        className="px-2.5 py-1 text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-300 border border-slate-200 dark:border-slate-700 rounded-md transition-colors cursor-pointer"
                      >
                        {word}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {hits.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                    Kein Eintrag für „{query}“ gefunden.
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Tipp: Du kannst auch gebeugte Verb- und Nomenformen (z. B. vivunt, gladiis, decimo) oder deutsche Bedeutungen eintippen.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900">
                  {hits.map((hit) => (
                    <button
                      key={hit.entry.id}
                      type="button"
                      onClick={() => setSelectedHit(hit)}
                      className="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-baseline gap-x-2 text-sm">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {hit.entry.german}
                          </span>
                          <span className="text-slate-400 dark:text-slate-500">—</span>
                          <span className="font-mono font-semibold text-blue-700 dark:text-blue-400">
                            {hit.entry.latin}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {hit.analysis.wordType} · {hit.analysis.morphClass} · {hit.scopeLabel}
                          {hit.matchedForm ? ` · Form: ${hit.matchedForm}` : ''}
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
