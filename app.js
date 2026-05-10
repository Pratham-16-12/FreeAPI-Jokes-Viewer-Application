// ========== STATE ==========
const state = {
  jokes: [],
  filtered: [],
  currentPage: 1,
  totalPages: 1,
  totalItems: 0,
  limit: 10,
  filter: 'all',
  search: '',
  viewMode: 'grid',
  currentModalIndex: 0,
  loading: false,
};

// ========== API ==========
const API_BASE = 'https://api.freeapi.app/api/v1/public/randomjokes';

async function fetchJokes(page = 1) {
  state.loading = true;
  showSkeleton();
  hideElement('errorState');
  hideElement('emptyState');
  hideElement('pagination');

  try {
    const res = await fetch(`${API_BASE}?page=${page}&limit=${state.limit}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    const json = await res.json();
    const d = json.data;

    // Strip explicit jokes entirely before storing
    state.jokes = d.data.filter(j => !j.categories.includes('explicit'));
    state.currentPage = d.page;
    state.totalPages = d.totalPages;
    state.totalItems = d.totalItems;

    updateHeaderStats();
    applyFilters();
  } catch (err) {
    showError(err.message || 'Failed to fetch jokes. Check your connection.');
  } finally {
    state.loading = false;
    hideSkeleton();
  }
}

// ========== FILTERS ==========
function applyFilters() {
  let jokes = [...state.jokes];

  // All remaining jokes are already safe (explicit ones removed at fetch time)
  // Filter chip kept as 'all' only — nothing to do here

  // Search filter
  if (state.search.trim()) {
    const q = state.search.toLowerCase();
    jokes = jokes.filter(j => j.content.toLowerCase().includes(q));
  }

  state.filtered = jokes;
  renderJokes();
  updateResultsText();
}

// ========== RENDER JOKES ==========
function renderJokes() {
  const grid = document.getElementById('jokesGrid');

  if (!state.filtered.length) {
    hideElement('jokesGrid');
    showElement('emptyState');
    hideElement('pagination');
    return;
  }

  hideElement('emptyState');
  showElement('jokesGrid');
  grid.className = state.viewMode === 'list' ? 'jokes-grid list-view' : 'jokes-grid';

  grid.innerHTML = state.filtered
    .map((joke, idx) => buildCard(joke, idx))
    .join('');

  // Attach click listeners
  grid.querySelectorAll('.joke-card').forEach(card => {
    card.addEventListener('click', () => {
      const idx = parseInt(card.dataset.index);
      openModal(idx);
    });
  });

  // Staggered animation delay
  grid.querySelectorAll('.joke-card').forEach((card, i) => {
    card.style.animationDelay = `${i * 40}ms`;
  });

  renderPagination();
}

function buildCard(joke, idx) {
  return `
    <article class="joke-card" data-index="${idx}" id="joke-card-${joke.id}" role="button" tabindex="0" aria-label="Joke #${joke.id}">
      <div class="card-top">
        <span class="card-number">#${joke.id}</span>
      </div>
      <div class="card-quote">"</div>
      <p class="card-text">${escapeHtml(joke.content)}</p>
      <div class="card-footer">
        <span class="read-more">Read more →</span>
        <span class="card-action">💬</span>
      </div>
    </article>
  `;
}

// ========== PAGINATION ==========
function renderPagination() {
  const el = document.getElementById('pagination');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const pageNumbers = document.getElementById('pageNumbers');

  // Hide pagination when search is active (client-side filtering)
  if (state.search.trim()) {
    hideElement('pagination');
    return;
  }

  showElement('pagination');
  prevBtn.disabled = state.currentPage <= 1;
  nextBtn.disabled = state.currentPage >= state.totalPages;

  // Build page number buttons (show window of 5)
  const total = state.totalPages;
  const cur = state.currentPage;
  let pages = [];

  if (total <= 7) {
    pages = Array.from({ length: total }, (_, i) => i + 1);
  } else {
    pages = [1];
    if (cur > 3) pages.push('…');
    for (let i = Math.max(2, cur - 1); i <= Math.min(total - 1, cur + 1); i++) pages.push(i);
    if (cur < total - 2) pages.push('…');
    pages.push(total);
  }

  pageNumbers.innerHTML = pages.map(p =>
    p === '…'
      ? `<span class="page-ellipsis">…</span>`
      : `<button class="page-num ${p === cur ? 'active' : ''}" data-page="${p}" id="page-num-${p}">${p}</button>`
  ).join('');

  pageNumbers.querySelectorAll('.page-num').forEach(btn => {
    btn.addEventListener('click', () => goToPage(parseInt(btn.dataset.page)));
  });
}

function goToPage(page) {
  if (page === state.currentPage || page < 1 || page > state.totalPages) return;
  window.scrollTo({ top: 0, behavior: 'smooth' });
  fetchJokes(page);
}

// ========== MODAL ==========
function openModal(idx) {
  state.currentModalIndex = idx;
  const joke = state.filtered[idx];
  if (!joke) return;

  const overlay = document.getElementById('modalOverlay');
  const modalId = document.getElementById('modalId');
  const content = document.getElementById('modalJokeContent');

  modalId.textContent = `Joke #${joke.id}`;
  content.textContent = joke.content;

  overlay.style.display = 'flex';
  document.body.style.overflow = 'hidden';
  document.getElementById('modalClose').focus();
}

function closeModal() {
  document.getElementById('modalOverlay').style.display = 'none';
  document.body.style.overflow = '';
}

function nextModalJoke() {
  const next = state.currentModalIndex + 1;
  if (next < state.filtered.length) openModal(next);
  else if (state.currentPage < state.totalPages) {
    closeModal();
    fetchJokes(state.currentPage + 1);
  } else {
    openModal(0); // wrap around
  }
}

// ========== COPY / SHARE ==========
function copyJoke() {
  const text = document.getElementById('modalJokeContent').textContent;
  navigator.clipboard.writeText(text).then(() => {
    document.getElementById('copyIcon').textContent = '✅';
    showToast('Joke copied to clipboard!');
    setTimeout(() => { document.getElementById('copyIcon').textContent = '📋'; }, 2000);
  }).catch(() => showToast('Copy failed. Try manually.'));
}

function shareJoke() {
  const text = document.getElementById('modalJokeContent').textContent;
  if (navigator.share) {
    navigator.share({ title: 'JokesHub', text, url: window.location.href });
  } else {
    const tweet = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text + '\n\nvia JokesHub')}`;
    window.open(tweet, '_blank');
  }
}

// ========== SHUFFLE ==========
function shuffleJokes() {
  const shuffled = [...state.filtered].sort(() => Math.random() - 0.5);
  state.filtered = shuffled;
  renderJokes();
  showToast('Jokes shuffled! 🔀');
}

// ========== UTILS ==========
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

function showSkeleton() {
  showElement('skeletonGrid');
  hideElement('jokesGrid');
}

function hideSkeleton() { hideElement('skeletonGrid'); }

function showElement(id) {
  const el = document.getElementById(id);
  if (el) el.style.display = '';
}

function hideElement(id) {
  const el = document.getElementById(id);
  if (el) el.style.display = 'none';
}

function showError(msg) {
  hideElement('skeletonGrid');
  hideElement('jokesGrid');
  showElement('errorState');
  document.getElementById('errorMessage').textContent = msg;
}

function updateHeaderStats() {
  document.getElementById('totalJokesCount').innerHTML =
    `<span class="stat-dot"></span> ${state.totalItems.toLocaleString()} Jokes`;
}

function updateResultsText() {
  const el = document.getElementById('resultsText');
  const total = state.filtered.length;
  const pageInfo = state.search ? '' : ` · Page ${state.currentPage} of ${state.totalPages}`;
  el.textContent = `${total} joke${total !== 1 ? 's' : ''}${state.filter !== 'all' ? ` (${state.filter})` : ''}${pageInfo}`;
}

// ========== EVENT LISTENERS ==========
function initEvents() {
  // Search
  const searchInput = document.getElementById('searchInput');
  const clearBtn = document.getElementById('clearSearch');

  searchInput.addEventListener('input', e => {
    state.search = e.target.value;
    clearBtn.style.display = state.search ? 'flex' : 'none';
    applyFilters();
  });

  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    state.search = '';
    clearBtn.style.display = 'none';
    searchInput.focus();
    applyFilters();
  });

  // Filter chips
  document.querySelectorAll('.filter-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      state.filter = chip.dataset.filter;
      applyFilters();
    });
  });

  // View mode
  document.getElementById('viewGrid').addEventListener('click', () => {
    state.viewMode = 'grid';
    document.getElementById('viewGrid').classList.add('active');
    document.getElementById('viewList').classList.remove('active');
    renderJokes();
  });

  document.getElementById('viewList').addEventListener('click', () => {
    state.viewMode = 'list';
    document.getElementById('viewList').classList.add('active');
    document.getElementById('viewGrid').classList.remove('active');
    renderJokes();
  });

  // Shuffle
  document.getElementById('shuffleBtn').addEventListener('click', shuffleJokes);

  // Pagination
  document.getElementById('prevBtn').addEventListener('click', () => goToPage(state.currentPage - 1));
  document.getElementById('nextBtn').addEventListener('click', () => goToPage(state.currentPage + 1));

  // Modal
  document.getElementById('modalClose').addEventListener('click', closeModal);
  document.getElementById('modalOverlay').addEventListener('click', e => {
    if (e.target === document.getElementById('modalOverlay')) closeModal();
  });
  document.getElementById('copyBtn').addEventListener('click', copyJoke);
  document.getElementById('shareBtn').addEventListener('click', shareJoke);
  document.getElementById('nextJokeBtn').addEventListener('click', nextModalJoke);

  // Error retry
  document.getElementById('retryBtn').addEventListener('click', () => fetchJokes(state.currentPage));

  // Reset filters
  document.getElementById('resetFilters').addEventListener('click', () => {
    state.search = '';
    state.filter = 'all';
    document.getElementById('searchInput').value = '';
    document.getElementById('clearSearch').style.display = 'none';
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    document.getElementById('filterAll').classList.add('active');
    applyFilters();
  });

  // Keyboard: ESC closes modal
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowRight' && document.getElementById('modalOverlay').style.display !== 'none') {
      nextModalJoke();
    }
  });

  // Keyboard: Enter on joke card
  document.getElementById('jokesGrid').addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const card = e.target.closest('.joke-card');
      if (card) openModal(parseInt(card.dataset.index));
    }
  });
}

// ========== INIT ==========
document.addEventListener('DOMContentLoaded', () => {
  initEvents();
  fetchJokes(1);
});
