const { useState, useEffect, useMemo } = React;

// --- FALLBACK HELPERS (Replace with your actual logic if stored elsewhere) ---
function parseData(rawData) {
  if (!rawData) return [];
  try {
    return typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
  } catch (e) {
    return [{ title: 'Section 1', episodes: [{ title: rawData }] }];
  }
}

function useSmartHeader() {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let lastScrollY = window.scrollY;
    const handleScroll = () => {
      if (window.scrollY > lastScrollY && window.scrollY > 50) {
        setHidden(true);
      } else {
        setHidden(false);
      }
      lastScrollY = window.scrollY;
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  return hidden;
}

// --- FALLBACK COMPONENTS ---
function Header({ activeShow, navHidden, onBack, onOpenReloadModal, activeShowStats }) {
  return (
    <header className={`header ${navHidden ? 'hidden' : ''}`}>
      {activeShow ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button onClick={onBack}>&larr; Back</button>
          <h2>{activeShow.title}</h2>
          <span>({activeShowStats.percent}% watched)</span>
          <button onClick={onOpenReloadModal}>Edit</button>
        </div>
      ) : (
        <h2>Show Time</h2>
      )}
    </header>
  );
}

function FilterControls({ currentStatusFilter, setStatusFilter, currentFillerFilter, setFillerFilter }) {
  return (
    <div className="filters" style={{ padding: '10px', display: 'flex', gap: '10px' }}>
      <select value={currentStatusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
        <option value="all">All Statuses</option>
        <option value="watched">Watched</option>
        <option value="unwatched">Unwatched</option>
      </select>
      <select value={currentFillerFilter} onChange={(e) => setFillerFilter(e.target.value)}>
        <option value="all">All Episodes</option>
        <option value="canon">Canon Only</option>
        <option value="filler">Filler Only</option>
      </select>
    </div>
  );
}

function ShowCard({ show, watchedState, onOpenShow }) {
  return (
    <div className="card" onClick={() => onOpenShow(show.id)} style={{ padding: '15px', border: '1px solid #ccc', margin: '10px 0', cursor: 'pointer' }}>
      <h3>{show.title}</h3>
    </div>
  );
}

function SeasonSection({ section, sIndex, isExpanded, onToggleSection, watchedState, activeShowId, onToggleEpisode, onClickEpisode }) {
  return (
    <div style={{ border: '1px solid #ddd', margin: '10px 0', padding: '10px' }}>
      <h3 onClick={() => onToggleSection(sIndex)} style={{ cursor: 'pointer' }}>
        {section.title || `Section ${sIndex + 1}`} {isExpanded ? '▲' : '▼'}
      </h3>
      {isExpanded && (
        <ul>
          {section.episodes.map((ep, eIndex) => {
            const epId = `${activeShowId}_s${sIndex}_e${eIndex}`;
            const isWatched = !!watchedState[epId];
            return (
              <li key={eIndex} id={`item_${epId}`} style={{ display: 'flex', gap: '10px', margin: '5px 0' }}>
                <input
                  type="checkbox"
                  checked={isWatched}
                  onChange={() => onToggleEpisode(epId)}
                />
                <span onClick={() => onClickEpisode(ep.title)} style={{ textDecoration: isWatched ? 'line-through' : 'none', cursor: 'pointer' }}>
                  {ep.title}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function ShowModal({ modalMode, showName, setShowName, showUrl, setShowUrl, rawData, setRawData, onClose, onSave }) {
  if (!modalMode) return null;
  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: '#fff', padding: '20px', borderRadius: '8px', width: '300px' }}>
        <h3>{modalMode === 'add' ? 'Add Show' : 'Edit Show'}</h3>
        <input
          type="text"
          placeholder="Show Name"
          value={showName}
          onChange={(e) => setShowName(e.target.value)}
          style={{ width: '100%', marginBottom: '10px' }}
        />
        <input
          type="text"
          placeholder="Base URL"
          value={showUrl}
          onChange={(e) => setShowUrl(e.target.value)}
          style={{ width: '100%', marginBottom: '10px' }}
        />
        <textarea
          placeholder="Episode Data (JSON string or text)"
          value={rawData}
          onChange={(e) => setRawData(e.target.value)}
          style={{ width: '100%', height: '80px', marginBottom: '10px' }}
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button onClick={onClose}>Cancel</button>
          <button onClick={onSave}>Save</button>
        </div>
      </div>
    </div>
  );
}

// --- MAIN APP COMPONENT ---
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
      targetUrl = targetUrl.endsWith('/') ?
        targetUrl + encodeURIComponent(cleanTitle) :
        targetUrl + '/' + encodeURIComponent(cleanTitle);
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
          setModalRawData(activeShow.rawData); // Fixed typo here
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
        <div className="container" style={{ padding: '20px' }}>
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
        <div className="container" style={{ padding: '20px' }}>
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
        <button
          className="fab"
          onClick={() => {
            setModalMode('add');
            setModalShowName('');
            setModalShowUrl('');
            setModalRawData('');
          }}
          style={{
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            width: '50px',
            height: '50px',
            borderRadius: '25px',
            fontSize: '24px',
            cursor: 'pointer'
          }}
        >
          +
        </button>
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

const root = ReactDOM.createRoot(document.getElementById('react-root'));
root.render(<App />);
