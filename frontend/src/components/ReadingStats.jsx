function ReadingStats({ progress, pagesRead, estimatedTime, partsFinished, wordsRead, bookmarks }) {
  return (
    <section className="card stats-card">
      <h2>📊 Reading Stats</h2>
      <div className="stats-grid">
        <div>
          <span>Progress</span>
          <strong>{progress}%</strong>
        </div>
        <div>
          <span>Pages Read</span>
          <strong>{pagesRead}</strong>
        </div>
        <div>
          <span>Reading Time</span>
          <strong>{estimatedTime}</strong>
        </div>
        <div>
          <span>Parts Finished</span>
          <strong>{partsFinished}</strong>
        </div>
        <div>
          <span>Words Read</span>
          <strong>{wordsRead.toLocaleString()}</strong>
        </div>
        <div>
          <span>Bookmarks</span>
          <strong>{bookmarks}</strong>
        </div>
      </div>
    </section>
  );
}

export default ReadingStats;
