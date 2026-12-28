/* ==========================================================================
   Jia Lin Hau (Monkie) — Interactive Portfolio Scripts
   ========================================================================== */

let pageCleanups = [];

function registerPageCleanup(fn) {
  pageCleanups.push(fn);
}

function runPageCleanups() {
  pageCleanups.forEach(fn => {
    try { fn(); } catch { /* ignore */ }
  });
  pageCleanups = [];
}

function initPageWidgets() {
  initScrollReveal();
  initHeroCanvas();
  initTypingEffect();
  initRLSandbox();
  initScubaWidget();
  initRunningWidget();
  initBoulderingWidget();
  initFilters();
  initWorkToggle();
  initMonkieEasterEgg();
  initScholarStats();
  initStravaTracker();
  initInstagramEmbeds();
}

document.addEventListener('DOMContentLoaded', () => {
  // Persistent shell initializers (run once across soft page navigations)
  initThemeToggle();
  initNavigation();
  initPDFModal();
  initMusicPlayer();
  initSoftNavigation();

  // Page-specific widgets inside <main>
  initPageWidgets();
});

/* ---------- Toast Helper ---------- */
let toastTimer;
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3600);
}

/* ---------- 1. Dark / Light Theme Toggle ---------- */
function initThemeToggle() {
  const html = document.documentElement;
  const toggleBtn = document.getElementById('themeToggle');
  const icon = document.getElementById('themeIcon');

  const saved = localStorage.getItem('monkie-theme');
  if (saved === 'light' || saved === 'dark') {
    html.setAttribute('data-theme', saved);
  }

  function syncIcon() {
    const isDark = html.getAttribute('data-theme') !== 'light';
    icon.className = isDark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  }
  syncIcon();

  toggleBtn?.addEventListener('click', () => {
    const next = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    html.setAttribute('data-theme', next);
    localStorage.setItem('monkie-theme', next);
    syncIcon();
  });
}

/* ---------- 2. Navigation, Scroll Progress & Active Links ---------- */
function initNavigation() {
  const navbar = document.getElementById('navbar');
  const progressBar = document.getElementById('scrollProgress');
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const navLinksWrap = document.getElementById('navLinks');
  const navLinks = document.querySelectorAll('.nav-link');

  mobileBtn?.addEventListener('click', () => {
    navLinksWrap?.classList.toggle('open');
  });

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navLinksWrap?.classList.remove('open');
    });
  });

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (progressBar) progressBar.style.width = `${pct}%`;
    navbar?.classList.toggle('scrolled', scrollTop > 20);
  }, { passive: true });
}

/* ---------- 3. Scroll Reveal ---------- */
function initScrollReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  items.forEach(el => observer.observe(el));
  registerPageCleanup(() => observer.disconnect());
}

/* ---------- 4. Interactive Hero Particle Network Canvas ---------- */
function initHeroCanvas() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let nodes = [];
  let rafId = null;
  let stopped = false;
  const mouse = { x: -9999, y: -9999 };

  function resize() {
    width = canvas.width = canvas.offsetWidth;
    height = canvas.height = canvas.offsetHeight;
    const count = Math.min(58, Math.max(24, Math.floor((width * height) / 19000)));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: Math.random() * 2 + 1.2
    }));
  }

  resize();
  window.addEventListener('resize', resize);

  const hero = document.getElementById('about');
  hero?.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
  hero?.addEventListener('mouseleave', () => {
    mouse.x = -9999;
    mouse.y = -9999;
  });

  function draw() {
    if (stopped) return;
    ctx.clearRect(0, 0, width, height);
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const nodeColor = isLight ? 'rgba(2, 132, 199, 0.45)' : 'rgba(34, 211, 238, 0.55)';
    const lineRGB = isLight ? '2, 132, 199' : '34, 211, 238';

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      n.x += n.vx;
      n.y += n.vy;

      if (n.x < 0 || n.x > width) n.vx *= -1;
      if (n.y < 0 || n.y > height) n.vy *= -1;

      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = nodeColor;
      ctx.fill();

      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j];
        const dist = Math.hypot(n.x - m.x, n.y - m.y);
        if (dist < 130) {
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(m.x, m.y);
          ctx.strokeStyle = `rgba(${lineRGB}, ${(1 - dist / 130) * 0.22})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      const mDist = Math.hypot(n.x - mouse.x, n.y - mouse.y);
      if (mDist < 160) {
        ctx.beginPath();
        ctx.moveTo(n.x, n.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = `rgba(${lineRGB}, ${(1 - mDist / 160) * 0.42})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }

    rafId = requestAnimationFrame(draw);
  }

  draw();

  registerPageCleanup(() => {
    stopped = true;
    if (rafId !== null) cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
  });
}

