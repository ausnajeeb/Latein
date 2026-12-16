import React from 'react';

interface ConjugationMatrixProps {
  quizMask?: boolean;
  revealedCells?: Record<string, boolean>;
  onToggleCell?: (key: string) => void;
}

type ConjColor = 'blue' | 'green' | 'fuchsia' | 'orange';

interface CellData {
  stem: string;
  ending: string;
  note?: string;
  color: ConjColor;
  unique?: boolean;
}

interface MatrixRow {
  label: string;
  sublabel?: string;
  cells: [CellData, CellData, CellData, CellData, CellData];
}

const COLOR_STYLES: Record<
  ConjColor,
  { cellBg: string; endingText: string; badgeText: string }
> = {
  blue: {
    cellBg: 'bg-blue-100/75 dark:bg-blue-950/55',
    endingText: 'text-blue-700 dark:text-blue-300',
    badgeText: 'text-blue-800 dark:text-blue-300',
  },
  green: {
    cellBg: 'bg-green-100/75 dark:bg-green-950/50',
    endingText: 'text-green-700 dark:text-green-300',
    badgeText: 'text-green-800 dark:text-green-300',
  },
  fuchsia: {
    cellBg: 'bg-fuchsia-100/75 dark:bg-fuchsia-950/50',
    endingText: 'text-fuchsia-700 dark:text-fuchsia-300',
    badgeText: 'text-fuchsia-800 dark:text-fuchsia-300',
  },
  orange: {
    cellBg: 'bg-orange-100/80 dark:bg-orange-950/50',
    endingText: 'text-orange-700 dark:text-orange-300',
    badgeText: 'text-orange-800 dark:text-orange-300',
  },
};

const MATRIX_ROWS: MatrixRow[] = [
  {
    label: 'Infinitiv',
    sublabel: 'zu … (Grundform)',
    cells: [
      { stem: 'narr', ending: 'are', color: 'blue', unique: true },
      { stem: 'hab', ending: 'ēre', color: 'green', unique: true },
      { stem: 'mitt', ending: 'ere', color: 'fuchsia', unique: true },
      { stem: 'aud', ending: 'ire', color: 'orange', unique: true },
      { stem: 'cap', ending: 'ere', color: 'fuchsia', note: 'wie Kons.', unique: true },
    ],
  },
  {
    label: 'Imperativ Sg.',
    sublabel: 'Befehl (du!)',
    cells: [
      { stem: 'narr', ending: 'a!', color: 'blue' },
      { stem: 'hab', ending: 'e!', color: 'green' },
      { stem: 'mitt', ending: 'e!', color: 'fuchsia' },
      { stem: 'aud', ending: 'i!', color: 'orange', unique: true },
      { stem: 'cap', ending: 'e!', color: 'fuchsia', note: 'wie Kons.' },
    ],
  },
  {
    label: 'Imperativ Pl.',
    sublabel: 'Befehl (ihr!)',
    cells: [
      { stem: 'narr', ending: 'ate!', color: 'blue' },
      { stem: 'hab', ending: 'ete!', color: 'green' },
      { stem: 'mitt', ending: 'ite!', color: 'fuchsia', unique: true },
      { stem: 'aud', ending: 'ite!', color: 'orange' },
      { stem: 'cap', ending: 'ite!', color: 'fuchsia', note: 'wie Kons.', unique: true },
    ],
  },
  {
    label: '1. P. Sg.',
    sublabel: 'ich …',
    cells: [
      { stem: 'narr', ending: 'o', color: 'blue' },
      { stem: 'hab', ending: 'eo', color: 'green', unique: true },
      { stem: 'mitt', ending: 'o', color: 'fuchsia', unique: true },
      { stem: 'aud', ending: 'io', color: 'orange', unique: true },
      { stem: 'cap', ending: 'io', color: 'orange', note: 'wie i-Konj.', unique: true },
    ],
  },
  {
    label: '2. P. Sg.',
    sublabel: 'du …',
    cells: [
      { stem: 'narr', ending: 'as', color: 'blue' },
      { stem: 'hab', ending: 'es', color: 'green' },
      { stem: 'mitt', ending: 'is', color: 'fuchsia' },
      { stem: 'aud', ending: 'is', color: 'orange' },
      { stem: 'cap', ending: 'is', color: 'orange', note: 'wie i-Konj.' },
    ],
  },
  {
    label: '3. P. Sg.',
    sublabel: 'er/sie/es …',
    cells: [
      { stem: 'narr', ending: 'at', color: 'blue' },
      { stem: 'hab', ending: 'et', color: 'green' },
      { stem: 'mitt', ending: 'it', color: 'fuchsia' },
      { stem: 'aud', ending: 'it', color: 'orange' },
      { stem: 'cap', ending: 'it', color: 'orange', note: 'wie i-Konj.' },
    ],
  },
  {
    label: '1. P. Pl.',
    sublabel: 'wir …',
    cells: [
      { stem: 'narr', ending: 'amus', color: 'blue' },
      { stem: 'hab', ending: 'emus', color: 'green' },
      { stem: 'mitt', ending: 'imus', color: 'fuchsia' },
      { stem: 'aud', ending: 'imus', color: 'orange' },
      { stem: 'cap', ending: 'imus', color: 'orange', note: 'wie i-Konj.' },
    ],
  },
  {
    label: '2. P. Pl.',
    sublabel: 'ihr …',
    cells: [
      { stem: 'narr', ending: 'atis', color: 'blue' },
      { stem: 'hab', ending: 'etis', color: 'green' },
      { stem: 'mitt', ending: 'itis', color: 'fuchsia' },
      { stem: 'aud', ending: 'itis', color: 'orange' },
      { stem: 'cap', ending: 'itis', color: 'orange', note: 'wie i-Konj.' },
    ],
  },
  {
    label: '3. P. Pl.',
    sublabel: 'sie …',
    cells: [
      { stem: 'narr', ending: 'ant', color: 'blue' },
      { stem: 'hab', ending: 'ent', color: 'green' },
      { stem: 'mitt', ending: 'unt', color: 'fuchsia', unique: true },
      { stem: 'aud', ending: 'iunt', color: 'orange', unique: true },
      { stem: 'cap', ending: 'iunt', color: 'orange', note: 'wie i-Konj.', unique: true },
    ],
  },
];

