import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { ConjugationMatrix } from './ConjugationMatrix';

type TableId =
  | 'declensions'
  | 'prepositions'
  | 'conjugations'
  | 'esse-posse'
  | 'pronouns'
  | 'time';

const ALL_TABLE_IDS: TableId[] = [
  'declensions',
  'prepositions',
  'conjugations',
  'esse-posse',
  'pronouns',
  'time',
];

const TABLE_KEY_PREFIX: Record<TableId, string> = {
  declensions: 'd-',
  prepositions: 'prep-',
  conjugations: 'cm-',
  'esse-posse': 'ep-',
  pronouns: 'pr-',
  time: 'tm-',
};

const PREPOSITION_ROWS: {
  caseGroup: 'Ablativ (+6)' | 'Akkusativ (+4)' | 'Wechsel (+4 / +6)';
  latin: string;
  requiredCase: string;
  german: string;
  note: string;
}[] = [
  // 7 feste Ablativ-Präpositionen
  { caseGroup: 'Ablativ (+6)', latin: 'a, ab', requiredCase: 'Ablativ (+6)', german: 'von (von … her)', note: 'ab vor Vokal / h-' },
  { caseGroup: 'Ablativ (+6)', latin: 'e, ex', requiredCase: 'Ablativ (+6)', german: 'aus, von', note: 'ex vor Vokal / h-' },
  { caseGroup: 'Ablativ (+6)', latin: 'de', requiredCase: 'Ablativ (+6)', german: 'von, über', note: 'Thema / Herkunft' },
  { caseGroup: 'Ablativ (+6)', latin: 'cum', requiredCase: 'Ablativ (+6)', german: 'mit', note: 'Begleitung (bei Personen!)' },
  { caseGroup: 'Ablativ (+6)', latin: 'sine', requiredCase: 'Ablativ (+6)', german: 'ohne', note: 'Gegenteil von cum' },
  { caseGroup: 'Ablativ (+6)', latin: 'pro', requiredCase: 'Ablativ (+6)', german: 'für', note: 'Stellvertretung / Schutz' },
  { caseGroup: 'Ablativ (+6)', latin: 'prae', requiredCase: 'Ablativ (+6)', german: 'vor', note: 'Ursache / Vergleich' },
  // Akkusativ-Präpositionen (Beispiele – alle weiteren Präpositionen stehen ebenfalls im Akkusativ)
  { caseGroup: 'Akkusativ (+4)', latin: 'ad', requiredCase: 'Akkusativ (+4)', german: 'zu, an, bei', note: 'Ziel / Richtung' },
  { caseGroup: 'Akkusativ (+4)', latin: 'ante', requiredCase: 'Akkusativ (+4)', german: 'vor', note: 'Ort / Zeit (nicht prae!)' },
  { caseGroup: 'Akkusativ (+4)', latin: 'post', requiredCase: 'Akkusativ (+4)', german: 'nach, hinter', note: 'Zeit / Ort' },
  { caseGroup: 'Akkusativ (+4)', latin: 'per', requiredCase: 'Akkusativ (+4)', german: 'durch', note: 'Weg / Mittel (Person)' },
  { caseGroup: 'Akkusativ (+4)', latin: 'trans', requiredCase: 'Akkusativ (+4)', german: 'über; jenseits von', note: 'Ort / Richtung' },
  { caseGroup: 'Akkusativ (+4)', latin: 'apud', requiredCase: 'Akkusativ (+4)', german: 'bei', note: 'bei Personen' },
  { caseGroup: 'Akkusativ (+4)', latin: 'inter', requiredCase: 'Akkusativ (+4)', german: 'zwischen', note: 'Ort / Gruppe' },
  {
    caseGroup: 'Akkusativ (+4)',
    latin: 'alle übrigen Präpositionen',
    requiredCase: 'Akkusativ (+4)',
    german: 'jede weitere Präposition (nicht bei den 7 Ablativ- & 2 Wechselpräpositionen)',
    note: 'Gilt automatisch für alle Lektionen',
  },
  // Wechselpräpositionen
  {
    caseGroup: 'Wechsel (+4 / +6)',
    latin: 'in',
    requiredCase: 'Akk. (Wohin?) / Abl. (Wo?)',
    german: 'in, nach, gegen (+Akk.) · in, auf (+Abl.)',
    note: 'Richtung vs. Ort',
  },
  {
    caseGroup: 'Wechsel (+4 / +6)',
    latin: 'sub',
    requiredCase: 'Akk. (Wohin?) / Abl. (Wo?)',
    german: 'unter … hin (+Akk.) · unter (+Abl.)',
    note: 'Richtung vs. Ort',
  },
];