/* ---------- 5. Hero Typing Effect ---------- */
function initTypingEffect() {
  const el = document.getElementById('typingText');
  if (!el) return;

  const phrases = [
    'Ph.D. in Computer Science (Risk-Averse RL)',
    'Applied AI/ML Senior Associate @ JPMorgan Chase',
    'PADI & NAUI Certified Scuba Diver 🤿',
    'Long-Distance Runner & Marathon Relay Champ 🏃',
    'Weekend Boulderer & Problem Solver 🧗'
  ];

  let pIdx = 0;
  let cIdx = 0;
  let deleting = false;
  let timerId = null;

  function tick() {
    const current = phrases[pIdx];
    if (!deleting) {
      el.textContent = current.slice(0, cIdx + 1);
      cIdx++;
      if (cIdx === current.length) {
        deleting = true;
        timerId = setTimeout(tick, 1800);
        return;
      }
      timerId = setTimeout(tick, 45);
    } else {
      el.textContent = current.slice(0, cIdx - 1);
      cIdx--;
      if (cIdx === 0) {
        deleting = false;
        pIdx = (pIdx + 1) % phrases.length;
        timerId = setTimeout(tick, 320);
        return;
      }
      timerId = setTimeout(tick, 24);
    }
  }

  tick();
  registerPageCleanup(() => clearTimeout(timerId));
}

/* ---------- 6. Interactive Risk-Averse RL Gridworld Sandbox ---------- */
function initRLSandbox() {
  const gridEl = document.getElementById('rlGrid');
  const captionEl = document.getElementById('rlCaption');
  const stepsEl = document.getElementById('rlSteps');
  const riskEl = document.getElementById('rlRisk');
  const runBtn = document.getElementById('rlRunBtn');
  const modeBtns = document.querySelectorAll('[data-rl-mode]');
  if (!gridEl) return;

  // 4 rows x 6 cols = 24 cells (indices 0..23)
  // Row 3 (bottom): Start = 18, Cliff Hazards = 19, 20, 21, 22, Goal = 23
  const HAZARDS = new Set([19, 20, 21, 22]);
  const START = 18;
  const GOAL = 23;

  const PATHS = {
    averse: [18, 12, 6, 0, 1, 2, 3, 4, 5, 11, 17, 23], // safe high road
    neutral: [18, 12, 13, 14, 15, 16, 17, 23]         // cliff-hugging shortcut
  };

  let mode = 'averse';
  let animTimer = null;

  function renderGrid(agentIndex = START, visited = []) {
    const pathSet = new Set(PATHS[mode]);
    const visitedSet = new Set(visited);
    gridEl.innerHTML = '';

    for (let i = 0; i < 24; i++) {
      const cell = document.createElement('div');
      cell.className = 'rl-cell';

      if (HAZARDS.has(i)) {
        cell.classList.add('hazard');
        cell.textContent = '🌋';
        cell.title = 'Tail-risk cliff hazard';
      } else if (i === GOAL) {
        cell.classList.add('goal');
        cell.textContent = '💎';
        cell.title = 'Goal reward';
      } else if (pathSet.has(i)) {
        cell.classList.add(mode === 'averse' ? 'path-safe' : 'path-risky');
        if (visitedSet.has(i)) {
          cell.textContent = '·';
        }
      }

      if (i === agentIndex) {
        cell.classList.add('agent');
        cell.textContent = '🤖';
      }

      gridEl.appendChild(cell);
    }
  }

  function updateCaption() {
    if (mode === 'averse') {
      captionEl.innerHTML = '<strong>Risk-Averse Policy:</strong> Takes the longer, safer route away from the reef cliff (🌋) to avoid catastrophic tail risk.';
      riskEl.textContent = 'Low (0%)';
    } else {
      captionEl.innerHTML = '<strong>Risk-Neutral Policy:</strong> Hugs the cliff edge (🌋) for fewer steps — faster on average, but vulnerable to a random slip!';
      riskEl.textContent = 'High (25%)';
    }
    stepsEl.textContent = String(PATHS[mode].length - 1);
  }

  function runAnimation() {
    clearInterval(animTimer);
    const path = PATHS[mode];
    let step = 0;
    const visited = [];
    renderGrid(path[0], visited);

    animTimer = setInterval(() => {
      step++;
      if (step >= path.length) {
        clearInterval(animTimer);
        return;
      }
      visited.push(path[step - 1]);
      stepsEl.textContent = String(step);
      renderGrid(path[step], visited);
    }, 170);
  }

  modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      modeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      mode = btn.dataset.rlMode;
      updateCaption();
      runAnimation();
    });
  });

  runBtn?.addEventListener('click', runAnimation);

  updateCaption();
  renderGrid(START, []);
  registerPageCleanup(() => clearInterval(animTimer));
}

/* ---------- 7. Hobby Widget 1: Scuba Depth Simulator ---------- */
function initScubaWidget() {
  const stage = document.getElementById('scubaStage');
  const bubblesWrap = document.getElementById('scubaBubbles');
  const slider = document.getElementById('depthSlider');
  const depthVal = document.getElementById('depthValue');
  const depthZone = document.getElementById('depthZone');
  const pressureEl = document.getElementById('pressureReadout');

  if (bubblesWrap) {
    for (let i = 0; i < 14; i++) {
      const b = document.createElement('span');
      b.className = 'bubble';
      const size = 5 + Math.random() * 11;
      b.style.width = `${size}px`;
      b.style.height = `${size}px`;
      b.style.left = `${Math.random() * 94}%`;
      b.style.animationDuration = `${3.2 + Math.random() * 4.5}s`;
      b.style.animationDelay = `${Math.random() * 4}s`;
      bubblesWrap.appendChild(b);
    }
  }

  function updateDepth(m) {
    const depth = Number(m);
    const atm = (depth / 10 + 1).toFixed(1);
    if (depthVal) depthVal.textContent = `${depth}m`;
    if (pressureEl) pressureEl.textContent = `${atm} ATM`;

    if (depth <= 12) {
      depthZone.textContent = 'Sunlit Coral Garden 🐠';
      stage.style.background = 'linear-gradient(180deg, #38bdf8 0%, #0284c7 50%, #0369a1 100%)';
    } else if (depth <= 22) {
      depthZone.textContent = 'Reef Wall & Turtles 🐢';
      stage.style.background = 'linear-gradient(180deg, #0ea5e9 0%, #0369a1 48%, #082f49 100%)';
    } else {
      depthZone.textContent = 'AOW Deep Blue Zone 🦈';
      stage.style.background = 'linear-gradient(180deg, #0369a1 0%, #0c4a6e 45%, #020617 100%)';
    }
  }

  slider?.addEventListener('input', e => updateDepth(e.target.value));
  if (slider) updateDepth(slider.value);
}

