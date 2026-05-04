import { initScrollReveal } from '../components/animations.js';
import { onAuthChange } from '../firebase.js';

export function renderHome() {
  return `
    <div class="page-transition">
      <!-- HERO -->
      <section class="drip-hero" id="hero-section">
        <!-- Growth Graph Background SVG -->
        <div class="drip-hero-bg">
          <svg viewBox="0 0 1440 900" preserveAspectRatio="none" class="drip-bg-svg">
            <defs>
              <linearGradient id="growthFill" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stop-color="rgba(124, 58, 237, 0.06)" />
                <stop offset="100%" stop-color="rgba(124, 58, 237, 0)" />
              </linearGradient>
              <linearGradient id="growthStroke" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="rgba(124, 58, 237, 0.08)" />
                <stop offset="100%" stop-color="rgba(124, 58, 237, 0.25)" />
              </linearGradient>
            </defs>
            <!-- Grid -->
            <g class="drip-bg-grid">
              <line x1="0" y1="180" x2="1440" y2="180" stroke="rgba(0,0,0,0.03)" stroke-width="1"/>
              <line x1="0" y1="360" x2="1440" y2="360" stroke="rgba(0,0,0,0.03)" stroke-width="1"/>
              <line x1="0" y1="540" x2="1440" y2="540" stroke="rgba(0,0,0,0.03)" stroke-width="1"/>
              <line x1="0" y1="720" x2="1440" y2="720" stroke="rgba(0,0,0,0.03)" stroke-width="1"/>
            </g>
            <!-- Growth Line: bottom-left to top-right -->
            <path class="drip-growth-fill" d="M0,850 C200,820 400,750 600,620 C800,490 1000,300 1200,150 C1320,70 1400,20 1440,0 L1440,900 L0,900 Z" fill="url(#growthFill)"/>
            <path class="drip-growth-line" d="M0,850 C200,820 400,750 600,620 C800,490 1000,300 1200,150 C1320,70 1400,20 1440,0" fill="none" stroke="url(#growthStroke)" stroke-width="2.5"/>
          </svg>
        </div>

        <div class="container drip-hero-container">
          <!-- LEFT CONTENT -->
          <div class="drip-hero-left">
            <a href="#/features" class="hero-badge-pill" id="hero-badge">
              <span class="badge-tag">New</span>
              <span class="badge-text">Driplytics AI Engine 2.0 is live</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14"></path><path d="M12 5l7 7-7 7"></path></svg>
            </a>

            <h1 class="hero-title" id="hero-title">
              <span class="typewriter-line" id="typewriter-line-1"></span><br/>
              <span class="typewriter-line" id="typewriter-line-2"></span>
            </h1>

            <p class="drip-hero-desc" id="hero-desc" style="opacity:0;">
              Driplytics AI Engine turns your raw business data into
              actionable insights, detects opportunities, and helps
              you grow faster than the competition.
            </p>

            <!-- Feature Icons Row -->
            <div class="drip-feature-row" id="hero-features" style="opacity:0;">
              <div class="drip-feature-item">
                <div class="drip-feature-icon-box">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
                </div>
                <div>
                  <h4>Data Drops In</h4>
                  <p>Your data flows in from multiple sources.</p>
                </div>
              </div>
              <div class="drip-feature-item">
                <div class="drip-feature-icon-box">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
                </div>
                <div>
                  <h4>Driplytics Detects</h4>
                  <p>Our AI detects patterns and key opportunities.</p>
                </div>
              </div>
              <div class="drip-feature-item">
                <div class="drip-feature-icon-box">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="7.5 4.21 12 6.81 16.5 4.21"/><polyline points="7.5 19.79 7.5 14.6 3 12"/><polyline points="21 12 16.5 14.6 16.5 19.79"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
                </div>
                <div>
                  <h4>AI Analysis</h4>
                  <p>Advanced analysis turns data into actionable insights.</p>
                </div>
              </div>
              <div class="drip-feature-item">
                <div class="drip-feature-icon-box">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
                </div>
                <div>
                  <h4>Business Grows</h4>
                  <p>Data-driven decisions that accelerate your growth.</p>
                </div>
              </div>
            </div>

            <div class="drip-hero-cta" id="hero-cta-wrap" style="opacity:0;">
              <a href="#/auth" class="btn btn-primary btn-lg btn-icon" id="hero-get-started">
                Get Started
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
              </a>
              <a href="#/contact" class="btn btn-secondary btn-lg" id="hero-book-demo">
                Learn More
              </a>
            </div>

            <div class="drip-trust-row" id="hero-trust" style="opacity:0;">
              <div class="drip-trust-avatars">
                <span class="drip-avatar" style="background:#e0d4fc;">SK</span>
                <span class="drip-avatar" style="background:#d4e8fc;">PM</span>
                <span class="drip-avatar" style="background:#fce4d4;">RK</span>
                <span class="drip-avatar" style="background:#d4fce4;">AS</span>
              </div>
              <div class="drip-trust-text">
                <strong>Trusted by 500+ FMCG brands</strong>
                <div class="drip-trust-stars">
                  <span>★★★★★</span>
                  <span class="drip-trust-rating">4.9/5</span>
                </div>
              </div>
            </div>
          </div>

          <!-- RIGHT SIDE: ANIMATED DATA FLOW -->
          <div class="drip-hero-right" id="hero-node-flow">
            <div class="drip-flow-canvas">
              <!-- Node 1: Data Drops In -->
              <div class="drip-node drip-node-1" id="flow-node-1">
                <span class="drip-node-num">1</span>
                <div class="drip-node-card">
                  <span class="drip-node-title">Data Drops In</span>
                </div>
              </div>

              <!-- Node 2: Driplytics Detects -->
              <div class="drip-node drip-node-2" id="flow-node-2">
                <span class="drip-node-num">2</span>
                <div class="drip-node-card">
                  <span class="drip-node-title">Driplytics Detects</span>
                  <!-- Mini chart visual -->
                  <div class="drip-mini-chart">
                    <div class="drip-mini-bar" style="height:40%"></div>
                    <div class="drip-mini-bar" style="height:65%"></div>
                    <div class="drip-mini-bar drip-mini-bar-accent" style="height:85%"></div>
                    <div class="drip-mini-bar" style="height:55%"></div>
                    <div class="drip-mini-bar" style="height:70%"></div>
                  </div>
                </div>
                <div class="drip-node-badge drip-badge-green">Patterns Detected</div>
              </div>

              <!-- Node 3: AI Analysis -->
              <div class="drip-node drip-node-3" id="flow-node-3">
                <span class="drip-node-num">3</span>
                <div class="drip-node-card">
                  <span class="drip-node-title">AI Analysis</span>
                  <div class="drip-analysis-box">
                    <span class="drip-analysis-label">Revenue Impact</span>
                    <span class="drip-analysis-value">+32.6%</span>
                  </div>
                </div>
                <div class="drip-node-badge drip-badge-green">Growth Accelerated</div>
              </div>

              <!-- Node 4: Business Grows -->
              <div class="drip-node drip-node-4" id="flow-node-4">
                <span class="drip-node-num">4</span>
                <div class="drip-node-card">
                  <span class="drip-node-title">Business Grows</span>
                </div>
                <div class="drip-node-badge drip-badge-purple">Insights Ready</div>
              </div>

              <!-- Connecting Lines (SVG) -->
              <svg class="drip-flow-lines" viewBox="0 0 500 500" fill="none">
                <path d="M250,80 L250,160" stroke="#e0e0e0" stroke-width="2" stroke-dasharray="6 4"/>
                <path d="M250,230 L250,290" stroke="#e0e0e0" stroke-width="2" stroke-dasharray="6 4"/>
                <path d="M250,370 L250,420" stroke="#e0e0e0" stroke-width="2" stroke-dasharray="6 4"/>
              </svg>

              <!-- Source Icons (small floating) -->
              <div class="drip-source-icons" id="source-icons">
                <div class="drip-source-icon drip-src-1" title="Excel">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                </div>
                <div class="drip-source-icon drip-src-2" title="Database">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" stroke-width="2"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>
                </div>
                <div class="drip-source-icon drip-src-3" title="CSV">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0ea5e9" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="16" y2="17"/></svg>
                </div>
                <div class="drip-source-icon drip-src-4" title="Cloud">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>
                </div>
              </div>

              <!-- Data drops animation -->
              <div class="drip-drops-container" id="drip-drops">
                <div class="drip-drop drip-drop-1"></div>
                <div class="drip-drop drip-drop-2"></div>
                <div class="drip-drop drip-drop-3"></div>
              </div>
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
                  <div class="kpi-value">₹24.5L</div>
                  <div class="kpi-change positive">↑ 12.5% vs last month</div>
                </div>
                <div class="kpi-card">
                  <div class="kpi-label">Active SKUs</div>
                  <div class="kpi-value">1,847</div>
                  <div class="kpi-change positive">↑ 8.3% growth</div>
                </div>
                <div class="kpi-card">
                  <div class="kpi-label">Fill Rate</div>
                  <div class="kpi-value">94.2%</div>
                  <div class="kpi-change positive">↑ 3.1% improved</div>
                </div>
                <div class="kpi-card">
                  <div class="kpi-label">Pending Orders</div>
                  <div class="kpi-value">156</div>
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
                        stroke="#7c3aed" stroke-dasharray="120 302" stroke-dashoffset="0"/>
                      <circle class="donut-segment" cx="60" cy="60" r="48" 
                        stroke="#3b82f6" stroke-dasharray="90 302" stroke-dashoffset="-120"/>
                      <circle class="donut-segment" cx="60" cy="60" r="48" 
                        stroke="#06b6d4" stroke-dasharray="60 302" stroke-dashoffset="-210"/>
                      <circle class="donut-segment" cx="60" cy="60" r="48" 
                        stroke="#ec4899" stroke-dasharray="32 302" stroke-dashoffset="-270"/>
                    </svg>
                    <div class="donut-center-text">
                      <div class="value">4</div>
                      <div class="label">Categories</div>
                    </div>
                  </div>
                  <div class="donut-legend">
                    <div class="legend-item"><span class="legend-dot" style="background:#7c3aed"></span>Beverages 40%</div>
                    <div class="legend-item"><span class="legend-dot" style="background:#3b82f6"></span>Snacks 30%</div>
                    <div class="legend-item"><span class="legend-dot" style="background:#06b6d4"></span>Personal Care 20%</div>
                    <div class="legend-item"><span class="legend-dot" style="background:#ec4899"></span>Home Care 10%</div>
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
            <h2 class="section-title">Everything you need to<br><span class="gradient-text">dominate distribution</span></h2>
            <p class="section-subtitle">Powerful AI-driven tools designed specifically for FMCG distributors to streamline operations and maximize profitability.</p>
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
      <section class="section" id="how-it-works-section" style="background: #fafafa;">
        <div class="container">
          <div class="section-header reveal">
            <span class="section-badge">⚡ Simple Process</span>
            <h2 class="section-title">How <span class="gradient-text">Driplytics</span> Works</h2>
            <p class="section-subtitle">Get started in minutes, not weeks. Three simple steps to transform your distribution business.</p>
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
            <h2 class="section-title">Trusted by <span class="gradient-text">distributors</span> across India</h2>
            <p class="section-subtitle">Hear from FMCG distributors who transformed their business with Driplytics.</p>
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
      <section class="section" id="pricing-section" style="background: #fafafa;">
        <div class="container">
          <div class="section-header reveal">
            <span class="section-badge">💎 Pricing</span>
            <h2 class="section-title">Simple, <span class="gradient-text">transparent</span> pricing</h2>
            <p class="section-subtitle">Start free, scale as you grow. No hidden fees, no surprises.</p>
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
              <a href="#/auth" class="btn btn-primary btn-lg" id="cta-start-trial">Start Free Trial</a>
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
  initNodeFlowAnimation();

  // Dynamically update CTA buttons based on auth state
  onAuthChange((user) => {
    const getStartedBtn = document.getElementById('hero-get-started');
    const ctaTrialBtn   = document.getElementById('cta-start-trial');

    if (user) {
      // Logged in — show Free Trial button pointing to protected /trial
      if (getStartedBtn) {
        getStartedBtn.href = '#/trial';
        getStartedBtn.innerHTML = `Free Trial <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>`;
      }
      if (ctaTrialBtn) {
        ctaTrialBtn.href = '#/trial';
        ctaTrialBtn.textContent = 'Go to Free Trial';
      }
    } else {
      // Logged out — point to auth page
      if (getStartedBtn) {
        getStartedBtn.href = '#/auth';
        getStartedBtn.innerHTML = `Get Started <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>`;
      }
      if (ctaTrialBtn) {
        ctaTrialBtn.href = '#/auth';
        ctaTrialBtn.textContent = 'Start Free Trial';
      }
    }
  });
}

function initHeroTypewriter() {
  const line1El = document.getElementById('typewriter-line-1');
  const line2El = document.getElementById('typewriter-line-2');
  const descEl  = document.getElementById('hero-desc');
  const ctaEl   = document.getElementById('hero-cta-wrap');
  const featEl  = document.getElementById('hero-features');
  const trustEl = document.getElementById('hero-trust');

  if (!line1El || !line2El) return;

  const line1 = 'Transform your';
  const line2 = 'business with data.';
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
        // Color "data." purple
        const text = line2El.textContent;
        const dataIdx = text.lastIndexOf('data.');
        if (dataIdx !== -1) {
          line2El.innerHTML = text.substring(0, dataIdx) + '<span class="drip-data-highlight">data</span>.';
        }
        // Fade in elements sequentially
        if (descEl) { descEl.style.transition = 'opacity 0.8s ease, transform 0.8s ease'; descEl.style.opacity = '1'; descEl.style.transform = 'translateY(0)'; }
        setTimeout(() => {
          if (featEl)  { featEl.style.transition  = 'opacity 0.8s ease, transform 0.8s ease'; featEl.style.opacity  = '1'; featEl.style.transform = 'translateY(0)'; }
        }, 300);
        setTimeout(() => {
          if (ctaEl)  { ctaEl.style.transition  = 'opacity 0.8s ease, transform 0.8s ease'; ctaEl.style.opacity  = '1'; ctaEl.style.transform = 'translateY(0)'; }
        }, 500);
        setTimeout(() => {
          if (trustEl) { trustEl.style.transition = 'opacity 0.8s ease, transform 0.8s ease'; trustEl.style.opacity = '1'; trustEl.style.transform = 'translateY(0)'; }
        }, 700);
      }
    }
  }

  // Set initial transform positions
  [descEl, featEl, ctaEl, trustEl].forEach(el => {
    if (el) el.style.transform = 'translateY(20px)';
  });

  setTimeout(type, 500);
}

function initNodeFlowAnimation() {
  const nodes = [
    document.getElementById('flow-node-1'),
    document.getElementById('flow-node-2'),
    document.getElementById('flow-node-3'),
    document.getElementById('flow-node-4'),
  ];

  // Staggered entrance
  nodes.forEach((node, idx) => {
    if (!node) return;
    node.style.opacity = '0';
    node.style.transform = 'translateY(30px)';
    setTimeout(() => {
      node.style.transition = 'opacity 0.6s ease, transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
      node.style.opacity = '1';
      node.style.transform = 'translateY(0)';
    }, 800 + idx * 250);
  });

  // Source icons entrance
  const srcIcons = document.getElementById('source-icons');
  if (srcIcons) {
    srcIcons.style.opacity = '0';
    setTimeout(() => {
      srcIcons.style.transition = 'opacity 0.8s ease';
      srcIcons.style.opacity = '1';
    }, 600);
  }

  // Start the continuous drop animation loop
  startDropLoop();
}

function startDropLoop() {
  const drops = document.querySelectorAll('.drip-drop');
  if (!drops.length) return;

  function animateDropCycle() {
    drops.forEach((drop, i) => {
      drop.classList.remove('drip-drop-active');
      // Stagger drops by 200ms
      setTimeout(() => {
        drop.classList.add('drip-drop-active');
      }, i * 200);
    });

    // Trigger node pulse after drops land
    setTimeout(() => {
      const node1 = document.getElementById('flow-node-1');
      if (node1) {
        node1.classList.add('drip-node-pulse');
        setTimeout(() => node1.classList.remove('drip-node-pulse'), 600);
      }
    }, 900);

    // Chain: pulse nodes 2, 3, 4 sequentially
    [2, 3, 4].forEach((n, idx) => {
      setTimeout(() => {
        const node = document.getElementById(`flow-node-${n}`);
        if (node) {
          node.classList.add('drip-node-pulse');
          setTimeout(() => node.classList.remove('drip-node-pulse'), 600);
        }
      }, 1200 + idx * 400);
    });
  }

  // Initial delay, then loop every 3.5s
  setTimeout(animateDropCycle, 2200);
  setInterval(animateDropCycle, 3500);
}
