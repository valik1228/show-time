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