/* ---------- 8. Hobby Widget 2: Long-Distance Running ---------- */
function initRunningWidget() {
  const btns = document.querySelectorAll('.run-dist-btn');
  const distDisplay = document.getElementById('runDistDisplay');
  const metaDisplay = document.getElementById('runMetaDisplay');
  const runPath = document.getElementById('runPath');

  const paths = {
    '10K': 'M 18 165 C 90 140, 140 130, 195 100 C 250 72, 295 85, 348 56',
    'Half': 'M 18 165 C 70 155, 85 95, 135 110 C 185 125, 215 65, 265 82 C 300 94, 325 58, 348 48',
    'Full': 'M 18 170 C 55 120, 95 150, 130 92 C 165 40, 210 135, 255 75 C 295 30, 322 72, 348 38'
  };

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      if (distDisplay) distDisplay.textContent = btn.dataset.km;
      if (metaDisplay) metaDisplay.textContent = btn.dataset.meta;

      if (runPath) {
        runPath.setAttribute('d', paths[btn.dataset.dist] || paths.Half);
        runPath.style.transition = 'none';
        runPath.style.strokeDashoffset = '420';
        requestAnimationFrame(() => {
          runPath.style.transition = 'stroke-dashoffset 0.9s ease';
          runPath.style.strokeDashoffset = '0';
        });
      }
    });
  });
}

/* ---------- 9. Hobby Widget 3: Interactive Bouldering Wall ---------- */
function initBoulderingWidget() {
  const holds = document.querySelectorAll('#climbingWall .hold');
  const progressEl = document.getElementById('boulderProgress');
  const statusEl = document.getElementById('boulderStatus');
  const resetBtn = document.getElementById('boulderReset');
  const litSet = new Set();

  function updateBoulderUI() {
    const count = litSet.size;
    if (progressEl) progressEl.textContent = `${count} / ${holds.length} Holds`;
    if (count === 0) {
      statusEl.textContent = 'Tap the holds to send the route!';
    } else if (count < holds.length) {
      statusEl.textContent = `Nice beta! ${holds.length - count} move${holds.length - count > 1 ? 's' : ''} left...`;
    } else {
      statusEl.textContent = '🎉 TOPPED OUT! Clean V4 send!';
      showToast('🧗 Clean send! Route-reading = real-life MDP planning.');
    }
  }

  holds.forEach(hold => {
    hold.addEventListener('click', () => {
      const step = hold.dataset.step;
      if (litSet.has(step)) {
        litSet.delete(step);
        hold.classList.remove('lit');
      } else {
        litSet.add(step);
        hold.classList.add('lit');
      }
      updateBoulderUI();
    });
  });

  resetBtn?.addEventListener('click', () => {
    litSet.clear();
    holds.forEach(h => h.classList.remove('lit'));
    updateBoulderUI();
  });
}

