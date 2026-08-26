let shows = JSON.parse(localStorage.getItem('appShows') || '{}');
let watchedState = JSON.parse(localStorage.getItem('appWatchedState') || '{}');

let activeShowId = null;
let currentStatusFilter = 'all';
let currentFillerFilter = 'all';
let allEpisodeIds = [];
let modalMode = 'add';

// Map to track user's manual collapse/expand overrides per section
// Format: { sectionIndex: true/false } (true = expanded, false = collapsed)
let sectionExpandedState = {};

// Reliable Smart Scroll Header Logic
let lastScrollY = window.pageYOffset || document.documentElement.scrollTop;
const headerEl = document.getElementById('appHeader');

window.addEventListener('scroll', () => {
  const currentScrollY = window.pageYOffset || document.documentElement.scrollTop;

  // Only trigger hide after scrolling down past 80px
  if (currentScrollY > 80 && currentScrollY > lastScrollY + 5) {
    headerEl.classList.add('nav-hidden');
  } else if (currentScrollY < lastScrollY - 5 || currentScrollY <= 20) {
    headerEl.classList.remove('nav-hidden');
  }

  lastScrollY = Math.max(0, currentScrollY);
}, { passive: true });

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

function getShowStats(showId) {
  const show = shows[showId];
  if (!show) return { watched: 0, total: 0, percent: 0 };
  const sections = parseData(show.rawData);
  let total = 0;
  let watched = 0;

  sections.forEach((sec, sIndex) => {
    sec.episodes.forEach((_, eIndex) => {
      total++;
      const epId = `${showId}_s${sIndex}_e${eIndex}`;
      if (watchedState[epId]) watched++;
    });
  });

  const percent = total > 0 ? Math.round((watched / total) * 100) : 0;
  return { watched, total, percent };
}

function showDashboard() {
  activeShowId = null;
  sectionExpandedState = {}; // Reset section state on returning to dashboard

  document.getElementById('headerTitle').textContent = 'My Shows';
  document.getElementById('backBtn').classList.add('hidden');
  document.getElementById('loadListBtn').classList.add('hidden');
  document.getElementById('headerProgress').classList.add('hidden');
  document.getElementById('controlsBar').classList.add('hidden');
  document.getElementById('episodeContent').classList.add('hidden');
  document.getElementById('dashboardContent').classList.remove('hidden');
  document.getElementById('addShowFab').classList.remove('hidden');

  renderDashboard();
}

