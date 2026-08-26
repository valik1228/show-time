// Helper: Parse Raw Text into Sections and Episodes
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