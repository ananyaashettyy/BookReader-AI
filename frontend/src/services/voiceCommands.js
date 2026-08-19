export function normalizeCommand(text) {
  return text.toLowerCase().trim().replace(/[.,!?]/g, "");
}

export function removeWakeWord(text) {
  const normalized = normalizeCommand(text);

  const wakePattern = /^(hey|okay|ok|please)?\s*(bookreader|book reader)[\s,:-]*/;
  const stripped = normalized.replace(wakePattern, "").trim();
  if (stripped !== normalized.trim()) {
    return stripped;
  }

  const greetingPattern = /^(hey|okay|ok)[\s,:-]+/;
  const greetingStripped = normalized.replace(greetingPattern, "").trim();
  if (greetingStripped !== normalized.trim()) {
    return greetingStripped;
  }

  return normalized;
}

const COMMAND_PHRASES = {
  en: {
    resume: ["continue reading", "resume reading", "keep reading", "resume where i was", "continue where i stopped"],
    pause: ["pause", "stop reading"],
    summary: ["summary", "summarize this", "summarize this part", "summarize this chapter"],
    bookmark: ["bookmark this", "save this page", "mark this", "bookmark"],
    next: ["next paragraph", "next part", "next chapter"],
    previous: ["previous paragraph", "previous chapter", "go back"],
    ask: ["who is", "what is", "why did", "how did", "tell me about", "describe"],
  },
  hi: {
    resume: ["padhna jari rakho", "dobara shuru karo", "aage badho", "jari rakho"],
    pause: ["rok do", "padhna rok do"],
    summary: ["saaransh", "saaransh do", "is ka saaransh batao"],
    bookmark: ["yahan bookmark karo", "save karo", "note karo"],
    next: ["agla", "agla chapter", "agla hissa"],
    previous: ["peeche", "pichla", "pichla chapter"],
    ask: ["kaun hai", "kya hai", "kyun", "kaise", "batao"],
  },
  kn: {
    resume: ["ಓದುವುದನ್ನು ಮುಂದುವರಿಸಿ", "ಮತ್ತೆ ಆರಂಭಿಸಿ", "ಮುಂದೆ ಹೋಗಿ", "ಮುಂದುವರಿಸಿ"],
    pause: ["ನಿಲ್ಲಿಸಿ", "ಓದುವುದನ್ನು ನಿಲ್ಲಿಸಿ"],
    summary: ["ಸಾರಾಂಶ", "ಇದರ ಸಾರಾಂಶ ಹೇಳಿ"],
    bookmark: ["ಇದನ್ನು ಬುಕ್‌ಮಾರ್ಕ್ ಮಾಡಿ", "ಇಲ್ಲಿ ಉಳಿಸಿ", "ನೋಟ್ ಮಾಡಿ"],
    next: ["ಮುಂದಿನದು", "ಮುಂದಿನ ಭಾಗ", "ಮುಂದಿನ ಅಧ್ಯಾಯ"],
    previous: ["ಹಿಂದೆ", "ಹಿಂದಿನದು", "ಹಿಂದಿನ ಅಧ್ಯಾಯ"],
    ask: ["ಯಾರು", "ಏನು", "ಯಾಕೆ", "ಹೇಗೆ", "ಹೇಳಿ"],
  },
};

const LANGUAGE_SWITCHES = [
  { match: /switch to hindi|hindi mein|हिंदी/i, language: "hi" },
  { match: /switch to kannada|kannada mein|ಕನ್ನಡ/i, language: "kn" },
  { match: /switch to tamil|tamil mein|தமிழ்/i, language: "ta" },
  { match: /switch to telugu|telugu mein|తెలుగు/i, language: "te" },
  { match: /switch to malayalam|malayalam mein|മലയാളം/i, language: "ml" },
  { match: /switch to spanish|español|spanish/i, language: "es" },
  { match: /switch to french|français|french/i, language: "fr" },
  { match: /switch to japanese|japanese|日本語/i, language: "ja" },
  { match: /switch to english|english/i, language: "en" },
];

function extractNumber(text) {
  const match = text.match(/\d+/);
  if (match) {
    return Number(match[0]);
  }

  const words = {
    one: 1,
    two: 2,
    three: 3,
    four: 4,
    five: 5,
    six: 6,
    seven: 7,
    eight: 8,
    nine: 9,
    ten: 10,
  };

  for (const word in words) {
    if (text.includes(word)) {
      return words[word];
    }
  }

  return null;
}

