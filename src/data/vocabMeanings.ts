export function foldGermanText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\b\d+\)\s*/g, ' ')
    .replace(/[āá]/g, 'a')
    .replace(/[ēé]/g, 'e')
    .replace(/[īí]/g, 'i')
    .replace(/[ōó]/g, 'o')
    .replace(/[ūú]/g, 'u')
    .replace(/ä/g, 'a')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ß/g, 'ss')
    .replace(/ae/g, 'a')
    .replace(/oe/g, 'o')
    .replace(/ue/g, 'u')
    .replace(/[?!.…„“"‚‘']/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Removes leading "1) ", "2) ", "3) " numbering from German meaning strings. */
export function stripMeaningNumbers(raw: string): string {
  return raw
    .replace(/\b\d+\)\s*/g, '')
    .replace(/\s*;\s*/g, '; ')
    .replace(/\s*,\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Splits a string on `,`, `;`, or spaced ` / ` only when outside parentheses.
 * Inline slashes without surrounding spaces (e.g. "er/sie/es ist", "sei/seid gegrüßt")
 * are kept intact as a single meaning unit and expanded during matching.
 */
function splitOutsideParens(raw: string): string[] {
  const parts: string[] = [];
  let current = '';
  let depth = 0;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === '(') {
      depth++;
      current += ch;
    } else if (ch === ')') {
      depth = Math.max(0, depth - 1);
      current += ch;
    } else if (depth === 0 && (ch === ',' || ch === ';')) {
      if (current.trim()) parts.push(current.trim());
      current = '';
    } else if (
      depth === 0 &&
      ch === '/' &&
      i > 0 &&
      raw[i - 1] === ' ' &&
      i + 1 < raw.length &&
      raw[i + 1] === ' '
    ) {
      if (current.trim()) parts.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

/**
 * Extracts clean individual German meanings (without "1)", "2)", etc.)
 * from a vocabulary entry's `german` string.
 */
export function extractGermanMeaningParts(officialGerman: string): string[] {
  const withoutNumbers = stripMeaningNumbers(officialGerman);
  const rawChunks = splitOutsideParens(withoutNumbers);

  // Merge chunks that have no letters (e.g. "…" in "…, nicht?") with the next chunk
  const merged: string[] = [];
  for (let i = 0; i < rawChunks.length; i++) {
    const chunk = rawChunks[i];
    if (!/[a-zA-ZäöüÄÖÜß]/.test(chunk) && i + 1 < rawChunks.length) {
      rawChunks[i + 1] = `${chunk}, ${rawChunks[i + 1]}`;
      continue;
    }
    merged.push(chunk);
  }

  return merged.length > 0 ? merged : [withoutNumbers];
}

/** Expands inline slash tokens like "er/sie/es ist" or "sei/seid gegrüßt" into full phrases. */
function expandInlineSlashes(phrase: string): string[] {
  if (!phrase.includes('/')) return [phrase];

  const words = phrase.split(/\s+/);
  let results: string[] = [''];
  for (const w of words) {
    const alts = w.includes('/')
      ? w.split('/').map((s) => s.trim()).filter(Boolean)
      : [w];
    const next: string[] = [];
    for (const prefix of results) {
      for (const alt of alts) {
        next.push(prefix ? `${prefix} ${alt}` : alt);
      }
    }
    results = next.slice(0, 24);
  }
  return results;
}

function buildAcceptedVariantsForPart(part: string): Set<string> {
  const variants = new Set<string>();

  const noParen = part.replace(/\([^)]*\)/g, '');
  const keepParenLetters = part.replace(/\(([^)]+)\)/g, '$1');
  const hyphenCleaned = part.replace(/\(([^)]+)-\)/g, '$1').replace(/^-/, '');

  // Also allow optional "(e)" like "sagt(e)" -> both "sagt" and "sagte"
  const dropOptionalSingleLetters = part.replace(/\([a-zäöüß]{1,3}\)/gi, '');

  const rawCandidates = new Set<string>([
    noParen,
    keepParenLetters,
    hyphenCleaned,
    dropOptionalSingleLetters,
  ]);

  // Expand inline slashes (e.g. "er/sie/es ist" -> "er ist", "sie ist", "es ist")
  for (const cand of Array.from(rawCandidates)) {
    for (const expanded of expandInlineSlashes(cand)) {
      rawCandidates.add(expanded);
    }
  }

  // Handle "begehen (ein Verbrechen)" -> also accept "ein Verbrechen begehen"
  const verbObjMatch = part.match(/^([^(]+)\(([^)=]+)\)\s*$/);
  if (verbObjMatch) {
    const outer = verbObjMatch[1].trim();
    const inner = verbObjMatch[2].trim();
    if (outer && inner && !inner.includes('?') && !inner.includes('+')) {
      rawCandidates.add(`${inner} ${outer}`);
    }
  }

  for (const cand of rawCandidates) {
    const base = foldGermanText(cand);
    if (!base) continue;
    variants.add(base);
    variants.add(base.replace(/^-/, '').trim());

    for (const prefix of [
      'sich ',
      'jemanden ',
      'etwas ',
      'der ',
      'die ',
      'das ',
      'ein ',
      'eine ',
      'einen ',
      'er ',
      'sie ',
      'es ',
    ]) {
      if (base.startsWith(prefix)) {
        const stripped = base.slice(prefix.length).trim();
        if (stripped && stripped.length >= 2) variants.add(stripped);
      }
    }

    // Handle "(er-)mahnen" -> "ermahnen" AND "mahnen"
    if (base.includes('-')) {
      variants.add(base.replace(/-/g, '').trim());
    }
  }

  // Also check parenthetical synonyms like "so (= auf diese Weise; so; „ja“)"
  const eqMatch = part.match(/\((?:=|d\.h\.)\s*([^)]+)\)/i);
  if (eqMatch) {
    for (const sub of eqMatch[1].split(/[;,]/)) {
      const f = foldGermanText(sub);
      if (f) variants.add(f);
    }
  }

  return variants;
}

