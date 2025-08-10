// src/utils/translationService.js
import translations from './translations.json';

const translateText = (text, targetLang = 'en') => {
  if (!text || targetLang === 'en') return text;

  const entry = translations[text];
  if (entry && entry[targetLang]) {
    return entry[targetLang];
  }

  return text;
};

export default translateText;
