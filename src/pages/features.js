import { initScrollReveal } from '../components/animations.js';

export function renderFeatures() {
  return `
    <div class="page-transition">
      <section class="page-hero">
        <div class="container">
          <div class="hero-content">
            <span class="section-badge">✦ Platform Features</span>
            <h1 class="section-title" style="font-size: clamp(2.5rem, 5vw, 4rem);">
              Powerful tools for <br><span class="gradient-text">modern distribution</span>
            </h1>
            <p class="section-subtitle">
              Every feature is designed to solve real challenges faced by FMCG distributors. No bloat, just impact.
            </p>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="features-detail-grid">
            <div class="glass-card feature-detail-card reveal reveal-delay-1">
              <div class="feature-detail-icon purple" style="background: rgba(168, 85, 247, 0.15);">🧠</div>
              <div class="feature-detail-content">
                <h3>AI Demand Prediction</h3>
                <p>Our machine learning models analyze historical sales data, seasonality, market trends, and external factors to forecast demand with up to 95% accuracy.</p>
                <ul>
                  <li>SKU-level demand forecasting</li>
                  <li>Seasonal pattern recognition</li>
                  <li>New product launch predictions</li>
                  <li>Regional demand mapping</li>
                </ul>
              </div>
            </div>

            <div class="glass-card feature-detail-card reveal reveal-delay-2">
              <div class="feature-detail-icon cyan" style="background: rgba(34, 211, 238, 0.15);">📦</div>
              <div class="feature-detail-content">
                <h3>Smart Inventory Optimization</h3>
                <p>Automatically calculate optimal reorder points, safety stock levels, and economic order quantities based on real-time consumption patterns.</p>
                <ul>
                  <li>Dynamic safety stock calculation</li>
                  <li>Automated reorder triggers</li>
                  <li>Dead stock identification</li>
                  <li>Warehouse utilization analytics</li>
                </ul>
              </div>
            </div>

            <div class="glass-card feature-detail-card reveal reveal-delay-3">
              <div class="feature-detail-icon blue" style="background: rgba(99, 102, 241, 0.15);">🏪</div>
              <div class="feature-detail-content">
                <h3>Retailer Intelligence</h3>
                <p>Deep dive into each retailer's performance metrics. Understand buying patterns, credit behavior, and growth potential across your network.</p>
                <ul>
                  <li>Retailer scoring & segmentation</li>
                  <li>Purchase pattern analysis</li>
                  <li>Churn risk prediction</li>
                  <li>Cross-sell recommendations</li>
                </ul>
              </div>
            </div>

            <div class="glass-card feature-detail-card reveal reveal-delay-4">
              <div class="feature-detail-icon pink" style="background: rgba(236, 72, 153, 0.15);">🗺️</div>
              <div class="feature-detail-content">
                <h3>Route Optimization</h3>
                <p>AI-powered route planning that considers traffic, delivery windows, vehicle capacity, and priority orders to minimize costs and maximize coverage.</p>
                <ul>
                  <li>Multi-stop route optimization</li>
                  <li>Real-time traffic integration</li>
                  <li>Vehicle load optimization</li>
                  <li>Delivery time predictions</li>
                </ul>
              </div>
            </div>

            <div class="glass-card feature-detail-card reveal reveal-delay-5">
              <div class="feature-detail-icon cyan" style="background: rgba(34, 211, 238, 0.15);">💳</div>
              <div class="feature-detail-content">
                <h3>Payment Risk Tracking</h3>
                <p>Monitor outstanding payments, flag risky accounts before they default, and automate collection reminders through multiple channels.</p>
                <ul>
                  <li>Credit limit recommendations</li>
                  <li>Payment behavior scoring</li>
                  <li>Automated collection reminders</li>
                  <li>Aging analysis dashboards</li>
                </ul>
              </div>
            </div>

            <div class="glass-card feature-detail-card reveal reveal-delay-6">
              <div class="feature-detail-icon purple" style="background: rgba(168, 85, 247, 0.15);">📊</div>
              <div class="feature-detail-content">
                <h3>Real-time Analytics</h3>
                <p>Live dashboards that update in real-time. Monitor KPIs, track trends, set alerts, and make data-driven decisions from anywhere.</p>
                <ul>
                  <li>Customizable KPI dashboards</li>
                  <li>Real-time sales tracking</li>
                  <li>Comparative analytics</li>
                  <li>Custom report builder</li>
                </ul>
              </div>
            </div>

            <div class="glass-card feature-detail-card reveal reveal-delay-7">
              <div class="feature-detail-icon blue" style="background: rgba(99, 102, 241, 0.15);">💬</div>
              <div class="feature-detail-content">
                <h3>WhatsApp & Voice Integration</h3>
                <p>Get your daily business reports, stock alerts, and payment reminders directly on WhatsApp. Use voice commands to query data hands-free.</p>
                <ul>
                  <li>Daily WhatsApp reports</li>
                  <li>Voice-activated queries</li>
                  <li>Smart alert notifications</li>
                  <li>Multi-language support</li>
                </ul>
              </div>
            </div>

            <div class="glass-card feature-detail-card reveal reveal-delay-8">
              <div class="feature-detail-icon pink" style="background: rgba(236, 72, 153, 0.15);">🤖</div>
              <div class="feature-detail-content">
                <h3>AI Business Assistant</h3>
                <p>Ask questions in plain Hindi or English. "Which SKU is losing sales this month?" — and get instant, data-backed answers.</p>
                <ul>
                  <li>Natural language queries</li>
                  <li>Contextual recommendations</li>
                  <li>Proactive business alerts</li>
                  <li>Actionable suggestions</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- CTA -->
      <section class="cta-section">
        <div class="container">
          <div class="cta-box reveal">
            <h2 class="cta-title">Experience all features <span class="text-gradient">risk-free</span></h2>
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
  initScrollReveal();
}