export function detectCommand(text, selectedLanguage = "en") {
  const command = removeWakeWord(text);

  if (!command) {
    return { intent: "NONE" };
  }

  const phrases = COMMAND_PHRASES[selectedLanguage] || COMMAND_PHRASES.en;

  if (phrases.resume.some((phrase) => command.includes(phrase)) || command === "resume") {
    return { intent: "RESUME_FROM_SAVED_POSITION" };
  }

  if (
    command.includes("skip the introduction") ||
    command.includes("skip introduction") ||
    command.includes("skip the preface") ||
    command.includes("skip preface") ||
    command.includes("skip the beginning") ||
    command.includes("start the actual story") ||
    command.includes("start the story") ||
    command.includes("don't read the introduction") ||
    command.includes("don't read the preface")
  ) {
    return { intent: "SKIP_INTRODUCTION" };
  }

  if (command.includes("part")) {
    const number = extractNumber(command);
    if (number) {
      return { intent: "NAVIGATE_PART", number };
    }
  }

  if (command.includes("chapter")) {
    const number = extractNumber(command);
    if (number) {
      return { intent: "NAVIGATE_CHAPTER", number };
    }
  }

  if (
    command.includes("next part") ||
    command.includes("move to the next part") ||
    command.includes("continue to the next part") ||
    command.includes("take me to the next part") ||
    command.includes("go to the next part") ||
    phrases.next.some((phrase) => command.includes(phrase))
  ) {
    return { intent: "NEXT_PART" };
  }

  if (command.includes("next page") || command.includes("turn the page") || command.includes("page forward")) {
    return { intent: "NEXT_PAGE" };
  }

  if (
    command.includes("next chapter") ||
    command.includes("continue to the next chapter") ||
    command.includes("take me to the next chapter") ||
    command.includes("go to the next chapter")
  ) {
    return { intent: "NEXT_CHAPTER" };
  }

  if (command.includes("previous chapter") || command.includes("go back a chapter")) {
    if (command.includes("what happened") || command.includes("last chapter") || command.includes("before that")) {
      return { intent: "PREVIOUS_CHAPTER_SUMMARY" };
    }

    return { intent: "PREVIOUS_CHAPTER" };
  }

  if (command.includes("previous page") || command.includes("page back")) {
    return { intent: "PREVIOUS_PAGE" };
  }

  if (command.includes("pause") || command.includes("stop reading") || phrases.pause.some((phrase) => command.includes(phrase))) {
    return { intent: "PAUSE" };
  }

  if (
    command.includes("give me a summary") ||
    command.includes("summarize this") ||
    command.includes("summarize this part") ||
    command === "summary" ||
    phrases.summary.some((phrase) => command.includes(phrase))
  ) {
    return { intent: "SUMMARIZE_PART" };
  }

  if (command.includes("summarize this chapter") || command.includes("summarize the chapter")) {
    return { intent: "SUMMARIZE_CHAPTER" };
  }

  if (command.includes("continue") || command.includes("resume") || command.includes("keep reading")) {
    return { intent: "RESUME" };
  }

  if (command === "next" || command.includes("next paragraph")) {
    return { intent: "NEXT" };
  }

  if (command === "back" || command.includes("previous paragraph") || command.includes("go back")) {
    return { intent: "PREVIOUS" };
  }

  if (command.includes("repeat") || command.includes("say that again")) {
    return { intent: "REPEAT" };
  }

  if (command.includes("continue reading") || command.includes("continue from here")) {
    return { intent: "CONTINUE_READING" };
  }

  if (command.includes("start from here") || command.includes("start reading from here")) {
    return { intent: "START_FROM_HERE" };
  }

  if (command.includes("read this page")) {
    return { intent: "READ_PAGE" };
  }

  if (command.includes("skip this paragraph")) {
    return { intent: "SKIP_PARAGRAPH" };
  }

  if (command.includes("repeat that") || command.includes("repeat this sentence")) {
    return { intent: "REPEAT_SENTENCE" };
  }

  const goToPageMatch = command.match(/go to page (\d+)/);
  if (goToPageMatch) {
    return { intent: "GO_TO_PAGE", page: Number(goToPageMatch[1]) };
  }

  if (
    command.includes("explain this in simple english") ||
    command.includes("explain this simply") ||
    command.includes("explain simply")
  ) {
    return { intent: "EXPLAIN_CURRENT", style: "simple" };
  }

  if (
    command.includes("what happened") &&
    !command.includes("previous chapter") &&
    !command.includes("last chapter") &&
    !command.includes("before that")
  ) {
    return { intent: "SUMMARIZE_CURRENT" };
  }

  const questionPatterns = [
    "who is",
    "who are",
    "why did",
    "why does",
    "why is",
    "how did",
    "how does",
    "where did",
    "what is",
    "what are",
    "explain",
    "tell me about",
    "describe",
  ];

  if (questionPatterns.some((pattern) => command.includes(pattern)) || phrases.ask.some((phrase) => command.includes(phrase))) {
    return { intent: "ASK_BOOK", question: command };
  }

  if (
    command.includes("american accent") ||
    command.includes("us accent") ||
    command.includes("u.s. accent") ||
    command.includes("english accent")
  ) {
    return { intent: "CHANGE_VOICE", voice_preference: "american" };
  }

  if (command.includes("british accent") || command.includes("uk accent")) {
    return { intent: "CHANGE_VOICE", voice_preference: "british" };
  }

  if (command.includes("go back a few paragraphs") || command.includes("go back several paragraphs")) {
    return { intent: "PREVIOUS_PARAGRAPHS", count: 3 };
  }

  const backMatch = command.match(/go back (\d+) paragraphs?/);
  if (backMatch) {
    return { intent: "PREVIOUS_PARAGRAPHS", count: Number(backMatch[1]) };
  }

  const forwardMatch = command.match(/(go|move|take me) forward (\d+) paragraphs?/);
  if (forwardMatch) {
    return { intent: "NEXT_PARAGRAPHS", count: Number(forwardMatch[2]) };
  }

  if (
    command.includes("bookmark this") ||
    command.includes("save this page") ||
    command.includes("mark this") ||
    command === "bookmark" ||
    phrases.bookmark.some((phrase) => command.includes(phrase))
  ) {
    return { intent: "ADD_BOOKMARK" };
  }

  const noteMatch = command.match(/(?:add a note here|add a note|note that|note)\s*[:\-]?\s*(.+)/);
  if (noteMatch) {
    return { intent: "ADD_BOOKMARK", note: noteMatch[1].trim() };
  }

  if (command.includes("slow down") || command.includes("read slower")) {
    return { intent: "SLOW_DOWN" };
  }

  if (command.includes("speed up") || command.includes("read faster")) {
    return { intent: "SPEED_UP" };
  }

  for (const switchCommand of LANGUAGE_SWITCHES) {
    if (switchCommand.match.test(command)) {
      return { intent: "CHANGE_LANGUAGE", language: switchCommand.language };
    }
  }

  return { intent: "UNKNOWN", text: command };
}
