import { initScrollReveal } from '../components/animations.js';

export function renderSolutions() {
  return `
    <div class="page-transition">
      <section class="page-hero">
        <div class="container">
          <div class="hero-content">
            <span class="section-badge">🎯 Solutions</span>
            <h1 class="section-title" style="font-size: clamp(2.5rem, 5vw, 4rem);">
              Built for those who <br><span class="gradient-text">move products</span>
            </h1>
            <p class="section-subtitle">
              Whether you're a local distributor or a national FMCG brand, Driplytics has purpose-built solutions for your needs.
            </p>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="solutions-grid">
            <div class="glass-card solution-block reveal reveal-delay-1">
              <div style="font-size: 48px; margin-bottom: var(--space-lg);">🏢</div>
              <h3>For <span class="text-gradient">Distributors</span></h3>
              <p>You're the backbone of FMCG supply chains. Driplytics gives you the intelligence to optimize every aspect of your distribution business — from warehousing to last-mile delivery.</p>
              <div class="solution-features">
                <div class="solution-feature-item">
                  <span class="icon">📊</span>
                  <span>Real-time sales and inventory dashboards</span>
                </div>
                <div class="solution-feature-item">
                  <span class="icon">🧠</span>
                  <span>AI-powered demand forecasting per SKU</span>
                </div>
                <div class="solution-feature-item">
                  <span class="icon">🗺️</span>
                  <span>Optimized delivery routes to cut costs</span>
                </div>
                <div class="solution-feature-item">
                  <span class="icon">💳</span>
                  <span>Payment tracking and credit risk scoring</span>
                </div>
                <div class="solution-feature-item">
                  <span class="icon">💬</span>
                  <span>WhatsApp reports and voice queries</span>
                </div>
                <div class="solution-feature-item">
                  <span class="icon">🏪</span>
                  <span>Retailer performance analytics</span>
                </div>
              </div>
            </div>

            <div class="glass-card solution-block reveal reveal-delay-2">
              <div style="font-size: 48px; margin-bottom: var(--space-lg);">🏭</div>
              <h3>For <span class="text-gradient">FMCG Brands</span></h3>
              <p>Get unprecedented visibility into your distribution network. Understand where your products are moving, where they're stuck, and where the growth opportunities lie.</p>
              <div class="solution-features">
                <div class="solution-feature-item">
                  <span class="icon">🌐</span>
                  <span>Multi-distributor network visibility</span>
                </div>
                <div class="solution-feature-item">
                  <span class="icon">📈</span>
                  <span>Secondary sales tracking in real-time</span>
                </div>
                <div class="solution-feature-item">
                  <span class="icon">🎯</span>
                  <span>Territory coverage gap analysis</span>
                </div>
                <div class="solution-feature-item">
                  <span class="icon">📋</span>
                  <span>Scheme and promotion effectiveness tracking</span>
                </div>
                <div class="solution-feature-item">
                  <span class="icon">🔄</span>
                  <span>Expiry and returns management</span>
                </div>
                <div class="solution-feature-item">
                  <span class="icon">📱</span>
                  <span>Field force productivity monitoring</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Use Cases -->
      <section class="section" style="background: var(--gradient-card);">
        <div class="container">
          <div class="section-header reveal">
            <span class="section-badge">💡 Use Cases</span>
            <h2 class="section-title">
              Real problems, <span class="gradient-text">real solutions</span>
            </h2>
          </div>
          <div class="features-grid" style="grid-template-columns: repeat(3, 1fr);">
            <div class="glass-card feature-card reveal reveal-delay-1">
              <div class="feature-icon purple">📉</div>
              <h3>Reduce Stockouts</h3>
              <p>AI predicts which SKUs will run out before they do, so you can reorder proactively and never miss a sale.</p>
            </div>
            <div class="glass-card feature-card reveal reveal-delay-2">
              <div class="feature-icon cyan">💰</div>
              <h3>Improve Collections</h3>
              <p>Automated payment reminders and risk scoring help you reduce outstanding receivables by up to 30%.</p>
            </div>
            <div class="glass-card feature-card reveal reveal-delay-3">
              <div class="feature-icon blue">🚛</div>
              <h3>Cut Delivery Costs</h3>
              <p>Optimized routes and smart scheduling reduce fuel costs and increase the number of deliveries per trip.</p>
            </div>
            <div class="glass-card feature-card reveal reveal-delay-4">
              <div class="feature-icon pink">📊</div>
              <h3>Grow Market Share</h3>
              <p>Identify underserved retailers and territories. Target your sales efforts where they'll have the most impact.</p>
            </div>
            <div class="glass-card feature-card reveal reveal-delay-5">
              <div class="feature-icon purple">⚡</div>
              <h3>Faster Decisions</h3>
              <p>Real-time data at your fingertips. No more waiting for end-of-month reports to make critical decisions.</p>
            </div>
            <div class="glass-card feature-card reveal reveal-delay-6">
              <div class="feature-icon cyan">🤝</div>
              <h3>Strengthen Retailer Ties</h3>
              <p>Better service, timely deliveries, and personalized recommendations build stronger retailer relationships.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- CTA -->
      <section class="cta-section">
        <div class="container">
          <div class="cta-box reveal">
            <h2 class="cta-title">Find the right solution for <span class="text-gradient">your business</span></h2>
            <p class="cta-description">Talk to our team to discover how Driplytics can transform your specific workflows.</p>
            <div class="cta-buttons">
              <a href="#/contact" class="btn btn-primary btn-lg" id="solutions-cta-contact">Talk to Sales</a>
              <a href="#/features" class="btn btn-secondary btn-lg" id="solutions-cta-features">Explore Features</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;
}

export function initSolutions() {
  initScrollReveal();
}
