export function renderFeatures() {
  const features = [
    {
      icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a4 4 0 0 1 4 4c0 1.1-.9 2-2 2h-4c-1.1 0-2-.9-2-2a4 4 0 0 1 4-4z"/><path d="M12 8v14"/><path d="M8 22h8"/><circle cx="12" cy="12" r="2"/><path d="M17 12a5 5 0 0 0-10 0"/></svg>`,
      color: '#7c3aed',
      bg: 'rgba(124, 58, 237, 0.1)',
      title: 'AI Demand Prediction',
      desc: 'Our machine learning models analyze historical sales data, seasonality, market trends, and external factors to forecast demand with up to 95% accuracy.',
      bullets: ['SKU-level demand forecasting', 'Seasonal pattern recognition', 'New product launch predictions', 'Regional demand mapping']
    },
    {
      icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`,
      color: '#0ea5e9',
      bg: 'rgba(14, 165, 233, 0.1)',
      title: 'Smart Inventory Optimization',
      desc: 'Automatically calculate optimal reorder points, safety stock levels, and economic order quantities based on real-time consumption patterns.',
      bullets: ['Dynamic safety stock calculation', 'Automated reorder triggers', 'Dead stock identification', 'Warehouse utilization analytics']
    },
    {
      icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
      color: '#6366f1',
      bg: 'rgba(99, 102, 241, 0.1)',
      title: 'Retailer Intelligence',
      desc: 'Deep dive into each retailer\'s performance metrics. Understand buying patterns, credit behavior, and growth potential across your network.',
      bullets: ['Retailer scoring & segmentation', 'Purchase pattern analysis', 'Churn risk prediction', 'Cross-sell recommendations']
    },
    {
      icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>`,
      color: '#ec4899',
      bg: 'rgba(236, 72, 153, 0.1)',
      title: 'Route Optimization',
      desc: 'AI-powered route planning that considers traffic, delivery windows, vehicle capacity, and priority orders to minimize costs and maximize coverage.',
      bullets: ['Multi-stop route optimization', 'Real-time traffic integration', 'Vehicle load optimization', 'Delivery time predictions']
    },
    {
      icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>`,
      color: '#0ea5e9',
      bg: 'rgba(14, 165, 233, 0.1)',
      title: 'Payment Risk Tracking',
      desc: 'Monitor outstanding payments, flag risky accounts before they default, and automate collection reminders through multiple channels.',
      bullets: ['Credit limit recommendations', 'Payment behavior scoring', 'Automated collection reminders', 'Aging analysis dashboards']
    },
    {
      icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
      color: '#7c3aed',
      bg: 'rgba(124, 58, 237, 0.1)',
      title: 'Real-time Analytics',
      desc: 'Live dashboards that update in real-time. Monitor KPIs, track trends, set alerts, and make data-driven decisions from anywhere.',
      bullets: ['Customizable KPI dashboards', 'Real-time sales tracking', 'Comparative analytics', 'Custom report builder']
    },
    {
      icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
      color: '#6366f1',
      bg: 'rgba(99, 102, 241, 0.1)',
      title: 'WhatsApp & Voice Integration',
      desc: 'Get your daily business reports, stock alerts, and payment reminders directly on WhatsApp. Use voice commands to query data hands-free.',
      bullets: ['Daily WhatsApp reports', 'Voice-activated queries', 'Smart alert notifications', 'Multi-language support']
    },
    {
      icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/><circle cx="12" cy="16" r="1"/></svg>`,
      color: '#ec4899',
      bg: 'rgba(236, 72, 153, 0.1)',
      title: 'AI Business Assistant',
      desc: 'Ask questions in plain Hindi or English. "Which SKU is losing sales this month?" — and get instant, data-backed answers.',
      bullets: ['Natural language queries', 'Contextual recommendations', 'Proactive business alerts', 'Actionable suggestions']
    }
  ];

  const cardsHtml = features.map((f, idx) => `
    <div class="feat-card feat-card-reveal" data-delay="${idx}" style="--feat-accent: ${f.color};">
      <div class="feat-icon-wrap" style="background: ${f.bg};">
        <div class="feat-icon-inner" style="color: ${f.color};">
          ${f.icon}
        </div>
      </div>
      <div class="feat-card-body">
        <h3 class="feat-card-title">${f.title}</h3>
        <p class="feat-card-desc">${f.desc}</p>
        <ul class="feat-card-list">
          ${f.bullets.map(b => `<li><span class="feat-bullet" style="color: ${f.color};">→</span>${b}</li>`).join('')}
        </ul>
      </div>
    </div>
  `).join('');

  return `
    <div class="page-transition">
      <section class="feat-hero-section">
        <div class="container">
          <div class="feat-hero-content">
            <span class="feat-section-badge">✦ Platform Features</span>
            <h1 class="feat-hero-title">
              Powerful tools for <br><span class="feat-gradient-text">modern distribution</span>
            </h1>
            <p class="feat-hero-subtitle">
              Every feature is designed to solve real challenges faced by FMCG distributors. No bloat, just impact.
            </p>
          </div>
        </div>
      </section>

      <section class="feat-grid-section">
        <div class="container">
          <div class="feat-grid">
            ${cardsHtml}
          </div>
        </div>
      </section>

      <!-- CTA -->
      <section class="cta-section">
        <div class="container">
          <div class="cta-box feat-card-reveal" data-delay="0">
            <h2 class="cta-title">Experience all features <span class="feat-gradient-text">risk-free</span></h2>
            <p class="cta-description">Start your 14-day free trial. No credit card required. Full access to all features.</p>
            <div class="cta-buttons">
              <a href="#/pricing" class="btn btn-primary btn-lg" id="features-cta-trial">Start Free Trial</a>
              <a href="#/contact" class="btn btn-secondary btn-lg" id="features-cta-demo">Request Demo</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;
}

export function initFeatures() {
  initFeatReveal();
  initFeatHover();
  initIconFloat();
}

function initFeatReveal() {
  const cards = document.querySelectorAll('.feat-card-reveal');
  if (!cards.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = parseInt(entry.target.dataset.delay || '0');
        setTimeout(() => {
          entry.target.classList.add('feat-visible');
        }, delay * 100); // stagger 100ms per card
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px'
  });

  cards.forEach(card => observer.observe(card));
}

function initFeatHover() {
  const cards = document.querySelectorAll('.feat-card');
  cards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      card.style.transform = 'translateY(-8px) scale(1.02)';
      card.style.boxShadow = '0 20px 60px rgba(0,0,0,0.12)';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.boxShadow = '';
    });
  });
}

function initIconFloat() {
  const icons = document.querySelectorAll('.feat-icon-wrap');
  icons.forEach((icon, i) => {
    // Staggered subtle float animation
    icon.style.animation = `featIconFloat 3s ease-in-out ${i * 0.15}s infinite`;
  });
}
