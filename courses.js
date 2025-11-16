// js/courses.js
(async function(){
  const API = 'http://localhost:5000/api'; // <-- changed to backend API
  const grid = document.getElementById('coursesGrid');
  const providerFilter = document.getElementById('providerFilter');
  const qInput = document.getElementById('q');
  const clearBtn = document.getElementById('clearBtn');
  const tabsRoot = document.getElementById('tabs');

  let courses = [];
  let activeTab = 'all'; // all | free | paid | beginner | intermediate | advanced | popular

  async function load() {
    try {
      const res = await fetch(`${API}/courses`); // <-- fetch from backend API
      if(!res.ok) throw new Error('Failed to load course data');
      courses = await res.json();
      populateProviders();
      render(applyFilters(courses));
      bindTabs();
    } catch (err) {
      grid.innerHTML = '<p style="color:var(--danger)">Could not load courses. Check console for details.</p>';
      console.error(err);
    }
  }

  function populateProviders(){
    const providers = Array.from(new Set(courses.map(c=>c.provider))).sort();
    providers.forEach(p=>{
      const opt = document.createElement('option');
      opt.value = p;
      opt.textContent = p;
      providerFilter.appendChild(opt);
    });
  }

  function createCard(course){
    const card = document.createElement('article');
    card.className = 'course-card';

    const detailUrl = `course.html?id=${encodeURIComponent(course.id)}`;
    card.innerHTML = `
      <a href="${detailUrl}" style="text-decoration:none;color:inherit;">
        <img src="${escapeHtml(course.image)}" alt="${escapeHtml(course.title)}">
      </a>
      <div class="course-body">
        <a href="${detailUrl}" style="text-decoration:none;color:inherit;">
          <h3 class="course-title">${escapeHtml(course.title)}</h3>
        </a>
        <p class="course-desc">${escapeHtml(course.description)}</p>
      </div>
      <div class="course-footer">
        <div>
          <span class="pill">${escapeHtml(course.provider)}</span>
          <span style="margin-left:8px;color:var(--muted-2)">${escapeHtml(course.price)}</span>
        </div>
        <div>
          <a class="goto-btn" href="${detailUrl}">View</a>
        </div>
      </div>
    `;
    return card;
  }

  function render(list){
    grid.innerHTML = '';
    if(!list.length){
      grid.innerHTML = '<p style="color:var(--muted-2)">No courses found.</p>';
      return;
    }

    // if popular tab: sort by click count desc
    if(activeTab === 'popular'){
      list = list.slice().sort((a,b) => getClicks(b.id) - getClicks(a.id));
    }

    const frag = document.createDocumentFragment();
    list.forEach(c => frag.appendChild(createCard(c)));
    grid.appendChild(frag);
  }

  function applyFilters(){
    const q = (qInput?.value || '').trim().toLowerCase();
    const prov = (providerFilter?.value || '').trim();

    // start from full list and apply tab filter, provider, and search
    let filtered = courses.slice();

    // Tab filters
    switch(activeTab){
      case 'free':
        filtered = filtered.filter(c => (c.price||'').toLowerCase().includes('free'));
        break;
      case 'paid':
        filtered = filtered.filter(c => !( (c.price||'').toLowerCase().includes('free') ));
        break;
      case 'beginner':
        filtered = filtered.filter(c => (c.level||'').toLowerCase().includes('beginner'));
        break;
      case 'intermediate':
        filtered = filtered.filter(c => (c.level||'').toLowerCase().includes('intermediate'));
        break;
      case 'advanced':
        filtered = filtered.filter(c => (c.level||'').toLowerCase().includes('advanced'));
        break;
      case 'popular':
        // keep all, but render sorts by clicks
        break;
      case 'all':
      default:
        // no extra filter
        break;
    }

    // provider filter
    if(prov){
      filtered = filtered.filter(c => c.provider === prov);
    }

    // search filter
    if(q){
      filtered = filtered.filter(c => {
        const inTitle = (c.title||'').toLowerCase().includes(q);
        const inDesc = (c.description||'').toLowerCase().includes(q);
        const inProvider = (c.provider||'').toLowerCase().includes(q);
        return inTitle || inDesc || inProvider;
      });
    }

    return filtered;
  }

  // Tab click handling
  function bindTabs(){
    if(!tabsRoot) return;
    tabsRoot.addEventListener('click', (e)=>{
      const t = e.target.closest('.tab');
      if(!t) return;
      setActiveTab(t.dataset.tab);
    });
    // allow keyboard enter on tabs
    tabsRoot.addEventListener('keydown', (e)=>{
      if(e.key === 'Enter' || e.key === ' '){
        const t = e.target.closest('.tab');
        if(t) setActiveTab(t.dataset.tab);
      }
    });
  }

  function setActiveTab(tabKey){
    activeTab = tabKey || 'all';
    // update UI
    const tabs = tabsRoot.querySelectorAll('.tab');
    tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === activeTab));
    // re-render
    render(applyFilters());
  }

  // simple helpers
  function escapeHtml(str){
    if(!str) return '';
    return String(str).replace(/[&<>"']/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]; });
  }

  function getClicks(id){
    return Number(localStorage.getItem(`ch_clicks_${id}`) || 0);
  }

  // events
  providerFilter?.addEventListener('change', ()=> render(applyFilters()));
  qInput?.addEventListener('input', debounce(()=> render(applyFilters()), 160));
  clearBtn?.addEventListener('click', ()=>{
    if(qInput) qInput.value = '';
    if(providerFilter) providerFilter.value = '';
    setActiveTab('all');
    render(applyFilters());
  });

  function debounce(fn, wait){
    let t;
    return function(...args){ clearTimeout(t); t = setTimeout(()=> fn.apply(this,args), wait); };
  }

  // initial load
  load();
})();