/* ---------- 10. Publication & Project Filters ---------- */
function initFilters() {
  const pubBtns = document.querySelectorAll('#pubFilterBar .filter-btn');
  const pubCards = document.querySelectorAll('#pubList .pub-card');

  pubBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      pubBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      pubCards.forEach(card => {
        const match = filter === 'all' || card.dataset.venue === filter;
        card.style.display = match ? '' : 'none';
      });
    });
  });

  const projBtns = document.querySelectorAll('#projFilterBar .filter-btn');
  const projCards = document.querySelectorAll('#projectsGrid .project-card');
  const projGroups = document.querySelectorAll('#projectsGrid [data-project-group]');

  projBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      projBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      projCards.forEach(card => {
        const cats = (card.dataset.cat || '').split(' ');
        const match = filter === 'all' || cats.includes(filter);
        card.style.display = match ? '' : 'none';
      });
      projGroups.forEach(group => {
        const hasVisible = Array.from(group.querySelectorAll('.project-card'))
          .some(c => c.style.display !== 'none');
        group.style.display = hasVisible ? '' : 'none';
      });
    });
  });

  const newsBtns = document.querySelectorAll('#newsFilterBar .filter-btn');
  const newsItems = document.querySelectorAll('#newsList .news-item');
  const newsEmptyEl = document.getElementById('newsEmpty');
  const toggleNewsBtn = document.getElementById('toggleNewsBtn');
  const selectedNewsCats = new Set(Array.from(newsBtns).map(b => b.dataset.filter));
  let showArchivedNews = false;

  function applyNewsFilter() {
    newsBtns.forEach(b => b.classList.toggle('active', selectedNewsCats.has(b.dataset.filter)));

    let hiddenArchiveCount = 0;
    let matchingArchiveCount = 0;
    let visibleCount = 0;

    newsItems.forEach(item => {
      const catMatch = selectedNewsCats.has(item.dataset.newsCat);
      const isArchive = item.dataset.newsArchive === 'true';
      if (isArchive && catMatch) matchingArchiveCount++;

      const visible = catMatch && (!isArchive || showArchivedNews);
      if (isArchive && catMatch && !visible) hiddenArchiveCount++;
      if (visible) visibleCount++;

      item.style.display = visible ? '' : 'none';
      if (visible) item.classList.add('visible');
    });

    if (newsEmptyEl) {
      newsEmptyEl.style.display = visibleCount === 0 ? '' : 'none';
    }

    if (toggleNewsBtn) {
      if (matchingArchiveCount === 0) {
        toggleNewsBtn.style.display = 'none';
      } else {
        toggleNewsBtn.style.display = '';
        toggleNewsBtn.innerHTML = showArchivedNews
          ? '<i class="fa-solid fa-chevron-up"></i> Show Less'
          : `<i class="fa-solid fa-chevron-down"></i> View More News (${hiddenArchiveCount} earlier)`;
      }
    }
  }

  newsBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      if (selectedNewsCats.has(filter)) {
        selectedNewsCats.delete(filter);
      } else {
        selectedNewsCats.add(filter);
      }
      applyNewsFilter();
    });
  });

  toggleNewsBtn?.addEventListener('click', () => {
    showArchivedNews = !showArchivedNews;
    applyNewsFilter();
  });

  if (newsItems.length > 0) {
    applyNewsFilter();
  }

  const raceBtns = document.querySelectorAll('#raceFilterBar .filter-btn');
  const raceRows = document.querySelectorAll('#raceTableBody tr');

  raceBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      raceBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      raceRows.forEach(row => {
        const match = filter === 'all' || row.dataset.raceType === filter;
        row.style.display = match ? '' : 'none';
      });
    });
  });
}

/* ---------- 11. Collapsible Earlier Work ---------- */
function initWorkToggle() {
  const btn = document.getElementById('toggleWorkBtn');
  const extra = document.getElementById('earlierWork');
  if (!btn || !extra) return;

  btn.addEventListener('click', () => {
    const isOpen = extra.classList.toggle('open');
    btn.innerHTML = isOpen
      ? '<i class="fa-solid fa-chevron-up"></i> Hide Earlier Roles'
      : '<i class="fa-solid fa-chevron-down"></i> Show Earlier Leadership & Roles';
  });
}

