const clampPage = (pageNumber, totalPages) => {
  const page = Number(pageNumber) || 1;
  return Math.min(Math.max(1, page), Math.max(1, Number(totalPages) || 1));
};

function BookPageFrame({ pdfUrl, pageNumber, onStartFromHere, animationClass = "" }) {
  if (!pageNumber) {
    return null;
  }

  return (
    <button
      type="button"
      className={`book-page-frame ${animationClass}`}
      onClick={() => onStartFromHere(pageNumber)}
    >
      <iframe
        src={`${pdfUrl}#page=${pageNumber}&zoom=page-width`}
        title={`Page ${pageNumber}`}
        className="book-page-iframe"
      />
      <div className="book-page-overlay">
        <span>Page {pageNumber}</span>
        <strong>Click to start reading from here</strong>
      </div>
    </button>
  );
}

function BookPageReader({
  title,
  pdfUrl,
  currentPage,
  totalPages,
  pageInput,
  pageAnimation,
  viewMode,
  onViewModeChange,
  onPageInputChange,
  onGoToPage,
  onPreviousPage,
  onNextPage,
  onStartFromHere,
}) {
  const safeCurrentPage = clampPage(currentPage, totalPages);
  const nextPage = clampPage(safeCurrentPage + 1, totalPages);
  const previousPage = clampPage(safeCurrentPage - 1, totalPages);
  const thumbnailPages = Array.from({ length: 5 }, (_, index) => safeCurrentPage - 2 + index)
    .filter((page) => page >= 1 && page <= totalPages);

  return (
    <section className="book-reader card">
      <div className="book-reader-topbar">
        <div>
          <p className="eyebrow">PDF Reader</p>
          <h2>{title}</h2>
        </div>
        <div className="reader-mode-toggle">
          <button
            type="button"
            className={viewMode === "single" ? "active" : ""}
            onClick={() => onViewModeChange("single")}
          >
            Single Page
          </button>
          <button
            type="button"
            className={viewMode === "book" ? "active" : ""}
            onClick={() => onViewModeChange("book")}
          >
            Book View
          </button>
        </div>
      </div>

      <div className="book-reader-stage">
        <button type="button" className="page-nav previous" onClick={onPreviousPage}>
          ‹
        </button>

        <div className={`book-page-stack ${pageAnimation ? `is-${pageAnimation}` : ""}`}>
          {viewMode === "book" ? (
            <>
              <BookPageFrame
                pdfUrl={pdfUrl}
                pageNumber={previousPage}
                onStartFromHere={onStartFromHere}
                animationClass="secondary"
              />
              <BookPageFrame
                pdfUrl={pdfUrl}
                pageNumber={safeCurrentPage}
                onStartFromHere={onStartFromHere}
                animationClass={pageAnimation || "active"}
              />
            </>
          ) : (
            <BookPageFrame
              pdfUrl={pdfUrl}
              pageNumber={safeCurrentPage}
              onStartFromHere={onStartFromHere}
              animationClass={pageAnimation || "active"}
            />
          )}
        </div>

        <button type="button" className="page-nav next" onClick={onNextPage}>
          ›
        </button>
      </div>

      <div className="book-reader-footer">
        <div className="page-counter">
          Page <strong>{safeCurrentPage}</strong> / {totalPages || 0}
        </div>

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

        <button type="button" className="start-here" onClick={() => onStartFromHere(safeCurrentPage)}>
          Start Reading From Here
        </button>
      </div>

      {thumbnailPages.length ? (
        <div className="page-thumbnails">
          {thumbnailPages.map((page) => (
            <button
              type="button"
              key={page}
              className={`thumbnail ${page === safeCurrentPage ? "active" : ""}`}
              onClick={() => onGoToPage(page)}
            >
              <span>Page</span>
              <strong>{page}</strong>
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
}

export default BookPageReader;

