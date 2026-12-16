import { useEffect, useState } from 'react';
import { CheatSheetView } from './components/CheatSheetView';
import { DashboardView } from './components/DashboardView';
import { DesignAtmosphere } from './components/DesignAtmosphere';
import { DesignEffectsOverlay } from './components/DesignEffectsOverlay';
import { DesignPickerModal } from './components/DesignPickerModal';
import { LexiconDrawer } from './components/LexiconDrawer';
import { MausView } from './components/MausView';
import { PracticeArena } from './components/PracticeArena';
import { TopBar } from './components/TopBar';
import { UnitWorkspace } from './components/UnitWorkspace';
import { VocabTrainerView } from './components/VocabTrainerView';
import {
  AccentColorId,
  DesignThemeId,
  isValidAccentColor,
  isValidDesignTheme,
} from './data/designThemes';
import { NavSection, UnitTab, UserProgress } from './types/grammar';
import { UndoProvider, useUndoHistory } from './utils/undoContext';

const STORAGE_KEY = 'tabula-latina-progress-v1';
const THEME_STORAGE_KEY = 'tabula-latina-theme';
const DESIGN_STORAGE_KEY = 'tabula-latina-design';
const ACCENT_STORAGE_KEY = 'tabula-latina-accent';
const NAV_STORAGE_KEY = 'tabula-latina-nav-v1';

const VALID_SECTIONS: NavSection[] = [
  'dashboard',
  'units',
  'cheatsheet',
  'vocab',
  'maus',
  'arena',
];
const VALID_UNIT_TABS: UnitTab[] = ['explain', 'lab', 'tips', 'practice'];

export type ThemeMode = 'light' | 'dark';

const DEFAULT_PROGRESS: UserProgress = {
  completedExercises: [],
  attemptedWrong: [],
  visitedUnits: ['unit-01'],
  streak: 0,
  lastUnitId: 'unit-01',
};

function loadInitialNav(): { section: NavSection; activeUnitTab: UnitTab } {
  try {
    const raw = localStorage.getItem(NAV_STORAGE_KEY);
    if (!raw) return { section: 'dashboard', activeUnitTab: 'explain' };
    const parsed = JSON.parse(raw) as { section?: string; activeUnitTab?: string };
    const section = VALID_SECTIONS.includes(parsed.section as NavSection)
      ? (parsed.section as NavSection)
      : 'dashboard';
    const activeUnitTab = VALID_UNIT_TABS.includes(parsed.activeUnitTab as UnitTab)
      ? (parsed.activeUnitTab as UnitTab)
      : 'explain';
    return { section, activeUnitTab };
  } catch {
    return { section: 'dashboard', activeUnitTab: 'explain' };
  }
}