/* ---------- 12. PDF Preview Modal ---------- */
function ensurePDFModal() {
  let modal = document.getElementById('pdfModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.className = 'modal-backdrop';
    modal.id = 'pdfModal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'pdfModalTitle');
    modal.innerHTML = `
      <div class="modal-dialog">
        <div class="modal-header">
          <div class="modal-title" id="pdfModalTitle">Document Preview</div>
          <div class="modal-actions">
            <a class="chip-link" id="pdfModalDownload" href="#" target="_blank" rel="noopener">
              <i class="fa-solid fa-arrow-up-right-from-square"></i> Open in New Tab
            </a>
            <button class="icon-btn" id="pdfModalClose" aria-label="Close document preview" type="button">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>
        <div class="modal-body">
          <iframe id="pdfModalFrame" title="PDF Preview"></iframe>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }
  return modal;
}

function initPDFModal() {
  const modal = ensurePDFModal();
  const closeBtn = document.getElementById('pdfModalClose');
  const frame = document.getElementById('pdfModalFrame');

  function closeModal() {
    modal?.classList.remove('open');
    if (frame) frame.src = '';
    document.body.style.overflow = '';
  }

  closeBtn?.addEventListener('click', closeModal);
  modal?.addEventListener('click', e => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal?.classList.contains('open')) {
      closeModal();
    }
  });
}

window.openPDFModal = function (pdfUrl, title) {
  const modal = document.getElementById('pdfModal');
  const frame = document.getElementById('pdfModalFrame');
  const titleEl = document.getElementById('pdfModalTitle');
  const dlLink = document.getElementById('pdfModalDownload');

  if (!modal || !frame) return;
  if (titleEl) titleEl.textContent = title || 'Document Preview';
  if (dlLink) dlLink.href = pdfUrl;
  frame.src = pdfUrl;
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
};

/* ---------- 13. Monkie Easter Egg ---------- */
function initMonkieEasterEgg() {
  const eggBtn = document.getElementById('monkieEgg');
  if (!eggBtn) return;

  const facts = [
    '🐒 Fun fact: I speak English, Mandarin, Cantonese, Malay, Hakka & Hokkien!',
    '🤿 Fun fact: 3× dive certified — PADI Open Water (2012), PADI Advanced Open Water (2013) & NAUI Open Water (2019)!',
    '🏃 Fun fact: Won 1st Place Co-ed Relay at the 2016 Manchester City Marathon!',
    '🧗 Fun fact: Bouldering route-reading is basically solving a finite-horizon MDP.',
    '🏆 Fun fact: Received the AISTATS 2025 Best Reviewer Award!'
  ];
  let idx = 0;

  eggBtn.addEventListener('click', () => {
    showToast(facts[idx % facts.length]);
    idx++;
  });
}

/* ---------- 14. Auto-Updated Google Scholar Citation Count ---------- */
async function initScholarStats() {
  const countEl = document.getElementById('scholarCitations');
  const subLabelEl = document.getElementById('scholarSubLabel');
  const pillCountEl = document.getElementById('scholarPillCount');
  if (!countEl && !pillCountEl) return;

  try {
    const res = await fetch('assets/data/scholar.json', { cache: 'no-cache' });
    if (!res.ok) return;
    const data = await res.json();
    if (typeof data.citations === 'number') {
      const formatted = data.citations.toLocaleString();
      if (countEl) countEl.textContent = formatted;
      if (pillCountEl) pillCountEl.textContent = formatted;
      if (subLabelEl && data.h_index != null) {
        subLabelEl.textContent = `Google Scholar Citations · h-index ${data.h_index}`;
      }
    }
  } catch {
    // Gracefully keep static HTML fallback when opened directly via file://
  }
}

/* ---------- 14b. Auto-Updated 2026–2027 Running Log Dashboard ---------- */
async function initStravaTracker() {
  const milesEl = document.getElementById('stravaTotalMiles');
  if (!milesEl) return;

  const kmEl = document.getElementById('stravaTotalKm');
  const runsEl = document.getElementById('stravaTotalRuns');
  const longestEl = document.getElementById('stravaLongestRun');
  const paceEl = document.getElementById('stravaAvgPace');
  const hrEl = document.getElementById('stravaAvgHr');
  const badgeEl = document.getElementById('stravaUpdatedBadge');
  const emptyEl = document.getElementById('stravaEmptyState');
  const dashEl = document.getElementById('stravaDashboard');
  const chartEl = document.getElementById('stravaMonthlyChart');
  const tableEl = document.getElementById('stravaMonthlyTable');
  const tabsWrap = document.getElementById('monthlyMetricTabs');
  const listEl = document.getElementById('stravaRecentRuns');

  function renderMonthlyLinePlot(months, metric) {
    if (!chartEl) return;
    const valid = months.filter(m => {
      if (metric === 'miles') return typeof m.miles === 'number';
      if (metric === 'pace') return typeof m.pace_sec === 'number' && m.pace_sec > 0;
      if (metric === 'hr') return typeof m.avg_hr === 'number' && m.avg_hr > 0;
      return false;
    });

    if (valid.length === 0) {
      chartEl.innerHTML = '<p style="font-size:0.84rem;color:var(--text-muted);padding:1.5rem 0;text-align:center;">No data recorded for this metric yet.</p>';
      return;
    }

    const W = 520;
    const H = 195;
    const padL = 34;
    const padR = 34;
    const padT = 28;
    const padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const rawVals = valid.map(m => (metric === 'miles' ? m.miles : metric === 'pace' ? m.pace_sec : m.avg_hr));
    let minV = Math.min(...rawVals);
    let maxV = Math.max(...rawVals);
    if (metric === 'miles') minV = 0;
    if (maxV === minV) {
      maxV = minV + (metric === 'miles' ? 10 : 20);
      minV = Math.max(0, minV - (metric === 'miles' ? 0 : 20));
    }

    const color = metric === 'miles' ? 'var(--accent-cyan)' : metric === 'pace' ? 'var(--accent-purple)' : 'var(--accent-coral)';

    const pts = valid.map((m, i) => {
      const x = valid.length === 1 ? padL + plotW / 2 : padL + (i / (valid.length - 1)) * plotW;
      const v = rawVals[i];
      // For pace, lower seconds = faster -> plot higher on Y axis
      const ratio = metric === 'pace'
        ? (maxV - v) / (maxV - minV)
        : (v - minV) / (maxV - minV);
      const y = padT + (1 - ratio) * plotH;
      const label = metric === 'miles'
        ? `${m.miles} mi`
        : metric === 'pace'
          ? (m.pace_mi || '').replace(' /mi', '')
          : `${m.avg_hr} bpm`;
      const tooltip = `${m.month}: ${m.miles} mi · ${m.pace_mi || '—'} · ${m.avg_hr ? m.avg_hr + ' bpm' : '—'}`;
      return { x, y, month: m.month, label, tooltip };
    });

    const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    const areaD = pts.length > 1
      ? `${lineD} L ${pts[pts.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
      : '';

    const gridLines = [0, 0.5, 1].map(f => {
      const y = (padT + f * plotH).toFixed(1);
      return `<line class="monthly-grid-line" x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" />`;
    }).join('');

    const dotsSvg = pts.map(p => `
      <g>
        <title>${p.tooltip}</title>
        <circle class="monthly-dot" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" style="stroke:${color};" />
        <text class="monthly-val-lbl" x="${p.x.toFixed(1)}" y="${(p.y - 10).toFixed(1)}">${p.label}</text>
        <text class="monthly-axis-lbl" x="${p.x.toFixed(1)}" y="${(H - 8).toFixed(1)}">${p.month}</text>
      </g>
    `).join('');

    chartEl.innerHTML = `
      <svg class="monthly-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Monthly running ${metric} line plot">
        <defs>
          <linearGradient id="monthlyLineGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${color}" stop-opacity="0.28" />
            <stop offset="100%" stop-color="${color}" stop-opacity="0.01" />
          </linearGradient>
        </defs>
        ${gridLines}
        ${areaD ? `<path class="monthly-area-path" d="${areaD}" />` : ''}
        ${pts.length > 1 ? `<path class="monthly-line-path" d="${lineD}" style="stroke:${color};" />` : ''}
        ${dotsSvg}
      </svg>
    `;
  }

  try {
    const res = await fetch('assets/data/running_2027.json', { cache: 'no-cache' });
    if (!res.ok) return;
    const data = await res.json();

    const totalRuns = Number(data.total_runs) || 0;
    milesEl.textContent = `${data.total_miles ?? 0} mi`;
    if (kmEl) kmEl.textContent = `${data.total_km ?? 0} km logged`;
    if (runsEl) runsEl.textContent = String(totalRuns);
    if (longestEl) longestEl.textContent = totalRuns > 0 ? `${data.longest_miles} mi` : '—';
    if (paceEl) paceEl.textContent = data.avg_pace_mi || '—';
    if (hrEl) hrEl.textContent = data.avg_hr ? `${data.avg_hr} bpm` : '—';

    if (badgeEl) {
      badgeEl.innerHTML = totalRuns > 0
        ? `<i class="fa-solid fa-bolt"></i> Updated ${data.updated_at}`
        : `<i class="fa-solid fa-bolt"></i> 2026–2027 Log`;
    }

    if (totalRuns === 0) {
      if (emptyEl) emptyEl.style.display = '';
      if (dashEl) dashEl.style.display = 'none';
      return;
    }

    if (emptyEl) emptyEl.style.display = 'none';
    if (dashEl) dashEl.style.display = '';

    const months = Array.isArray(data.monthly_stats) ? data.monthly_stats : [];
    renderMonthlyLinePlot(months, 'miles');

    if (tabsWrap) {
      const tabBtns = tabsWrap.querySelectorAll('.metric-tab');
      tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          tabBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          renderMonthlyLinePlot(months, btn.dataset.metric);
        });
      });
    }

    if (tableEl) {
      tableEl.innerHTML = '';
      [...months].reverse().forEach(m => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><strong>${m.month}</strong></td>
          <td>${m.miles} mi</td>
          <td>${m.pace_mi || '—'}</td>
          <td>${m.avg_hr ? `${m.avg_hr} bpm` : '—'}</td>
        `;
        tableEl.appendChild(tr);
      });
    }

    if (listEl && Array.isArray(data.recent_runs)) {
      listEl.innerHTML = '';
      data.recent_runs.forEach(run => {
        const a = document.createElement('a');
        a.className = 'recent-run-row';
        a.href = run.url || (run.id ? `https://intervals.icu/activities/${run.id}` : '#');
        a.target = '_blank';
        a.rel = 'noopener';
        const hrPart = run.avg_hr ? ` · ${run.avg_hr} bpm` : '';
        a.innerHTML = `
          <div>
            <div class="recent-run-title"></div>
            <div class="recent-run-date">${run.date || ''} · ${run.moving_time || ''}</div>
          </div>
          <div class="recent-run-metrics">
            <strong>${run.miles} mi</strong><br/>
            <span>${run.pace_mi || ''}${hrPart}</span>
          </div>
        `;
        a.querySelector('.recent-run-title').textContent = run.name || 'Run';
        listEl.appendChild(a);
      });
    }
  } catch {
    // Keep clean default state when opened offline via file://
  }
}