function renderDashboard() {
  const container = document.getElementById('dashboardContent');
  container.innerHTML = '';

  const showKeys = Object.keys(shows);

  if (showKeys.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p>No shows added yet.</p>
        <p style="margin-top: 8px; font-size: 0.85rem;">Tap <strong>+</strong> below to add a show and paste an episode list!</p>
      </div>
    `;
    return;
  }

  showKeys.forEach(id => {
    const show = shows[id];
    const stats = getShowStats(id);

    const card = document.createElement('div');
    card.className = 'show-card';
    card.onclick = () => openShow(id);

    card.innerHTML = `
      <div class="show-card-title">${show.title}</div>
      <div class="show-progress-bg">
        <div class="show-progress-fill" style="width: ${stats.percent}%"></div>
      </div>
      <div class="show-meta">
        <span>${stats.watched} / ${stats.total} watched</span>
        <span>${stats.percent}%</span>
      </div>
    `;
    container.appendChild(card);
  });
}

function openShow(showId) {
  activeShowId = showId;
  const show = shows[showId];

  // Initialize collapse states for this show
  initSectionExpandedState(showId, show.rawData);

  document.getElementById('headerTitle').textContent = show.title;
  document.getElementById('backBtn').classList.remove('hidden');
  document.getElementById('loadListBtn').classList.remove('hidden');
  document.getElementById('headerProgress').classList.remove('hidden');
  document.getElementById('controlsBar').classList.remove('hidden');
  document.getElementById('dashboardContent').classList.add('hidden');
  document.getElementById('episodeContent').classList.remove('hidden');
  document.getElementById('addShowFab').classList.add('hidden');

  renderEpisodes();
  setTimeout(scrollToFirstUnwatched, 200);
}

// Determines initial section states when opening a show:
// Only the section with the first unwatched episode is open by default.
function initSectionExpandedState(showId, rawData) {
  const sectionsData = parseData(rawData);
  sectionExpandedState = {};

  let firstUnwatchedSectionIndex = -1;

  sectionsData.forEach((section, sIndex) => {
    section.episodes.forEach((ep, eIndex) => {
      const epId = `${showId}_s${sIndex}_e${eIndex}`;
      if (!watchedState[epId] && firstUnwatchedSectionIndex === -1) {
        firstUnwatchedSectionIndex = sIndex;
      }
    });
  });

  if (firstUnwatchedSectionIndex === -1) {
    firstUnwatchedSectionIndex = 0;
  }

  sectionsData.forEach((_, sIndex) => {
    sectionExpandedState[sIndex] = (sIndex === firstUnwatchedSectionIndex);
  });
}

function renderEpisodes() {
  const show = shows[activeShowId];
  const sectionsData = parseData(show.rawData);
  const appContent = document.getElementById('episodeContent');
  appContent.innerHTML = '';

  allEpisodeIds = [];
  let totalEpisodes = 0;
  let totalWatched = 0;

  sectionsData.forEach((section, sIndex) => {
    const sectionEl = document.createElement('div');
    const isExpanded = !!sectionExpandedState[sIndex];

    sectionEl.className = `section ${isExpanded ? 'active-season' : 'collapsed'}`;

    const headerEl = document.createElement('div');
    headerEl.className = 'section-header';
    headerEl.onclick = () => {
      // Toggle and remember the expanded state for this section
      sectionExpandedState[sIndex] = !sectionExpandedState[sIndex];
      sectionEl.classList.toggle('collapsed', !sectionExpandedState[sIndex]);
      sectionEl.classList.toggle('active-season', sectionExpandedState[sIndex]);
    };

    const listEl = document.createElement('ul');
    listEl.className = 'episode-list';

    let sectionWatchedCount = 0;

    section.episodes.forEach((ep, eIndex) => {
      totalEpisodes++;
      const epId = `${activeShowId}_s${sIndex}_e${eIndex}`;
      allEpisodeIds.push(epId);

      const isWatched = !!watchedState[epId];

      if (isWatched) {
        totalWatched++;
        sectionWatchedCount++;
      }

      const itemEl = document.createElement('li');
      itemEl.id = `item_${epId}`;
      itemEl.className = `episode-item ${isWatched ? 'watched' : ''} ${ep.isFiller ? 'filler' : ''}`;
      itemEl.dataset.watched = isWatched;
      itemEl.dataset.filler = ep.isFiller;

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'checkbox';
      checkbox.checked = isWatched;

      const titleEl = document.createElement('span');
      titleEl.className = 'episode-title';
      titleEl.textContent = ep.title;

      checkbox.addEventListener('click', (e) => {
        e.stopPropagation();
        handleToggle(epId);
      });

      itemEl.addEventListener('click', () => {
        let targetUrl = show.baseUrl;
        const cleanTitle = ep.title.replace(/^#\d+\s*–?\s*/, '').trim();

        if (!targetUrl) {
          targetUrl = `https://www.google.com/search?q=${encodeURIComponent(show.title + ' ' + cleanTitle)}`;
        } else {
          targetUrl = targetUrl.endsWith('/') ? targetUrl + encodeURIComponent(cleanTitle) : targetUrl + '/' + encodeURIComponent(cleanTitle);
        }
        window.open(targetUrl, '_blank');
      });

      itemEl.appendChild(checkbox);
      itemEl.appendChild(titleEl);

      if (ep.isFiller) {
        const badge = document.createElement('span');
        badge.className = 'filler-badge';
        badge.textContent = 'Filler';
        itemEl.appendChild(badge);
      }

      listEl.appendChild(itemEl);
    });

    headerEl.innerHTML = `
      <div class="section-title">
        <span class="section-icon">▼</span>
        <span>${section.title}</span>
      </div>
      <span class="section-counter">${sectionWatchedCount}/${section.episodes.length}</span>
    `;

    sectionEl.appendChild(headerEl);
    sectionEl.appendChild(listEl);
    appContent.appendChild(sectionEl);
  });

  updateProgress(totalWatched, totalEpisodes);
  applyFilters();
}

