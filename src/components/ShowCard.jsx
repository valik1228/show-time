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
      </div> <
    div className = "show-meta" >
    <span>{watched} / {total} watched</span> <
    span > { percent } % </span> </div> 
    </div>
  );
}