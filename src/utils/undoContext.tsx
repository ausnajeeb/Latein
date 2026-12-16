import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

export interface StepUndoAction {
  id: string;
  label: string;
  undo: () => void;
  redo: () => void;
}

export interface ExerciseCardSavedState {
  selectedOption: string;
  textInput: string;
  status: 'idle' | 'correct' | 'wrong';
  missingMeanings: string[];
  wasOverridden: boolean;
}

type CompletionRestorer = (exerciseId: string, shouldBeCompleted: boolean) => void;
type ExerciseStateListener = (state: ExerciseCardSavedState) => void;

interface UndoContextValue {
  canUndo: boolean;
  canRedo: boolean;
  lastUndoLabel: string | null;
  lastRedoLabel: string | null;
  pushAction: (action: StepUndoAction) => void;
  undo: () => void;
  redo: () => void;
  clearHistory: () => void;
  registerVocabOwner: (active: boolean) => void;
  getExerciseState: (exerciseId: string) => ExerciseCardSavedState | undefined;
  setExerciseState: (exerciseId: string, state: ExerciseCardSavedState) => void;
  subscribeExerciseState: (
    exerciseId: string,
    listener: ExerciseStateListener
  ) => () => void;
  registerCompletionRestorer: (restorer: CompletionRestorer) => () => void;
  restoreCompletion: (exerciseId: string, shouldBeCompleted: boolean) => void;
}

const UndoContext = createContext<UndoContextValue | null>(null);

const MAX_UNDO_STEPS = 60;

