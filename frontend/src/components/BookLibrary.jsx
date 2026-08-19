function BookLibrary({ books, onSelect, onDelete }) {
  const assetUrl = (path) => (path ? `http://127.0.0.1:8000${path}` : "");

  return (
    <section className="card library-card">
      <h2>My Books</h2>
      {books.length === 0 ? <p className="muted">No books uploaded yet.</p> : null}

      <div className="library-list">
        {books.map((book) => (
          <div
            key={book.id}
            className="library-item"
          >
            <button type="button" className="library-book-select" onClick={() => onSelect(book)}>
              <div className="library-cover">
                {book.cover_image_path ? (
                  <img src={assetUrl(book.cover_image_path)} alt={book.title} />
                ) : (
                  <div className="library-cover-placeholder">
                    <span>Book</span>
                  </div>
                )}
              </div>
              <div className="library-details">
                <h3>{book.title}</h3>
                <p>{book.total_pages} pages</p>
                {!book.cover_image_path ? <small>No cover found</small> : null}
              </div>
            </button>
            <div className="library-progress">
              <strong>{Number(book.progress_percentage || 0).toFixed(1)}%</strong>
              <span>completed</span>
              <button
                type="button"
                className="library-delete"
                aria-label={`Delete ${book.title}`}
                title="Delete book"
                onClick={() => onDelete(book)}
              >
                🗑
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default BookLibrary;
