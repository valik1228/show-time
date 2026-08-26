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