import { useEffect, useRef, useState } from "react";
import BookLibrary from "./components/BookLibrary";
import { interpretCommand } from "./services/commandAPI";
import {
  findChapter,
  findNextChapter,
  findNextPart,
  findPart,
  findPreviousChapter,
  skipIntroduction,
} from "./services/bookNavigation";
import { isLastParagraphOfChapter, isLastParagraphOfPart } from "./services/bookStructure";
import { createSpeechRecognizer } from "./services/speechRecognition";
import { askBookAI, indexBook } from "./services/bookAI";
import { addBookmark, loadBookmarks } from "./services/bookmarksAPI";
import { getSummary } from "./services/summaryAPI";
import { detectCommand } from "./services/voiceCommands";
import { translateText } from "./services/translationAPI";
import { detectLanguage } from "./services/languageDetection";
import { LANGUAGES } from "./config/languages";
import ReadingStats from "./components/ReadingStats";
import SynchronizedReader from "./components/SynchronizedReader";
import "./App.css";

const DECISION_PHRASES = [
  "yes",
  "continue",
  "keep going",
  "go ahead",
  "next",
  "move on",
  "proceed",
  "resume",
];

const SUMMARY_PHRASES = [
  "summarize",
  "summary",
  "what happened",
  "tell me what happened",
  "recap",
];

