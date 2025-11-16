// ----------------------
// 🌟 AOS Initialization
// ----------------------
if (window.AOS) {
  AOS.init({
    duration: 650,
    once: true,
    easing: 'ease-out-cubic'
  });
}

// ----------------------
// 🌗 Theme Toggle
// ----------------------
(function () {
  const btn = document.getElementById('themeToggle');
  if (!btn) return;

  // Apply theme to document root
  const applyTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme || '');
  };

  // Load saved theme from localStorage
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme) applyTheme(savedTheme);

  // Theme toggle action
  btn.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const newTheme = isDark ? '' : 'dark';
    applyTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    btn.innerText = newTheme === 'dark' ? '☀️' : '🌙';
  });

  // Set initial icon
  btn.innerText = document.documentElement.getAttribute('data-theme') === 'dark' ? '☀️' : '🌙';
})();

// ----------------------
// 🖼️ Lazy Loading Images
// ----------------------
document.addEventListener('DOMContentLoaded', () => {
  const images = document.querySelectorAll('img[data-src]');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const img = entry.target;
        img.src = img.dataset.src;
        img.addEventListener('load', () => {
          img.classList && img.classList.add('loaded');
        });
        observer.unobserve(img);
      });
    }, { rootMargin: '200px' });

    images.forEach(img => observer.observe(img));
  } else {
    // Fallback for old browsers
    images.forEach(img => {
      img.src = img.dataset.src;
      img.classList && img.classList.add('loaded');
    });
  }
});

// ----------------------
// 💬 Modal Helper
// ----------------------
window.openModal = function (html) {
  let modal = document.getElementById('siteModal');
  
  // Create modal if it doesn't exist
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'siteModal';
    modal.className = 'modal';
    modal.innerHTML = `<div class="box"></div>`;
    document.body.appendChild(modal);

    // Close modal on background click
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });
  }

  // Set content and open modal
  modal.querySelector('.box').innerHTML = html;
  modal.classList.add('open');
};

window.closeModal = function () {
  const modal = document.getElementById('siteModal');
  if (modal) modal.classList.remove('open');
};

// ----------------------
// 🔍 Global Search Handler
// ----------------------
document.getElementById('globalSearch')?.addEventListener('submit', e => {
  e.preventDefault();
  const q = document.getElementById('globalSearchInput').value.trim();
  if (!q) return;
  location.href = `courses.html?query=${encodeURIComponent(q)}`;
});

// ----------------------
// ✨ Extra micro-animations: card tilt + hero parallax + floating labels
// ----------------------
(function(){
  // Helper: bind tilt to a single card element
  function bindTilt(card) {
    if (!card) return;
    // Avoid double-binding
    if (card.__tiltBound) return;
    card.__tiltBound = true;

    const onMove = (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const rx = ((cy - y) / cy) * 6; // rotateX
      const ry = ((x - cx) / cx) * 8; // rotateY
      card.style.setProperty('--rx', rx + 'deg');
      card.style.setProperty('--ry', ry + 'deg');
      card.classList.add('tilted');
    };

    const onLeave = () => {
      card.classList.remove('tilted');
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    };

    // Use requestAnimationFrame throttle for performance
    let raf = null;
    const wrappedMove = (e) => {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => onMove(e));
    };

    card.addEventListener('mousemove', wrappedMove);
    card.addEventListener('mouseleave', onLeave);
  }

  // Bind tilt to all existing cards
  const bindAllCards = () => {
    document.querySelectorAll('.card').forEach(bindTilt);
  };

  // Initial bind (for cards present on DOMContentLoaded)
  bindAllCards();

  // Allow other scripts to request re-bind for dynamically added cards
  window.bindCardTilt = bindAllCards;

  // Hero parallax on hover (adds small translate to image)
  const heroRight = document.querySelector('.hero-right');
  if(heroRight){
    heroRight.addEventListener('mouseenter', ()=> heroRight.classList.add('parallax'));
    heroRight.addEventListener('mouseleave', ()=> heroRight.classList.remove('parallax'));
  }

  // Floating label support: when input has value, add class to show float state
  document.querySelectorAll('.search-card .floating input').forEach(input=>{
    const toggle = ()=> input.classList.toggle('has-val', input.value.trim() !== '');
    input.addEventListener('input', toggle);
    setTimeout(toggle, 20);
  });

  // Re-bind tilt when new cards are injected (listen for a custom event)
  window.addEventListener('rebindCards', () => {
    bindAllCards();
  });

})();
// after DOM insertion of cards
if (window.bindCardTilt) window.bindCardTilt();
// or
window.dispatchEvent(new Event('rebindCards'));
