import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, HelpCircle, RotateCcw } from 'lucide-react';
import { evaluateGermanMeaningInput } from '../data/vocabMeanings';
import { Exercise } from '../types/grammar';
import { emitDesignAnswerEffect } from '../utils/designFeedback';
import { ExerciseCardSavedState, useUndoHistory } from '../utils/undoContext';

interface ExerciseCardProps {
  exercise: Exercise;
  isAlreadyCompleted: boolean;
  onResult: (exerciseId: string, isCorrect: boolean) => void;
  indexLabel?: string;
}

function normalizeAnswer(val: string): string {
  return val
    .trim()
    .toLowerCase()
    .replace(/[āá]/g, 'a')
    .replace(/[ēé]/g, 'e')
    .replace(/[īí]/g, 'i')
    .replace(/[ōó]/g, 'o')
    .replace(/[ūú]/g, 'u')
    .replace(/[„“"‚‘'?!.…,;]+$/g, '')
    .replace(/^[„“"‚‘']+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export const ExerciseCard: React.FC<ExerciseCardProps> = ({
  exercise,
  isAlreadyCompleted,
  onResult,
  indexLabel,
}) => {
  const {
    pushAction,
    getExerciseState,
    setExerciseState,
    subscribeExerciseState,
    restoreCompletion,
  } = useUndoHistory();

  const saved = getExerciseState(exercise.id);

  const [selectedOption, setSelectedOption] = useState<string>(
    () => saved?.selectedOption ?? ''
  );
  const [textInput, setTextInput] = useState<string>(
    () => saved?.textInput ?? ''
  );
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>(
    () => saved?.status ?? 'idle'
  );
  const [missingMeanings, setMissingMeanings] = useState<string[]>(
    () => saved?.missingMeanings ?? []
  );
  const [wasOverridden, setWasOverridden] = useState<boolean>(
    () => saved?.wasOverridden ?? false
  );
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    const applyState = (st: ExerciseCardSavedState) => {
      setSelectedOption(st.selectedOption);
      setTextInput(st.textInput);
      setStatus(st.status);
      setMissingMeanings(st.missingMeanings);
      setWasOverridden(st.wasOverridden);
    };
    return subscribeExerciseState(exercise.id, applyState);
  }, [exercise.id, subscribeExerciseState]);

  const currentSnapshot = (): ExerciseCardSavedState => ({
    selectedOption,
    textInput,
    status,
    missingMeanings: [...missingMeanings],
    wasOverridden,
  });

  const commitTransition = (
    label: string,
    nextState: ExerciseCardSavedState,
    nextCompleted: boolean | null
  ) => {
    const prevState = currentSnapshot();
    const prevCompleted = isAlreadyCompleted;
    setExerciseState(exercise.id, nextState);

    pushAction({
      id: `${exercise.id}-${Date.now()}-${Math.random()}`,
      label,
      undo: () => {
        setExerciseState(exercise.id, prevState);
        if (nextCompleted !== null) {
          restoreCompletion(exercise.id, prevCompleted);
        }
      },
      redo: () => {
        setExerciseState(exercise.id, nextState);
        if (nextCompleted !== null) {
          restoreCompletion(exercise.id, nextCompleted);
        }
      },
    });
  };

  const handleCheckChoice = (option: string, targetEl?: HTMLElement | null) => {
    const isCorrect = option === exercise.correctAnswer;
    const nextState: ExerciseCardSavedState = {
      selectedOption: option,
      textInput,
      status: isCorrect ? 'correct' : 'wrong',
      missingMeanings: [],
      wasOverridden: false,
    };
    commitTransition(
      `Aufgabe: ${exercise.category}`,
      nextState,
      isCorrect ? true : isAlreadyCompleted
    );
    emitDesignAnswerEffect(isCorrect ? 'correct' : 'wrong', targetEl);
    onResult(exercise.id, isCorrect);
  };

  const handleCheckInput = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!textInput.trim()) return;

    let isCorrect = false;
    let nextMissing: string[] = [];

    if (exercise.germanMeaningSource) {
      const res = evaluateGermanMeaningInput(textInput, exercise.germanMeaningSource);
      isCorrect = res.isCorrect;
      nextMissing = res.isCorrect ? res.missingMeanings : [];
    } else {
      const normalized = normalizeAnswer(textInput);
      const accepted = (exercise.acceptedAnswers ?? [exercise.correctAnswer]).map(
        normalizeAnswer
      );
      isCorrect = accepted.includes(normalized);
    }

    const nextState: ExerciseCardSavedState = {
      selectedOption,
      textInput,
      status: isCorrect ? 'correct' : 'wrong',
      missingMeanings: nextMissing,
      wasOverridden: false,
    };
    commitTransition(
      `Eingabe: ${exercise.category}`,
      nextState,
      isCorrect ? true : isAlreadyCompleted
    );
    emitDesignAnswerEffect(isCorrect ? 'correct' : 'wrong', e.currentTarget);
    onResult(exercise.id, isCorrect);
  };

  const handleOverrideCorrect = () => {
    const nextState: ExerciseCardSavedState = {
      selectedOption,
      textInput,
      status: 'correct',
      missingMeanings: [],
      wasOverridden: true,
    };
    commitTransition(`Korrektur: ${exercise.category}`, nextState, true);
    emitDesignAnswerEffect('correct');
    onResult(exercise.id, true);
  };

  const handleReset = () => {
    const nextState: ExerciseCardSavedState = {
      selectedOption: '',
      textInput: '',
      status: 'idle',
      missingMeanings: [],
      wasOverridden: false,
    };
    commitTransition(`Zurückgesetzt: ${exercise.category}`, nextState, null);
    setShowHint(false);
  };

  const isVocabExercise = exercise.id.startsWith('vq-');

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <span>
          {indexLabel ? `${indexLabel} · ` : ''}
          {exercise.category}
        </span>
        {isAlreadyCompleted && (
          <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Bereits gelöst</span>
          </span>
        )}
      </div>

      <div className="space-y-2">
        <h4 className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug">
          {exercise.prompt}
        </h4>
        {exercise.latinContext && (
          <p className="font-mono text-sm text-blue-900 dark:text-blue-200 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 rounded-lg inline-block">
            {exercise.latinContext}
          </p>
        )}
      </div>

      {exercise.type === 'choice' && exercise.options && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          {exercise.options.map((opt) => {
            const isPicked = selectedOption === opt;
            const isCorrectOpt = opt === exercise.correctAnswer;
            let btnStyle =
              'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600';

            if (status !== 'idle') {
              if (isCorrectOpt) {
                btnStyle =
                  'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200 font-semibold';
              } else if (isPicked && !isCorrectOpt) {
                btnStyle =
                  'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 font-medium';
              } else {
                btnStyle =
                  'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500';
              }
            }

            return (
              <button
                key={opt}
                type="button"
                onClick={(e) => handleCheckChoice(opt, e.currentTarget)}
                className={`text-left px-4 py-3 text-sm border rounded-lg transition-colors duration-150 cursor-pointer flex items-center justify-between gap-2 ${btnStyle}`}
              >
                <span>{opt}</span>
                {status !== 'idle' && isCorrectOpt && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                )}
                {status !== 'idle' && isPicked && !isCorrectOpt && (
                  <AlertCircle className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}

      {exercise.type === 'input' && (
        <form onSubmit={handleCheckInput} className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <input
            type="text"
            value={textInput}
            data-checked={status !== 'idle' ? 'true' : 'false'}
            onChange={(e) => {
              const nextVal = e.target.value;
              const nextState: ExerciseCardSavedState = {
                selectedOption,
                textInput: nextVal,
                status: 'idle',
                missingMeanings: [],
                wasOverridden: false,
              };
              setExerciseState(exercise.id, nextState);
            }}
            placeholder={exercise.inputPlaceholder ?? 'Lateinische Form eingeben …'}
            className="flex-1 px-4 py-2.5 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-700 dark:focus:border-blue-400 focus:outline-none"
          />
          <button
            type="submit"
            className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Prüfen
          </button>
        </form>
      )}

      {/* Hint & Reset Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={() => setShowHint((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-blue-700 dark:hover:text-blue-400 cursor-pointer"
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>{showHint ? 'Hinweis ausblenden' : 'Hinweis zeigen'}</span>
        </button>

        {status !== 'idle' && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Nochmal versuchen</span>
          </button>
        )}
      </div>

      {showHint && (
        <p className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 rounded-lg px-3.5 py-2.5">
          <strong className="font-semibold text-slate-900 dark:text-slate-100">
            Hinweis:{' '}
          </strong>
          {exercise.hint}
        </p>
      )}

      {status === 'correct' && (
        <div className="flex items-start gap-2.5 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-200 rounded-lg p-3.5 text-sm border border-emerald-200/70 dark:border-emerald-900">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 mt-0.5 shrink-0" />
          <div className="space-y-1">
            <div>
              <span className="font-semibold">
                {wasOverridden
                  ? 'Als richtig gewertet (Tippfehler verziehen)! '
                  : 'Richtig! '}
              </span>
              <span>{exercise.explanation}</span>
            </div>
            {missingMeanings.length > 0 && (
              <div className="text-xs bg-emerald-100/80 dark:bg-emerald-900/40 text-emerald-950 dark:text-emerald-100 rounded-md px-2.5 py-1">
                <span className="font-semibold">Weitere mögliche Übersetzungen: </span>
                {missingMeanings.join(' · ')}
              </div>
            )}
          </div>
        </div>
      )}

      {status === 'wrong' && (
        <div className="space-y-2.5 bg-amber-50 dark:bg-amber-950/50 text-amber-950 dark:text-amber-200 rounded-lg p-3.5 text-sm border border-amber-200/70 dark:border-amber-900">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-700 dark:text-amber-400 mt-0.5 shrink-0" />
            <div>
              <span className="font-semibold">Noch nicht ganz. </span>
              <span>
                Richtige Lösung:{' '}
                <strong className="font-mono">{exercise.correctAnswer}</strong>.{' '}
                {exercise.explanation}
              </span>
            </div>
          </div>
          {isVocabExercise && exercise.type === 'input' && (
            <div className="pt-1 border-t border-amber-200/70 dark:border-amber-800/70 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs opacity-90">
                Nur ein Tippfehler oder gleichbedeutende Formulierung?
              </span>
              <button
                type="button"
                onClick={handleOverrideCorrect}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-900 dark:text-emerald-100 bg-white dark:bg-slate-900 hover:bg-emerald-50 dark:hover:bg-emerald-950/80 border border-emerald-300 dark:border-emerald-700 rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                <span>Trotzdem als richtig werten</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