function handleToggle(targetEpId) {
  const isCurrentlyWatched = !!watchedState[targetEpId];

  if (!isCurrentlyWatched) {
    const targetIndex = allEpisodeIds.indexOf(targetEpId);
    const uncheckPreviousIds = [];

    for (let i = 0; i < targetIndex; i++) {
      const prevId = allEpisodeIds[i];
      if (!watchedState[prevId]) {
        uncheckPreviousIds.push(prevId);
      }
    }

    if (uncheckPreviousIds.length > 0) {
      const confirmCheckAll = confirm(
        `You have ${uncheckPreviousIds.length} unwatched episode(s) before this. Have you watched all previous episodes?`
      );

      if (confirmCheckAll) {
        uncheckPreviousIds.forEach(id => {
          watchedState[id] = true;
        });
      }
    }
    watchedState[targetEpId] = true;
  } else {
    watchedState[targetEpId] = false;
  }

  localStorage.setItem('appWatchedState', JSON.stringify(watchedState));
  renderEpisodes();
}

function scrollToFirstUnwatched() {
  const firstUnwatchedId = allEpisodeIds.find(id => !watchedState[id]);
  if (firstUnwatchedId) {
    const targetElement = document.getElementById(`item_${firstUnwatchedId}`);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }
}

function updateProgress(watched, total) {
  const percentage = total > 0 ? Math.round((watched / total) * 100) : 0;
  document.getElementById('progressBar').style.width = percentage + '%';
  document.getElementById('progressStats').textContent = `${watched} / ${total} watched (${percentage}%)`;
}

function setStatusFilter(filter) {
  currentStatusFilter = filter;
  document.getElementById('filterAll').classList.toggle('active', filter === 'all');
  document.getElementById('filterUnwatched').classList.toggle('active', filter === 'unwatched');
  applyFilters();
}

function setFillerFilter(filter) {
  currentFillerFilter = filter;
  document.getElementById('fillerFilterAll').classList.toggle('active', filter === 'all');
  document.getElementById('fillerFilterCanon').classList.toggle('active', filter === 'canon');
  document.getElementById('fillerFilterOnly').classList.toggle('active', filter === 'filler');
  applyFilters();
}

function applyFilters() {
  const sections = document.querySelectorAll('#episodeContent .section');

  sections.forEach(section => {
    let visibleItems = 0;
    const items = section.querySelectorAll('.episode-item');

    items.forEach(item => {
      const isWatched = item.dataset.watched === 'true';
      const isFiller = item.dataset.filler === 'true';

      const matchesStatus = currentStatusFilter === 'all' || (currentStatusFilter === 'unwatched' && !isWatched);
      const matchesFiller = currentFillerFilter === 'all' || 
                            (currentFillerFilter === 'canon' && !isFiller) || 
                            (currentFillerFilter === 'filler' && isFiller);

      if (matchesStatus && matchesFiller) {
        item.classList.remove('hidden');
        visibleItems++;
      } else {
        item.classList.add('hidden');
      }
    });

    if (visibleItems > 0) {
      section.classList.remove('hidden');
    } else {
      section.classList.add('hidden');
    }
  });
}

function openAddModal() {
  modalMode = 'add';
  document.getElementById('modalTitle').textContent = 'Add New Show';
  document.getElementById('showNameInput').value = '';
  document.getElementById('showNameInput').disabled = false;
  document.getElementById('showUrlInput').value = '';
  document.getElementById('rawListInput').value = '';
  document.getElementById('modalOverlay').classList.remove('hidden');
}

function openLoadModal() {
  modalMode = 'edit';
  const show = shows[activeShowId];
  document.getElementById('modalTitle').textContent = 'Reload Entire Episode List';
  document.getElementById('showNameInput').value = show.title;
  document.getElementById('showNameInput').disabled = true;
  document.getElementById('showUrlInput').value = show.baseUrl || '';
  document.getElementById('rawListInput').value = show.rawData;
  document.getElementById('modalOverlay').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('modalOverlay').classList.add('hidden');
}

function saveShowModal() {
  const name = document.getElementById('showNameInput').value.trim();
  const baseUrl = document.getElementById('showUrlInput').value.trim();
  const rawData = document.getElementById('rawListInput').value.trim();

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
    shows[id] = { id, title: name, baseUrl, rawData };
    localStorage.setItem('appShows', JSON.stringify(shows));
    closeModal();
    openShow(id);
  } else {
    shows[activeShowId].baseUrl = baseUrl;
    shows[activeShowId].rawData = rawData;
    localStorage.setItem('appShows', JSON.stringify(shows));
    closeModal();
    initSectionExpandedState(activeShowId, rawData);
    renderEpisodes();
  }
}

