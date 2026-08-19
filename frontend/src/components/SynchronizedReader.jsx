import { useEffect, useMemo, useRef } from "react";

function SynchronizedReader({
  title,
  pdfUrl,
  currentPage,
  totalPages,
  pageInput,
  pageAnimation,
  readingMode,
  sentences,
  currentSentenceIndex,
  currentChapter,
  currentPart,
  isReading,
  speechRate,
  selectedText,
  onReadingModeChange,
  onPageInputChange,
  onGoToPage,
  onPreviousPage,
  onNextPage,
  onStartFromHere,
  onReadPage,
  onPlay,
  onPause,
  onRepeat,
  onPreviousSentence,
  onNextSentence,
  onSpeechRateChange,
  onTextSelect,
  onReadSelection,
  onExplainSelection,
  onTranslateSelection,
  onBookmarkSelection,
}) {
  const sentenceRefs = useRef([]);

  const safeSentences = useMemo(
    () => (Array.isArray(sentences) ? sentences.filter(Boolean) : []),
    [sentences]
  );

  useEffect(() => {
    const activeSentence = sentenceRefs.current[currentSentenceIndex];
    if (activeSentence?.scrollIntoView) {
      activeSentence.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [currentSentenceIndex, safeSentences.length]);

  const handleMouseUp = () => {
    const selection = window.getSelection?.()?.toString?.().trim() || "";
    if (selection) {
      onTextSelect?.(selection);
    }
  };

  return (
    <section className="card synchronized-reader">
      <div className="reader-header">
        <div>
          <p className="eyebrow">Reading View</p>
          <h2>{title}</h2>
          <p className="muted">
            {currentPart ? `Part ${currentPart}` : " "} {currentChapter ? `• Chapter ${currentChapter}` : ""}
          </p>
        </div>
        <div className="reading-mode-toggle">
          {["page", "text", "split"].map((mode) => (
            <button
              key={mode}
              type="button"
              className={readingMode === mode ? "active" : ""}
              onClick={() => onReadingModeChange(mode)}
            >
              {mode === "page" ? "Page" : mode === "text" ? "Text" : "Split"}
            </button>
          ))}
        </div>
      </div>

      <div className={`reader-layout mode-${readingMode}`}>
        {readingMode !== "text" ? (
          <div className="reader-page-pane">
            <iframe
              src={`${pdfUrl}#page=${currentPage}&zoom=page-width`}
              title={`Page ${currentPage}`}
              className={`reader-page-frame ${pageAnimation ? `is-${pageAnimation}` : ""}`}
            />
            <div className="reader-page-caption">
              <strong>Page {currentPage} / {totalPages}</strong>
              <span>Current reading location</span>
            </div>
          </div>
        ) : null}

        {readingMode !== "page" ? (
          <div className="reader-text-pane" onMouseUp={handleMouseUp}>
            <div className="reader-text-header">
              <strong>Current text</strong>
              <span>
                Sentence {safeSentences.length ? currentSentenceIndex + 1 : 0} / {safeSentences.length || 0}
              </span>
            </div>
            <div className="reader-sentences">
              {safeSentences.length ? (
                safeSentences.map((sentence, index) => (
                  <span
                    key={`${sentence}-${index}`}
                    ref={(node) => {
                      sentenceRefs.current[index] = node;
                    }}
                    className={`sentence ${index === currentSentenceIndex ? "active" : ""}`}
                  >
                    {sentence.trim()}{" "}
                  </span>
                ))
              ) : (
                <p className="muted">No text available for the current page.</p>
              )}
            </div>

            {selectedText ? (
              <div className="selection-actions">
                <strong>Selected text</strong>
                <p>{selectedText}</p>
                <div className="controls">
                  <button type="button" onClick={() => onReadSelection?.(selectedText)}>
                    Read
                  </button>
                  <button type="button" onClick={() => onExplainSelection?.(selectedText)}>
                    Explain
                  </button>
                  <button type="button" onClick={() => onTranslateSelection?.(selectedText)}>
                    Translate
                  </button>
                  <button type="button" onClick={() => onBookmarkSelection?.(selectedText)}>
                    Bookmark
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="reader-status">
        <div>
          <span>Reading</span>
          <strong>
            {currentChapter ? `Chapter ${currentChapter} • ` : ""}
            Page {currentPage} • Sentence {safeSentences.length ? currentSentenceIndex + 1 : 0}/{safeSentences.length || 0}
          </strong>
        </div>
        <div className="reader-progress">
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${safeSentences.length ? ((currentSentenceIndex + 1) / safeSentences.length) * 100 : 0}%`,
              }}
            />
          </div>
        </div>
      </div>

      <div className="reader-controls">
        <button type="button" onClick={onPreviousSentence}>
          ⏮ Previous sentence
        </button>
        {isReading ? (
          <button type="button" onClick={onPause}>
            ⏸ Pause
          </button>
        ) : (
          <button type="button" onClick={onPlay}>
            ▶ Play
          </button>
        )}
        <button type="button" onClick={onNextSentence}>
          ⏭ Next sentence
        </button>
        <button type="button" onClick={onRepeat}>
          🔁 Repeat
        </button>
        <button type="button" onClick={onReadPage}>
          🔊 Read this page
        </button>
      </div>

      <div className="reader-nav">
        <button type="button" className="page-nav previous" onClick={onPreviousPage}>
          ‹
        </button>

        <div className="reader-nav-center">
          <div className="page-jump">
            <input
              type="number"
              min="1"
              max={totalPages}
              value={pageInput}
              onChange={(event) => onPageInputChange(event.target.value)}
            />
            <button type="button" onClick={() => onGoToPage(Number(pageInput))}>
              Go
            </button>
          </div>

          <div className="speed-row">
            <span>Speed: {speechRate.toFixed(2)}x</span>
            <input
              type="range"
              min="0.5"
              max="2"
              step="0.05"
              value={speechRate}
              onChange={(event) => onSpeechRateChange(Number(event.target.value))}
            />
          </div>

          <button type="button" className="start-here" onClick={() => onStartFromHere(currentPage)}>
            Start From Here
          </button>
        </div>

        <button type="button" className="page-nav next" onClick={onNextPage}>
          ›
        </button>
      </div>
    </section>
  );
}

export default SynchronizedReader;

