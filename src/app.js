const { useState, useEffect, useMemo } = React;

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
          setModalShowData(activeShow.rawData);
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

const root = ReactDOM.createRoot(document.getElementById('react-root'));
root.render(<App />);