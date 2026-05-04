import './style.css';
import { renderNavbar, updateActiveLink } from './components/navbar.js';
import { renderFooter } from './components/footer.js';
import { renderHome, initHome } from './pages/home.js';
import { renderFeatures, initFeatures } from './pages/features.js';
import { renderSolutions, initSolutions } from './pages/solutions.js';
import { renderPricing, initPricing } from './pages/pricing.js';
import { renderContact, initContact } from './pages/contact.js';
import { renderTrial, initTrial } from './pages/trial.js';
import { renderAuth, initAuth } from './pages/auth.js';
import { renderSettings, initSettings } from './pages/settings.js';

// Route definitions
const routes = {
  '': { render: renderHome, init: initHome, title: 'Driplytics — AI-Powered Analytics for FMCG Distributors' },
  'features': { render: renderFeatures, init: initFeatures, title: 'Features — Driplytics' },
  'solutions': { render: renderSolutions, init: initSolutions, title: 'Solutions — Driplytics' },
  'pricing': { render: renderPricing, init: initPricing, title: 'Pricing — Driplytics' },
  'contact': { render: renderContact, init: initContact, title: 'Contact — Driplytics' },
  'trial': { render: renderTrial, init: initTrial, title: 'Free Trial — Driplytics' },
  'auth': { render: renderAuth, init: initAuth, title: 'Sign In — Driplytics' },
  'settings': { render: renderSettings, init: initSettings, title: 'Settings — Driplytics' },
};

function getRoute() {
  const hash = window.location.hash.replace('#/', '');
  return hash || '';
}

function renderPage() {
  try {
    const route = getRoute();
    const page = routes[route] || routes[''];
    const content = document.getElementById('page-content');

    // Update page title
    document.title = page.title;

    // Render page content
    content.innerHTML = page.render();

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'instant' });

    // Hide navbar and footer on auth and trial routes (they have their own UI)
    const navbarEl = document.getElementById('navbar');
    const footerEl = document.getElementById('footer-container');
    const hideChrome = (route === 'auth');
    if (navbarEl) navbarEl.style.display = hideChrome ? 'none' : '';
    if (footerEl) footerEl.style.display = hideChrome ? 'none' : '';

    // Update active nav link
    updateActiveLink();

    // Run page-specific init (animations, event listeners, etc.)
    requestAnimationFrame(() => {
      if (page.init) {
        page.init();
      }
    });
  } catch (error) {
    console.error('Routing render error:', error);
    document.getElementById('page-content').innerHTML = `
      <div style="padding: 100px 20px; text-align: center; color: white;">
        <h2 style="color: #ff5f57;">Something went wrong</h2>
        <p style="color: #a0a0c8; font-family: monospace;">${error.message}</p>
      </div>
    `;
  }
}

// Initialize app
function init() {
  renderNavbar();
  renderFooter();
  renderPage();

  // Listen for hash changes (SPA navigation)
  window.addEventListener('hashchange', renderPage);
}

// Start the app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