/* ---------- 15. Header Ambient Music Player (Default OFF) ---------- */
function initMusicPlayer() {
  const widget = document.getElementById('musicWidget');
  if (!widget) return;

  const TRACKS = [
    'A Melody for You',
    'A Secret Kept in the Breeze',
    'After the Streetlights Dim',
    'Beneath the Lantern Glow',
    'Drifting Through Silver Clouds',
    'Footsteps in the Rain',
    'Midnight Courtyard Bells',
    'Paper Lanterns at Dusk',
    'Starlight Nocturne',
    'Sunsets in December',
    'The Day You Left',
    'The Silence Between Us',
    'When the Lights Fade',
    'Whispers on the Wind',
    'Wind Chimes at Midnight',
    'Winter Horizon'
  ];

  const toggleBtn = document.getElementById('musicToggleBtn');
  const headerLabel = document.getElementById('musicHeaderLabel');
  const nextBtn = document.getElementById('musicNextBtn');
  const menuBtn = document.getElementById('musicMenuBtn');
  const closeBtn = document.getElementById('musicCloseBtn');
  const popover = document.getElementById('musicPopover');
  const statusLabel = document.getElementById('musicStatusLabel');
  const nowTitle = document.getElementById('musicNowTitle');
  const progressBar = document.getElementById('musicProgressBar');
  const progressFill = document.getElementById('musicProgressFill');
  const curTimeEl = document.getElementById('musicCurrentTime');
  const durEl = document.getElementById('musicDuration');
  const shuffleBtn = document.getElementById('musicShuffleBtn');
  const prevBtn = document.getElementById('musicPrevBtn');
  const popPlayBtn = document.getElementById('musicPopPlayBtn');
  const popPlayIcon = document.getElementById('musicPopPlayIcon');
  const popNextBtn = document.getElementById('musicPopNextBtn');
  const volumeInput = document.getElementById('musicVolume');
  const trackListEl = document.getElementById('musicTrackList');

  const STORAGE_KEY = 'monkie-music-state';
  const audio = new Audio();
  audio.preload = 'none';

  let state = {
    index: 0,
    enabled: false, // Defaulted to OFF on first visit
    shuffle: false,
    volume: 0.35,
    time: 0
  };

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved && typeof saved === 'object') {
      if (Number.isInteger(saved.index) && saved.index >= 0 && saved.index < TRACKS.length) {
        state.index = saved.index;
      }
      if (typeof saved.enabled === 'boolean') state.enabled = saved.enabled;
      if (typeof saved.shuffle === 'boolean') state.shuffle = saved.shuffle;
      if (typeof saved.volume === 'number' && saved.volume >= 0 && saved.volume <= 1) {
        state.volume = saved.volume;
      }
      if (typeof saved.time === 'number' && saved.time >= 0) state.time = saved.time;
    }
  } catch {
    // Keep clean defaults
  }

  audio.volume = state.volume;
  if (volumeInput) volumeInput.value = String(state.volume);
  shuffleBtn?.classList.toggle('active', state.shuffle);

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        index: state.index,
        enabled: state.enabled,
        shuffle: state.shuffle,
        volume: state.volume,
        time: audio.currentTime || state.time || 0
      }));
    } catch {
      // Ignore storage errors
    }
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  function trackUrl(idx) {
    return `assets/music/${encodeURIComponent(TRACKS[idx] + '.mp3')}`;
  }

  function renderTrackList() {
    if (!trackListEl) return;
    trackListEl.innerHTML = '';
    TRACKS.forEach((title, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `music-track-item${idx === state.index ? ' active' : ''}`;
      btn.innerHTML = `<span>${idx + 1}. ${title}</span>${idx === state.index ? '<i class="fa-solid fa-volume-high"></i>' : ''}`;
      btn.addEventListener('click', () => {
        loadTrack(idx, true);
      });
      trackListEl.appendChild(btn);
    });
  }

  function updateUI() {
    const isPlaying = !audio.paused;
    const title = TRACKS[state.index];
    widget.classList.toggle('playing', isPlaying);
    if (headerLabel) headerLabel.textContent = isPlaying ? title : 'Music: Off';
    if (nowTitle) nowTitle.textContent = title;
    if (statusLabel) statusLabel.textContent = isPlaying ? `Playing · ${state.index + 1}/${TRACKS.length}` : 'Off · Click Play to Listen';
    if (popPlayIcon) popPlayIcon.className = isPlaying ? 'fa-solid fa-pause' : 'fa-solid fa-play';
    renderTrackList();
  }

  function loadTrack(idx, autoPlay = false, seekTime = 0) {
    state.index = (idx + TRACKS.length) % TRACKS.length;
    state.time = seekTime;
    audio.src = trackUrl(state.index);
    if (progressFill) progressFill.style.width = '0%';
    if (curTimeEl) curTimeEl.textContent = formatTime(seekTime);
    if (durEl) durEl.textContent = '0:00';

    if (seekTime > 0) {
      const applySeek = () => {
        if (Number.isFinite(audio.duration) && seekTime < audio.duration) {
          audio.currentTime = seekTime;
        }
        audio.removeEventListener('loadedmetadata', applySeek);
      };
      audio.addEventListener('loadedmetadata', applySeek);
    }

    if (autoPlay) {
      state.enabled = true;
      audio.play().then(() => {
        updateUI();
        saveState();
      }).catch(() => {
        // Browser blocked autoplay until user clicks
        state.enabled = false;
        updateUI();
        saveState();
      });
    } else {
      updateUI();
      saveState();
    }
  }

  function togglePlay() {
    if (audio.paused) {
      if (!audio.src) {
        loadTrack(state.index, true, state.time);
        return;
      }
      state.enabled = true;
      audio.play().then(() => {
        updateUI();
        saveState();
      }).catch(() => {
        state.enabled = false;
        updateUI();
      });
    } else {
      audio.pause();
      state.enabled = false;
      updateUI();
      saveState();
    }
  }

  function nextTrack(forcePlay = false) {
    let nextIdx;
    if (state.shuffle && TRACKS.length > 1) {
      do {
        nextIdx = Math.floor(Math.random() * TRACKS.length);
      } while (nextIdx === state.index);
    } else {
      nextIdx = (state.index + 1) % TRACKS.length;
    }
    loadTrack(nextIdx, forcePlay || !audio.paused, 0);
  }

  function prevTrack() {
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    loadTrack(state.index - 1, !audio.paused, 0);
  }

  toggleBtn?.addEventListener('click', togglePlay);
  popPlayBtn?.addEventListener('click', togglePlay);
  nextBtn?.addEventListener('click', () => nextTrack(true));
  popNextBtn?.addEventListener('click', () => nextTrack(true));
  prevBtn?.addEventListener('click', prevTrack);

  shuffleBtn?.addEventListener('click', () => {
    state.shuffle = !state.shuffle;
    shuffleBtn.classList.toggle('active', state.shuffle);
    saveState();
  });

  menuBtn?.addEventListener('click', e => {
    e.stopPropagation();
    popover?.classList.toggle('open');
  });

  closeBtn?.addEventListener('click', () => popover?.classList.remove('open'));

  document.addEventListener('click', e => {
    if (popover?.classList.contains('open') && !widget.contains(e.target)) {
      popover.classList.remove('open');
    }
  });

  volumeInput?.addEventListener('input', e => {
    state.volume = Number(e.target.value);
    audio.volume = state.volume;
    saveState();
  });

  progressBar?.addEventListener('click', e => {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
    const rect = progressBar.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    audio.currentTime = ratio * audio.duration;
  });

  audio.addEventListener('timeupdate', () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      const pct = (audio.currentTime / audio.duration) * 100;
      if (progressFill) progressFill.style.width = `${pct}%`;
      if (curTimeEl) curTimeEl.textContent = formatTime(audio.currentTime);
      if (durEl) durEl.textContent = formatTime(audio.duration);
    }
  });

  audio.addEventListener('loadedmetadata', () => {
    if (durEl) durEl.textContent = formatTime(audio.duration);
  });

  audio.addEventListener('ended', () => nextTrack(true));
  window.addEventListener('beforeunload', saveState);

  // Initialize: stay OFF by default; only attempt resume if user previously turned it ON
  if (state.enabled) {
    loadTrack(state.index, true, state.time);
  } else {
    updateUI();
  }
}

