import { ALL_LEXICON_ENTRIES } from './vocabularyData';
import { analyzeLatinVocab, VocabGrammarAnalysis } from './vocabAnalyzer';
import { VocabEntry } from '../types/grammar';

export type LexiconScope = 'all' | 'learned' | 'extra';

export interface IndexedLexiconItem {
  entry: VocabEntry;
  analysis: VocabGrammarAnalysis;
  normLatin: string;
  normGerman: string;
  latinTokens: string[];
  germanTokens: string[];
  inflectedForms: { raw: string; norm: string }[];
  scopeLabel: string;
}

export interface LexiconSearchHit {
  entry: VocabEntry;
  analysis: VocabGrammarAnalysis;
  matchedForm?: string;
  scopeLabel: string;
  score: number;
}

export function normalizeLatinSearch(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[!?.,;:„“"‚‘'()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeGermanSearch(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[!?.,;:„“"‚‘'()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

let cachedIndex: IndexedLexiconItem[] | null = null;

export function getLexiconIndex(): IndexedLexiconItem[] {
  if (cachedIndex) return cachedIndex;

  cachedIndex = ALL_LEXICON_ENTRIES.map((entry) => {
    const analysis = analyzeLatinVocab(entry);
    const normLatin = normalizeLatinSearch(entry.latin);
    const normGerman = normalizeGermanSearch(entry.german);

    const latinTokens = normLatin.split(/\s+/).filter(Boolean);
    const germanTokens = Array.from(
      new Set([
        ...normGerman.split(/\s+/).filter(Boolean),
        ...entry.german
          .toLowerCase()
          .replace(/[!?.,;:„“"‚‘'()]/g, ' ')
          .split(/\s+/)
          .filter(Boolean),
      ])
    );

    const seenForms = new Set<string>();
    const inflectedForms: { raw: string; norm: string }[] = [];

    const SKIP_META_TOKENS = new Set([
      'nominativ',
      'genitiv',
      'dativ',
      'akkusativ',
      'vokativ',
      'ablativ',
      'infinitiv',
      'imperativ',
      'sg',
      'pl',
      'maskulin',
      'feminin',
      'neutrum',
    ]);

    const addForm = (raw: string) => {
      const cleanRaw = raw.replace(/\(!\)|!/g, '').trim();
      const norm = normalizeLatinSearch(cleanRaw);
      if (!norm || norm === '—' || norm === '–' || seenForms.has(norm)) return;
      if (SKIP_META_TOKENS.has(norm)) {
        return;
      }
      seenForms.add(norm);
      inflectedForms.push({ raw: cleanRaw, norm });
    };

    for (const row of analysis.table.rows) {
      for (let cIdx = 1; cIdx < row.length; cIdx++) {
        const headerLow = (analysis.table.headers[cIdx] ?? '').toLowerCase();
        if (
          headerLow.includes('deutsch') ||
          headerLow.includes('bedeutung') ||
          headerLow.includes('eigenschaft') ||
          headerLow.includes('satzrolle') ||
          headerLow.includes('zahlenwert')
        ) {
          continue;
        }
        const cell = row[cIdx];
        for (const piece of cell.split(/[/,;]+/)) {
          for (const tok of piece.trim().split(/\s+/)) {
            if (tok && tok.length >= 2) {
              addForm(tok);
            }
          }
        }
      }
    }

    const scopeLabel =
      entry.lesson > 0
        ? `Lektion ${entry.lesson}`
        : entry.sourceNote ?? 'Website-Wortschatz (ohne Lektion)';

    return {
      entry,
      analysis,
      normLatin,
      normGerman,
      latinTokens,
      germanTokens,
      inflectedForms,
      scopeLabel,
    };
  });

  return cachedIndex;
}

export function searchLexicon(
  query: string,
  scope: LexiconScope = 'all',
  limit = 40
): LexiconSearchHit[] {
  const index = getLexiconIndex();
  const qRaw = query.trim();

  const filteredIndex = index.filter((item) => {
    if (scope === 'learned') return item.entry.lesson > 0;
    if (scope === 'extra') return item.entry.lesson === 0;
    return true;
  });

  if (!qRaw) {
    return filteredIndex.slice(0, limit).map((item) => ({
      entry: item.entry,
      analysis: item.analysis,
      scopeLabel: item.scopeLabel,
      score: 0,
    }));
  }

  const qLat = normalizeLatinSearch(qRaw);
  const qGer = normalizeGermanSearch(qRaw);
  const qLow = qRaw.toLowerCase();

  // Strip enclitic -que / -ne for inflected lookup fallback
  const qCandidates = [qLat];
  if (qLat.endsWith('que') && qLat.length > 4) qCandidates.push(qLat.slice(0, -3));
  if (qLat.endsWith('ne') && qLat.length > 3) qCandidates.push(qLat.slice(0, -2));

  const hits: LexiconSearchHit[] = [];

  for (const item of filteredIndex) {
    let score = 0;
    let matchedForm: string | undefined;

    // 1. Exact Latin headword token or German word match
    if (item.latinTokens.includes(qLat) || item.normLatin === qLat) {
      score = 100;
    } else if (
      item.germanTokens.includes(qGer) ||
      item.germanTokens.includes(qLow) ||
      item.normGerman === qGer
    ) {
      score = 95;
    }

    // 2. Exact inflected Latin form match (e.g., vivunt -> vivere, vivo)
    if (score === 0) {
      const exactForm = item.inflectedForms.find((f) =>
        qCandidates.includes(f.norm)
      );
      if (exactForm) {
        score = 88;
        if (!item.latinTokens.includes(exactForm.norm)) {
          matchedForm = exactForm.raw;
        }
      }
    }

    // 3. Prefix match on Latin headword or German meaning
    if (score === 0) {
      if (
        item.normLatin.startsWith(qLat) ||
        item.latinTokens.some((t) => t.startsWith(qLat))
      ) {
        score = 75;
      } else if (
        item.normGerman.startsWith(qGer) ||
        item.entry.german.toLowerCase().startsWith(qLow) ||
        item.germanTokens.some((t) => t.startsWith(qGer) || t.startsWith(qLow))
      ) {
        score = 72;
      }
    }

    // 4. Prefix match on inflected form
    if (score === 0 && qLat.length >= 2) {
      const prefixForm = item.inflectedForms.find((f) =>
        qCandidates.some((cand) => f.norm.startsWith(cand))
      );
      if (prefixForm) {
        score = 62;
        matchedForm = prefixForm.raw;
      }
    }

    // 5. Substring match on Latin / German / morph class
    if (score === 0) {
      if (item.normLatin.includes(qLat)) {
        score = 50;
      } else if (
        item.normGerman.includes(qGer) ||
        item.entry.german.toLowerCase().includes(qLow)
      ) {
        score = 48;
      } else if (
        item.analysis.wordType.toLowerCase().includes(qLow) ||
        item.analysis.morphClass.toLowerCase().includes(qLow)
      ) {
        score = 30;
      }
    }

    if (score > 0) {
      // Slight preference for learned L1-9 items on tie
      const lessonBoost = item.entry.lesson > 0 ? 1 : 0;
      hits.push({
        entry: item.entry,
        analysis: item.analysis,
        matchedForm,
        scopeLabel: item.scopeLabel,
        score: score + lessonBoost * 0.5,
      });
    }
  }

  hits.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.entry.latin.localeCompare(b.entry.latin, 'de');
  });

  return hits.slice(0, limit);
}
