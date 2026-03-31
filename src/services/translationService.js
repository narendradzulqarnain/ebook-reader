const API_URL = 'https://api.mymemory.translated.net/get';

/**
 * Translate text using MyMemory API (free, no key required).
 * With email param: 50,000 chars/day. Without: 5,000 chars/day.
 */
export async function translateText(text, sourceLang = 'en', targetLang = 'id') {
  if (!text || !text.trim()) {
    throw new Error('No text provided for translation');
  }

  // MyMemory has a 500-byte limit per segment
  const trimmed = text.trim().substring(0, 490);

  const params = new URLSearchParams({
    q: trimmed,
    langpair: `${sourceLang}|${targetLang}`,
    de: 'linguareader@users.app', // raises free limit to 50K chars/day
  });

  try {
    const response = await fetch(`${API_URL}?${params}`);
    
    if (!response.ok) {
      throw new Error(`Translation API returned ${response.status}`);
    }

    const data = await response.json();

    if (data.responseStatus === 200 && data.responseData) {
      return {
        translatedText: data.responseData.translatedText,
        source: trimmed,
        sourceLang,
        targetLang,
        match: data.responseData.match,
      };
    }

    // Check for quota exceeded
    if (data.responseStatus === 429 || data.responseStatus === 403) {
      throw new Error('Translation quota exceeded. Try again tomorrow.');
    }

    throw new Error(data.responseDetails || 'Translation failed');
  } catch (error) {
    if (error.message.includes('quota')) throw error;
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Network error. Please check your internet connection.');
    }
    throw new Error(`Translation failed: ${error.message}`);
  }
}

/**
 * Supported languages for MyMemory.
 */
export const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'id', name: 'Indonesian' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'it', name: 'Italian' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'ru', name: 'Russian' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'zh', name: 'Chinese' },
  { code: 'ar', name: 'Arabic' },
  { code: 'hi', name: 'Hindi' },
  { code: 'th', name: 'Thai' },
  { code: 'vi', name: 'Vietnamese' },
  { code: 'nl', name: 'Dutch' },
  { code: 'sv', name: 'Swedish' },
  { code: 'pl', name: 'Polish' },
  { code: 'tr', name: 'Turkish' },
  { code: 'ms', name: 'Malay' },
];