function App() {
  const [file, setFile] = useState(null);
  const [book, setBook] = useState(null);
  const [currentBookId, setCurrentBookId] = useState("");
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [status, setStatus] = useState("idle");
  const [speed, setSpeed] = useState(0.9);
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [listening, setListening] = useState(false);
  const [lastCommand, setLastCommand] = useState("");
  const [voiceMessage, setVoiceMessage] = useState("Voice control ready");
  const [library, setLibrary] = useState([]);
  const [libraryLoading, setLibraryLoading] = useState(false);
  const [partComplete, setPartComplete] = useState(false);
  const [chapterComplete, setChapterComplete] = useState(false);
  const [waitingForPartDecision, setWaitingForPartDecision] = useState(false);
  const [waitingForChapterDecision, setWaitingForChapterDecision] = useState(false);
  const [summary, setSummary] = useState("");
  const [summaryType, setSummaryType] = useState("part");
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [aiAnswer, setAiAnswer] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [conversation, setConversation] = useState([]);
  const [spoilerProtection, setSpoilerProtection] = useState(true);
  const [semanticSources, setSemanticSources] = useState([]);
  const [indexing, setIndexing] = useState(false);
  const [simpleLanguage, setSimpleLanguage] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState("en");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageInput, setPageInput] = useState("1");
  const [pageAnimation, setPageAnimation] = useState("");
  const [readerOpen, setReaderOpen] = useState(false);
  const [bookViewMode, setBookViewMode] = useState("single");
  const [readingMode, setReadingMode] = useState("split");
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  const [selectedText, setSelectedText] = useState("");
  const [conversationMode, setConversationMode] = useState(false);
  const [bookmarks, setBookmarks] = useState([]);
  const [bookmarkNote, setBookmarkNote] = useState("");

  const shouldContinue = useRef(false);
  const recognitionRef = useRef(null);
  const handleVoiceCommandRef = useRef(null);
  const currentIndexRef = useRef(0);
  const queueRef = useRef([]);
  const speedRef = useRef(speed);
  const voicesRef = useRef([]);
  const selectedVoiceRef = useRef("");

  const currentParagraph = queue[currentIndex];
  const isReading = status === "reading";
  const progress = queue.length > 0 ? ((currentIndex + 1) / queue.length) * 100 : 0;
  const progressRounded = Math.round(progress);
  const pagesRead = currentParagraph?.page || 0;
  const estimatedReadingTime = `${Math.max(1, Math.round(queue.length / 30))}h ${Math.max(
    0,
    Math.round(((queue.length / 30) % 1) * 60)
  )}m`;
  const partsFinished = Math.max(0, new Set(queue.slice(0, currentIndex + 1).map((item) => item.part)).size - 1);
  const wordsRead = queue.slice(0, currentIndex + 1).reduce((total, item) => total + (item.text || "").split(/\s+/).filter(Boolean).length, 0);

  useEffect(() => {
    currentIndexRef.current = currentIndex;
    queueRef.current = queue;
    speedRef.current = speed;
    voicesRef.current = voices;
    selectedVoiceRef.current = selectedVoice;
  }, [currentIndex, queue, speed, voices, selectedVoice]);

  useEffect(() => {
    syncCurrentPage(currentIndex);
  }, [currentIndex, queue]);

  useEffect(() => {
    handleVoiceCommandRef.current = handleVoiceCommand;
  });

  useEffect(() => {
    if (voices.length) {
      pickVoiceForLanguage(selectedLanguage);
    }
  }, [selectedLanguage, voices]);

  const normalizeTranscript = (text = "") =>
    text
      .toLowerCase()
      .replace(/[.,!?]/g, "")
      .replace(/\s+/g, " ")
      .trim();

  const splitSentences = (text = "") =>
    `${text}`
      .match(/[^.!?]+[.!?]+|[^.!?]+$/g)
      ?.map((sentence) => sentence.trim())
      .filter(Boolean) || [];

  const getParagraphSentences = (paragraphIndex = currentIndexRef.current) =>
    splitSentences(queueRef.current[paragraphIndex]?.text || "");

  const getCurrentPageParagraphIndex = (pageNumber = currentPage) => {
    const targetPage = Number(pageNumber) || 1;
    const index = queueRef.current.findIndex((item) => Number(item.page) >= targetPage);
    return index >= 0 ? index : Math.max(0, queueRef.current.length - 1);
  };

  const getParagraphIndexForPage = (pageNumber) => {
    const targetPage = Number(pageNumber) || 1;
    const index = queueRef.current.findIndex((item) => Number(item.page) >= targetPage);

    if (index >= 0) {
      return index;
    }

    return Math.max(0, queueRef.current.length - 1);
  };

  const getLanguageMeta = (languageCode) =>
    LANGUAGES.find((language) => language.code === languageCode) || LANGUAGES[0];

  const pickVoiceForLanguage = (languageCode) => {
    const languageMeta = getLanguageMeta(languageCode);
    const speechLanguage = languageMeta.speechLang;
    const availableVoice =
      voicesRef.current.find((voice) => voice.lang === speechLanguage) ||
      voicesRef.current.find((voice) => voice.lang.startsWith(speechLanguage.slice(0, 2))) ||
      voicesRef.current.find((voice) => voice.lang.startsWith(languageCode)) ||
      voicesRef.current.find((voice) => voice.lang.startsWith("en"));

    if (availableVoice) {
      setSelectedVoice(availableVoice.name);
    }
  };

  const translateForLanguage = async (text, languageCode, chunkId = "") => {
    if (!text || !languageCode || languageCode === "en") {
      return text;
    }

    try {
      const response = await translateText({
        text,
        targetLanguage: languageCode,
        bookId: currentBookId,
        chunkId,
      });

      return response.translated_text || text;
    } catch (translateError) {
      console.error("Translation failed:", translateError);
      return text;
    }
  };

  const syncCurrentPage = (nextIndex = currentIndexRef.current) => {
    const activeParagraph = queueRef.current[nextIndex];
    if (!activeParagraph) {
      return;
    }

    const pageNumber = Number(activeParagraph.page || 1);
    setCurrentPage(pageNumber);
    setPageInput(String(pageNumber));
  };

  const clearCompletionState = () => {
    setPartComplete(false);
    setChapterComplete(false);
    setWaitingForPartDecision(false);
    setWaitingForChapterDecision(false);
    setSummary("");
    setSummaryType("part");
  };

  const getCurrentContext = () => ({
    part: currentParagraph?.part,
    chapter: currentParagraph?.chapter,
    page: currentParagraph?.page,
    currentIndex,
  });

  const getRecentConversation = () => conversation.slice(-10);

  const updateFromResponse = (data) => {
    if (data.current?.paragraph_id !== undefined) {
      setCurrentIndex(data.current.paragraph_id);
    }

    if (data.status) {
      setStatus(data.status);
    }
  };

  const loadLibrary = async () => {
    setLibraryLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/api/books/library");
      const data = await response.json();
      setLibrary(data.books || []);
    } catch (libraryError) {
      console.error("Failed to load library:", libraryError);
    } finally {
      setLibraryLoading(false);
    }
  };

  const deleteLibraryBook = async (bookToDelete) => {
    if (!window.confirm(`Delete “${bookToDelete.title}” from your library? This cannot be undone.`)) {
      return;
    }

    try {
      const response = await fetch(`http://127.0.0.1:8000/api/books/${bookToDelete.id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || "Could not delete the book.");
      }
      setLibrary((books) => books.filter((libraryBook) => libraryBook.id !== bookToDelete.id));
      if (currentBookId === bookToDelete.id) {
        setBook(null);
        setQueue([]);
        setCurrentBookId("");
        setStatus("idle");
      }
    } catch (deleteError) {
      setError(deleteError.message);
    }
  };

  const loadProgress = async (bookId) => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/progress/${bookId}`);
      const progressData = await response.json();

      if (progressData && progressData.current_index !== undefined) {
        setCurrentIndex(progressData.current_index);
        setSpeed(Number(progressData.reading_speed || 1));
        setCurrentSentenceIndex(Number(progressData.current_sentence_index || 0));

        if (progressData.voice_name) {
          setSelectedVoice(progressData.voice_name);
        }

        if (progressData.reading_language) {
          setSelectedLanguage(progressData.reading_language);
        }
      }

      return progressData;
    } catch (progressError) {
      console.error("Failed to load progress:", progressError);
      return null;
    }
  };

  const saveProgress = async () => {
    if (!currentBookId || !currentParagraph) {
      return;
    }

    try {
      await fetch("http://127.0.0.1:8000/api/progress/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          book_id: currentBookId,
          current_index: currentIndex,
          current_page: currentParagraph.page,
          current_part: currentParagraph.part,
          current_chapter: currentParagraph.chapter,
          current_sentence_index: currentSentenceIndex,
          progress_percentage: progress,
          reading_speed: speed,
          voice_name: selectedVoice,
          reading_language: selectedLanguage,
        }),
      });

      setLibrary((books) =>
        books.map((item) =>
          item.id === currentBookId
            ? {
                ...item,
                current_index: currentIndex,
                current_page: currentParagraph.page,
                current_part: currentParagraph.part,
                current_chapter: currentParagraph.chapter,
                progress_percentage: progress,
                reading_speed: speed,
                voice_name: selectedVoice,
              }
            : item
        )
      );

      setBook((current) =>
        current
          ? {
              ...current,
              progress: {
                current_index: currentIndex,
                current_page: currentParagraph.page,
                current_part: currentParagraph.part,
                current_chapter: currentParagraph.chapter,
                current_sentence_index: currentSentenceIndex,
                progress_percentage: progress,
                reading_speed: speed,
                voice_name: selectedVoice,
                reading_language: selectedLanguage,
              },
            }
          : current
      );
    } catch (saveError) {
      console.error("Failed to save progress:", saveError);
    }
  };

  const stopSpeech = () => {
    shouldContinue.current = false;
    window.speechSynthesis.cancel();
  };

  const speakText = async (text, chunkId = "", shouldTranslate = true) => {
    if (!text) {
      return;
    }

    const spokenText = shouldTranslate
      ? await translateForLanguage(text, selectedLanguage, chunkId)
      : text;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.rate = speedRef.current;
    utterance.pitch = 1;
    utterance.volume = 1;
    utterance.lang = getLanguageMeta(selectedLanguage).speechLang;

    const voice = voicesRef.current.find((item) => item.name === selectedVoiceRef.current);
    if (voice) {
      utterance.voice = voice;
    }

    utterance.onstart = () => {
      setStatus("reading");
    };

    utterance.onend = () => {
      setStatus("paused");
    };

    utterance.onerror = () => {
      setStatus("paused");
    };

    window.speechSynthesis.speak(utterance);
  };

  const handlePartComplete = () => {
    stopSpeech();
    setStatus("paused");
    setPartComplete(true);
    setWaitingForPartDecision(true);
    setWaitingForChapterDecision(false);
    setSummary("");
    setSummaryType("part");
    setVoiceMessage("Part complete. Say 'continue' to move to the next part or 'summarize this part'.");
  };

  const handleChapterComplete = () => {
    stopSpeech();
    setStatus("paused");
    setChapterComplete(true);
    setWaitingForChapterDecision(true);
    setWaitingForPartDecision(false);
    setSummary("");
    setSummaryType("chapter");
    setVoiceMessage(
      "Chapter complete. Say 'continue' to move to the next chapter or 'summarize this chapter'."
    );
  };

  const handleSummary = async (type = "part") => {
    if (!queueRef.current.length) {
      return;
    }

    stopSpeech();
    setSummaryLoading(true);
    setSummaryType(type);
    setStatus("paused");

    try {
      const response = await getSummary(queueRef.current, currentIndexRef.current, type, selectedLanguage);
      const generatedSummary = response.summary || "There is not enough content to summarize.";
      setSummary(generatedSummary);
      setVoiceMessage(`${type === "chapter" ? "Chapter" : "Part"} summary ready.`);
      speakText(`Here is the ${type} summary. ${generatedSummary}`, "", false);
    } catch (summaryError) {
      console.error("Failed to generate summary:", summaryError);
      setSummary("Summary generation failed.");
      setVoiceMessage("I couldn't generate a summary right now.");
    } finally {
      setSummaryLoading(false);
    }
  };

  const handleSummaryAtIndex = async (type = "part", index = currentIndexRef.current) => {
    if (!queueRef.current.length) {
      return;
    }

    stopSpeech();
    setSummaryLoading(true);
    setSummaryType(type);
    setStatus("paused");

    try {
      const response = await getSummary(queueRef.current, index, type, selectedLanguage);
      const generatedSummary = response.summary || "There is not enough content to summarize.";
      setSummary(generatedSummary);
      setVoiceMessage(`${type === "chapter" ? "Chapter" : "Part"} summary ready.`);
      speakText(`Here is the ${type} summary. ${generatedSummary}`, "", false);
    } catch (summaryError) {
      console.error("Failed to generate summary:", summaryError);
      setSummary("Summary generation failed.");
      setVoiceMessage("I couldn't generate a summary right now.");
    } finally {
      setSummaryLoading(false);
    }
  };

  const handleBookQuestion = async (question, options = {}) => {
    const trimmedQuestion = question?.trim();

    if (!trimmedQuestion || !queueRef.current.length || !currentBookId) {
      return;
    }

    const wasReading = isReading || shouldContinue.current;
    if (wasReading) {
      stopSpeech();
    }

    try {
      setIsThinking(true);
      setConversationMode(true);
      setVoiceMessage("Let me check the book.");

      const nextConversation = [
        ...getRecentConversation(),
        { role: "user", content: trimmedQuestion },
      ];

      setConversation(nextConversation);

      const result = await askBookAI({
        bookId: currentBookId,
        question: trimmedQuestion,
        currentIndex: currentIndexRef.current,
        conversation: nextConversation,
        spoilerProtection,
        simpleLanguage: options.simpleLanguage ?? simpleLanguage,
        language: selectedLanguage,
      });

      const answer =
        result.answer || "I couldn't find that information in the part of the book you've read.";

      setAiAnswer(answer);
      setSemanticSources(result.sources || []);
      setConversation((previous) => [
        ...previous,
        { role: "assistant", content: answer },
      ]);
      setVoiceMessage("I found something in the book.");
      speakText(answer, "", false);
    } catch (questionError) {
      console.error(questionError);
      const fallback =
        "I'm unable to answer that right now. You can continue reading.";
      setAiAnswer(fallback);
      setVoiceMessage("I couldn't answer that right now.");
      speakText(fallback);
    } finally {
      setIsThinking(false);
      if (wasReading) {
        setStatus("paused");
      }
    }
  };

  const explainCurrent = async () => {
    if (!currentParagraph) {
      return;
    }

    await handleBookQuestion("Explain the current passage in simple English.", {
      simpleLanguage: true,
    });
  };

  const refreshBookmarks = async (bookId = currentBookId) => {
    if (!bookId) {
      return;
    }

    try {
      const response = await loadBookmarks(bookId);
      setBookmarks(response.bookmarks || []);
    } catch (bookmarkError) {
      console.error("Failed to load bookmarks:", bookmarkError);
    }
  };

  const handleAddBookmark = async (note = "") => {
    if (!currentBookId || !currentParagraph) {
      return;
    }

    try {
      await addBookmark(currentBookId, {
        paragraph_index: currentIndexRef.current,
        page_number: currentParagraph.page,
        sentence_index: currentSentenceIndex,
        part_name: currentParagraph.part,
        chapter_name: currentParagraph.chapter,
        note: note || bookmarkNote,
      });

      setBookmarkNote("");
      await refreshBookmarks();
      setVoiceMessage("I've bookmarked this section.");
      speakText("I've bookmarked this section.");
    } catch (bookmarkError) {
      console.error("Failed to save bookmark:", bookmarkError);
      setVoiceMessage("I couldn't save that bookmark.");
    }
  };

  const selectVoiceByPreference = (preference) => {
    const normalizedPreference = (preference || "").toLowerCase();
    const availableEnglishVoices = voicesRef.current.filter((voice) => voice.lang.startsWith("en"));

    const preferredVoice =
      availableEnglishVoices.find((voice) =>
        normalizedPreference === "american"
          ? voice.lang.startsWith("en-US")
          : normalizedPreference === "british"
            ? voice.lang.startsWith("en-GB")
            : false
      ) ||
      availableEnglishVoices.find((voice) => voice.lang.startsWith("en-US")) ||
      availableEnglishVoices.find((voice) => voice.lang.startsWith("en-GB")) ||
      availableEnglishVoices[0];

    if (preferredVoice) {
      setSelectedVoice(preferredVoice.name);
      setVoiceMessage(
        normalizedPreference === "british"
          ? "Switched to a British accent."
          : "Switched to an American accent."
      );
    }
  };

  const moveParagraphs = (count, direction = 1) => {
    const distance = Math.max(1, Number(count) || 1);
    const offset = distance * (direction >= 0 ? 1 : -1);
    const nextIndex = Math.min(
      Math.max(0, currentIndexRef.current + offset),
      Math.max(0, queueRef.current.length - 1)
    );

    if (nextIndex === currentIndexRef.current) {
      return;
    }

    stopSpeech();
    clearCompletionState();
    speakFromIndex(nextIndex);
    setVoiceMessage(
      offset < 0
        ? `Going back ${distance} paragraph${distance === 1 ? "" : "s"}.`
        : `Moving forward ${distance} paragraph${distance === 1 ? "" : "s"}.`
    );
  };

  const handlePreviousChapterSummary = async () => {
    const previousChapterIndex = findPreviousChapter(queueRef.current, currentIndexRef.current);

    if (previousChapterIndex < 0) {
      setVoiceMessage("There is no previous chapter to summarize.");
      return;
    }

    await handleSummaryAtIndex("chapter", previousChapterIndex);
  };

  const buildSemanticIndex = async (bookId, bookQueue) => {
    if (!bookId || !bookQueue.length) {
      return;
    }

    try {
      setIndexing(true);
      await indexBook(bookId, bookQueue);
    } catch (indexError) {
      console.error("Book indexing failed:", indexError);
    } finally {
      setIndexing(false);
    }
  };

  const continueToNextPart = () => {
    const index = findNextPart(queueRef.current, currentIndexRef.current);

    clearCompletionState();
    stopSpeech();

    if (index >= 0) {
      speakFromIndex(index);
      setVoiceMessage("Moving to the next part.");
    } else {
      setStatus("finished");
      setVoiceMessage("There is no next part.");
    }
  };

  const continueToNextChapter = () => {
    const index = findNextChapter(queueRef.current, currentIndexRef.current);

    clearCompletionState();
    stopSpeech();

    if (index >= 0) {
      speakFromIndex(index);
      setVoiceMessage("Moving to the next chapter.");
    } else {
      setStatus("finished");
      setVoiceMessage("There is no next chapter.");
    }
  };

  const speakParagraph = async (index, startSentenceIndex = 0) => {
    const paragraph = queueRef.current[index];
    if (!paragraph) {
      return;
    }

    const sentences = splitSentences(paragraph.text);
    const usableSentences = sentences.length ? sentences : [paragraph.text].filter(Boolean);
    if (!usableSentences.length) {
      return;
    }

    window.speechSynthesis.cancel();
    setCurrentIndex(index);
    setCurrentSentenceIndex(Math.min(startSentenceIndex, Math.max(usableSentences.length - 1, 0)));
    syncCurrentPage(index);

    const speakSentence = async (sentenceIndex) => {
      if (!shouldContinue.current) {
        setStatus("paused");
        return;
      }

      if (sentenceIndex >= usableSentences.length) {
        const queueLength = queueRef.current.length;
        const isLastIndex = index >= queueLength - 1;

        if (isLastIndex) {
          shouldContinue.current = false;
          setStatus("finished");
          return;
        }

        const atChapterBoundary = isLastParagraphOfChapter(queueRef.current, index);
        const atPartBoundary = isLastParagraphOfPart(queueRef.current, index);

        if (atChapterBoundary && atPartBoundary) {
          handlePartComplete();
          handleChapterComplete();
          return;
        }

        if (atChapterBoundary) {
          handleChapterComplete();
          return;
        }

        if (atPartBoundary) {
          handlePartComplete();
          return;
        }

        const nextIndex = index + 1;
        setCurrentIndex(nextIndex);
        setCurrentSentenceIndex(0);
        syncCurrentPage(nextIndex);
        window.setTimeout(() => speakParagraph(nextIndex, 0), 150);
        return;
      }

      const rawSentence = usableSentences[sentenceIndex];
      const spokenText = await translateForLanguage(rawSentence, selectedLanguage, paragraph.paragraph_id);
      const utterance = new SpeechSynthesisUtterance(spokenText);
      utterance.rate = speedRef.current;
      utterance.pitch = 1;
      utterance.volume = 1;
      utterance.lang = getLanguageMeta(selectedLanguage).speechLang;

      const voice = voicesRef.current.find((item) => item.name === selectedVoiceRef.current);
      if (voice) {
        utterance.voice = voice;
      }

      utterance.onstart = () => {
        setStatus("reading");
        setCurrentSentenceIndex(sentenceIndex);
      };

      utterance.onend = () => {
        if (shouldContinue.current) {
          window.setTimeout(() => speakSentence(sentenceIndex + 1), 80);
        } else {
          setStatus("paused");
        }
      };

      utterance.onerror = () => {
        shouldContinue.current = false;
        setStatus("error");
      };

      window.speechSynthesis.speak(utterance);
    };

    await speakSentence(Math.min(startSentenceIndex, usableSentences.length - 1));
  };

  const speakFromIndex = (index, startSentenceIndex = 0) => {
    if (!queueRef.current[index]) {
      return;
    }

    clearCompletionState();
    shouldContinue.current = true;
    setCurrentIndex(index);
    setCurrentSentenceIndex(startSentenceIndex);
    speakParagraph(index, startSentenceIndex);
  };

  const loadBook = async (bookId) => {
    setLoading(true);
    setError("");
    stopSpeech();
    clearCompletionState();

    try {
      const response = await fetch(`http://127.0.0.1:8000/api/books/${bookId}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not load book.");
      }

      setCurrentBookId(data.book_id);
      setBook(data);
      setQueue(data.queue || []);

      const progressData = data.progress || (await loadProgress(bookId));
      const restoredIndex = Number(progressData?.current_index || 0);
      const restoredPage = Number(
        progressData?.current_page || data.queue?.[restoredIndex]?.page || data.queue?.[0]?.page || 1
      );
      const detectedLanguage = progressData?.reading_language || detectLanguage((data.queue || [])[0]?.text || data.title || "");

      setCurrentIndex(restoredIndex);
      setCurrentPage(restoredPage);
      setPageInput(String(restoredPage));
      setCurrentSentenceIndex(Number(progressData?.current_sentence_index || 0));
      setSpeed(Number(progressData?.reading_speed || 0.9));
      setSelectedLanguage(detectedLanguage || "en");
      setReaderOpen(false);
      setSelectedText("");
      setReadingMode("split");

      if (progressData?.voice_name) {
        setSelectedVoice(progressData.voice_name);
      } else {
        pickVoiceForLanguage(detectedLanguage || "en");
      }

      setStatus("ready");
      setVoiceMessage(
        progressData?.current_chapter
          ? `Continuing from ${progressData.current_chapter}, page ${progressData.current_page}.`
          : "Voice control ready"
      );
      setLastCommand("");
      setAiAnswer("");
      setConversation([]);
      setSemanticSources([]);
      setConversationMode(false);
      setBookmarks([]);
      setBookmarkNote("");
      setPageAnimation("");
      await buildSemanticIndex(data.book_id, data.queue || []);
      await refreshBookmarks(data.book_id);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  };

  const uploadBook = async () => {
    if (!file) {
      setError("Please select a PDF.");
      return;
    }

    setLoading(true);
    setError("");
    setBook(null);
    setQueue([]);
    setCurrentIndex(0);
    setStatus("loading");
    stopSpeech();
    clearCompletionState();

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("http://127.0.0.1:8000/api/books/reading-queue", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Upload failed");
      }

      if (data.duplicate) {
        await loadBook(data.book_id);
        loadLibrary();
        return;
      }

      setCurrentBookId(data.book_id);
      setQueue(data.queue || []);
      setBook(data);
      setCurrentIndex(0);
      setCurrentPage(Number(data.queue?.[0]?.page || 1));
      setPageInput(String(data.queue?.[0]?.page || 1));
      setCurrentSentenceIndex(0);
      setStatus("ready");
      setVoiceMessage("Voice control ready");
      setLastCommand("");
      setAiAnswer("");
      setConversation([]);
      setSemanticSources([]);
      setConversationMode(false);
      setBookmarks([]);
      setBookmarkNote("");
      setSelectedText("");
      setReadingMode("split");
      setReaderOpen(false);
      setPageAnimation("");
      setSelectedLanguage(detectLanguage((data.queue || [])[0]?.text || data.title || "") || "en");
      await buildSemanticIndex(data.book_id, data.queue || []);
      await refreshBookmarks(data.book_id);
      loadLibrary();
    } catch (uploadError) {
      setError(uploadError.message);
      setStatus("idle");
    } finally {
      setLoading(false);
    }
  };

  const startReading = () => {
    if (!currentParagraph) {
      return;
    }

    setReaderOpen(true);
    clearCompletionState();
    shouldContinue.current = true;
    speakParagraph(currentIndex, currentSentenceIndex);
  };

  const openBook = () => {
    if (readerOpen) {
      return;
    }

    setPageAnimation("open");
    window.setTimeout(() => {
      setReaderOpen(true);
      setPageAnimation("");
    }, 650);
  };

  const goToPage = (pageNumber, shouldRead = false, direction = "") => {
    if (!queueRef.current.length) {
      return;
    }

    const lastPage = queueRef.current.length
      ? Number(queueRef.current[queueRef.current.length - 1]?.page || 1)
      : 1;
    const targetPage = Math.min(Math.max(1, Number(pageNumber) || 1), Number(book?.page_count || lastPage || 1));
    const nextIndex = getParagraphIndexForPage(targetPage);

    stopSpeech();
    clearCompletionState();
    setReaderOpen(true);
    setPageAnimation(direction);

    window.setTimeout(() => {
      setCurrentPage(targetPage);
      setPageInput(String(targetPage));
      setCurrentIndex(nextIndex);
      setCurrentSentenceIndex(0);
      setPageAnimation("");

      if (shouldRead) {
        shouldContinue.current = true;
        speakFromIndex(nextIndex, 0);
      }
    }, 220);
  };

  const startReadingFromPage = (pageNumber) => {
    const nextDirection = Number(pageNumber) >= currentPage ? "next" : "previous";
    goToPage(pageNumber, true, nextDirection);
  };

  const changePage = (direction) => {
    const offset = direction === "next" ? 1 : -1;
    const nextPage = currentPage + offset;
    const shouldRead = status === "reading" || shouldContinue.current;
    goToPage(nextPage, shouldRead, direction);
  };

  const handlePageInputGo = (pageNumber = pageInput) => {
    goToPage(pageNumber, false, Number(pageNumber) >= currentPage ? "next" : "previous");
  };

  const readCurrentPage = () => {
    startReadingFromPage(currentPage);
  };

  const repeatCurrentSentence = () => {
    shouldContinue.current = true;
    speakParagraph(currentIndexRef.current, currentSentenceIndex);
  };

  const goToPreviousSentence = () => {
    const sentences = getParagraphSentences(currentIndexRef.current);
    if (currentSentenceIndex > 0) {
      shouldContinue.current = true;
      speakParagraph(currentIndexRef.current, currentSentenceIndex - 1);
      return;
    }

    if (currentIndexRef.current > 0) {
      const previousIndex = currentIndexRef.current - 1;
      const previousSentences = getParagraphSentences(previousIndex);
      shouldContinue.current = true;
      speakParagraph(previousIndex, Math.max(0, previousSentences.length - 1));
    }
  };

  const goToNextSentence = () => {
    const sentences = getParagraphSentences(currentIndexRef.current);
    if (currentSentenceIndex < sentences.length - 1) {
      shouldContinue.current = true;
      speakParagraph(currentIndexRef.current, currentSentenceIndex + 1);
      return;
    }

    nextParagraph();
  };

  const skipCurrentParagraph = () => {
    if (currentIndexRef.current < queueRef.current.length - 1) {
      speakFromIndex(currentIndexRef.current + 1, 0);
    }
  };

  const pauseReading = () => {
    stopSpeech();
    setStatus("paused");
    saveProgress();
  };

  const nextParagraph = () => {
    stopSpeech();
    clearCompletionState();

    if (currentIndex < queue.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setCurrentSentenceIndex(0);
      setStatus("ready");
    } else {
      setStatus("finished");
    }
  };

  const previousParagraph = () => {
    stopSpeech();
    clearCompletionState();

    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setCurrentSentenceIndex(0);
      setStatus("ready");
    }
  };

  const changeSpeed = (event) => {
    const newSpeed = Number(event.target.value);
    setSpeed(newSpeed);

    if (status === "reading") {
      shouldContinue.current = true;
      window.speechSynthesis.cancel();
      window.setTimeout(() => {
        speakParagraph(currentIndex, currentSentenceIndex);
      }, 100);
    }
  };

  const isDecisionCommand = (transcript) => {
    const normalized = normalizeTranscript(transcript);

    return DECISION_PHRASES.some(
      (phrase) => normalized === phrase || normalized.includes(` ${phrase} `) || normalized.startsWith(`${phrase} `) || normalized.endsWith(` ${phrase}`)
    );
  };

  const isSummaryCommand = (transcript) => {
    const normalized = normalizeTranscript(transcript);

    return SUMMARY_PHRASES.some((phrase) => normalized.includes(phrase));
  };

  const handleDecisionStateCommand = async (transcript) => {
    if (isSummaryCommand(transcript)) {
      await handleSummary(waitingForChapterDecision ? "chapter" : "part");
      return true;
    }

    if (isDecisionCommand(transcript)) {
      if (waitingForChapterDecision) {
        continueToNextChapter();
      } else {
        continueToNextPart();
      }
      return true;
    }

    return false;
  };

  const handleVoiceCommand = async (transcript) => {
    const normalizedTranscript = normalizeTranscript(transcript);

    if (waitingForPartDecision || waitingForChapterDecision) {
      const handledLocally = await handleDecisionStateCommand(normalizedTranscript);

      if (handledLocally) {
        setLastCommand(transcript);
        return;
      }
    }

    const processResult = (result) => {
      switch (result.intent) {
        case "SKIP_INTRODUCTION": {
          const index = skipIntroduction(queueRef.current);

          if (index >= 0) {
            stopSpeech();
            speakFromIndex(index, 0);
            setVoiceMessage("Skipping the introduction and starting the story.");
          }
          break;
        }

        case "NAVIGATE_PART": {
          const partNumber = result.part_number ?? result.number;
          const index = findPart(queueRef.current, partNumber);

          if (index >= 0) {
            stopSpeech();
            speakFromIndex(index, 0);
            setVoiceMessage(`Starting Part ${partNumber}.`);
          } else {
            setVoiceMessage(`I couldn't find Part ${partNumber}.`);
          }
          break;
        }

        case "NAVIGATE_CHAPTER": {
          const chapterNumber = result.chapter_number ?? result.number;
          const index = findChapter(queueRef.current, chapterNumber);

          if (index >= 0) {
            stopSpeech();
            speakFromIndex(index, 0);
            setVoiceMessage(`Starting Chapter ${chapterNumber}.`);
          } else {
            setVoiceMessage(`I couldn't find Chapter ${chapterNumber}.`);
          }
          break;
        }

        case "NEXT_PART": {
          continueToNextPart();
          break;
        }

        case "NEXT_PAGE": {
          changePage("next");
          break;
        }

        case "NEXT_CHAPTER": {
          continueToNextChapter();
          break;
        }

        case "PREVIOUS_CHAPTER": {
          const index = findPreviousChapter(queueRef.current, currentIndexRef.current);

          if (index >= 0) {
            stopSpeech();
            speakFromIndex(index);
            setVoiceMessage("Going back to the previous chapter.");
          } else {
            setVoiceMessage("There is no previous chapter.");
          }
          break;
        }

        case "PREVIOUS_PAGE": {
          changePage("previous");
          break;
        }

        case "PAUSE":
          pauseReading();
          setVoiceMessage("Reading paused.");
          break;

        case "RESUME":
        case "RESUME_FROM_SAVED_POSITION": {
          const activeParagraph = queueRef.current[currentIndexRef.current];
          shouldContinue.current = true;
          setVoiceMessage(
            activeParagraph
              ? `Continuing from ${activeParagraph.chapter}, page ${activeParagraph.page}.`
              : "Continuing from your saved position."
          );
          speakParagraph(currentIndexRef.current, currentSentenceIndex);
          break;
        }

        case "SUMMARIZE_PART":
          handleSummary("part");
          break;

        case "SUMMARIZE_CHAPTER":
          handleSummary("chapter");
          break;

        case "SUMMARIZE_CURRENT":
          handleSummaryAtIndex("part", currentIndexRef.current);
          break;

        case "PREVIOUS_CHAPTER_SUMMARY":
          handlePreviousChapterSummary();
          break;

        case "ASK_BOOK":
          handleBookQuestion(result.question || result.original_text || transcript);
          break;

        case "EXPLAIN_CURRENT":
          explainCurrent();
          break;

        case "ADD_BOOKMARK":
          handleAddBookmark(result.note || "");
          break;

        case "READ_PAGE":
          readCurrentPage();
          break;

        case "SKIP_PARAGRAPH":
          skipCurrentParagraph();
          break;

        case "REPEAT_SENTENCE":
          repeatCurrentSentence();
          break;

        case "GO_TO_PAGE":
          goToPage(result.page || currentPage, false, Number(result.page || currentPage) >= currentPage ? "next" : "previous");
          break;

        case "CONTINUE_READING":
          clearCompletionState();
          setConversationMode(false);
          shouldContinue.current = true;
          speakParagraph(currentIndexRef.current, currentSentenceIndex);
          setVoiceMessage("Continuing reading.");
          break;

        case "START_FROM_HERE":
          setReaderOpen(true);
          startReadingFromPage(currentPage);
          break;

        case "CHANGE_VOICE":
          selectVoiceByPreference(result.voice_preference || result.accent);
          break;

        case "CHANGE_LANGUAGE": {
          const nextLanguage = result.language || "en";
          setSelectedLanguage(nextLanguage);
          pickVoiceForLanguage(nextLanguage);
          setVoiceMessage(`Switched reading language to ${getLanguageMeta(nextLanguage).name}.`);
          break;
        }

        case "PREVIOUS_PARAGRAPHS":
          moveParagraphs(result.count || 3, -1);
          break;

        case "NEXT_PARAGRAPHS":
          moveParagraphs(result.count || 1, 1);
          break;

        case "NEXT":
          stopSpeech();
          clearCompletionState();
          if (currentIndexRef.current < queueRef.current.length - 1) {
            const nextIndex = currentIndexRef.current + 1;
            speakFromIndex(nextIndex, 0);
            setVoiceMessage("Moving to the next paragraph.");
          } else {
            setStatus("finished");
            setVoiceMessage("You are already at the end of the book.");
          }
          break;

        case "PREVIOUS":
          stopSpeech();
          clearCompletionState();
          if (currentIndexRef.current > 0) {
            const previousIndex = currentIndexRef.current - 1;
            speakFromIndex(previousIndex, 0);
            setVoiceMessage("Going back.");
          }
          break;

        case "REPEAT":
          shouldContinue.current = true;
          speakParagraph(currentIndexRef.current, currentSentenceIndex);
          setVoiceMessage("Repeating.");
          break;

        case "SLOW_DOWN":
          setSpeed((currentSpeed) => Math.max(0.5, currentSpeed - 0.15));
          setVoiceMessage("Slowing down.");
          break;

        case "SPEED_UP":
          setSpeed((currentSpeed) => Math.min(2, currentSpeed + 0.15));
          setVoiceMessage("Speeding up.");
          break;

        case "SEARCH_BOOK":
          setVoiceMessage(`Search request: ${result.query || result.original_text || "unknown"}`);
          break;

        case "UNKNOWN":
          setVoiceMessage("I didn't understand that command.");
          break;

        default:
          setVoiceMessage("Voice control ready");
      }
    };

    try {
      const response = await interpretCommand(transcript);
      const interpreted = response.result || { intent: "UNKNOWN" };
      if (interpreted.intent === "UNKNOWN") {
        processResult(detectCommand(transcript, selectedLanguage));
      } else {
        processResult(interpreted);
      }
    } catch (commandError) {
      console.error(commandError);
      processResult(detectCommand(transcript, selectedLanguage));
    }
  };

  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);

      if (availableVoices.length > 0) {
        const englishVoice =
          availableVoices.find((voice) => voice.lang.startsWith("en-IN")) ||
          availableVoices.find((voice) => voice.lang.startsWith("en-US")) ||
          availableVoices.find((voice) => voice.lang.startsWith("en"));

        if (englishVoice) {
          setSelectedVoice((current) => current || englishVoice.name);
        }
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      stopSpeech();
    };
  }, []);

  useEffect(() => {
    const recognizer = createSpeechRecognizer({
      onStart: () => {
        setListening(true);
        setVoiceMessage("Listening...");
      },
      onResult: (transcript) => {
        setListening(false);
        setLastCommand(transcript);
        handleVoiceCommandRef.current?.(transcript);
      },
      onEnd: () => {
        setListening(false);
      },
      onError: (recognitionError) => {
        setListening(false);
        setVoiceMessage(`Voice error: ${recognitionError}`);
      },
    });

    recognitionRef.current = recognizer;

    return () => {
      if (recognizer) {
        recognizer.stop();
      }
    };
  }, []);

  useEffect(() => {
    loadLibrary();
  }, []);

  useEffect(() => {
    if (!currentBookId || !queue.length) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      saveProgress();
    }, 2000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [currentBookId, currentIndex, currentSentenceIndex, queue.length, speed, selectedVoice, selectedLanguage]);

  useEffect(() => {
    const handleBeforeUnload = () => {
      saveProgress();
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [currentBookId, currentIndex, currentSentenceIndex, queue.length, speed, selectedVoice, selectedLanguage]);

  return (
    <main className="shell reader-shell">
      <section className="hero">
        <p className="eyebrow"></p>
        <h1>BookReader AI</h1>
        <p className="subtitle">Advanced Voice Control &amp; Natural Commands</p>
      </section>

      <BookLibrary
        books={libraryLoading ? [] : library}
        onSelect={(selectedBook) => loadBook(selectedBook.id)}
        onDelete={deleteLibraryBook}
      />

      {book ? (
        <section className="card">
          <h2>Last Read</h2>
          <p className="muted">
            {currentParagraph
              ? `Chapter ${currentParagraph.chapter} • Page ${currentParagraph.page}`
              : "You can continue from your last saved position."}
          </p>
          <button type="button" onClick={startReading} disabled={!queue.length || status === "reading"}>
            Continue Reading
          </button>
        </section>
      ) : null}

      <section className="card">
        <h2>Upload Your Book</h2>
        <p className="muted">Load a PDF, build the reading queue, and save your position automatically.</p>

        <label className="file-picker">
          <input
            type="file"
            accept=".pdf"
            onChange={(event) => {
              setFile(event.target.files?.[0] ?? null);
              setError("");
            }}
          />
          <span>{file ? file.name : "Choose a PDF file"}</span>
        </label>

        <button type="button" onClick={uploadBook} disabled={loading}>
          {loading ? "Processing..." : "Upload & Analyze"}
        </button>

        {error ? <p className="error">{error}</p> : null}
      </section>

      {book ? (
        <section className="card player">
          <div className="summary-grid">
            <div>
              <span>Book</span>
              <strong>{book.title || book.filename}</strong>
            </div>
            <div>
              <span>File</span>
              <strong>{book.filename}</strong>
            </div>
            <div>
              <span>Total paragraphs</span>
              <strong>{book.total_paragraphs || queue.length}</strong>
            </div>
            <div>
              <span>Status</span>
              <strong>{status}</strong>
            </div>
          </div>

          <div className="progress-summary">
            <span>{progressRounded}% completed</span>
            <strong>{currentBookId ? `Book ID: ${currentBookId}` : "No book selected"}</strong>
          </div>

          {!readerOpen ? (
            <section className={`cover-opening card ${pageAnimation === "open" ? "open" : ""}`}>
              <div className="cover-stage">
                {book.cover_image_path ? (
                  <img
                    className="book-cover-image"
                    src={`http://127.0.0.1:8000${book.cover_image_path}`}
                    alt={book.title || book.filename}
                  />
                ) : (
                  <div className="book-cover-placeholder">
                    <strong>{book.title || book.filename}</strong>
                  </div>
                )}
              </div>
              <div className="cover-copy">
                <p className="eyebrow">Library</p>
                <h2>{book.title || book.filename}</h2>
                {!book.cover_image_path ? <p className="muted">No cover image was found, so we’re using a fallback preview.</p> : null}
                <div className="controls">
                  <button type="button" onClick={openBook}>
                    Open Book
                  </button>
                  <button type="button" onClick={() => startReadingFromPage(currentPage)}>
                    Start from this page
                  </button>
                </div>
              </div>
            </section>
          ) : null}

          {readerOpen && book.pdf_url ? (
            <SynchronizedReader
              title={book.title || book.filename}
              pdfUrl={`http://127.0.0.1:8000${book.pdf_url}`}
              currentPage={currentPage}
              totalPages={book.page_count || queue.length}
              pageInput={pageInput}
              pageAnimation={pageAnimation}
              readingMode={readingMode}
              sentences={getParagraphSentences(currentIndex)}
              currentSentenceIndex={currentSentenceIndex}
              currentChapter={currentParagraph?.chapter}
              currentPart={currentParagraph?.part}
              isReading={isReading}
              speechRate={speed}
              selectedText={selectedText}
              onReadingModeChange={setReadingMode}
              onPageInputChange={setPageInput}
              onGoToPage={handlePageInputGo}
              onPreviousPage={() => changePage("previous")}
              onNextPage={() => changePage("next")}
              onStartFromHere={startReadingFromPage}
              onReadPage={readCurrentPage}
              onPlay={startReading}
              onPause={pauseReading}
              onRepeat={repeatCurrentSentence}
              onPreviousSentence={goToPreviousSentence}
              onNextSentence={goToNextSentence}
              onSpeechRateChange={setSpeed}
              onTextSelect={setSelectedText}
              onReadSelection={(text) => speakText(text, "", false)}
              onExplainSelection={(text) => handleBookQuestion(`Explain this text in simple English: ${text}`, { simpleLanguage: true })}
              onTranslateSelection={async (text) => {
                const translated = await translateText({
                  text,
                  targetLanguage: selectedLanguage,
                  bookId: currentBookId,
                });
                setAiAnswer(translated.translated_text || text);
              }}
              onBookmarkSelection={handleAddBookmark}
            />
          ) : null}

          <div className="now-reading">
            <p className="eyebrow">Currently Reading</p>
            {currentParagraph ? (
              <>
                <div className="reading-text current-highlight">{currentParagraph.text}</div>
                <p className="muted reading-meta">
                  Page {currentParagraph.page} | Paragraph {currentIndex + 1} of {queue.length}
                </p>
                <div className="location-card">
                  <strong>Current Location</strong>
                  <p>Part: {currentParagraph.part}</p>
                  <p>Chapter: {currentParagraph.chapter}</p>
                  <p>Page: {currentParagraph.page}</p>
                </div>
              </>
            ) : (
              <p className="muted">No reading content available.</p>
            )}
          </div>

          <div className="controls">
            <button type="button" onClick={previousParagraph} disabled={!queue.length}>
              Previous
            </button>
            {status === "reading" ? (
              <button type="button" onClick={pauseReading} disabled={!queue.length}>
                Pause
              </button>
            ) : (
              <button type="button" onClick={startReading} disabled={!queue.length}>
                Read
              </button>
            )}
            <button type="button" onClick={nextParagraph} disabled={!queue.length}>
              Next
            </button>
          </div>

          <div className="slider-group">
            <label htmlFor="speed">
              Reading Speed: <strong>{speed.toFixed(2)}x</strong>
            </label>
            <input
              id="speed"
              type="range"
              min="0.5"
              max="2"
              step="0.05"
              value={speed}
              onChange={changeSpeed}
            />
          </div>

          <div className="slider-group">
            <label htmlFor="reading-language">Reading Language</label>
            <select
              id="reading-language"
              value={selectedLanguage}
              onChange={(event) => setSelectedLanguage(event.target.value)}
            >
              {LANGUAGES.map((language) => (
                <option key={language.code} value={language.code}>
                  {language.name}
                </option>
              ))}
            </select>
          </div>

          <div className="slider-group">
            <label htmlFor="voice">Voice</label>
            <select
              id="voice"
              value={selectedVoice}
              onChange={(event) => setSelectedVoice(event.target.value)}
            >
              {voices.map((voice) => (
                <option key={voice.name} value={voice.name}>
                  {voice.name} - {voice.lang}
                </option>
              ))}
            </select>
          </div>

          <div className="voice-panel">
            <div className={`voice-indicator ${listening ? "listening" : ""}`}>
              <span>{listening ? "Listening" : "Voice"}</span>
              <div>
                <strong>{listening ? "Listening for your command..." : "Voice control ready"}</strong>
                <p>{voiceMessage}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (!recognitionRef.current) {
                  setVoiceMessage("Speech recognition is not supported in this browser.");
                  return;
                }

                recognitionRef.current.start();
              }}
              disabled={listening}
            >
              {listening ? "Listening..." : "Speak Command"}
            </button>

            {lastCommand ? (
              <p className="last-command">
                <strong>You said:</strong> {lastCommand}
              </p>
            ) : null}
          </div>

          <ReadingStats
            progress={progressRounded}
            pagesRead={pagesRead}
            estimatedTime={estimatedReadingTime}
            partsFinished={partsFinished}
            wordsRead={wordsRead}
            bookmarks={bookmarks.length}
          />

          <div className="card ai-panel" style={{ marginTop: "1rem" }}>
            <h2>🧠 Ask BookReader</h2>
            <p className="muted">Ask about the book by typing or speaking. Answers are grounded in the uploaded text.</p>

            <label className="slider-group" style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <input
                type="checkbox"
                checked={spoilerProtection}
                onChange={(event) => setSpoilerProtection(event.target.checked)}
              />
              <span>Spoiler protection is {spoilerProtection ? "on" : "off"}</span>
            </label>

            <label className="slider-group" style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <input
                type="checkbox"
                checked={simpleLanguage}
                onChange={(event) => setSimpleLanguage(event.target.checked)}
              />
              <span>Simple English is {simpleLanguage ? "on" : "off"}</span>
            </label>

            <p className="muted" style={{ marginTop: "0.25rem" }}>
              {conversationMode ? "Conversation mode is on." : "Conversation mode is off."}
            </p>

            <input
              type="text"
              placeholder="Ask something about the book..."
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  handleBookQuestion(event.target.value);
                  event.target.value = "";
                }
              }}
            />

            <div className="controls" style={{ marginTop: "0.75rem" }}>
              <button type="button" onClick={handleBookQuestion.bind(null, "What happened so far?")}>
                Ask about the book
              </button>
              <button type="button" onClick={explainCurrent} disabled={!currentParagraph}>
                Explain current passage
              </button>
              <button type="button" onClick={() => handleAddBookmark()} disabled={!currentParagraph}>
                Bookmark This
              </button>
            </div>

            <label className="slider-group" style={{ marginTop: "0.75rem" }}>
              <span>Add a note</span>
              <input
                type="text"
                value={bookmarkNote}
                onChange={(event) => setBookmarkNote(event.target.value)}
                placeholder="Optional note for this bookmark"
              />
            </label>

            {indexing ? <p>📚 Building semantic index...</p> : null}
            {isThinking ? <p>🔎 Checking the book...</p> : null}

            {aiAnswer ? (
              <div className="ai-answer" style={{ marginTop: "1rem" }}>
                <h3>BookReader</h3>
                <p>{aiAnswer}</p>
              </div>
            ) : null}

            {semanticSources.length ? (
              <div className="sources" style={{ marginTop: "1rem" }}>
                <h4>📖 Book Sources</h4>
                {semanticSources.map((item, index) => (
                  <div key={`${item.page}-${index}`} style={{ marginBottom: "0.75rem" }}>
                    <strong>Chapter:</strong> {item.chapter || "Unknown"} <br />
                    <strong>Page:</strong> {item.page || "Unknown"} <br />
                    <small>Score: {Number(item.score || 0).toFixed(2)}</small>
                  </div>
                ))}
              </div>
            ) : null}

            {conversation.length ? (
              <div className="conversation" style={{ marginTop: "1rem" }}>
                {conversation.map((message, index) => (
                  <p key={`${message.role}-${index}`}>
                    <strong>{message.role === "user" ? "You" : "BookReader"}:</strong> {message.content}
                  </p>
                ))}
              </div>
            ) : null}

            {bookmarks.length ? (
              <div className="bookmarks" style={{ marginTop: "1rem" }}>
                <h4>🔖 Bookmarks</h4>
                {bookmarks.slice(0, 5).map((item) => (
                  <div key={item.id} className="location-card" style={{ marginTop: "0.75rem" }}>
                    <strong>
                      {item.chapter_name || "Unknown Chapter"} • Page {item.page_number}
                    </strong>
                    <p className="muted" style={{ margin: 0 }}>
                      {item.note || "No note added."}
                    </p>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          {waitingForPartDecision || waitingForChapterDecision ? (
            <div className="card" style={{ marginTop: "1rem" }}>
              <h3>{waitingForChapterDecision ? "Chapter finished" : "Part finished"}</h3>
              <p className="muted">
                {waitingForChapterDecision
                  ? "Say 'continue' to go to the next chapter or ask for a chapter summary."
                  : "Say 'continue' to go to the next part or ask for a part summary."}
              </p>
              <div className="controls">
                <button
                  type="button"
                  onClick={() =>
                    waitingForChapterDecision ? continueToNextChapter() : continueToNextPart()
                  }
                  disabled={summaryLoading}
                >
                  Continue
                </button>
                <button
                  type="button"
                  onClick={() => handleSummary(waitingForChapterDecision ? "chapter" : "part")}
                  disabled={summaryLoading}
                >
                  {summaryLoading ? "Summarizing..." : "Summarize"}
                </button>
              </div>
            </div>
          ) : null}

          {summary ? (
            <div className="card" style={{ marginTop: "1rem" }}>
              <p className="eyebrow">{summaryType === "chapter" ? "Chapter Summary" : "Part Summary"}</p>
              <p>{summary}</p>
            </div>
          ) : null}

          <div className="progress-track" aria-label="Reading progress">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>

          <div className="paragraph-list">
            {queue.slice(0, Math.min(queue.length, 12)).map((paragraph, index) => (
              <article
                key={paragraph.paragraph_id}
                className={`paragraph-item ${index === currentIndex ? "active" : ""}`}
              >
                <div className="paragraph-meta">
                  <span>Paragraph {index + 1}</span>
                  <small>Page {paragraph.page}</small>
                </div>
                <p>{paragraph.text}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}

export default App;