export const CheatSheetView: React.FC = () => {
  const [maskedTables, setMaskedTables] = useState<Record<TableId, boolean>>({
    declensions: false,
    prepositions: false,
    conjugations: false,
    'esse-posse': false,
    pronouns: false,
    time: false,
  });
  const [revealedCells, setRevealedCells] = useState<Record<string, boolean>>({});

  const allMasked = ALL_TABLE_IDS.every((id) => maskedTables[id]);
  const anyMasked = ALL_TABLE_IDS.some((id) => maskedTables[id]);

  const toggleAllTables = () => {
    const nextVal = !allMasked;
    setMaskedTables({
      declensions: nextVal,
      prepositions: nextVal,
      conjugations: nextVal,
      'esse-posse': nextVal,
      pronouns: nextVal,
      time: nextVal,
    });
    setRevealedCells({});
  };

  const toggleSingleTable = (tableId: TableId) => {
    const prefix = TABLE_KEY_PREFIX[tableId];
    setMaskedTables((prev) => ({ ...prev, [tableId]: !prev[tableId] }));
    setRevealedCells((prev) => {
      const next = { ...prev };
      for (const k of Object.keys(next)) {
        if (k.startsWith(prefix)) {
          delete next[k];
        }
      }
      return next;
    });
  };

  const toggleCell = (tableId: TableId, key: string) => {
    if (!maskedTables[tableId]) return;
    setRevealedCells((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const renderFormCell = (
    tableId: TableId,
    key: string,
    value: string,
    mono = true
  ) => {
    const isTableMasked = maskedTables[tableId];
    const isHidden = isTableMasked && !revealedCells[key];
    return (
      <button
        type="button"
        onClick={() => toggleCell(tableId, key)}
        className={`w-full text-left text-sm rounded px-1.5 py-0.5 transition-colors ${
          mono ? 'font-mono' : 'font-sans'
        } ${
          isTableMasked
            ? 'cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-950/60'
            : 'cursor-default'
        } ${
          isHidden
            ? 'bg-slate-200 dark:bg-slate-700 text-transparent select-none'
            : 'text-slate-900 dark:text-slate-100'
        }`}
        title={isTableMasked ? 'Klicken zum Aufdecken' : undefined}
      >
        {value}
      </button>
    );
  };

  const renderTableMaskButton = (tableId: TableId) => {
    const isMasked = maskedTables[tableId];
    return (
      <button
        type="button"
        onClick={() => toggleSingleTable(tableId)}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          isMasked
            ? 'bg-blue-700 dark:bg-blue-600 text-white border-blue-700 dark:border-blue-600 hover:bg-blue-800 dark:hover:bg-blue-500'
            : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
        }`}
      >
        {isMasked ? (
          <>
            <Eye className="w-3.5 h-3.5" />
            <span>Nur diese Tabelle aufdecken</span>
          </>
        ) : (
          <>
            <EyeOff className="w-3.5 h-3.5" />
            <span>Verdecken</span>
          </>
        )}
      </button>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Deklinationen · Kasus · Präpositionen · Konjugationen · Pronomen · Zeitergänzungen
          </p>
          <h1 className="font-display text-3xl font-semibold text-slate-900 dark:text-slate-100">
            Tabellenübersicht
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
            Verdecke alle Tabellen auf einmal oder einzeln und decke jeweils nur
            die Tabelle auf, die du gerade prüfen möchtest – so siehst du keine
            andere Lösung versehentlich.
          </p>
        </div>

        <button
          type="button"
          onClick={toggleAllTables}
          className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            anyMasked
              ? 'bg-blue-700 dark:bg-blue-600 text-white border-blue-700 dark:border-blue-600 hover:bg-blue-800 dark:hover:bg-blue-500'
              : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          {allMasked ? (
            <>
              <Eye className="w-4 h-4" />
              <span>Alle Tabellen aufdecken</span>
            </>
          ) : (
            <>
              <EyeOff className="w-4 h-4" />
              <span>Alle Formen zum Selbstabfragen verdecken</span>
            </>
          )}
        </button>
      </div>

      {/* Grid of Core Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Deklinationen */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 overflow-x-auto space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              01. a- &amp; o-Deklination (amica, discipulus, gaudium)
            </h2>
            {renderTableMaskButton('declensions')}
          </div>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-xs text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-3 font-medium">Kasus</th>
                <th className="py-2 pr-3 font-medium">
                  <div>a-Dekl. (f)</div>
                  <div className="font-normal text-[11px] opacity-85">die Freundin</div>
                </th>
                <th className="py-2 pr-3 font-medium">
                  <div>o-Dekl. (m)</div>
                  <div className="font-normal text-[11px] opacity-85">der Schüler</div>
                </th>
                <th className="py-2 font-medium">
                  <div>o-Dekl. (n)</div>
                  <div className="font-normal text-[11px] opacity-85">die Freude</div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {[
                ['Sg. Nom.', 'amica', 'discipulus', 'gaudium'],
                ['Sg. Gen.', 'amicae', 'discipuli', 'gaudii'],
                ['Sg. Dat.', 'amicae', 'discipulo', 'gaudio'],
                ['Sg. Akk.', 'amicam', 'discipulum', 'gaudium'],
                ['Sg. Abl.', 'amicā', 'discipulō', 'gaudiō'],
                ['Pl. Nom.', 'amicae', 'discipuli', 'gaudia'],
                ['Pl. Gen.', 'amicarum', 'discipulorum', 'gaudiorum'],
                ['Pl. Dat.', 'amicis', 'discipulis', 'gaudiis'],
                ['Pl. Akk.', 'amicas', 'discipulos', 'gaudia'],
                ['Pl. Abl.', 'amicis', 'discipulis', 'gaudiis'],
              ].map(([kasus, a, om, on], i) => (
                <tr key={kasus} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                  <td className="py-2 pr-3 text-xs font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {kasus}
                  </td>
                  <td className="py-2 pr-3">{renderFormCell('declensions', `d-a-${i}`, a)}</td>
                  <td className="py-2 pr-3">{renderFormCell('declensions', `d-om-${i}`, om)}</td>
                  <td className="py-2">{renderFormCell('declensions', `d-on-${i}`, on)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* 2. Die 6 Kasus (immer sichtbar, nicht verdeckt) */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 overflow-x-auto space-y-3">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            02. Die 6 Kasus &amp; ihre Fragen
          </h2>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-xs text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-3 font-medium">Kasus</th>
                <th className="py-2 pr-3 font-medium">Frage</th>
                <th className="py-2 font-medium">Funktion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {[
                ['1. Nominativ', 'Wer? Was?', 'Subjekt'],
                ['2. Genitiv', 'Wessen?', 'Attribut'],
                ['3. Dativ', 'Wem?', 'Objekt (O3) / Besitzer (+est)'],
                ['4. Akkusativ', 'Wen? Was?', 'Objekt (O4)'],
                ['5. Vokativ', 'Anrede (, …)', 'Direkte Anrede (-us → -e, -ius → -i)'],
                ['6. Ablativ', 'Womit? Wo?', 'Mittel (ohne cum) / mit Präposition'],
              ].map(([k, q, f]) => (
                <tr key={k} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                  <td className="py-2 pr-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {k}
                  </td>
                  <td className="py-2 pr-3 text-slate-600 dark:text-slate-300">{q}</td>
                  <td className="py-2 text-slate-600 dark:text-slate-300">{f}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <p className="text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800 leading-relaxed">
            Merkhilfe: Die ersten vier Fälle kennst du aus dem Deutschen. Neu kommen der{' '}
            <strong>5. Vokativ</strong> (Anrede) und der <strong>6. Ablativ</strong>{' '}
            (Mittel, Ort, Begleitung) hinzu.
          </p>
        </section>

        {/* 3. Präpositionen für jeden Fall (neu, voll abdeckbar) */}
        <section className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                03. Präpositionen für jeden Fall
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Vollständige Regel: Nur diese 7 festen Präpositionen stehen im Ablativ (+6) und nur in/sub wechseln (+4 / +6). Alle übrigen Präpositionen – auch aus späteren Lektionen – stehen immer mit dem Akkusativ (+4).
              </p>
            </div>
            {renderTableMaskButton('prepositions')}
          </div>

          <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
            <table className="w-full text-sm border-collapse min-w-[640px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-left text-xs text-slate-600 dark:text-slate-300">
                  <th className="py-2.5 px-3.5 font-semibold">Fallgruppe</th>
                  <th className="py-2.5 px-3.5 font-semibold">Präposition</th>
                  <th className="py-2.5 px-3.5 font-semibold">Verlangter Fall</th>
                  <th className="py-2.5 px-3.5 font-semibold">Deutsche Bedeutung</th>
                  <th className="py-2.5 px-3.5 font-semibold">Hinweis</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {PREPOSITION_ROWS.map((row, idx) => (
                  <tr
                    key={`${row.latin}-${idx}`}
                    className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40"
                  >
                    <td className="py-2 px-3.5 text-xs font-semibold text-blue-700 dark:text-blue-400 whitespace-nowrap">
                      {row.caseGroup}
                    </td>
                    <td className="py-2 px-3.5 font-mono font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {row.latin}
                    </td>
                    <td className="py-2 px-3.5 whitespace-nowrap">
                      {renderFormCell('prepositions', `prep-c-${idx}`, row.requiredCase, false)}
                    </td>
                    <td className="py-2 px-3.5">
                      {renderFormCell('prepositions', `prep-g-${idx}`, row.german, false)}
                    </td>
                    <td className="py-2 px-3.5 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {row.note}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 4. Die 5 Konjugationen */}
        <section className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                04. Die 5 Konjugationen im Präsens + Misch-Konjugation farblich erklärt
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                -are (a) · -ēre/-eo (e) · -ere/-o (Kons.) · -ire (i) · -ere/-io (Misch)
              </span>
            </div>
            {renderTableMaskButton('conjugations')}
          </div>

          <ConjugationMatrix
            quizMask={maskedTables.conjugations}
            revealedCells={revealedCells}
            onToggleCell={(key) => toggleCell('conjugations', key)}
          />
        </section>

        {/* 5. esse / posse */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              05. Unregelmäßig: esse (sein) &amp; posse (können)
            </h2>
            {renderTableMaskButton('esse-posse')}
          </div>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-xs text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-3 font-medium">Person</th>
                <th className="py-2 pr-3 font-medium">esse</th>
                <th className="py-2 font-medium">posse (pot- + esse)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {[
                ['Infinitiv', 'esse', 'posse'],
                ['Imp. Sg. / Pl.', 'es! / este!', '–'],
                ['1. P. Sg.', 'sum', 'possum'],
                ['2. P. Sg.', 'es', 'potes'],
                ['3. P. Sg.', 'est', 'potest'],
                ['1. P. Pl.', 'sumus', 'possumus'],
                ['2. P. Pl.', 'estis', 'potestis'],
                ['3. P. Pl.', 'sunt', 'possunt'],
              ].map(([p, es, po], idx) => (
                <tr key={p}>
                  <td className="py-2 pr-3 text-xs font-medium text-slate-600 dark:text-slate-400">
                    {p}
                  </td>
                  <td className="py-2 pr-3">{renderFormCell('esse-posse', `ep-e-${idx}`, es)}</td>
                  <td className="py-2">{renderFormCell('esse-posse', `ep-p-${idx}`, po)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* 6. Personal- & Possessivpronomen */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 overflow-x-auto space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              06. Personal- &amp; Possessivpronomina
            </h2>
            {renderTableMaskButton('pronouns')}
          </div>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-xs text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-3 font-medium">Fall</th>
                <th className="py-2 pr-3 font-medium">ich</th>
                <th className="py-2 pr-3 font-medium">du</th>
                <th className="py-2 pr-3 font-medium">wir</th>
                <th className="py-2 font-medium">ihr</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {[
                ['Nom.*', 'ego', 'tu', 'nos', 'vos'],
                ['Dat.', 'mihi', 'tibi', 'nobis', 'vobis'],
                ['Akk.', 'me', 'te', 'nos', 'vos'],
                ['Abl. (mit)', 'mecum', 'tecum', 'nobiscum', 'vobiscum'],
                ['Possessiv', 'meus, -a, -um', 'tuus, -a, -um', 'noster, -tra, -um', 'vester, -tra, -um'],
              ].map(([f, sg1, sg2, pl1, pl2], idx) => (
                <tr key={f}>
                  <td className="py-2 pr-3 text-xs font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {f}
                  </td>
                  <td className="py-2 pr-3">{renderFormCell('pronouns', `pr-1-${idx}`, sg1)}</td>
                  <td className="py-2 pr-3">{renderFormCell('pronouns', `pr-2-${idx}`, sg2)}</td>
                  <td className="py-2 pr-3">{renderFormCell('pronouns', `pr-3-${idx}`, pl1)}</td>
                  <td className="py-2">{renderFormCell('pronouns', `pr-4-${idx}`, pl2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* 7. Kasuslehre: Dativus possessivus & Ablativ ohne Präposition */}
        <section className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            07. Kasuslehre: Dativus possessivus &amp; Ablativ ohne Präposition (vs. cum)
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-2">
              <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                Dativus possessivus (Dativ des Besitzers)
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                Dativ + <span className="font-mono font-semibold">est / sunt</span>{' '}
                benennt einen Besitzer. Frei mit <strong>„haben“</strong> übersetzen
                (Dativ wird zum Subjekt!):
              </p>
              <div className="font-mono text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-3 py-2 text-slate-900 dark:text-slate-100">
                Romanis sunt multi di et deae.
                <div className="font-sans text-slate-600 dark:text-slate-300 mt-0.5">
                  → Die Römer haben viele Götter und Göttinnen.
                </div>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-2">
              <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                Ablativ ohne Präposition (Ablativus instrumenti) vs. cum
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <strong>Sache / Mittel</strong> (Womit? Wodurch?) →{' '}
                <strong>OHNE „cum“</strong>. <strong>Person</strong> (Begleitung) →{' '}
                <strong>IMMER mit „cum“</strong>!
              </p>
              <div className="font-mono text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-3 py-2 space-y-1 text-slate-900 dark:text-slate-100">
                <div>
                  Romani <strong>gladiis</strong> pugnant.{' '}
                  <span className="font-sans text-slate-500 dark:text-slate-400">
                    (ohne cum: mit Schwertern)
                  </span>
                </div>
                <div>
                  Obelix <strong>cum amico suo</strong> pugnat.{' '}
                  <span className="font-sans text-slate-500 dark:text-slate-400">
                    (mit cum: Person!)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. Zeitergänzungen & Römischer Tag */}
        <section className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                08. Zeitergänzungen (Wie lange? vs. Wann?) &amp; Römischer Tag
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Beide Zeitergänzungen stehen im Lateinischen ohne Präposition (kein „in“ vor dem Ablativ der Zeit!).
              </p>
            </div>
            {renderTableMaskButton('time')}
          </div>

          <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
            <table className="w-full text-sm border-collapse min-w-[640px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-left text-xs text-slate-600 dark:text-slate-300">
                  <th className="py-2.5 px-3.5 font-semibold">Frage</th>
                  <th className="py-2.5 px-3.5 font-semibold">Lateinischer Kasus</th>
                  <th className="py-2.5 px-3.5 font-semibold">Beispiele</th>
                  <th className="py-2.5 px-3.5 font-semibold">Deutsche Übersetzung</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {[
                  [
                    'Wie lange?',
                    'Akkusativ der Zeit (accusativus temporis)',
                    'quindecim annos · totam meam vitam · tres horas',
                    'fünfzehn Jahre · mein ganzes Leben (lang) · drei Stunden (lang)',
                  ],
                  [
                    'Wann?',
                    'Ablativ der Zeit (ablativus temporis) – ohne „in“',
                    'anno decimo quinto · anno Domini · bello Poenico · prima hora',
                    'im 15. Jahr · im Jahre des Herrn · im Punischen Krieg · um/in der 1. Stunde',
                  ],
                  [
                    'Tag (dies)',
                    'hora prima bis hora duodecima (immer 12 Stunden)',
                    '21. März / 23. Sept. · 21. Juni · 21. Dez.',
                    '1 Tagesstunde = 60 Min. · ca. 75 Min. · ca. 45 Min.',
                  ],
                  [
                    'Nacht (nox)',
                    'Einteilung in Nachtwachen',
                    '4 Nachtwachen (vigiliae)',
                    '4 Nachtwachen zu je 3 Stunden',
                  ],
                ].map(([frage, kasus, bsp, deu], idx) => (
                  <tr key={frage} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td className="py-2 px-3.5 text-xs font-semibold text-blue-700 dark:text-blue-400 whitespace-nowrap">
                      {frage}
                    </td>
                    <td className="py-2 px-3.5">
                      {renderFormCell('time', `tm-k-${idx}`, kasus, false)}
                    </td>
                    <td className="py-2 px-3.5">
                      {renderFormCell('time', `tm-b-${idx}`, bsp, true)}
                    </td>
                    <td className="py-2 px-3.5">
                      {renderFormCell('time', `tm-d-${idx}`, deu, false)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
