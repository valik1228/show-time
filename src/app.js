const { useState, useEffect, useMemo, useRef } = React;

// --- 1. UTILS ---
function parseData(text) {
  if (!text) return [];
  const lines = text.split('\n');
  const sections = [];
  let currentSection = null;

  lines.forEach(line => {
    let trimmed = line.trim();
    if (!trimmed) return;

    let isFiller = false;
    if (trimmed.startsWith('--')) {
      isFiller = true;
      trimmed = trimmed.substring(2).trim();
    }

    if (trimmed.startsWith('#') || trimmed.match(/^(Movie|Special|\d+)/i)) {
      if (currentSection) {
        currentSection.episodes.push({ title: trimmed, isFiller });
      }
    } else {
      currentSection = { title: trimmed, episodes: [] };
      sections.push(currentSection);
    }
  });
  return sections.filter(s => s.episodes.length > 0);
}

// --- 2. CUSTOM HOOKS ---
function useSmartHeader() {
  const [navHidden, setNavHidden] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = Math.max(0, window.pageYOffset || document.documentElement.scrollTop);
      if (currentScrollY > 80 && currentScrollY > lastScrollY.current + 5) {
        setNavHidden(true);
      } else if (currentScrollY < lastScrollY.current - 5 || currentScrollY <= 20) {
        setNavHidden(false);
      }
      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return navHidden;
}

// --- 3. COMPONENTS ---
function Header({ activeShow, navHidden, onBack, onOpenReloadModal, activeShowStats }) {
  return (
    <header id="appHeader" className={navHidden ? 'nav-hidden' : ''}>
      <div className="header-top">
        {activeShow && (
          <button className="header-btn" onClick={onBack}>← Shows</button>
        )}
        <div className="header-title">
          {activeShow ? activeShow.title : 'My Shows'}
        </div>
        {activeShow && (
          <button className="header-btn" onClick={onOpenReloadModal}>Reload List</button>
        )}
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
}

function ShowCard({ show, watchedState, onOpenShow }) {
  const parsed = parseData(show.rawData);
  let total = 0;
  let watched = 0;

  parsed.forEach((sec, sIndex) => {
    sec.episodes.forEach((_, eIndex) => {
      total++;
      if (watchedState[`${show.id}_s${sIndex}_e${eIndex}`]) watched++;
    });
  });

  const percent = total > 0 ? Math.round((watched / total) * 100) : 0;

  return (
    <div className="show-card" onClick={() => onOpenShow(show.id)}>
      <div className="show-card-title">{show.title}</div>
      <div className="show-progress-bg">
        <div className="show-progress-fill" style={{ width: `${percent}%` }}></div>
      </div>
      <div className="show-meta">
        <span>{watched} / {total} watched</span>
        <span>{percent}%</span>
      </div>
    </div>
  );
}

function EpisodeItem({ ep, onToggle, onClickEpisode }) {
  return (
    <li
      id={`item_${ep.epId}`}
      className={`episode-item ${ep.isWatched ? 'watched' : ''} ${ep.isFiller ? 'filler' : ''}`}
      onClick={() => onClickEpisode(ep.title)}
    >
      <input
        type="checkbox"
        className="checkbox"
        checked={ep.isWatched}
        onClick={(e) => e.stopPropagation()}
        onChange={() => onToggle(ep.epId)}
      />
      <span className="episode-title">{ep.title}</span>
      {ep.isFiller && <span className="filler-badge">Filler</span>}
    </li>
  );
}

function SeasonSection({
  section,
  sIndex,
  isExpanded,
  onToggleSection,
  watchedState,
  activeShowId,
  currentStatusFilter,
  currentFillerFilter,
  onToggleEpisode,
  onClickEpisode
}) {
  const visibleEpisodes = section.episodes.map((ep, eIndex) => {
    const epId = `${activeShowId}_s${sIndex}_e${eIndex}`;
    const isWatched = !!watchedState[epId];

    const matchesStatus = currentStatusFilter === 'all' || (currentStatusFilter === 'unwatched' && !isWatched);
    const matchesFiller = currentFillerFilter === 'all' ||
                          (currentFillerFilter === 'canon' && !ep.isFiller) ||
                          (currentFillerFilter === 'filler' && ep.isFiller);

    return { ...ep, epId, eIndex, isWatched, isVisible: matchesStatus && matchesFiller };
  }).filter(ep => ep.isVisible);

  if (visibleEpisodes.length === 0 && (currentStatusFilter !== 'all' || currentFillerFilter !== 'all')) {
    return null;
  }

  const watchedCount = section.episodes.filter((_, eIndex) =>
    !!watchedState[`${activeShowId}_s${sIndex}_e${eIndex}`]
  ).length;

  return (
    <div className={`section ${isExpanded ? 'active-season' : 'collapsed'}`}>
      <div className="section-header" onClick={() => onToggleSection(sIndex)}>
        <div className="section-title">
          <span className="section-icon">▼</span>
          <span>{section.title}</span>
        </div>
        <span className="section-counter">{watchedCount}/{section.episodes.length}</span>
      </div>

      <ul className="episode-list">
        {visibleEpisodes.map(ep => (
          <EpisodeItem
            key={ep.epId}
            ep={ep}
            onToggle={onToggleEpisode}
            onClickEpisode={onClickEpisode}
          />
        ))}
      </ul>
    </div>
  );
}

function ShowModal({
  modalMode,
  showName,
  setShowName,
  showUrl,
  setShowUrl,
  rawData,
  setRawData,
  onClose,
  onSave
}) {
  if (!modalMode) return null;

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h3>{modalMode === 'add' ? 'Add New Show' : 'Reload Entire Episode List'}</h3>
        <input
          type="text"
          placeholder="Show Name (e.g. Pokémon)"
          value={showName}
          disabled={modalMode === 'edit'}
          onChange={(e) => setShowName(e.target.value)}
        />
        <input
          type="text"
          placeholder="Base Info URL (Optional)"
          value={showUrl}
          onChange={(e) => setShowUrl(e.target.value)}
        />
        <textarea
          placeholder="Paste full list here. Prefix filler episodes with '--'"
          value={rawData}
          onChange={(e) => setRawData(e.target.value)}
        />
        <div className="modal-actions">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-save" onClick={onSave}>Save List</button>
        </div>
      </div>
    </div>
  );
}