/* ---------- 16. Instagram Embeds Loader (Works after Soft Page Swaps) ---------- */
function initInstagramEmbeds() {
  if (!document.querySelector('main .instagram-media')) return;
  if (window.instgrm && window.instgrm.Embeds) {
    window.instgrm.Embeds.process();
    return;
  }
  if (!document.querySelector('script[src*="instagram.com/embed.js"]')) {
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.instagram.com/embed.js';
    document.body.appendChild(script);
  }
}

/* ---------- 17. Seamless Soft Page Navigation (PJAX — Zero Music Stutter) ---------- */
function initSoftNavigation() {
  // Browsers block fetch() on file:// URLs; gracefully keep native navigation offline
  if (window.location.protocol === 'file:' || !window.history?.pushState) return;

  const pageCache = new Map();
  let navToken = 0;
  let lastPathname = window.location.pathname;

  function resolveActiveNavFile(pathname) {
    const last = pathname.split('/').pop() || 'index.html';
    if (last === '' || last === 'index.html') return 'index.html';
    if (last === 'diving.html' || last === 'running.html') return 'hobby.html';
    return last;
  }

  function updateActiveNav(pathname) {
    const activeFile = resolveActiveNavFile(pathname);
    document.querySelectorAll('.nav-link').forEach(link => {
      const href = (link.getAttribute('href') || '').split('#')[0];
      link.classList.toggle('active', href === activeFile);
    });
  }

  async function fetchPageHTML(urlStr) {
    if (pageCache.has(urlStr)) return pageCache.get(urlStr);
    const res = await fetch(urlStr, { credentials: 'same-origin' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();
    pageCache.set(urlStr, html);
    return html;
  }

  async function navigateTo(targetUrl, pushHistory = true) {
    const url = new URL(targetUrl, window.location.href);
    const cacheKey = `${url.origin}${url.pathname}${url.search}`;
    const mainEl = document.querySelector('main');
    if (!mainEl) {
      window.location.href = url.href;
      return;
    }

    const myToken = ++navToken;
    mainEl.classList.add('page-swapping');

    try {
      const html = await fetchPageHTML(cacheKey);
      if (myToken !== navToken) return; // A newer navigation superseded this one

      const parser = new DOMParser();
      const nextDoc = parser.parseFromString(html, 'text/html');
      const nextMain = nextDoc.querySelector('main');
      if (!nextMain) throw new Error('Missing <main> element');

      // Clean up old page timers / observers / canvas loop before replacing DOM
      runPageCleanups();

      mainEl.innerHTML = nextMain.innerHTML;
      if (nextDoc.title) document.title = nextDoc.title;

      const nextDesc = nextDoc.querySelector('meta[name="description"]')?.getAttribute('content');
      const curDesc = document.querySelector('meta[name="description"]');
      if (nextDesc && curDesc) curDesc.setAttribute('content', nextDesc);

      if (pushHistory) {
        history.pushState({ url: url.href }, '', url.href);
      }
      lastPathname = url.pathname;

      updateActiveNav(url.pathname);
      document.getElementById('navLinks')?.classList.remove('open');

      // Re-initialize widgets on the newly swapped <main>
      initPageWidgets();

      // Scroll to hash target or top of page
      if (url.hash) {
        const targetEl = document.querySelector(url.hash);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'instant' });
        }
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }

      const progressBar = document.getElementById('scrollProgress');
      if (progressBar && !url.hash) progressBar.style.width = '0%';
    } catch {
      window.location.href = url.href;
      return;
    } finally {
      if (myToken === navToken) {
        requestAnimationFrame(() => mainEl.classList.remove('page-swapping'));
      }
    }
  }

  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }
    const link = e.target.closest('a[href]');
    if (!link) return;
    if (link.hasAttribute('download') || (link.target && link.target !== '_self')) return;

    const rawHref = link.getAttribute('href');
    if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:') || rawHref.startsWith('javascript:')) {
      return;
    }

    let url;
    try {
      url = new URL(link.href, window.location.href);
    } catch {
      return;
    }

    if (url.origin !== window.location.origin) return;

    // Only intercept HTML page navigations (not PDFs or binary assets)
    const path = url.pathname;
    const isHtmlPage = path.endsWith('/') || path.endsWith('.html');
    if (!isHtmlPage) return;

    // Same page with hash -> let native anchor scrolling handle it
    if (url.pathname === window.location.pathname && url.search === window.location.search) {
      if (url.hash) return;
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    e.preventDefault();
    navigateTo(url.href, true);
  });

  window.addEventListener('popstate', () => {
    if (window.location.pathname === lastPathname) return;
    navigateTo(window.location.href, false);
  });
}