export const ConjugationMatrix: React.FC<ConjugationMatrixProps> = ({
  quizMask = false,
  revealedCells = {},
  onToggleCell,
}) => {
  return (
    <div className="space-y-3">
      {/* Legend explaining colors and Misch-Konjugation split */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5">
        <span className="font-semibold text-slate-800 dark:text-slate-200">
          Farbsystem:
        </span>
        <span className="inline-flex items-center gap-1.5 text-blue-800 dark:text-blue-300 font-medium">
          <span className="w-3 h-3 rounded-xs bg-blue-600 dark:bg-blue-500" />
          a-Konj. (Blau)
        </span>
        <span className="inline-flex items-center gap-1.5 text-green-800 dark:text-green-300 font-medium">
          <span className="w-3 h-3 rounded-xs bg-green-600 dark:bg-green-500" />
          e-Konj. (Grün)
        </span>
        <span className="inline-flex items-center gap-1.5 text-fuchsia-800 dark:text-fuchsia-300 font-medium">
          <span className="w-3 h-3 rounded-xs bg-fuchsia-600 dark:bg-fuchsia-500" />
          Konsonant. Konj. (Lila)
        </span>
        <span className="inline-flex items-center gap-1.5 text-orange-800 dark:text-orange-300 font-medium">
          <span className="w-3 h-3 rounded-xs bg-orange-500" />
          i-Konj. (Orange)
        </span>
        <span className="inline-flex items-center gap-1.5 text-slate-800 dark:text-slate-200 font-medium">
          <span className="inline-flex w-4 h-3 rounded-xs overflow-hidden border border-slate-400 dark:border-slate-600">
            <span className="w-1/2 h-full bg-fuchsia-600 dark:bg-fuchsia-500" />
            <span className="w-1/2 h-full bg-orange-500" />
          </span>
          Misch-Konj. = Lila (Kons.) + Orange (i-Konj.)
        </span>
      </div>

      <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
        <table className="w-full text-sm border-collapse min-w-[700px]">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-xs">
              <th className="py-3 px-3 font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900">
                Form
              </th>
              <th className="py-3 px-3 font-semibold bg-blue-200/80 dark:bg-blue-900/60 text-blue-950 dark:text-blue-100">
                <div>a-Konjugation</div>
                <div className="text-[11px] font-medium opacity-90">
                  erzählen · <span className="font-mono">-are, -o</span>
                </div>
              </th>
              <th className="py-3 px-3 font-semibold bg-green-200/80 dark:bg-green-900/55 text-green-950 dark:text-green-100">
                <div>e-Konjugation</div>
                <div className="text-[11px] font-medium opacity-90">
                  haben · <span className="font-mono">-ēre, -eo</span>
                </div>
              </th>
              <th className="py-3 px-3 font-semibold bg-fuchsia-200/80 dark:bg-fuchsia-900/55 text-fuchsia-950 dark:text-fuchsia-100">
                <div>Konsonant. Konj.</div>
                <div className="text-[11px] font-medium opacity-90">
                  schicken · <span className="font-mono">-ere, -o</span>
                </div>
              </th>
              <th className="py-3 px-3 font-semibold bg-orange-200/80 dark:bg-orange-900/55 text-orange-950 dark:text-orange-100">
                <div>i-Konjugation</div>
                <div className="text-[11px] font-medium opacity-90">
                  hören · <span className="font-mono">-ire, -io</span>
                </div>
              </th>
              <th className="py-3 px-3 font-semibold bg-gradient-to-r from-fuchsia-200/80 via-fuchsia-100/70 to-orange-200/80 dark:from-fuchsia-900/55 dark:via-slate-900 dark:to-orange-900/55 text-slate-950 dark:text-slate-100">
                <div>Misch-Konjugation</div>
                <div className="text-[11px] font-medium">
                  <span>fangen · </span>
                  <span className="font-mono text-fuchsia-800 dark:text-fuchsia-300 font-semibold">
                    -ere
                  </span>
                  <span className="font-mono">, </span>
                  <span className="font-mono text-orange-800 dark:text-orange-300 font-semibold">
                    -io
                  </span>
                </div>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
            {MATRIX_ROWS.map((row, rIdx) => (
              <tr key={row.label}>
                <td className="py-2.5 px-3 bg-white dark:bg-slate-900 whitespace-nowrap border-r border-slate-200 dark:border-slate-800">
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {row.label}
                  </div>
                  {row.sublabel && (
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {row.sublabel}
                    </div>
                  )}
                </td>

                {row.cells.map((cell, cIdx) => {
                  const key = `cm-${rIdx}-${cIdx}`;
                  const isHidden = quizMask && !revealedCells[key];
                  const style = COLOR_STYLES[cell.color];

                  return (
                    <td
                      key={key}
                      className={`py-2.5 px-3 ${style.cellBg} border-r last:border-r-0 border-slate-200/70 dark:border-slate-800/80`}
                    >
                      <button
                        type="button"
                        onClick={() => quizMask && onToggleCell?.(key)}
                        className={`w-full text-left font-mono text-sm rounded px-1 py-0.5 transition-colors ${
                          quizMask ? 'cursor-pointer hover:opacity-80' : 'cursor-default'
                        }`}
                        title={quizMask ? 'Klicken zum Aufdecken' : undefined}
                      >
                        {isHidden ? (
                          <span className="inline-block min-w-[4.5rem] bg-slate-300/80 dark:bg-slate-700 text-transparent rounded select-none">
                            {cell.stem}
                            {cell.ending}
                          </span>
                        ) : (
                          <span className="inline-flex flex-wrap items-baseline gap-x-1.5">
                            <span>
                              <span className="text-slate-800 dark:text-slate-200">
                                {cell.stem}
                              </span>
                              <span
                                className={`${style.endingText} font-bold ${
                                  cell.unique
                                    ? 'underline decoration-2 underline-offset-4'
                                    : ''
                                }`}
                              >
                                {cell.ending}
                              </span>
                            </span>
                            {cell.note && (
                              <span
                                className={`font-sans text-[10px] font-semibold ${style.badgeText}`}
                              >
                                ({cell.note})
                              </span>
                            )}
                          </span>
                        )}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Unterstrichene Endungen markieren die eindeutigen Erkennungsmerkmale
        (z. B. <span className="font-mono font-semibold">-eo</span>,{' '}
        <span className="font-mono font-semibold">-unt</span>,{' '}
        <span className="font-mono font-semibold">-iunt</span>,{' '}
        <span className="font-mono font-semibold">-ite!</span>).
      </p>
    </div>
  );
};