export interface GermanMeaningEvaluation {
  isCorrect: boolean;
  matchedMeanings: string[];
  missingMeanings: string[];
  allMeanings: string[];
}

function getCoreNormalizedMeaning(part: string): string {
  return foldGermanText(part.replace(/\([^)]*\)/g, ''));
}

function deduplicateMissingMeanings(
  parts: string[],
  matchedIndices: Set<number>
): string[] {
  const matchedCores = new Set<string>();
  for (const idx of matchedIndices) {
    const c = getCoreNormalizedMeaning(parts[idx]);
    if (c) matchedCores.add(c);
  }

  const seenMissingCores = new Set<string>();
  const missing: string[] = [];

  parts.forEach((p, idx) => {
    if (matchedIndices.has(idx)) return;
    const core = getCoreNormalizedMeaning(p);
    if (core && matchedCores.has(core)) return;
    if (core && seenMissingCores.has(core)) return;
    if (core) seenMissingCores.add(core);
    missing.push(p);
  });

  return missing;
}

/**
 * Evaluates user input for German meanings:
 * - Entering ANY single valid meaning is correct.
 * - Entering MULTIPLE valid meanings (separated by `,`, `;`, ` / `, or `und`/`oder`) is also correct.
 * - Returns which valid meanings were still missing so the UI can show them as helpful extras.
 */
export function evaluateGermanMeaningInput(
  userInput: string,
  officialGerman: string
): GermanMeaningEvaluation {
  const allMeanings = extractGermanMeaningParts(officialGerman);
  const cleanWholeUser = foldGermanText(userInput.replace(/\([^)]*\)/g, ' '));

  if (!cleanWholeUser) {
    return {
      isCorrect: false,
      matchedMeanings: [],
      missingMeanings: allMeanings,
      allMeanings,
    };
  }

  const partVariants = allMeanings.map((part) => ({
    part,
    variants: buildAcceptedVariantsForPart(part),
  }));

  // 1. Check exact full-string match (e.g. user typed the entire entry)
  const fullCleanOfficial = foldGermanText(
    stripMeaningNumbers(officialGerman).replace(/\([^)]*\)/g, ' ')
  );
  if (cleanWholeUser === fullCleanOfficial) {
    return {
      isCorrect: true,
      matchedMeanings: allMeanings,
      missingMeanings: [],
      allMeanings,
    };
  }

  // 2. Check if the whole input matches a single meaning directly
  const singleWholeMatchIdx = partVariants.findIndex((pv) =>
    pv.variants.has(cleanWholeUser)
  );
  if (singleWholeMatchIdx !== -1) {
    const matchedIndices = new Set<number>([singleWholeMatchIdx]);
    return {
      isCorrect: true,
      matchedMeanings: [allMeanings[singleWholeMatchIdx]],
      missingMeanings: deduplicateMissingMeanings(allMeanings, matchedIndices),
      allMeanings,
    };
  }

  // 3. Split user input into multiple meanings (`,` `;` ` / ` — and fallback ` und ` / ` oder `)
  let userTokens = splitOutsideParens(userInput)
    .map((t) => foldGermanText(t.replace(/\([^)]*\)/g, '')))
    .filter(Boolean);

  if (userTokens.length === 1 && /\s+(?:und|oder)\s+/i.test(userInput)) {
    const conjTokens = userInput
      .split(/\s+(?:und|oder)\s+/i)
      .map((t) => foldGermanText(t.replace(/\([^)]*\)/g, '')))
      .filter(Boolean);
    if (
      conjTokens.length > 1 &&
      conjTokens.every((ct) => partVariants.some((pv) => pv.variants.has(ct)))
    ) {
      userTokens = conjTokens;
    }
  }

  if (userTokens.length === 0) {
    return {
      isCorrect: false,
      matchedMeanings: [],
      missingMeanings: allMeanings,
      allMeanings,
    };
  }

  const matchedIndices = new Set<number>();
  for (const tok of userTokens) {
    const matchIdx = partVariants.findIndex((pv) => pv.variants.has(tok));
    if (matchIdx === -1) {
      return {
        isCorrect: false,
        matchedMeanings: [],
        missingMeanings: allMeanings,
        allMeanings,
      };
    }
    matchedIndices.add(matchIdx);
  }

  const matchedMeanings = allMeanings.filter((_, idx) => matchedIndices.has(idx));
  const missingMeanings = deduplicateMissingMeanings(allMeanings, matchedIndices);

  return {
    isCorrect: true,
    matchedMeanings,
    missingMeanings,
    allMeanings,
  };
}
