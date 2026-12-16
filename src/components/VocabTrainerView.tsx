import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  History,
  Keyboard,
  Layers,
  List,
  RotateCcw,
  Shuffle,
  XCircle,
} from 'lucide-react';
import { createFreshMausSeed, seededShuffle } from '../data/mausData';
import { VOCABULARY_LIST, VOCAB_LESSONS } from '../data/vocabularyData';
import { VOCAB_HINTS } from '../data/vocabHints';
import {
  evaluateGermanMeaningInput,
  extractGermanMeaningParts,
  stripMeaningNumbers,
} from '../data/vocabMeanings';
import { VocabEntry } from '../types/grammar';
import { emitDesignAnswerEffect } from '../utils/designFeedback';
import { useUndoHistory } from '../utils/undoContext';

const ALL_LESSON_NUMBERS = VOCAB_LESSONS.map((l) => l.lesson);

type TrainMode = 'flashcards' | 'typing';
type TrainDirection = 'la-de' | 'de-la';

interface VocabMemoryStats {
  missCount: number;
  confirmStreak: number;
}

interface LastVocabAttempt {
  entry: VocabEntry;
  direction: TrainDirection;
  mode: TrainMode;
  userInput?: string;
  wasCorrect: boolean;
  wasOverridden?: boolean;
  missingMeanings?: string[];
}

const VOCAB_STORAGE_KEY = 'tabula-latina-vocab-v1';
const VOCAB_STATS_STORAGE_KEY = 'tabula-latina-vocab-srs-v1';
const VOCAB_SESSION_STORAGE_KEY = 'tabula-latina-vocab-session-v1';

const ENTRY_BY_ID = new Map<string, VocabEntry>(
  VOCABULARY_LIST.map((entry) => [entry.id, entry])
);

interface SavedLastAttempt {
  entryId: string;
  direction: TrainDirection;
  mode: TrainMode;
  userInput?: string;
  wasCorrect: boolean;
  wasOverridden?: boolean;
  missingMeanings?: string[];
}

interface VocabUndoSnapshot {
  knownIds: string[];
  vocabStats: Record<string, VocabMemoryStats>;
  selectedLessons: number[];
  mode: TrainMode;
  direction: TrainDirection;
  onlyUnknown: boolean;
  shuffleSeed: number;
  queueIds: string[];
  historyIds: string[];
  sessionReviewed: number;
  sessionCorrect: number;
  lastAttempt: SavedLastAttempt | null;
  isFlipped: boolean;
  typedInput: string;
  showHint: boolean;
  typingStatus: 'idle' | 'correct' | 'wrong';
  typingMissingMeanings: string[];
  wasTypoOverridden: boolean;
}

interface VocabSessionSnapshot {
  selectedLessons: number[];
  mode: TrainMode;
  direction: TrainDirection;
  onlyUnknown: boolean;
  shuffleSeed: number;
  queueIds: string[];
  historyIds: string[];
  sessionReviewed: number;
  sessionCorrect: number;
  lastAttempt?: SavedLastAttempt | null;
  undoStack?: VocabUndoSnapshot[];
  redoStack?: VocabUndoSnapshot[];
}