// --- 4. MAIN APP ---
function App() {
  const [shows, setShows] = useState(() => JSON.parse(localStorage.getItem('appShows') || '{}'));
  const [watchedState, setWatchedState] = useState(() => JSON.parse(localStorage.getItem('appWatchedState') || '{}'));

  const [activeShowId, setActiveShowId] = useState(null);
  const [currentStatusFilter, setStatusFilter] = useState('all');
  const [currentFillerFilter, setFillerFilter] = useState('all');

  const [modalMode, setModalMode] = useState(null);
  const [modalShowName, setModalShowName] = useState('');
  const [modalShowUrl, setModalShowUrl] = useState('');
  const [modalRawData, setModalRawData] = useState('');

  const [sectionExpandedState, setSectionExpandedState] = useState({});

  const navHidden = useSmartHeader();

  useEffect(() => {
    localStorage.setItem('appShows', JSON.stringify(shows));
  }, [shows]);

  useEffect(() => {
    localStorage.setItem('appWatchedState', JSON.stringify(watchedState));
  }, [watchedState]);

  const activeShow = shows[activeShowId];
  const sectionsData = useMemo(() => activeShow ? parseData(activeShow.rawData) : [], [activeShow]);

  const allEpisodeIds = useMemo(() => {
    const ids = [];
    sectionsData.forEach((sec, sIndex) => {
      sec.episodes.forEach((_, eIndex) => {
        ids.push(`${activeShowId}_s${sIndex}_e${eIndex}`);
      });
    });
    return ids;
  }, [sectionsData, activeShowId]);

  const openShow = (showId) => {
    setActiveShowId(showId);
    const targetShow = shows[showId];
    const parsed = parseData(targetShow.rawData);

    let firstUnwatchedIdx = -1;
    parsed.forEach((sec, sIdx) => {
      sec.episodes.forEach((_, eIdx) => {
        const epId = `${showId}_s${sIdx}_e${eIdx}`;
        if (!watchedState[epId] && firstUnwatchedIdx === -1) {
          firstUnwatchedIdx = sIdx;
        }
      });
    });

    if (firstUnwatchedIdx === -1) firstUnwatchedIdx = 0;

    const initialExpanded = {};
    parsed.forEach((_, sIdx) => {
      initialExpanded[sIdx] = (sIdx === firstUnwatchedIdx);
    });
    setSectionExpandedState(initialExpanded);

    setTimeout(() => {
      const firstUnwatchedId = allEpisodeIds.find(id => !watchedState[id]);
      if (firstUnwatchedId) {
        const el = document.getElementById(`item_${firstUnwatchedId}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 200);
  };

  const toggleSection = (sIndex) => {
    setSectionExpandedState(prev => ({
      ...prev,
      [sIndex]: !prev[sIndex]
    }));
  };

  const handleToggle = (targetEpId) => {
    const isCurrentlyWatched = !!watchedState[targetEpId];
    const newWatched = { ...watchedState };

    if (!isCurrentlyWatched) {
      const targetIndex = allEpisodeIds.indexOf(targetEpId);
      const uncheckPreviousIds = [];

      for (let i = 0; i < targetIndex; i++) {
        const prevId = allEpisodeIds[i];
        if (!newWatched[prevId]) {
          uncheckPreviousIds.push(prevId);
        }
      }

      if (uncheckPreviousIds.length > 0) {
        const confirmCheckAll = confirm(
          `You have ${uncheckPreviousIds.length} unwatched episode(s) before this. Have you watched all previous episodes?`
        );
        if (confirmCheckAll) {
          uncheckPreviousIds.forEach(id => {
            newWatched[id] = true;
          });
        }
      }
      newWatched[targetEpId] = true;
    } else {
      newWatched[targetEpId] = false;
    }

    setWatchedState(newWatched);
  };

  const handleEpisodeClick = (epTitle) => {
    let targetUrl = activeShow?.baseUrl;
    const cleanTitle = epTitle.replace(/^#\d+\s*–?\s*/, '').trim();

    if (!targetUrl) {
      targetUrl = `https://www.google.com/search?q=${encodeURIComponent(activeShow.title + ' ' + cleanTitle)}`;
    } else {
      targetUrl = targetUrl.endsWith('/')
        ? targetUrl + encodeURIComponent(cleanTitle)
        : targetUrl + '/' + encodeURIComponent(cleanTitle);
    }
    window.open(targetUrl, '_blank');
  };

  const handleSaveModal = () => {
    const name = modalShowName.trim();
    const baseUrl = modalShowUrl.trim();
    const rawData = modalRawData.trim();

    if (!rawData) {
      alert('Please enter an episode list.');
      return;
    }

    if (modalMode === 'add') {
      if (!name) {
        alert('Please enter a show name.');
        return;
      }
      const id = 'show_' + Date.now();
      const newShow = { id, title: name, baseUrl, rawData };
      setShows(prev => ({ ...prev, [id]: newShow }));
      setModalMode(null);
      openShow(id);
    } else if (modalMode === 'edit') {
      setShows(prev => ({
        ...prev,
        [activeShowId]: { ...prev[activeShowId], baseUrl, rawData }
      }));
      setModalMode(null);
    }
  };

  const activeShowStats = useMemo(() => {
    let total = 0;
    let watched = 0;
    sectionsData.forEach((sec, sIndex) => {
      sec.episodes.forEach((_, eIndex) => {
        total++;
        if (watchedState[`${activeShowId}_s${sIndex}_e${eIndex}`]) watched++;
      });
    });
    const percent = total > 0 ? Math.round((watched / total) * 100) : 0;
    return { watched, total, percent };
  }, [sectionsData, watchedState, activeShowId]);

  return (
    <div>
      <Header
        activeShow={activeShow}
        navHidden={navHidden}
        onBack={() => setActiveShowId(null)}
        onOpenReloadModal={() => {
          setModalMode('edit');
          setModalShowName(activeShow.title);
          setModalShowUrl(activeShow.baseUrl || '');
          setModalRawData(activeShow.rawData);
        }}
        activeShowStats={activeShowStats}
      />

      {activeShowId && (
        <FilterControls
          currentStatusFilter={currentStatusFilter}
          setStatusFilter={setStatusFilter}
          currentFillerFilter={currentFillerFilter}
          setFillerFilter={setFillerFilter}
        />
      )}

      {!activeShowId && (
        <div className="container">
          {Object.keys(shows).length === 0 ? (
            <div className="empty-state">
              <p>No shows added yet.</p>
              <p style={{ marginTop: '8px', fontSize: '0.85rem' }}>
                Tap <strong>+</strong> below to add a show and paste an episode list!
              </p>
            </div>
          ) : (
            Object.keys(shows).map(id => (
              <ShowCard
                key={id}
                show={shows[id]}
                watchedState={watchedState}
                onOpenShow={openShow}
              />
            ))
          )}
        </div>
      )}

      {activeShowId && (
        <div className="container">
          {sectionsData.map((section, sIndex) => (
            <SeasonSection
              key={sIndex}
              section={section}
              sIndex={sIndex}
              isExpanded={!!sectionExpandedState[sIndex]}
              onToggleSection={toggleSection}
              watchedState={watchedState}
              activeShowId={activeShowId}
              currentStatusFilter={currentStatusFilter}
              currentFillerFilter={currentFillerFilter}
              onToggleEpisode={handleToggle}
              onClickEpisode={handleEpisodeClick}
            />
          ))}
        </div>
      )}

      {!activeShowId && (
        <button className="fab" onClick={() => {
          setModalMode('add');
          setModalShowName('');
          setModalShowUrl('');
          setModalRawData('');
        }}>+</button>
      )}

      <ShowModal
        modalMode={modalMode}
        showName={modalShowName}
        setShowName={setModalShowName}
        showUrl={modalShowUrl}
        setShowUrl={setModalShowUrl}
        rawData={modalRawData}
        setRawData={setModalRawData}
        onClose={() => setModalMode(null)}
        onSave={handleSaveModal}
      />
    </div>
  );
}

// --- 5. MOUNT TO DOM ---
const root = ReactDOM.createRoot(document.getElementById('react-root'));
root.render(<App />);
