export function renderNavbar() {
  const navbar = document.getElementById('navbar');
  navbar.innerHTML = `
    <div class="navbar" id="main-navbar">
      <div class="navbar-inner">
        <a href="#/" class="navbar-logo" id="nav-logo">
          <span class="logo-icon">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60" width="44" height="44" fill="none">
              <!-- Bar chart columns -->
              <rect x="6" y="38" width="8" height="14" rx="1" fill="#fff"/>
              <rect x="17" y="30" width="8" height="22" rx="1" fill="#fff"/>
              <rect x="28" y="22" width="8" height="30" rx="1" fill="#fff"/>
              <!-- Trend arrow line -->
              <polyline points="6,44 17,36 28,28 42,14" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
              <!-- Arrow head -->
              <polygon points="42,14 36,12 40,18" fill="#fff"/>
              <!-- Hummingbird body -->
              <ellipse cx="46" cy="11" rx="5" ry="3" transform="rotate(-30 46 11)" fill="#fff"/>
              <!-- Hummingbird wing top -->
              <path d="M43 8 Q36 2 30 6 Q37 8 43 10Z" fill="#fff"/>
              <!-- Hummingbird wing bottom -->
              <path d="M43 10 Q38 14 34 12 Q38 10 43 11Z" fill="rgba(255,255,255,0.6)"/>
              <!-- Beak -->
              <line x1="50" y1="10" x2="56" y2="9" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>
              <!-- Eye -->
              <circle cx="49" cy="10" r="1" fill="#000"/>
            </svg>
          </span>
          <span class="logo-text">
            <span class="logo-brand">DRIPLYTICS</span>
            <span class="logo-sub">FOR FMCG</span>
          </span>
        </a>
        <div class="navbar-links" id="nav-links">
          <a href="#/" data-page="home">Home</a>
          <a href="#/features" data-page="features">Features</a>
          <a href="#/solutions" data-page="solutions">Solutions</a>
          <a href="#/pricing" data-page="pricing">Pricing</a>
          <a href="#/contact" data-page="contact">Contact</a>
        </div>
        <div class="navbar-cta" id="nav-cta">
          <a href="#/contact" class="btn btn-secondary btn-sm">Book Demo</a>
          <a href="#/trial" class="btn btn-primary btn-sm">Get Started</a>
        </div>
        <button class="navbar-mobile-toggle" id="mobile-toggle" aria-label="Toggle mobile menu">
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </div>
    <div class="navbar-mobile-menu" id="mobile-menu">
      <button class="mobile-close-btn" id="mobile-close">✕</button>
      <a href="#/" data-page="home">Home</a>
      <a href="#/features" data-page="features">Features</a>
      <a href="#/solutions" data-page="solutions">Solutions</a>
      <a href="#/pricing" data-page="pricing">Pricing</a>
      <a href="#/contact" data-page="contact">Contact</a>
      <a href="#/trial" class="btn btn-primary">Get Started</a>
    </div>
  `;

  // Scroll effect
  const mainNavbar = document.getElementById('main-navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      mainNavbar.classList.add('scrolled');
    } else {
      mainNavbar.classList.remove('scrolled');
    }
  });

  // Mobile menu toggle
  const toggle = document.getElementById('mobile-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileClose = document.getElementById('mobile-close');

  toggle.addEventListener('click', () => {
    mobileMenu.classList.add('open');
    document.body.style.overflow = 'hidden';
  });

  mobileClose.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  });

  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  updateActiveLink();
}

export function updateActiveLink() {
  const hash = window.location.hash || '#/';
  const page = hash.replace('#/', '') || 'home';
  document.querySelectorAll('[data-page]').forEach(link => {
    link.classList.toggle('active', link.dataset.page === page);
  });
  
  // Hide links and CTA out of the landing page
  const navLinks = document.getElementById('nav-links');
  const navCta = document.getElementById('nav-cta');
  const mobileToggle = document.getElementById('mobile-toggle');
  
  const isHome = page === 'home';
  
  if (navLinks) navLinks.style.display = isHome ? '' : 'none';
  if (navCta) navCta.style.display = isHome ? '' : 'none';
  if (mobileToggle) mobileToggle.style.display = isHome ? '' : 'none';
}