function loadKnownVocab(): string[] {
  try {
    const raw = localStorage.getItem(VOCAB_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadVocabStats(): Record<string, VocabMemoryStats> {
  try {
    const raw = localStorage.getItem(VOCAB_STATS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return parsed as Record<string, VocabMemoryStats>;
    }
    return {};
  } catch {
    return {};
  }
}

function getRepeatGapForMiss(nextMissCount: number): number {
  if (nextMissCount <= 1) return 10;
  if (nextMissCount === 2) return 6;
  if (nextMissCount === 3) return 4;
  return 2;
}

const CONSOLIDATION_GAP = 14;

function cleanLatinText(raw: string): string {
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

function evaluateVocabAnswer(
  userInput: string,
  entry: VocabEntry,
  direction: TrainDirection
): { ok: boolean; missingMeanings: string[] } {
  if (direction === 'la-de') {
    const res = evaluateGermanMeaningInput(userInput, entry.german);
    return {
      ok: res.isCorrect,
      missingMeanings: res.missingMeanings,
    };
  }

  const input = cleanLatinText(userInput);
  if (!input) return { ok: false, missingMeanings: [] };

  const fullClean = cleanLatinText(entry.latin);
  if (input === fullClean) return { ok: true, missingMeanings: [] };

  const parts = fullClean
    .split(/[;,]|\s+\/\s+|\//)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  if (parts.length > 0 && input === parts[0]) {
    return { ok: true, missingMeanings: [] };
  }
  if (parts.includes(input)) {
    return { ok: true, missingMeanings: [] };
  }

  return { ok: false, missingMeanings: [] };
}

function buildOrderedIds(
  selectedLessons: number[],
  onlyUnknown: boolean,
  knownIds: string[],
  statsMap: Record<string, VocabMemoryStats>,
  shuffleSeed: number
): string[] {
  let items = VOCABULARY_LIST.filter((v) => selectedLessons.includes(v.lesson));

  if (onlyUnknown) {
    items = items.filter((v) => !knownIds.includes(v.id));
  }

  const effectiveSeed = shuffleSeed > 0 ? shuffleSeed : createFreshMausSeed();

  // Always shuffle with Fisher-Yates so vocabulary is never queried in predictable lesson order.
  // Missed cards are also shuffled and gently surfaced earlier (interleaved into early slots).
  const missed = seededShuffle(
    items.filter((v) => (statsMap[v.id]?.missCount ?? 0) > 0),
    effectiveSeed + 17
  );
  const clean = seededShuffle(
    items.filter((v) => (statsMap[v.id]?.missCount ?? 0) === 0),
    effectiveSeed + 53
  );

  if (missed.length === 0) {
    return clean.map((v) => v.id);
  }

  const merged: VocabEntry[] = [];
  let mi = 0;
  let ci = 0;
  while (mi < missed.length || ci < clean.length) {
    if (mi < missed.length) merged.push(missed[mi++]);
    if (ci < clean.length) merged.push(clean[ci++]);
    if (mi < missed.length) merged.push(missed[mi++]);
  }
  return merged.map((v) => v.id);
}

function loadVocabSession(
  initialKnown: string[],
  initialStats: Record<string, VocabMemoryStats>
): VocabSessionSnapshot {
  const validLessonSet = new Set(ALL_LESSON_NUMBERS);
  try {
    const raw = localStorage.getItem(VOCAB_SESSION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<VocabSessionSnapshot>;
      const selectedLessons = Array.isArray(parsed.selectedLessons)
        ? parsed.selectedLessons.filter((l) => validLessonSet.has(l))
        : ALL_LESSON_NUMBERS;
      const mode: TrainMode = parsed.mode === 'typing' ? 'typing' : 'flashcards';
      const direction: TrainDirection = parsed.direction === 'de-la' ? 'de-la' : 'la-de';
      const onlyUnknown = Boolean(parsed.onlyUnknown);
      const shuffleSeed =
        typeof parsed.shuffleSeed === 'number' && parsed.shuffleSeed > 0
          ? parsed.shuffleSeed
          : createFreshMausSeed();

      const hasValidQueue = Array.isArray(parsed.queueIds);
      const lessonSet = new Set(selectedLessons);
      const sanitizedQueue = hasValidQueue
        ? parsed.queueIds!.filter((id) => {
            const entry = ENTRY_BY_ID.get(id);
            if (!entry || !lessonSet.has(entry.lesson)) return false;
            if (onlyUnknown && initialKnown.includes(id)) return false;
            return true;
          })
        : buildOrderedIds(
            selectedLessons,
            onlyUnknown,
            initialKnown,
            initialStats,
            shuffleSeed
          );

      const sanitizedHistory = Array.isArray(parsed.historyIds)
        ? parsed.historyIds.filter((id) => {
            const entry = ENTRY_BY_ID.get(id);
            return Boolean(entry && lessonSet.has(entry.lesson));
          })
        : [];

      return {
        selectedLessons,
        mode,
        direction,
        onlyUnknown,
        shuffleSeed,
        queueIds: sanitizedQueue,
        historyIds: sanitizedHistory,
        sessionReviewed:
          typeof parsed.sessionReviewed === 'number' ? parsed.sessionReviewed : 0,
        sessionCorrect:
          typeof parsed.sessionCorrect === 'number' ? parsed.sessionCorrect : 0,
        lastAttempt: parsed.lastAttempt ?? null,
        undoStack: Array.isArray(parsed.undoStack) ? parsed.undoStack.slice(-30) : [],
        redoStack: Array.isArray(parsed.redoStack) ? parsed.redoStack.slice(-30) : [],
      };
    }
  } catch {
    // Fall back to fresh shuffled session
  }

  const freshSeed = createFreshMausSeed();
  return {
    selectedLessons: ALL_LESSON_NUMBERS,
    mode: 'flashcards',
    direction: 'la-de',
    onlyUnknown: false,
    shuffleSeed: freshSeed,
    queueIds: buildOrderedIds(
      ALL_LESSON_NUMBERS,
      false,
      initialKnown,
      initialStats,
      freshSeed
    ),
    historyIds: [],
    sessionReviewed: 0,
    sessionCorrect: 0,
    lastAttempt: null,
    undoStack: [],
    redoStack: [],
  };
}

export const VocabTrainerView: React.FC<{ embedded?: boolean }> = ({
  embedded = false,
}) => {
  const initialKnownRef = useRef<string[] | null>(null);
  const initialStatsRef = useRef<Record<string, VocabMemoryStats> | null>(null);
  const initialSessionRef = useRef<VocabSessionSnapshot | null>(null);

  if (!initialKnownRef.current) {
    initialKnownRef.current = loadKnownVocab();
  }
  if (!initialStatsRef.current) {
    initialStatsRef.current = loadVocabStats();
  }
  if (!initialSessionRef.current) {
    initialSessionRef.current = loadVocabSession(
      initialKnownRef.current,
      initialStatsRef.current
    );
  }

  const initSession = initialSessionRef.current;

  const [knownIds, setKnownIds] = useState<string[]>(() => initialKnownRef.current!);
  const [vocabStats, setVocabStats] = useState<Record<string, VocabMemoryStats>>(
    () => initialStatsRef.current!
  );

  const [selectedLessons, setSelectedLessons] = useState<number[]>(initSession.selectedLessons);
  const [mode, setMode] = useState<TrainMode>(initSession.mode);
  const [direction, setDirection] = useState<TrainDirection>(initSession.direction);
  const [onlyUnknown, setOnlyUnknown] = useState<boolean>(initSession.onlyUnknown);
  const [shuffleSeed, setShuffleSeed] = useState<number>(initSession.shuffleSeed);

  const [queueIds, setQueueIds] = useState<string[]>(initSession.queueIds);
  const [historyIds, setHistoryIds] = useState<string[]>(initSession.historyIds);
  const [sessionReviewed, setSessionReviewed] = useState<number>(initSession.sessionReviewed);
  const [sessionCorrect, setSessionCorrect] = useState<number>(initSession.sessionCorrect);

  const [isFlipped, setIsFlipped] = useState(false);
  const [typedInput, setTypedInput] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [typingStatus, setTypingStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [typingMissingMeanings, setTypingMissingMeanings] = useState<string[]>([]);
  const [wasTypoOverridden, setWasTypoOverridden] = useState(false);
  const [lastAttempt, setLastAttempt] = useState<LastVocabAttempt | null>(() => {
    const saved = initSession.lastAttempt;
    if (!saved) return null;
    const entry = ENTRY_BY_ID.get(saved.entryId);
    if (!entry) return null;
    return {
      entry,
      direction: saved.direction,
      mode: saved.mode,
      userInput: saved.userInput,
      wasCorrect: saved.wasCorrect,
      wasOverridden: saved.wasOverridden,
      missingMeanings: saved.missingMeanings,
    };
  });
  const [showLastAttempt, setShowLastAttempt] = useState(true);

  const [showList, setShowList] = useState(false);
  const typingInputRef = useRef<HTMLInputElement>(null);

  const [undoStack, setUndoStack] = useState<VocabUndoSnapshot[]>(
    () => initSession.undoStack ?? []
  );
  const [redoStack, setRedoStack] = useState<VocabUndoSnapshot[]>(
    () => initSession.redoStack ?? []
  );
  const undoStackRef = useRef<VocabUndoSnapshot[]>(initSession.undoStack ?? []);
  const redoStackRef = useRef<VocabUndoSnapshot[]>(initSession.redoStack ?? []);

  const { registerVocabOwner } = useUndoHistory();

  useEffect(() => {
    registerVocabOwner(true);
    return () => registerVocabOwner(false);
  }, [registerVocabOwner]);

  useEffect(() => {
    try {
      localStorage.setItem(VOCAB_STORAGE_KEY, JSON.stringify(knownIds));
    } catch {
      // Ignore storage errors
    }
  }, [knownIds]);

  useEffect(() => {
    try {
      localStorage.setItem(VOCAB_STATS_STORAGE_KEY, JSON.stringify(vocabStats));
    } catch {
      // Ignore storage errors
    }
  }, [vocabStats]);

  useEffect(() => {
    try {
      const snapshot: VocabSessionSnapshot = {
        selectedLessons,
        mode,
        direction,
        onlyUnknown,
        shuffleSeed,
        queueIds,
        historyIds,
        sessionReviewed,
        sessionCorrect,
        lastAttempt: lastAttempt
          ? {
              entryId: lastAttempt.entry.id,
              direction: lastAttempt.direction,
              mode: lastAttempt.mode,
              userInput: lastAttempt.userInput,
              wasCorrect: lastAttempt.wasCorrect,
              wasOverridden: lastAttempt.wasOverridden,
              missingMeanings: lastAttempt.missingMeanings,
            }
          : null,
        undoStack: undoStack.slice(-30),
        redoStack: redoStack.slice(-30),
      };
      localStorage.setItem(VOCAB_SESSION_STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Ignore storage errors
    }
  }, [
    selectedLessons,
    mode,
    direction,
    onlyUnknown,
    shuffleSeed,
    queueIds,
    historyIds,
    sessionReviewed,
    sessionCorrect,
    lastAttempt,
    undoStack,
    redoStack,
  ]);

  const captureSnapshot = useCallback((): VocabUndoSnapshot => {
    const clonedStats: Record<string, VocabMemoryStats> = {};
    for (const [k, v] of Object.entries(vocabStats)) {
      clonedStats[k] = { ...v };
    }
    return {
      knownIds: [...knownIds],
      vocabStats: clonedStats,
      selectedLessons: [...selectedLessons],
      mode,
      direction,
      onlyUnknown,
      shuffleSeed,
      queueIds: [...queueIds],
      historyIds: [...historyIds],
      sessionReviewed,
      sessionCorrect,
      lastAttempt: lastAttempt
        ? {
            entryId: lastAttempt.entry.id,
            direction: lastAttempt.direction,
            mode: lastAttempt.mode,
            userInput: lastAttempt.userInput,
            wasCorrect: lastAttempt.wasCorrect,
            wasOverridden: lastAttempt.wasOverridden,
            missingMeanings: lastAttempt.missingMeanings
              ? [...lastAttempt.missingMeanings]
              : undefined,
          }
        : null,
      isFlipped,
      typedInput,
      showHint,
      typingStatus,
      typingMissingMeanings: [...typingMissingMeanings],
      wasTypoOverridden,
    };
  }, [
    knownIds,
    vocabStats,
    selectedLessons,
    mode,
    direction,
    onlyUnknown,
    shuffleSeed,
    queueIds,
    historyIds,
    sessionReviewed,
    sessionCorrect,
    lastAttempt,
    isFlipped,
    typedInput,
    showHint,
    typingStatus,
    typingMissingMeanings,
    wasTypoOverridden,
  ]);

  const pushUndoSnapshot = useCallback(() => {
    const snap = captureSnapshot();
    const nextUndo = [...undoStackRef.current.slice(-49), snap];
    undoStackRef.current = nextUndo;
    redoStackRef.current = [];
    setUndoStack(nextUndo);
    setRedoStack([]);
  }, [captureSnapshot]);

  const applySnapshot = useCallback((snap: VocabUndoSnapshot) => {
    setKnownIds(snap.knownIds);
    setVocabStats(snap.vocabStats);
    setSelectedLessons(snap.selectedLessons);
    setMode(snap.mode);
    setDirection(snap.direction);
    setOnlyUnknown(snap.onlyUnknown);
    setShuffleSeed(snap.shuffleSeed);
    setQueueIds(snap.queueIds);
    setHistoryIds(snap.historyIds);
    setSessionReviewed(snap.sessionReviewed);
    setSessionCorrect(snap.sessionCorrect);
    if (snap.lastAttempt) {
      const entry = ENTRY_BY_ID.get(snap.lastAttempt.entryId);
      setLastAttempt(
        entry
          ? {
              entry,
              direction: snap.lastAttempt.direction,
              mode: snap.lastAttempt.mode,
              userInput: snap.lastAttempt.userInput,
              wasCorrect: snap.lastAttempt.wasCorrect,
              wasOverridden: snap.lastAttempt.wasOverridden,
              missingMeanings: snap.lastAttempt.missingMeanings,
            }
          : null
      );
    } else {
      setLastAttempt(null);
    }
    setIsFlipped(snap.isFlipped);
    setTypedInput(snap.typedInput);
    setShowHint(snap.showHint);
    setTypingStatus(snap.typingStatus);
    setTypingMissingMeanings(snap.typingMissingMeanings);
    setWasTypoOverridden(snap.wasTypoOverridden);

    if (snap.mode === 'typing') {
      requestAnimationFrame(() => {
        typingInputRef.current?.focus();
      });
    }
  }, []);

  const handleStepUndo = useCallback(() => {
    const curr = undoStackRef.current;
    if (curr.length === 0) return;
    const prev = curr[curr.length - 1];
    const currentSnap = captureSnapshot();
    const nextUndo = curr.slice(0, -1);
    const nextRedo = [...redoStackRef.current.slice(-49), currentSnap];
    undoStackRef.current = nextUndo;
    redoStackRef.current = nextRedo;
    setUndoStack(nextUndo);
    setRedoStack(nextRedo);
    applySnapshot(prev);
  }, [captureSnapshot, applySnapshot]);

  const handleStepRedo = useCallback(() => {
    const curr = redoStackRef.current;
    if (curr.length === 0) return;
    const next = curr[curr.length - 1];
    const currentSnap = captureSnapshot();
    const nextRedo = curr.slice(0, -1);
    const nextUndo = [...undoStackRef.current.slice(-49), currentSnap];
    redoStackRef.current = nextRedo;
    undoStackRef.current = nextUndo;
    setRedoStack(nextRedo);
    setUndoStack(nextUndo);
    applySnapshot(next);
  }, [captureSnapshot, applySnapshot]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const key = e.key.toLowerCase();
      const isUndo = !e.shiftKey && key === 'z';
      const isRedo = (!e.shiftKey && key === 'y') || (e.shiftKey && key === 'z');
      if (!isUndo && !isRedo) return;

      // Do not steal shortcuts if the user is typing inside another unrelated input (e.g. LexiconDrawer)
      const active = document.activeElement;
      if (
        (active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement) &&
        active !== typingInputRef.current
      ) {
        return;
      }

      if (isUndo && undoStackRef.current.length > 0) {
        e.preventDefault();
        handleStepUndo();
      } else if (isRedo && redoStackRef.current.length > 0) {
        e.preventDefault();
        handleStepRedo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleStepUndo, handleStepRedo]);

  const resetCardInteraction = useCallback(() => {
    setIsFlipped(false);
    setTypedInput('');
    setShowHint(false);
    setTypingStatus('idle');
    setTypingMissingMeanings([]);
    setWasTypoOverridden(false);
  }, []);

  const rebuildRoundQueue = useCallback(
    (
      nextLessons: number[],
      nextOnlyUnknown: boolean,
      nextSeed: number,
      overrideKnown?: string[],
      overrideStats?: Record<string, VocabMemoryStats>
    ) => {
      const k = overrideKnown ?? knownIds;
      const st = overrideStats ?? vocabStats;
      const fresh = buildOrderedIds(nextLessons, nextOnlyUnknown, k, st, nextSeed);
      setQueueIds(fresh);
      setHistoryIds([]);
      setSessionReviewed(0);
      setSessionCorrect(0);
      resetCardInteraction();
    },
    [knownIds, vocabStats, resetCardInteraction]
  );

  // List of all cards belonging to current lesson selection (for the bottom table & counters)
  const lessonPool = useMemo(
    () => VOCABULARY_LIST.filter((v) => selectedLessons.includes(v.lesson)),
    [selectedLessons]
  );

  const listDeck = useMemo(
    () => (onlyUnknown ? lessonPool.filter((v) => !knownIds.includes(v.id)) : lessonPool),
    [lessonPool, onlyUnknown, knownIds]
  );

  const currentCardId = queueIds[0];
  const currentCard = currentCardId ? ENTRY_BY_ID.get(currentCardId) : undefined;
  const currentStats: VocabMemoryStats = currentCard
    ? vocabStats[currentCard.id] ?? { missCount: 0, confirmStreak: 0 }
    : { missCount: 0, confirmStreak: 0 };

  // Keep the typing field automatically focused whenever a new card starts in typing mode
  useEffect(() => {
    if (mode === 'typing' && currentCard && typingStatus === 'idle') {
      const raf = requestAnimationFrame(() => {
        typingInputRef.current?.focus();
      });
      return () => cancelAnimationFrame(raf);
    }
  }, [mode, currentCardId, typingStatus, currentCard]);

  const markKnown = (id: string, known: boolean) => {
    setKnownIds((prev) => {
      if (known) {
        return prev.includes(id) ? prev : [...prev, id];
      }
      return prev.filter((item) => item !== id);
    });
  };

  /**
   * Core Spaced-Repetition Transition:
   * - Missed -> missCount + 1, confirmStreak = 0, re-insert after 10 -> 6 -> 4 -> 2 cards.
   * - Correct on clean card -> mark known immediately.
   * - Correct on previously missed card -> 1st confirmation schedules +14 cards for long-term consolidation;
   *   2nd consecutive confirmation graduates to known!
   */
  const applyLearningStepAndAdvance = (
    cardId: string,
    isCorrect: boolean,
    attemptMeta?: { userInput?: string; overridden?: boolean; missingMeanings?: string[] }
  ) => {
    pushUndoSnapshot();
    if (mode === 'flashcards') {
      emitDesignAnswerEffect(isCorrect ? 'correct' : 'wrong');
    }

    const finishedEntry = ENTRY_BY_ID.get(cardId);
    if (finishedEntry) {
      setLastAttempt({
        entry: finishedEntry,
        direction,
        mode,
        userInput: attemptMeta?.userInput,
        wasCorrect: isCorrect,
        wasOverridden: attemptMeta?.overridden,
        missingMeanings: attemptMeta?.missingMeanings,
      });
    }

    const prevStat = vocabStats[cardId] ?? { missCount: 0, confirmStreak: 0 };
    const remainingWithoutCurrent = queueIds.slice(1).filter((id) => id !== cardId);

    setHistoryIds((prev) => [...prev.slice(-30), cardId]);
    setSessionReviewed((n) => n + 1);

    if (!isCorrect) {
      const nextMiss = prevStat.missCount + 1;
      const targetGap = getRepeatGapForMiss(nextMiss);

      setVocabStats((prev) => ({
        ...prev,
        [cardId]: { missCount: nextMiss, confirmStreak: 0 },
      }));
      markKnown(cardId, false);

      const insertAt =
        remainingWithoutCurrent.length === 0
          ? 0
          : Math.min(targetGap, remainingWithoutCurrent.length);
      const nextQueue = [...remainingWithoutCurrent];
      nextQueue.splice(insertAt, 0, cardId);
      setQueueIds(nextQueue);
      resetCardInteraction();
      return;
    }

    // Correct answer
    setSessionCorrect((n) => n + 1);

    if (prevStat.missCount > 0 && prevStat.confirmStreak === 0) {
      // 1st successful recall after being missed -> schedule consolidation check 14 cards later
      setVocabStats((prev) => ({
        ...prev,
        [cardId]: { missCount: prevStat.missCount, confirmStreak: 1 },
      }));
      const insertAt =
        remainingWithoutCurrent.length === 0
          ? 0
          : Math.min(CONSOLIDATION_GAP, remainingWithoutCurrent.length);
      const nextQueue = [...remainingWithoutCurrent];
      nextQueue.splice(insertAt, 0, cardId);
      setQueueIds(nextQueue);
      resetCardInteraction();
      return;
    }

    // Graduated / immediately mastered
    setVocabStats((prev) => ({
      ...prev,
      [cardId]: { missCount: 0, confirmStreak: prevStat.confirmStreak + 1 },
    }));
    markKnown(cardId, true);
    setQueueIds(remainingWithoutCurrent);
    resetCardInteraction();
  };

  const handleSkipForward = () => {
    if (!currentCard) return;
    pushUndoSnapshot();
    const remaining = queueIds.slice(1);
    setHistoryIds((prev) => [...prev.slice(-30), currentCard.id]);
    setQueueIds([...remaining, currentCard.id]);
    resetCardInteraction();
  };

  const handleTypingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCard) return;

    if (typingStatus !== 'idle') {
      applyLearningStepAndAdvance(currentCard.id, typingStatus === 'correct', {
        userInput: typedInput,
        overridden: wasTypoOverridden,
        missingMeanings: typingMissingMeanings,
      });
      return;
    }

    if (!typedInput.trim()) return;

    pushUndoSnapshot();
    const evalRes = evaluateVocabAnswer(typedInput, currentCard, direction);
    setTypingStatus(evalRes.ok ? 'correct' : 'wrong');
    setTypingMissingMeanings(evalRes.ok ? evalRes.missingMeanings : []);
    setWasTypoOverridden(false);
    emitDesignAnswerEffect(evalRes.ok ? 'correct' : 'wrong', typingInputRef.current);
    requestAnimationFrame(() => {
      typingInputRef.current?.focus();
    });
  };

  const handleOverrideAsCorrect = () => {
    pushUndoSnapshot();
    setTypingStatus('correct');
    setTypingMissingMeanings([]);
    setWasTypoOverridden(true);
    emitDesignAnswerEffect('correct', typingInputRef.current);
    requestAnimationFrame(() => {
      typingInputRef.current?.focus();
    });
  };

  const handleOverrideLastAttempt = () => {
    if (!lastAttempt || lastAttempt.wasCorrect) return;
    pushUndoSnapshot();
    const id = lastAttempt.entry.id;
    setVocabStats((prev) => ({
      ...prev,
      [id]: { missCount: 0, confirmStreak: 1 },
    }));
    markKnown(id, true);
    setQueueIds((prev) => prev.filter((qid) => qid !== id));
    setSessionCorrect((n) => n + 1);
    setLastAttempt({
      ...lastAttempt,
      wasCorrect: true,
      wasOverridden: true,
    });
  };

  const lessonTotal = lessonPool.length;
  const lessonKnown = lessonPool.filter((v) => knownIds.includes(v.id)).length;
  const isAllSelected = selectedLessons.length === ALL_LESSON_NUMBERS.length;

  const toggleLesson = (lesson: number) => {
    pushUndoSnapshot();
    const next = selectedLessons.includes(lesson)
      ? selectedLessons.filter((item) => item !== lesson)
      : [...selectedLessons, lesson].sort((a, b) => a - b);
    setSelectedLessons(next);
    rebuildRoundQueue(next, onlyUnknown, shuffleSeed);
  };

  const cleanGermanDisplay = currentCard ? stripMeaningNumbers(currentCard.german) : '';
  const germanMeaningCount = currentCard
    ? extractGermanMeaningParts(currentCard.german).length
    : 0;

  const questionText = currentCard
    ? direction === 'la-de'
      ? currentCard.latin
      : cleanGermanDisplay
    : '';
  const answerText = currentCard
    ? direction === 'la-de'
      ? cleanGermanDisplay
      : currentCard.latin
    : '';

  const hintText = currentCard
    ? (() => {
        const entryHint = VOCAB_HINTS[currentCard.id];
        const baseHint = entryHint
          ? direction === 'la-de'
            ? entryHint.laDe
            : entryHint.deLa
          : '';
        if (direction === 'la-de' && germanMeaningCount > 1) {
          return `${baseHint} (${germanMeaningCount} Bedeutungen möglich – eine reicht.)`;
        }
        return baseHint;
      })()
    : '';

  // Preview of when the card will come back if missed now
  const nextMissPreviewGap = useMemo(() => {
    if (!currentCard) return 10;
    const remainingCount = Math.max(0, queueIds.length - 1);
    if (remainingCount === 0) return 1;
    return Math.min(getRepeatGapForMiss(currentStats.missCount + 1), remainingCount);
  }, [currentCard, queueIds.length, currentStats.missCount]);

  const cardStatusLabel = useMemo(() => {
    if (!currentCard) return '';
    if (currentStats.missCount > 0 && currentStats.confirmStreak === 1) {
      return 'Festigung · noch 1× bestätigen';
    }
    if (currentStats.missCount > 0) {
      return `Wiederholung · ${currentStats.missCount}× verpasst`;
    }
    return knownIds.includes(currentCard.id) ? 'Status: Gekonnt ✓' : 'Status: Neu / Üben';
  }, [currentCard, currentStats, knownIds]);

  return (
    <div
      className={
        embedded
          ? 'space-y-6'
          : 'max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8'
      }
    >
      {/* Header */}
      {!embedded && (
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Lektionen 1 bis 9 · {VOCABULARY_LIST.length} Vokabeln · Adaptive Wiederholung (10 → 6 → 4)
            </p>
            <h1 className="font-display text-3xl font-semibold text-slate-900 dark:text-slate-100">
              Vokabeltrainer
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
              Übe deine Vokabeln aus Lektion 1–9 mit Karteikarten oder Eintippen.
              Nicht gewusste Wörter kommen automatisch schneller wieder (nach 10,
              dann 6, dann 4 Karten) und werden danach zur Festigung noch einmal geprüft.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2">
              <span className="text-slate-500 dark:text-slate-400">Gekonnt: </span>
              <strong className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                {lessonKnown}/{lessonTotal}
              </strong>
            </div>
            {(knownIds.length > 0 || Object.keys(vocabStats).length > 0) && (
              <button
                type="button"
                onClick={() => {
                  pushUndoSnapshot();
                  const nextSeed = createFreshMausSeed(shuffleSeed);
                  setKnownIds([]);
                  setVocabStats({});
                  setLastAttempt(null);
                  setShuffleSeed(nextSeed);
                  rebuildRoundQueue(selectedLessons, onlyUnknown, nextSeed, [], {});
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Lernstand zurücksetzen</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Controls: Lesson multi-selector, Mode toggle, Direction toggle */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          {/* Lesson multi-select filter */}
          <div className="space-y-2 flex-1 min-w-[260px]">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                Lektionen wählen (Mehrfachauswahl):
              </span>
              <span className="font-mono">
                {selectedLessons.length}/{ALL_LESSON_NUMBERS.length} Lektionen · {lessonTotal} Vokabeln
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedLessons(ALL_LESSON_NUMBERS);
                  rebuildRoundQueue(ALL_LESSON_NUMBERS, onlyUnknown, shuffleSeed);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                  isAllSelected
                    ? 'bg-blue-700 dark:bg-blue-600 text-white border-blue-700 dark:border-blue-600 font-semibold'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
              >
                Alle (1–9) · {VOCABULARY_LIST.length}
              </button>

              {selectedLessons.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedLessons([]);
                    rebuildRoundQueue([], onlyUnknown, shuffleSeed);
                  }}
                  className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap"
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

          {/* Right controls: Mode & Direction */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Mode Switch */}
            <div
              role="group"
              aria-label="Übungsmodus wählen"
              className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-lg"
            >
              <button
                type="button"
                onClick={() => {
                  if (mode === 'flashcards') return;
                  pushUndoSnapshot();
                  setMode('flashcards');
                  resetCardInteraction();
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'flashcards'
                    ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Karteikarten</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (mode === 'typing') return;
                  pushUndoSnapshot();
                  setMode('typing');
                  resetCardInteraction();
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'typing'
                    ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Keyboard className="w-3.5 h-3.5" />
                <span>Eintippen</span>
              </button>
            </div>

            {/* Direction Toggle */}
            <button
              type="button"
              onClick={() => {
                pushUndoSnapshot();
                setDirection((d) => (d === 'la-de' ? 'de-la' : 'la-de'));
                resetCardInteraction();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
              <span>
                {direction === 'la-de' ? 'Latein → Deutsch' : 'Deutsch → Latein'}
              </span>
            </button>
          </div>
        </div>

        {/* Sub-toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                pushUndoSnapshot();
                const nextOnly = !onlyUnknown;
                setOnlyUnknown(nextOnly);
                rebuildRoundQueue(selectedLessons, nextOnly, shuffleSeed);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                onlyUnknown
                  ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800 font-semibold'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              Nur noch nicht gekonnte
            </button>

            <button
              type="button"
              onClick={() => {
                pushUndoSnapshot();
                const nextSeed = createFreshMausSeed(shuffleSeed);
                setShuffleSeed(nextSeed);
                rebuildRoundQueue(selectedLessons, onlyUnknown, nextSeed);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg text-slate-700 dark:text-slate-300 cursor-pointer whitespace-nowrap"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Mischen</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowList((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <List className="w-3.5 h-3.5" />
            <span>
              {showList
                ? 'Vokabelliste ausblenden'
                : `Alle ${listDeck.length} Vokabeln der Auswahl ansehen`}
            </span>
          </button>
        </div>
      </div>

      {/* Main Trainer Stage */}
      {selectedLessons.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
          <Layers className="w-10 h-10 text-blue-700 dark:text-blue-400 mx-auto" />
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
            Keine Lektion ausgewählt
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Klicke oben auf eine oder mehrere Lektionen (z. B. Lektion 7 &amp; 8),
            aus denen du geprüft werden möchtest.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedLessons(ALL_LESSON_NUMBERS);
              rebuildRoundQueue(ALL_LESSON_NUMBERS, onlyUnknown, shuffleSeed);
            }}
            className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg cursor-pointer"
          >
            Alle Lektionen (1–9) auswählen
          </button>
        </div>
      ) : queueIds.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto" />
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
            {onlyUnknown && listDeck.length === 0
              ? 'Alle Vokabeln dieser Auswahl gekonnt!'
              : 'Lernrunde erfolgreich abgeschlossen!'}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {sessionReviewed > 0 ? (
              <>
                Du hast in dieser Runde{' '}
                <strong className="font-mono tabular-nums">{sessionCorrect}</strong> von{' '}
                <strong className="font-mono tabular-nums">{sessionReviewed}</strong>{' '}
                Abfragen sicher gemeistert.
              </>
            ) : (
              'Alle ausgewählten Wörter sind bereits als gekonnt markiert.'
            )}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            {undoStack.length > 0 && (
              <button
                type="button"
                onClick={handleStepUndo}
                title="Letzten Schritt zurückholen (Strg+Z)"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Zurück (Strg+Z)</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                pushUndoSnapshot();
                const nextSeed = createFreshMausSeed(shuffleSeed);
                setShuffleSeed(nextSeed);
                if (onlyUnknown && listDeck.length === 0) {
                  setOnlyUnknown(false);
                  rebuildRoundQueue(selectedLessons, false, nextSeed);
                } else {
                  rebuildRoundQueue(selectedLessons, onlyUnknown, nextSeed);
                }
              }}
              className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg cursor-pointer"
            >
              {onlyUnknown && listDeck.length === 0
                ? 'Alle Vokabeln wieder anzeigen'
                : 'Neue gemischte Runde starten'}
            </button>
          </div>
        </div>
      ) : mode === 'flashcards' && currentCard ? (
        /* Mode A: Flashcards with Adaptive Spaced Repetition */
        <div className="max-w-2xl mx-auto space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>
              Noch <strong className="font-mono tabular-nums">{queueIds.length}</strong> in
              der Schlange · Lektion {currentCard.lesson}
              {sessionReviewed > 0 && (
                <>
                  {' '}
                  · Runde:{' '}
                  <strong className="font-mono tabular-nums">
                    {sessionCorrect}/{sessionReviewed}
                  </strong>
                </>
              )}
            </span>
            <span
              className={
                currentStats.missCount > 0
                  ? 'text-amber-700 dark:text-amber-400 font-semibold'
                  : ''
              }
            >
              {cardStatusLabel}
            </span>
          </div>

          <button
            key={currentCard.id}
            type="button"
            onClick={() => {
              pushUndoSnapshot();
              setIsFlipped((f) => !f);
            }}
            className="design-enter w-full min-h-[250px] bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 rounded-2xl p-8 flex flex-col items-center justify-center text-center gap-4 transition-colors cursor-pointer"
          >
            <span className="text-xs font-semibold text-blue-700 dark:text-blue-400">
              {!isFlipped
                ? direction === 'la-de'
                  ? 'LATEIN (Klicken zum Umdrehen)'
                  : 'DEUTSCH (Klicken zum Umdrehen)'
                : direction === 'la-de'
                  ? 'DEUTSCHE BEDEUTUNG'
                  : 'LATEINISCHE FORM'}
            </span>

            <div
              className={`font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100 ${
                (!isFlipped && direction === 'la-de') ||
                (isFlipped && direction === 'de-la')
                  ? 'font-mono'
                  : ''
              }`}
            >
              {isFlipped ? answerText : questionText}
            </div>

            {isFlipped && (
              <div className="text-sm text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800 w-full max-w-md">
                {questionText}
              </div>
            )}
          </button>

          {!isFlipped && (
            <div className="space-y-2">
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-blue-700 dark:hover:text-blue-400 cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>{showHint ? 'Hinweis ausblenden' : 'Hinweis zeigen'}</span>
                </button>
              </div>
              {showHint && hintText && (
                <p className="text-xs text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 text-center">
                  <strong>Hinweis:</strong> {hintText}
                </p>
              )}
            </div>
          )}

          {/* Flashcard Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={undoStack.length === 0}
              onClick={handleStepUndo}
              title="Schritt zurück (Strg+Z)"
              className="inline-flex items-center gap-1 px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-45 rounded-lg cursor-pointer disabled:cursor-default"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Zurück</span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              {!isFlipped ? (
                <button
                  type="button"
                  onClick={() => {
                    pushUndoSnapshot();
                    setIsFlipped(true);
                  }}
                  className="px-5 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg cursor-pointer"
                >
                  Lösung aufdecken
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => applyLearningStepAndAdvance(currentCard.id, false)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/60 rounded-lg cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Noch üben (+{nextMissPreviewGap} Karten)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => applyLearningStepAndAdvance(currentCard.id, true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-emerald-800 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 rounded-lg cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {currentStats.missCount > 0 && currentStats.confirmStreak === 0
                        ? 'Gewusst! (Festigen)'
                        : 'Gewusst!'}
                    </span>
                  </button>
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              {redoStack.length > 0 && (
                <button
                  type="button"
                  onClick={handleStepRedo}
                  title="Schritt vorwärts (Strg+Y)"
                  className="inline-flex items-center gap-1 px-3 py-2 text-sm font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/60 rounded-lg cursor-pointer"
                >
                  <span>Vorwärts</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={handleSkipForward}
                className="inline-flex items-center gap-1 px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                <span>Später</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : currentCard ? (
        /* Mode B: Typing Quiz with Typo Override + Adaptive Spaced Repetition */
        <div className="max-w-2xl mx-auto space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>
              Noch <strong className="font-mono tabular-nums">{queueIds.length}</strong> in
              der Schlange · Lektion {currentCard.lesson}
              {sessionReviewed > 0 && (
                <>
                  {' '}
                  · Runde:{' '}
                  <strong className="font-mono tabular-nums">
                    {sessionCorrect}/{sessionReviewed}
                  </strong>
                </>
              )}
            </span>
            <span
              className={
                currentStats.missCount > 0
                  ? 'text-amber-700 dark:text-amber-400 font-semibold'
                  : ''
              }
            >
              {cardStatusLabel}
            </span>
          </div>

          <form
            key={currentCard.id}
            onSubmit={handleTypingSubmit}
            className="design-enter bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5"
          >
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                {direction === 'la-de'
                  ? 'Übersetze ins Deutsche:'
                  : 'Schreibe das lateinische Wort:'}
              </div>
              <div
                className={`text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100 ${
                  direction === 'la-de' ? 'font-mono' : 'font-display'
                }`}
              >
                {questionText}
              </div>
              {direction === 'de-la' ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tipp: Es reicht die Grundform (z. B. „schola“ oder „amare“) –
                  oder die volle Stammform („schola, scholae“).
                </p>
              ) : (
                germanMeaningCount > 1 && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Bei mehreren Bedeutungen reicht eine richtige – du kannst aber auch mehrere (z. B. mit Komma) angeben.
                  </p>
                )
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                ref={typingInputRef}
                type="text"
                value={typedInput}
                onChange={(e) => {
                  if (typingStatus === 'idle') {
                    const nextVal = e.target.value;
                    if (!typedInput && nextVal) {
                      pushUndoSnapshot();
                    }
                    setTypedInput(nextVal);
                  }
                }}
                readOnly={typingStatus !== 'idle'}
                placeholder={
                  direction === 'la-de'
                    ? germanMeaningCount > 1
                      ? 'Eine oder mehrere Bedeutungen eintippen …'
                      : 'Deutsche Bedeutung eintippen …'
                    : 'Lateinisches Wort eintippen …'
                }
                autoFocus
                className={`flex-1 px-4 py-2.5 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-700 dark:focus:border-blue-400 focus:outline-none ${
                  typingStatus !== 'idle' ? 'opacity-80 cursor-default' : ''
                }`}
              />

              <button
                type="submit"
                disabled={typingStatus === 'idle' && !typedInput.trim()}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:bg-slate-300 dark:disabled:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {typingStatus === 'idle' ? 'Prüfen (Enter)' : 'Nächste Vokabel (Enter)'}
              </button>
            </div>

            {typingStatus === 'idle' && (
              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 hover:text-blue-700 dark:hover:text-blue-400 cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>{showHint ? 'Hinweis ausblenden' : 'Hinweis zeigen'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleSkipForward}
                  className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
                >
                  Überspringen →
                </button>
              </div>
            )}

            {showHint && typingStatus === 'idle' && (
              <p className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5">
                <strong>Hinweis:</strong> {hintText}
              </p>
            )}

            {typingStatus !== 'idle' && (
              <div
                className={`rounded-lg p-3.5 text-sm border space-y-2.5 ${
                  typingStatus === 'correct'
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-200 border-emerald-200/70 dark:border-emerald-900'
                    : 'bg-rose-50 dark:bg-rose-950/50 text-rose-950 dark:text-rose-200 border-rose-200/70 dark:border-rose-900'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {typingStatus === 'correct' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 mt-0.5 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-700 dark:text-rose-400 mt-0.5 shrink-0" />
                  )}
                  <div className="space-y-1 flex-1">
                    <div className="font-semibold">
                      {typingStatus === 'correct'
                        ? wasTypoOverridden
                          ? 'Als richtig gewertet (Tippfehler verziehen)!'
                          : currentStats.missCount > 0 && currentStats.confirmStreak === 0
                            ? `Richtig! Kommt zur Festigung in ${Math.min(
                                CONSOLIDATION_GAP,
                                Math.max(1, queueIds.length - 1)
                              )} Karten noch einmal.`
                            : 'Richtig!'
                        : `Nicht ganz – dieses Wort kommt in ${nextMissPreviewGap} ${
                            nextMissPreviewGap === 1 ? 'Karte' : 'Karten'
                          } wieder:`}
                    </div>
                    <div className="text-xs font-mono">
                      {currentCard.latin} — {cleanGermanDisplay}
                    </div>
                    {typingStatus === 'correct' &&
                      direction === 'la-de' &&
                      typingMissingMeanings.length > 0 && (
                        <div className="text-xs bg-emerald-100/80 dark:bg-emerald-900/40 text-emerald-950 dark:text-emerald-100 rounded-md px-2.5 py-1.5 mt-1">
                          <span className="font-semibold">
                            Weitere mögliche Übersetzungen:
                          </span>{' '}
                          {typingMissingMeanings.join(' · ')}
                        </div>
                      )}
                    <div className="text-[11px] opacity-80">
                      Drücke noch einmal Enter für die nächste Vokabel.
                    </div>
                  </div>
                </div>

                {typingStatus === 'wrong' && (
                  <div className="pt-1 border-t border-rose-200/70 dark:border-rose-800/70 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-rose-800/90 dark:text-rose-300/90">
                      Nur ein Tippfehler oder gleichbedeutende Formulierung?
                    </span>
                    <button
                      type="button"
                      onClick={handleOverrideAsCorrect}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-900 dark:text-emerald-100 bg-white dark:bg-slate-900 hover:bg-emerald-50 dark:hover:bg-emerald-950/80 border border-emerald-300 dark:border-emerald-700 rounded-md transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                      <span>Meine Antwort war richtig (Tippfehler)</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </form>

          {/* Typing Navigation Bar (like Flashcards + Strg+Z / Strg+Y) */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={undoStack.length === 0}
              onClick={handleStepUndo}
              title="Schritt zurück (Strg+Z)"
              className="inline-flex items-center gap-1 px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-45 rounded-lg cursor-pointer disabled:cursor-default"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Zurück</span>
            </button>

            <span className="hidden sm:inline text-xs text-slate-400 dark:text-slate-500">
              Strg+Z zurück · Strg+Y vorwärts
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={redoStack.length === 0}
                onClick={handleStepRedo}
                title="Schritt vorwärts (Strg+Y)"
                className={`inline-flex items-center gap-1 px-3.5 py-2 text-sm font-medium rounded-lg border cursor-pointer disabled:cursor-default disabled:opacity-45 ${
                  redoStack.length > 0
                    ? 'text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/60'
                    : 'text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <span>Vorwärts</span>
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleSkipForward}
                className="inline-flex items-center gap-1 px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                <span>Später</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Review Box: Last Checked Vocabulary & User Input */}
      {lastAttempt && (
        <div className="max-w-2xl mx-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                <History className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                <span>Letzte Vokabel (Lektion {lastAttempt.entry.lesson})</span>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`font-semibold inline-flex items-center gap-1 ${
                    lastAttempt.wasCorrect
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-700 dark:text-rose-400'
                  }`}
                >
                  {lastAttempt.wasCorrect ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>
                        {lastAttempt.wasOverridden ? 'Als richtig gewertet' : 'Richtig'}
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Falsch</span>
                    </>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => setShowLastAttempt((v) => !v)}
                  className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
                >
                  {showLastAttempt ? 'Ausblenden' : 'Einblenden'}
                </button>
              </div>
            </div>

            {showLastAttempt && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-100 dark:border-slate-800 text-sm">
                <div className="space-y-0.5">
                  <div className="font-mono font-medium text-slate-900 dark:text-slate-100">
                    {lastAttempt.entry.latin}{' '}
                    <span className="font-sans font-normal text-slate-600 dark:text-slate-300">
                      — {stripMeaningNumbers(lastAttempt.entry.german)}
                    </span>
                  </div>
                  {lastAttempt.mode === 'typing' && lastAttempt.userInput !== undefined && (
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Deine letzte Eingabe:{' '}
                      <span
                        className={`font-mono font-medium ${
                          lastAttempt.wasCorrect
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        „{lastAttempt.userInput}“
                      </span>
                      {lastAttempt.wasCorrect &&
                        lastAttempt.missingMeanings &&
                        lastAttempt.missingMeanings.length > 0 && (
                          <span className="ml-2 text-slate-600 dark:text-slate-300">
                            · Weitere Bedeutungen: {lastAttempt.missingMeanings.join(' · ')}
                          </span>
                        )}
                    </div>
                  )}
                </div>

                {!lastAttempt.wasCorrect && (
                  <button
                    type="button"
                    onClick={handleOverrideLastAttempt}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800 rounded-md cursor-pointer whitespace-nowrap"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>War doch richtig</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Optional Expandable Full Vocabulary List */}
      {showList && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Vokabelliste ({listDeck.length} Einträge angezeigt)
            </h2>
          </div>
          <div className="overflow-x-auto max-h-[460px] overflow-y-auto">
            <table className="w-full text-sm border-collapse">
              <thead className="sticky top-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-left text-xs text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="py-2.5 px-4 font-medium">Lektion</th>
                  <th className="py-2.5 px-4 font-medium">Lateinisch</th>
                  <th className="py-2.5 px-4 font-medium">Deutsch</th>
                  <th className="py-2.5 px-4 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {listDeck.map((item) => {
                  const isKnown = knownIds.includes(item.id);
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40"
                    >
                      <td className="py-2 px-4 text-xs font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        L{item.lesson}
                      </td>
                      <td className="py-2 px-4 font-mono font-medium text-slate-900 dark:text-slate-100">
                        {item.latin}
                      </td>
                      <td className="py-2 px-4 text-slate-700 dark:text-slate-300">
                        {stripMeaningNumbers(item.german)}
                      </td>
                      <td className="py-2 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            pushUndoSnapshot();
                            markKnown(item.id, !isKnown);
                          }}
                          className={`text-xs font-medium px-2 py-0.5 rounded cursor-pointer ${
                            isKnown
                              ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60'
                              : 'text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800'
                          }`}
                        >
                          {isKnown ? 'Gekonnt ✓' : 'Üben'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
