function Header({ activeShow, navHidden, onBack, onOpenReloadModal, activeShowStats }) {
  return (
    <header id="appHeader" className={navHidden ? 'nav-hidden' : ''}>
      <div className="header-top">
        {activeShow ? (
          <button className="header-btn" onClick={onBack}>← Shows</button>
        ) : null}
        <div className="header-title">
          {activeShow ? activeShow.title : 'My Shows'}
        </div>
        {activeShow ? (
          <button className="header-btn" onClick={onOpenReloadModal}>Reload List</button>
        ) : null}
      </div>

      {activeShow && (
        <div>
          <div className="progress-container">
            <div className="progress-bar" style={{ width: `${activeShowStats.percent}%` }}></div>
          </div>
          <div className="progress-stats">
            {activeShowStats.watched} / {activeShowStats.total} watched ({activeShowStats.percent}%)
          </div>
        </div>
      )}
    </header>
  );
}