export const UndoProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [undoStack, setUndoStack] = useState<StepUndoAction[]>([]);
  const [redoStack, setRedoStack] = useState<StepUndoAction[]>([]);
  const undoStackRef = useRef<StepUndoAction[]>([]);
  const redoStackRef = useRef<StepUndoAction[]>([]);
  const vocabOwnerCountRef = useRef(0);
  const exerciseStatesRef = useRef<Map<string, ExerciseCardSavedState>>(new Map());
  const exerciseListenersRef = useRef<Map<string, Set<ExerciseStateListener>>>(
    new Map()
  );
  const completionRestorersRef = useRef<Set<CompletionRestorer>>(new Set());

  const pushAction = useCallback((action: StepUndoAction) => {
    const nextUndo = [...undoStackRef.current.slice(-(MAX_UNDO_STEPS - 1)), action];
    undoStackRef.current = nextUndo;
    redoStackRef.current = [];
    setUndoStack(nextUndo);
    setRedoStack([]);
  }, []);

  const undo = useCallback(() => {
    const currUndo = undoStackRef.current;
    if (currUndo.length === 0) return;
    const top = currUndo[currUndo.length - 1];
    const nextUndo = currUndo.slice(0, -1);
    const nextRedo = [...redoStackRef.current.slice(-(MAX_UNDO_STEPS - 1)), top];
    undoStackRef.current = nextUndo;
    redoStackRef.current = nextRedo;
    setUndoStack(nextUndo);
    setRedoStack(nextRedo);
    top.undo();
  }, []);

  const redo = useCallback(() => {
    const currRedo = redoStackRef.current;
    if (currRedo.length === 0) return;
    const top = currRedo[currRedo.length - 1];
    const nextRedo = currRedo.slice(0, -1);
    const nextUndo = [...undoStackRef.current.slice(-(MAX_UNDO_STEPS - 1)), top];
    redoStackRef.current = nextRedo;
    undoStackRef.current = nextUndo;
    setRedoStack(nextRedo);
    setUndoStack(nextUndo);
    top.redo();
  }, []);

  const clearHistory = useCallback(() => {
    undoStackRef.current = [];
    redoStackRef.current = [];
    setUndoStack([]);
    setRedoStack([]);
  }, []);

  const registerVocabOwner = useCallback((active: boolean) => {
    vocabOwnerCountRef.current = Math.max(
      0,
      vocabOwnerCountRef.current + (active ? 1 : -1)
    );
  }, []);

  const getExerciseState = useCallback((exerciseId: string) => {
    return exerciseStatesRef.current.get(exerciseId);
  }, []);

  const setExerciseState = useCallback(
    (exerciseId: string, state: ExerciseCardSavedState) => {
      exerciseStatesRef.current.set(exerciseId, state);
      const listeners = exerciseListenersRef.current.get(exerciseId);
      if (listeners) {
        listeners.forEach((fn) => fn(state));
      }
    },
    []
  );

  const subscribeExerciseState = useCallback(
    (exerciseId: string, listener: ExerciseStateListener) => {
      let set = exerciseListenersRef.current.get(exerciseId);
      if (!set) {
        set = new Set();
        exerciseListenersRef.current.set(exerciseId, set);
      }
      set.add(listener);
      return () => {
        set?.delete(listener);
        if (set && set.size === 0) {
          exerciseListenersRef.current.delete(exerciseId);
        }
      };
    },
    []
  );

  const registerCompletionRestorer = useCallback((restorer: CompletionRestorer) => {
    completionRestorersRef.current.add(restorer);
    return () => {
      completionRestorersRef.current.delete(restorer);
    };
  }, []);

  const restoreCompletion = useCallback(
    (exerciseId: string, shouldBeCompleted: boolean) => {
      completionRestorersRef.current.forEach((fn) =>
        fn(exerciseId, shouldBeCompleted)
      );
    },
    []
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // When VocabTrainerView is mounted, it owns Ctrl+Z / Ctrl+Y exclusively
      if (vocabOwnerCountRef.current > 0) return;
      if (e.defaultPrevented) return;
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;

      const key = e.key.toLowerCase();
      const isUndo = !e.shiftKey && key === 'z';
      const isRedo = (!e.shiftKey && key === 'y') || (e.shiftKey && key === 'z');
      if (!isUndo && !isRedo) return;

      // Allow native text undo inside dirty unchecked editable inputs
      const active = document.activeElement;
      if (
        active instanceof HTMLInputElement ||
        active instanceof HTMLTextAreaElement
      ) {
        const isEditableDirty =
          !active.readOnly &&
          !active.disabled &&
          active.dataset.checked !== 'true' &&
          active.value.trim().length > 0;
        if (isEditableDirty) {
          return;
        }
      }

      if (isUndo && undoStackRef.current.length > 0) {
        e.preventDefault();
        undo();
      } else if (isRedo && redoStackRef.current.length > 0) {
        e.preventDefault();
        redo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  return (
    <UndoContext.Provider
      value={{
        canUndo: undoStack.length > 0,
        canRedo: redoStack.length > 0,
        lastUndoLabel:
          undoStack.length > 0 ? undoStack[undoStack.length - 1].label : null,
        lastRedoLabel:
          redoStack.length > 0 ? redoStack[redoStack.length - 1].label : null,
        pushAction,
        undo,
        redo,
        clearHistory,
        registerVocabOwner,
        getExerciseState,
        setExerciseState,
        subscribeExerciseState,
        registerCompletionRestorer,
        restoreCompletion,
      }}
    >
      {children}
    </UndoContext.Provider>
  );
};

export function useUndoHistory(): UndoContextValue {
  const ctx = useContext(UndoContext);
  if (!ctx) {
    return {
      canUndo: false,
      canRedo: false,
      lastUndoLabel: null,
      lastRedoLabel: null,
      pushAction: () => {},
      undo: () => {},
      redo: () => {},
      clearHistory: () => {},
      registerVocabOwner: () => {},
      getExerciseState: () => undefined,
      setExerciseState: () => {},
      subscribeExerciseState: () => () => {},
      registerCompletionRestorer: () => () => {},
      restoreCompletion: () => {},
    };
  }
  return ctx;
}
