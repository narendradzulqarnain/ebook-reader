const API_URL = 'https://api.dictionaryapi.dev/api/v2/entries';

/**
 * Look up a word definition using the Free Dictionary API.
 * Supports: en, es, fr, de, it, pt, ru, hi, ar, tr, etc.
 */
export async function defineWord(word, lang = 'en') {
  if (!word || !word.trim()) {
    throw new Error('No word provided');
  }

  // Get just the first word if multiple words selected
  const cleanWord = word.trim().split(/\s+/)[0].replace(/[^a-zA-ZÀ-ÿ'-]/g, '');

  if (!cleanWord) {
    throw new Error('No valid word found');
  }

  try {
    const response = await fetch(`${API_URL}/${lang}/${encodeURIComponent(cleanWord)}`);

    if (response.status === 404) {
      throw new Error(`No definition found for "${cleanWord}"`);
    }

    if (!response.ok) {
      throw new Error(`Dictionary API returned ${response.status}`);
    }

    const data = await response.json();

    if (!Array.isArray(data) || data.length === 0) {
      throw new Error(`No definition found for "${cleanWord}"`);
    }

    const entry = data[0];

    return {
      word: entry.word,
      phonetic: entry.phonetic || extractPhonetic(entry.phonetics),
      audioUrl: extractAudioUrl(entry.phonetics),
      meanings: (entry.meanings || []).map((m) => ({
        partOfSpeech: m.partOfSpeech,
        definitions: (m.definitions || []).slice(0, 3).map((d) => ({
          definition: d.definition,
          example: d.example || null,
        })),
        synonyms: (m.synonyms || []).slice(0, 5),
        antonyms: (m.antonyms || []).slice(0, 5),
      })),
      sourceUrl: entry.sourceUrls?.[0] || null,
    };
  } catch (error) {
    if (error.message.includes('No definition')) throw error;
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Network error. Please check your internet connection.');
    }
    throw new Error(`Dictionary lookup failed: ${error.message}`);
  }
}

function extractPhonetic(phonetics) {
  if (!Array.isArray(phonetics)) return '';
  const withText = phonetics.find((p) => p.text);
  return withText?.text || '';
}

function extractAudioUrl(phonetics) {
  if (!Array.isArray(phonetics)) return null;
  const withAudio = phonetics.find((p) => p.audio && p.audio.length > 0);
  return withAudio?.audio || null;
}

/**
 * Languages supported by Free Dictionary API.
 */
export const DICTIONARY_LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'it', name: 'Italian' },
  { code: 'pt-BR', name: 'Portuguese (BR)' },
  { code: 'ru', name: 'Russian' },
  { code: 'hi', name: 'Hindi' },
  { code: 'ar', name: 'Arabic' },
  { code: 'tr', name: 'Turkish' },
];