function loadInitialTheme(): ThemeMode {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function loadInitialDesign(): DesignThemeId {
  try {
    const raw = localStorage.getItem(DESIGN_STORAGE_KEY);
    return isValidDesignTheme(raw) ? raw : 'roman';
  } catch {
    return 'roman';
  }
}

function loadInitialAccent(): AccentColorId {
  try {
    const raw = localStorage.getItem(ACCENT_STORAGE_KEY);
    return isValidAccentColor(raw) ? raw : 'auto';
  } catch {
    return 'auto';
  }
}

function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      completedExercises: Array.isArray(parsed.completedExercises)
        ? parsed.completedExercises
        : [],
      attemptedWrong: Array.isArray(parsed.attemptedWrong)
        ? parsed.attemptedWrong
        : [],
      visitedUnits: Array.isArray(parsed.visitedUnits)
        ? parsed.visitedUnits
        : ['unit-01'],
      streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
      lastUnitId:
        typeof parsed.lastUnitId === 'string' ? parsed.lastUnitId : 'unit-01',
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

function AppContent() {
  const { registerCompletionRestorer, clearHistory } = useUndoHistory();
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);
  const [designTheme, setDesignTheme] = useState<DesignThemeId>(loadInitialDesign);
  const [accentColor, setAccentColor] = useState<AccentColorId>(loadInitialAccent);
  const [isDesignOpen, setIsDesignOpen] = useState(false);
  const [section, setSection] = useState<NavSection>(() => loadInitialNav().section);
  const [activeUnitId, setActiveUnitId] = useState<string>(() => loadProgress().lastUnitId);
  const [activeUnitTab, setActiveUnitTab] = useState<UnitTab>(
    () => loadInitialNav().activeUnitTab
  );
  const [progress, setProgress] = useState<UserProgress>(loadProgress);

  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota errors
    }
  }, [theme]);

  useEffect(() => {
    if (designTheme === 'roman') {
      delete document.documentElement.dataset.design;
    } else {
      document.documentElement.dataset.design = designTheme;
    }
    try {
      localStorage.setItem(DESIGN_STORAGE_KEY, designTheme);
    } catch {
      // Ignore storage quota errors
    }
  }, [designTheme]);

  useEffect(() => {
    if (accentColor === 'auto') {
      delete document.documentElement.dataset.accent;
    } else {
      document.documentElement.dataset.accent = accentColor;
    }
    try {
      localStorage.setItem(ACCENT_STORAGE_KEY, accentColor);
    } catch {
      // Ignore storage quota errors
    }
  }, [accentColor]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [progress]);

  useEffect(() => {
    try {
      localStorage.setItem(
        NAV_STORAGE_KEY,
        JSON.stringify({ section, activeUnitTab })
      );
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [section, activeUnitTab]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const markUnitVisited = (unitId: string) => {
    setProgress((prev) => ({
      ...prev,
      lastUnitId: unitId,
      visitedUnits: prev.visitedUnits.includes(unitId)
        ? prev.visitedUnits
        : [...prev.visitedUnits, unitId],
    }));
  };

  const handleOpenUnit = (unitId: string, tab: UnitTab = 'explain') => {
    setActiveUnitId(unitId);
    setActiveUnitTab(tab);
    setSection('units');
    markUnitVisited(unitId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (nextSection: NavSection) => {
    setSection(nextSection);
    if (nextSection === 'units') {
      markUnitVisited(activeUnitId);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExerciseResult = (exerciseId: string, isCorrect: boolean) => {
    setProgress((prev) => {
      if (isCorrect) {
        return {
          ...prev,
          completedExercises: prev.completedExercises.includes(exerciseId)
            ? prev.completedExercises
            : [...prev.completedExercises, exerciseId],
          attemptedWrong: prev.attemptedWrong.filter((id) => id !== exerciseId),
          streak: prev.streak + 1,
        };
      }
      return {
        ...prev,
        attemptedWrong: prev.attemptedWrong.includes(exerciseId)
          ? prev.attemptedWrong
          : [...prev.attemptedWrong, exerciseId],
        streak: 0,
      };
    });
  };

  useEffect(() => {
    return registerCompletionRestorer((exerciseId, shouldBeCompleted) => {
      if (exerciseId.startsWith('vq-')) return;
      setProgress((prev) => {
        if (shouldBeCompleted) {
          return {
            ...prev,
            completedExercises: prev.completedExercises.includes(exerciseId)
              ? prev.completedExercises
              : [...prev.completedExercises, exerciseId],
            attemptedWrong: prev.attemptedWrong.filter((id) => id !== exerciseId),
          };
        }
        return {
          ...prev,
          completedExercises: prev.completedExercises.filter(
            (id) => id !== exerciseId
          ),
          streak: 0,
        };
      });
    });
  }, [registerCompletionRestorer]);

  const handleResetProgress = () => {
    clearHistory();
    setProgress(DEFAULT_PROGRESS);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-150">
      <DesignAtmosphere designTheme={designTheme} />
      <div className="relative z-10 min-h-screen flex flex-col">
        <TopBar
          activeSection={section}
          theme={theme}
          designTheme={designTheme}
          accentColor={accentColor}
          onToggleTheme={toggleTheme}
          onOpenDesignPicker={() => setIsDesignOpen(true)}
          onNavigate={handleNavigate}
          onPractice={() => handleNavigate('arena')}
        />

        <div
          key={`${section}-${section === 'units' ? activeUnitId : ''}`}
          className="flex-1 design-enter"
        >
        {section === 'dashboard' && (
          <DashboardView
            progress={progress}
            designTheme={designTheme}
            onOpenDesignPicker={() => setIsDesignOpen(true)}
            onOpenUnit={handleOpenUnit}
            onNavigate={handleNavigate}
            onResetProgress={handleResetProgress}
          />
        )}

        {section === 'units' && (
          <UnitWorkspace
            activeUnitId={activeUnitId}
            activeTab={activeUnitTab}
            progress={progress}
            onSelectUnit={(id) => {
              setActiveUnitId(id);
              setActiveUnitTab('explain');
              markUnitVisited(id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectTab={setActiveUnitTab}
            onExerciseResult={handleExerciseResult}
            onBackToDashboard={() => handleNavigate('dashboard')}
          />
        )}

        {section === 'cheatsheet' && <CheatSheetView />}

        {section === 'vocab' && <VocabTrainerView />}

        {section === 'maus' && <MausView />}

        {section === 'arena' && (
          <PracticeArena
            progress={progress}
            onExerciseResult={handleExerciseResult}
          />
        )}
      </div>

        <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 mt-12 transition-colors duration-150">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
            <span>
              Tabula Latina · Basierend auf deinen Latein-Grammatik-Mitschriften
            </span>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => handleNavigate('dashboard')}
                className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
              >
                Übersicht
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('cheatsheet')}
                className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
              >
                Tabellenübersicht
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('vocab')}
                className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
              >
                Vokabeln
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('maus')}
                className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
              >
                MAUS-Aufgaben
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('arena')}
                className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
              >
                Übungsarena
              </button>
            </div>
          </div>
        </footer>
      </div>

      <DesignPickerModal
        isOpen={isDesignOpen}
        activeDesign={designTheme}
        activeAccent={accentColor}
        themeMode={theme}
        onSelectDesign={setDesignTheme}
        onSelectAccent={setAccentColor}
        onToggleThemeMode={toggleTheme}
        onClose={() => setIsDesignOpen(false)}
      />
      <LexiconDrawer onGoToVocabTrainer={() => handleNavigate('vocab')} />
      <DesignEffectsOverlay designTheme={designTheme} />
    </div>
  );
}

export default function App() {
  return (
    <UndoProvider>
      <AppContent />
    </UndoProvider>
  );
}
