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

/**
 * Looks up a word using the Free Dictionary API and returns its
 * definitions. Throws WordNotFoundError if the word isn't found,
 * or a generic Error for network/unexpected failures.
 */
export async function lookupWord(word: string): Promise<DictionaryLookupResult> {
  const trimmed = word.trim().toLowerCase();
  if (!trimmed) {
    throw new Error('Please enter a word to look up.');
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}/${encodeURIComponent(trimmed)}`);
  } catch (err) {
    console.error('vocabography: dictionary fetch failed', err);
    throw new Error('Could not reach the dictionary. Check your connection and try again.');
  }

  if (response.status === 404) {
    console.warn(`vocabography: "${trimmed}" returned 404 from the dictionary API`);
    throw new WordNotFoundError(trimmed);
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
