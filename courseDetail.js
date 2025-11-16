// js/courseDetail.js
// ----- Load Course Detail -----
(async function(){
  const API = 'http://localhost:5000/api'; // <-- backend base
  async function loadCourseDetail() {
    const el = document.getElementById('courseDetail');
    if (!el) return;

    const params = new URLSearchParams(location.search);
    const id = params.get('id');
    if (!id) {
      el.innerHTML = '<p style="color:red;text-align:center;">Course not found</p>';
      return;
    }

    try {
      // fetch single course from backend
      const res = await fetch(`${API}/courses/${encodeURIComponent(id)}`);
      if (!res.ok) {
        if (res.status === 404) {
          el.innerHTML = '<p style="color:red;text-align:center;">Course not found</p>';
          return;
        }
        throw new Error('Failed to load course data');
      }

      const c = await res.json();
      if (!c) {
        el.innerHTML = '<p style="color:red;text-align:center;">Course not found</p>';
        return;
      }

      // ----- Render Course -----
      el.innerHTML = `
      <div class="card detail" data-aos="fade-up">
        <div class="top">
          <img src="${escapeHtml(c.image || '')}" alt="${escapeHtml(c.title || '')}" class="detail-img">
          <div class="meta">
            <h1 style="color:var(--accent)">${escapeHtml(c.title || '')}</h1>
            <p>${escapeHtml(c.description || '')}</p>
            <div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:10px;">
              <a href="${escapeHtml(c.link || '#')}" target="_blank" 
                 style="padding:8px 12px;border-radius:8px;background:var(--accent);
                 color:white;text-decoration:none;transition:0.3s;">
                 Go to Provider
              </a>
              <button id="favBtn" class="btn-fav" 
                style="padding:8px 12px;border-radius:8px;border:1px solid var(--accent);
                background:transparent;color:var(--accent);cursor:pointer;transition:0.3s;">
                Add Favorite
              </button>
            </div>
          </div>
        </div>

        <section style="margin-top:20px">
          <h3>Syllabus</h3>
          ${
            c.syllabus && Array.isArray(c.syllabus) && c.syllabus.length
              ? `<ul>${c.syllabus.map(s => `<li>${escapeHtml(s)}</li>`).join('')}</ul>`
              : `<p>No syllabus available</p>`
          }
        </section>

        <section style="margin-top:20px">
          <h3>Reviews</h3>
          <div id="reviewsList"></div>
          <form id="reviewForm" 
                style="margin-top:12px;display:flex;flex-direction:column;gap:8px;">
            <input name="name" placeholder="Your name" required style="padding:8px;border-radius:6px;border:1px solid #ccc"/>
            <select name="rating" style="padding:8px;border-radius:6px;border:1px solid #ccc">
              ${[5,4,3,2,1].map(n => `<option value="${n}">${n} ⭐</option>`).join('')}
            </select>
            <textarea name="text" placeholder="Write review..." required 
                      style="padding:8px;border-radius:6px;border:1px solid #ccc;min-height:80px"></textarea>
            <button type="submit" 
              style="padding:8px 12px;border:none;border-radius:8px;background:var(--accent);
              color:white;cursor:pointer;transition:0.3s;">
              Submit Review
            </button>
          </form>
        </section>
      </div>
    `;

      // ----- Favorites -----
      const favBtn = document.getElementById('favBtn');

      function getFavs() {
        try { return JSON.parse(localStorage.getItem('favs') || '[]'); } catch { return []; }
      }
      function setFavs(a) {
        localStorage.setItem('favs', JSON.stringify(a));
      }
      function refreshFav() {
        const isFav = getFavs().includes(id);
        favBtn.textContent = isFav ? 'Remove Favorite' : 'Add Favorite';
        favBtn.style.background = isFav ? 'var(--accent)' : 'transparent';
        favBtn.style.color = isFav ? 'white' : 'var(--accent)';
      }

      favBtn.addEventListener('click', () => {
        const favs = getFavs();
        const index = favs.indexOf(id);
        if (index > -1) favs.splice(index, 1);
        else favs.push(id);
        setFavs(favs);
        refreshFav();
      });

      refreshFav();

      // ----- Reviews -----
      function getReviews() {
        try { return JSON.parse(localStorage.getItem('reviews_' + id) || '[]'); } catch { return []; }
      }
      function renderReviews() {
        const reviews = getReviews();
        const list = reviews.length
          ? reviews
              .map(
                rv => `
          <div style="border-top:1px solid rgba(0,0,0,0.08);padding:8px 0">
            <b>${escapeHtml(rv.name)}</b> • ${escapeHtml(String(rv.rating))} ⭐ 
            <p style="margin:4px 0">${escapeHtml(rv.text)}</p>
            <small style="color:gray">${new Date(rv.date).toLocaleString()}</small>
          </div>`
              )
              .join('')
          : '<p>No reviews yet</p>';
        document.getElementById('reviewsList').innerHTML = list;
      }

      document
        .getElementById('reviewForm')
        .addEventListener('submit', e => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const newReview = {
            name: fd.get('name'),
            rating: +fd.get('rating'),
            text: fd.get('text'),
            date: Date.now()
          };
          const reviews = getReviews();
          reviews.unshift(newReview);
          localStorage.setItem('reviews_' + id, JSON.stringify(reviews));
          e.target.reset();
          renderReviews();
        });

      renderReviews();

      // AOS animation refresh
      if (window.AOS) AOS.refresh();
    } catch (err) {
      console.error(err);
      el.innerHTML = `<p style="color:red;text-align:center;">Error loading course details.</p>`;
    }
  }

  function escapeHtml(str){
    if(!str) return '';
    return String(str).replace(/[&<>"']/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]; });
  }

  document.addEventListener('DOMContentLoaded', loadCourseDetail);
})();
