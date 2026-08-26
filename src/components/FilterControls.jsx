function FilterControls({ currentStatusFilter, setStatusFilter, currentFillerFilter, setFillerFilter }) {
  return (
    <div className="controls">
      <div className="btn-group">
        <button
          className={`filter-btn ${currentStatusFilter === 'all' ? 'active' : ''}`}
          onClick={() => setStatusFilter('all')}
        >All</button>
        <button
          className={`filter-btn ${currentStatusFilter === 'unwatched' ? 'active' : ''}`}
          onClick={() => setStatusFilter('unwatched')}
        >Unwatched</button>
      </div>
      <div className="btn-group">
        <button
          className={`filter-btn ${currentFillerFilter === 'all' ? 'active' : ''}`}
          onClick={() => setFillerFilter('all')}
        >All Episodes</button>
        <button
          className={`filter-btn ${currentFillerFilter === 'canon' ? 'active' : ''}`}
          onClick={() => setFillerFilter('canon')}
        >No Fillers</button>
        <button
          className={`filter-btn ${currentFillerFilter === 'filler' ? 'active' : ''}`}
          onClick={() => setFillerFilter('filler')}
        >Only Fillers</button>
      </div>
    </div>
  );
