import { initScrollReveal } from '../components/animations.js';

export function renderHome() {
  return `
    <div class="page-transition">
      <!-- HERO -->
      <section class="hero" id="hero-section">
        <!-- Huge Ambient Animated Graph Background -->
        <div class="hero-huge-bg">
          <svg viewBox="0 0 1440 900" preserveAspectRatio="none" class="huge-bg-svg">
            <defs>
              <linearGradient id="fillSpike" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="rgba(0,0,0,0.05)" />
                <stop offset="100%" stop-color="rgba(0,0,0,0)" />
              </linearGradient>
            </defs>
            
            <!-- Horizontal Grid Lines -->
            <g class="bg-grids">
              <line x1="0" y1="200" x2="1440" y2="200" stroke="rgba(0,0,0,0.03)" stroke-width="1"/>
              <line x1="0" y1="400" x2="1440" y2="400" stroke="rgba(0,0,0,0.03)" stroke-width="1"/>
              <line x1="0" y1="600" x2="1440" y2="600" stroke="rgba(0,0,0,0.03)" stroke-width="1"/>
              <line x1="0" y1="800" x2="1440" y2="800" stroke="rgba(0,0,0,0.03)" stroke-width="1"/>
            </g>

            <!-- Spiking Data Line -->
            <path class="spike-bg" d="M0,800 L150,750 L300,820 L400,600 L550,650 L700,300 L850,450 L1000,100 L1150,350 L1300,50 L1440,0 L1440,900 L0,900 Z" fill="url(#fillSpike)"/>
            <path class="spike-line" d="M0,800 L150,750 L300,820 L400,600 L550,650 L700,300 L850,450 L1000,100 L1150,350 L1300,50 L1440,0" fill="none" stroke="rgba(0,0,0,0.2)" stroke-width="2"/>
            
            <!-- Secondary Smooth Curve -->
            <path class="smooth-line" d="M0,600 C300,700 600,300 900,450 C1200,600 1440,250 1440,250" fill="none" stroke="rgba(0,0,0,0.08)" stroke-width="2"/>
          </svg>
        </div>

        <div class="container" style="position: relative; z-index: 10;">
          <div class="hero-content">
            <a href="#/features" class="hero-badge-pill">
              <span class="badge-tag">New</span>
              <span class="badge-text">Driplytics AI Engine 2.0 is live</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14"></path><path d="M12 5l7 7-7 7"></path></svg>
            </a>
            
            <h1 class="hero-title">
              <span class="typewriter-line" id="typewriter-line-1"></span><br/>
              <span class="typewriter-line" id="typewriter-line-2"></span>
            </h1>
            <p class="hero-description" id="hero-desc" style="opacity:0;">
              Driplytics is an AI-powered analytics platform designed to turn your raw data into actionable insights. Leverage powerful tools to unlock growth and stay ahead of the competition.
            </p>
            <div class="hero-cta" id="hero-cta-wrap" style="opacity:0;">
              <a href="#/pricing" class="btn btn-primary btn-lg btn-icon" id="hero-get-started">
                Get Started
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
              </a>
              <a href="#/contact" class="btn btn-secondary btn-lg" id="hero-book-demo">
                Learn More
              </a>
            </div>
          </div>
        </div>
      </section>

      <!-- DASHBOARD PREVIEW -->
      <section class="dashboard-preview" id="dashboard-section">
        <div class="container-lg">
          <div class="dashboard-frame">
            <div class="dashboard-toolbar">
              <span class="toolbar-dot red"></span>
              <span class="toolbar-dot yellow"></span>
              <span class="toolbar-dot green"></span>
              <span class="toolbar-url">app.driplytics.io/dashboard</span>
            </div>
            <div class="dashboard-content">
              <div class="dashboard-grid">
                <div class="kpi-card">
                  <div class="kpi-label">Total Revenue</div>
                  <div class="kpi-value" style="color: var(--neon-purple)">₹24.5L</div>
                  <div class="kpi-change positive">↑ 12.5% vs last month</div>
                </div>
                <div class="kpi-card">
                  <div class="kpi-label">Active SKUs</div>
                  <div class="kpi-value" style="color: var(--neon-cyan)">1,847</div>
                  <div class="kpi-change positive">↑ 8.3% growth</div>
                </div>
                <div class="kpi-card">
                  <div class="kpi-label">Fill Rate</div>
                  <div class="kpi-value" style="color: var(--neon-blue)">94.2%</div>
                  <div class="kpi-change positive">↑ 3.1% improved</div>
                </div>
                <div class="kpi-card">
                  <div class="kpi-label">Pending Orders</div>
                  <div class="kpi-value" style="color: var(--neon-pink)">156</div>
                  <div class="kpi-change negative">↓ 5.2% reduced</div>
                </div>
              </div>
              <div class="chart-area">
                <div class="chart-box">
                  <div class="chart-box-title">Revenue Trend — Last 8 Weeks</div>
                  <div class="chart-bars">
                    <div class="chart-bar"></div>
                    <div class="chart-bar"></div>
                    <div class="chart-bar"></div>
                    <div class="chart-bar"></div>
                    <div class="chart-bar"></div>
                    <div class="chart-bar"></div>
                    <div class="chart-bar"></div>
                    <div class="chart-bar"></div>
                  </div>
                </div>
                <div class="chart-box">
                  <div class="chart-box-title">Category Split</div>
                  <div class="donut-chart">
                    <svg class="donut-svg" viewBox="0 0 120 120">
                      <circle class="donut-segment" cx="60" cy="60" r="48" 
                        stroke="var(--neon-purple)" stroke-dasharray="120 302" stroke-dashoffset="0"/>
                      <circle class="donut-segment" cx="60" cy="60" r="48" 
                        stroke="var(--neon-blue)" stroke-dasharray="90 302" stroke-dashoffset="-120"/>
                      <circle class="donut-segment" cx="60" cy="60" r="48" 
                        stroke="var(--neon-cyan)" stroke-dasharray="60 302" stroke-dashoffset="-210"/>
                      <circle class="donut-segment" cx="60" cy="60" r="48" 
                        stroke="var(--neon-pink)" stroke-dasharray="32 302" stroke-dashoffset="-270"/>
                    </svg>
                    <div class="donut-center-text">
                      <div class="value">4</div>
                      <div class="label">Categories</div>
                    </div>
                  </div>
                  <div class="donut-legend">
                    <div class="legend-item"><span class="legend-dot" style="background:var(--neon-purple)"></span>Beverages 40%</div>
                    <div class="legend-item"><span class="legend-dot" style="background:var(--neon-blue)"></span>Snacks 30%</div>
                    <div class="legend-item"><span class="legend-dot" style="background:var(--neon-cyan)"></span>Personal Care 20%</div>
                    <div class="legend-item"><span class="legend-dot" style="background:var(--neon-pink)"></span>Home Care 10%</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- FEATURES -->
      <section class="section" id="features-section">
        <div class="container">
          <div class="section-header reveal">
            <span class="section-badge">✦ Capabilities</span>
            <h2 class="section-title">
              Everything you need to<br><span class="gradient-text">dominate distribution</span>
            </h2>
            <p class="section-subtitle">
              Powerful AI-driven tools designed specifically for FMCG distributors to streamline operations and maximize profitability.
            </p>
          </div>
          <div class="features-grid">
            <div class="glass-card feature-card reveal reveal-delay-1">
              <div class="feature-icon purple">🧠</div>
              <h3>AI Demand Prediction</h3>
              <p>Forecast demand patterns using machine learning models trained on your historical data and market signals.</p>
            </div>
            <div class="glass-card feature-card reveal reveal-delay-2">
              <div class="feature-icon cyan">📦</div>
              <h3>Smart Inventory</h3>
              <p>Optimize stock levels automatically. Never overstock or face stockouts again with intelligent reorder points.</p>
            </div>
            <div class="glass-card feature-card reveal reveal-delay-3">
              <div class="feature-icon blue">🏪</div>
              <h3>Retailer Intelligence</h3>
              <p>Deep insights into retailer performance, buying patterns, and growth opportunities across your network.</p>
            </div>
            <div class="glass-card feature-card reveal reveal-delay-4">
              <div class="feature-icon pink">🗺️</div>
              <h3>Route Optimization</h3>
              <p>AI-optimized delivery routes that reduce fuel costs, improve delivery times, and increase coverage.</p>
            </div>
            <div class="glass-card feature-card reveal reveal-delay-5">
              <div class="feature-icon cyan">💳</div>
              <h3>Payment Risk Tracking</h3>
              <p>Monitor payment behaviors, flag risky accounts, and automate collection reminders effortlessly.</p>
            </div>
            <div class="glass-card feature-card reveal reveal-delay-6">
              <div class="feature-icon purple">📊</div>
              <h3>Real-time Analytics</h3>
              <p>Live dashboards with KPIs, trends, and alerts. Stay informed about your business 24/7.</p>
            </div>
            <div class="glass-card feature-card reveal reveal-delay-7">
              <div class="feature-icon blue">💬</div>
              <h3>WhatsApp & Voice</h3>
              <p>Get reports, alerts, and insights via WhatsApp. Use voice commands to query your business data.</p>
            </div>
            <div class="glass-card feature-card reveal reveal-delay-8">
              <div class="feature-icon pink">🤖</div>
              <h3>AI Business Assistant</h3>
              <p>Ask questions in plain language. Get answers backed by your data. Your personal AI business advisor.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- HOW IT WORKS -->
      <section class="section" id="how-it-works-section" style="background: var(--gradient-card);">
        <div class="container">
          <div class="section-header reveal">
            <span class="section-badge">⚡ Simple Process</span>
            <h2 class="section-title">
              How <span class="gradient-text">Driplytics</span> Works
            </h2>
            <p class="section-subtitle">
              Get started in minutes, not weeks. Three simple steps to transform your distribution business.
            </p>
          </div>
          <div class="steps-container">
            <div class="glass-card step-card reveal reveal-delay-1">
              <div class="step-number">1</div>
              <div class="step-icon">🔗</div>
              <h3>Connect Your Data</h3>
              <p>Upload your sales data or connect directly to your existing ERP, billing software, or Tally. Setup takes under 10 minutes.</p>
            </div>
            <div class="glass-card step-card reveal reveal-delay-2">
              <div class="step-number">2</div>
              <div class="step-icon">⚙️</div>
              <h3>AI Analyzes Patterns</h3>
              <p>Our AI engine processes your data, identifies patterns, forecasts demand, maps risks, and discovers hidden opportunities.</p>
            </div>
            <div class="glass-card step-card reveal reveal-delay-3">
              <div class="step-number">3</div>
              <div class="step-icon">🚀</div>
              <h3>Get Actionable Insights</h3>
              <p>Receive daily recommendations, alerts, and forecasts via dashboard, WhatsApp, or voice — and watch your business grow.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- TESTIMONIALS -->
      <section class="section" id="testimonials-section">
        <div class="container">
          <div class="section-header reveal">
            <span class="section-badge">💬 Testimonials</span>
            <h2 class="section-title">
              Trusted by <span class="gradient-text">distributors</span> across India
            </h2>
            <p class="section-subtitle">
              Hear from FMCG distributors who transformed their business with Driplytics.
            </p>
          </div>
          <div class="testimonials-grid">
            <div class="glass-card testimonial-card reveal reveal-delay-1">
              <div class="testimonial-stars">★★★★★</div>
              <p class="testimonial-text">Driplytics reduced our stockouts by 40% in just 3 months. The AI demand predictions are incredibly accurate. Best investment we made for our distribution business.</p>
              <div class="testimonial-author">
                <div class="testimonial-avatar">RK</div>
                <div class="testimonial-info">
                  <h4>Rajesh Kumar</h4>
                  <p>Kumar FMCG Distributors, Delhi</p>
                </div>
              </div>
            </div>
            <div class="glass-card testimonial-card reveal reveal-delay-2">
              <div class="testimonial-stars">★★★★★</div>
              <p class="testimonial-text">The WhatsApp integration is a game changer. I get daily reports and can check stock levels from my phone. It's like having a full analytics team in my pocket.</p>
              <div class="testimonial-author">
                <div class="testimonial-avatar">PM</div>
                <div class="testimonial-info">
                  <h4>Priya Malhotra</h4>
                  <p>Malhotra Trading Co., Mumbai</p>
                </div>
              </div>
            </div>
            <div class="glass-card testimonial-card reveal reveal-delay-3">
              <div class="testimonial-stars">★★★★★</div>
              <p class="testimonial-text">Route optimization alone saved us ₹2.5 lakhs per month in fuel costs. The payment risk tracking has also improved our collections significantly.</p>
              <div class="testimonial-author">
                <div class="testimonial-avatar">AS</div>
                <div class="testimonial-info">
                  <h4>Amit Sharma</h4>
                  <p>Sharma Distribution Hub, Pune</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- PRICING -->
      <section class="section" id="pricing-section" style="background: var(--gradient-card);">
        <div class="container">
          <div class="section-header reveal">
            <span class="section-badge">💎 Pricing</span>
            <h2 class="section-title">
              Simple, <span class="gradient-text">transparent</span> pricing
            </h2>
            <p class="section-subtitle">
              Start free, scale as you grow. No hidden fees, no surprises.
            </p>
          </div>
          <div class="pricing-grid">
            <div class="glass-card pricing-card reveal reveal-delay-1">
              <div class="pricing-plan">Starter</div>
              <div class="pricing-price">
                <span class="pricing-currency">₹</span>
                <span class="pricing-amount">2,999</span>
                <span class="pricing-period">/month</span>
              </div>
              <p class="pricing-description">Perfect for small distributors just getting started with analytics.</p>
              <div class="pricing-features">
                <div class="pricing-feature"><span class="check">✓</span> Up to 500 SKUs</div>
                <div class="pricing-feature"><span class="check">✓</span> Basic demand forecasting</div>
                <div class="pricing-feature"><span class="check">✓</span> Inventory alerts</div>
                <div class="pricing-feature"><span class="check">✓</span> 5 user accounts</div>
                <div class="pricing-feature"><span class="check">✓</span> Email support</div>
              </div>
              <a href="#/contact" class="btn btn-secondary" id="pricing-starter">Get Started</a>
            </div>
            <div class="glass-card pricing-card featured reveal reveal-delay-2">
              <div class="pricing-popular">Most Popular</div>
              <div class="pricing-plan">Growth</div>
              <div class="pricing-price">
                <span class="pricing-currency">₹</span>
                <span class="pricing-amount">7,999</span>
                <span class="pricing-period">/month</span>
              </div>
              <p class="pricing-description">For growing distributors who need advanced AI insights and automation.</p>
              <div class="pricing-features">
                <div class="pricing-feature"><span class="check">✓</span> Unlimited SKUs</div>
                <div class="pricing-feature"><span class="check">✓</span> AI demand prediction</div>
                <div class="pricing-feature"><span class="check">✓</span> Route optimization</div>
                <div class="pricing-feature"><span class="check">✓</span> WhatsApp integration</div>
                <div class="pricing-feature"><span class="check">✓</span> Payment risk tracking</div>
                <div class="pricing-feature"><span class="check">✓</span> 20 user accounts</div>
                <div class="pricing-feature"><span class="check">✓</span> Priority support</div>
              </div>
              <a href="#/contact" class="btn btn-primary" id="pricing-growth">Get Started</a>
            </div>
            <div class="glass-card pricing-card reveal reveal-delay-3">
              <div class="pricing-plan">Enterprise</div>
              <div class="pricing-price">
                <span class="pricing-amount">Custom</span>
              </div>
              <p class="pricing-description">For large distributors and FMCG brands needing full-scale deployment.</p>
              <div class="pricing-features">
                <div class="pricing-feature"><span class="check">✓</span> Everything in Growth</div>
                <div class="pricing-feature"><span class="check">✓</span> Custom AI models</div>
                <div class="pricing-feature"><span class="check">✓</span> API access</div>
                <div class="pricing-feature"><span class="check">✓</span> Dedicated success manager</div>
                <div class="pricing-feature"><span class="check">✓</span> On-premise deployment</div>
                <div class="pricing-feature"><span class="check">✓</span> Unlimited users</div>
                <div class="pricing-feature"><span class="check">✓</span> SLA guarantee</div>
              </div>
              <a href="#/contact" class="btn btn-secondary" id="pricing-enterprise">Contact Sales</a>
            </div>
          </div>
        </div>
      </section>

      <!-- CTA -->
      <section class="cta-section">
        <div class="container">
          <div class="cta-box reveal">
            <h2 class="cta-title">Ready to transform your <span class="text-gradient">distribution business</span>?</h2>
            <p class="cta-description">Join 2,500+ distributors using Driplytics to grow smarter. Start your free trial today.</p>
            <div class="cta-buttons">
              <a href="#/pricing" class="btn btn-primary btn-lg" id="cta-start-trial">Start Free Trial</a>
              <a href="#/contact" class="btn btn-secondary btn-lg" id="cta-talk-sales">Talk to Sales</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;
}

export function initHome() {
  initScrollReveal();
  initHeroTypewriter();
}

function initHeroTypewriter() {
  const line1El = document.getElementById('typewriter-line-1');
  const line2El = document.getElementById('typewriter-line-2');
  const descEl  = document.getElementById('hero-desc');
  const ctaEl   = document.getElementById('hero-cta-wrap');

  if (!line1El || !line2El) return;

  const line1 = 'Transform your business';
  const line2 = 'with data.';
  const speed = 55;

  let i = 0;
  let phase = 1;

  function type() {
    if (phase === 1) {
      if (i < line1.length) {
        line1El.textContent += line1[i++];
        setTimeout(type, speed);
      } else {
        phase = 2;
        i = 0;
        setTimeout(type, 200);
      }
    } else if (phase === 2) {
      if (i < line2.length) {
        line2El.textContent += line2[i++];
        setTimeout(type, speed);
      } else {
        // Fade in description and CTA after typing completes
        if (descEl) { descEl.style.transition = 'opacity 0.8s ease'; descEl.style.opacity = '1'; }
        if (ctaEl)  { ctaEl.style.transition  = 'opacity 0.8s ease 0.3s'; ctaEl.style.opacity  = '1'; }
      }
    }
  }

  setTimeout(type, 500);
}
