export const LANGUAGES = [
  { code: "en", name: "English", speechLang: "en-US" },
  { code: "kn", name: "Kannada", speechLang: "kn-IN" },
  { code: "hi", name: "Hindi", speechLang: "hi-IN" },
  { code: "te", name: "Telugu", speechLang: "te-IN" },
  { code: "ta", name: "Tamil", speechLang: "ta-IN" },
  { code: "ml", name: "Malayalam", speechLang: "ml-IN" },
  { code: "es", name: "Spanish", speechLang: "es-ES" },
  { code: "fr", name: "French", speechLang: "fr-FR" },
  { code: "ja", name: "Japanese", speechLang: "ja-JP" },
];

export const LANGUAGE_LABELS = LANGUAGES.reduce((labels, language) => {
  labels[language.code] = language.name;
  return labels;
}, {});

export const LANGUAGE_BY_CODE = LANGUAGES.reduce((mapping, language) => {
  mapping[language.code] = language;
  return mapping;
}, {});

