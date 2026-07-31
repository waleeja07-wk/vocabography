import type { WordDefinition } from '../types/word';

const API_BASE = 'https://api.dictionaryapi.dev/api/v2/entries/en';

export interface DictionaryLookupResult {
  /** The primary (first) definition, used as the headline definition. */
  primaryDefinition: string;
  /** The primary part of speech, if available. */
  primaryPartOfSpeech: string | null;
  /** Every definition found across all meanings, for reference. */
  allDefinitions: WordDefinition[];
  /** A phonetic spelling, if the API provided one. */
  phonetic: string | null;
}

export class WordNotFoundError extends Error {
  constructor(word: string) {
    super(`No dictionary entry found for "${word}"`);
    this.name = 'WordNotFoundError';
  }
}

export class DictionaryUnavailableError extends Error {
  constructor(status: number) {
    super(`The dictionary service is temporarily unavailable (status ${status}). Please try again in a moment.`);
    this.name = 'DictionaryUnavailableError';
  }
}

// Shape of the relevant parts of the Free Dictionary API response.
interface ApiMeaning {
  partOfSpeech: string;
  definitions: { definition: string }[];
}
interface ApiEntry {
  phonetic?: string;
  phonetics?: { text?: string }[];
  meanings: ApiMeaning[];
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(url: string, attempts = 2): Promise<Response> {
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      const response = await fetch(url);
      // 5xx means the dictionary server itself is having trouble — worth a
      // quick retry before giving up, since these are often transient.
      if (response.status >= 500 && i < attempts - 1) {
        await sleep(600);
        continue;
      }
      return response;
    } catch (err) {
      lastError = err;
      if (i < attempts - 1) {
        await sleep(600);
        continue;
      }
    }
  }
  throw lastError;
}

/**
 * Looks up a word using the Free Dictionary API and returns its
 * definitions. Throws WordNotFoundError if the word isn't found,
 * DictionaryUnavailableError if the API itself is erroring (e.g. a 502),
 * or a generic Error for network failures.
 */
export async function lookupWord(word: string): Promise<DictionaryLookupResult> {
  const trimmed = word.trim().toLowerCase();
  if (!trimmed) {
    throw new Error('Please enter a word to look up.');
  }

  let response: Response;
  try {
    response = await fetchWithRetry(`${API_BASE}/${encodeURIComponent(trimmed)}`);
  } catch (err) {
    console.error('vocabography: dictionary fetch failed', err);
    throw new Error('Could not reach the dictionary. Check your connection and try again.');
  }

  if (response.status === 404) {
    console.warn(`vocabography: "${trimmed}" returned 404 from the dictionary API`);
    throw new WordNotFoundError(trimmed);
  }
  if (response.status >= 500) {
    console.error(`vocabography: dictionary API returned ${response.status} (server-side issue)`);
    throw new DictionaryUnavailableError(response.status);
  }
  if (!response.ok) {
    console.error(`vocabography: dictionary lookup failed with status ${response.status}`);
    throw new Error(`Dictionary lookup failed (status ${response.status}).`);
  }

  const entries = (await response.json()) as ApiEntry[];
  if (!Array.isArray(entries) || entries.length === 0) {
    throw new WordNotFoundError(trimmed);
  }

  const allDefinitions: WordDefinition[] = [];
  let phonetic: string | null = null;

  for (const entry of entries) {
    if (!phonetic) {
      phonetic = entry.phonetic ?? entry.phonetics?.find((p) => p.text)?.text ?? null;
    }
    for (const meaning of entry.meanings ?? []) {
      for (const def of meaning.definitions ?? []) {
        allDefinitions.push({
          partOfSpeech: meaning.partOfSpeech,
          definition: def.definition,
        });
      }
    }
  }

  if (allDefinitions.length === 0) {
    throw new WordNotFoundError(trimmed);
  }

  return {
    primaryDefinition: allDefinitions[0].definition,
    primaryPartOfSpeech: allDefinitions[0].partOfSpeech ?? null,
    allDefinitions,
    phonetic,
  };
}
