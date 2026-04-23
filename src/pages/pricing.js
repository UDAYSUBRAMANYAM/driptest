import { initScrollReveal } from '../components/animations.js';

export function renderPricing() {
  return `
    <div class="page-transition">
      <section class="page-hero">
        <div class="container">
          <div class="hero-content">
            <span class="section-badge">💎 Pricing</span>
            <h1 class="section-title" style="font-size: clamp(2.5rem, 5vw, 4rem);">
              Invest in <span class="gradient-text">growth</span>, not guesswork
            </h1>
            <p class="section-subtitle">
              Transparent pricing that scales with your business. Start free, upgrade when you're ready.
            </p>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="pricing-grid">
            <div class="glass-card pricing-card reveal reveal-delay-1">
              <div class="pricing-plan">Starter</div>
              <div class="pricing-price">
                <span class="pricing-currency">₹</span>
                <span class="pricing-amount">2,999</span>
                <span class="pricing-period">/month</span>
              </div>
              <p class="pricing-description">Perfect for small distributors just getting started with analytics and optimization.</p>
              <div class="pricing-features">
                <div class="pricing-feature"><span class="check">✓</span> Up to 500 SKUs</div>
                <div class="pricing-feature"><span class="check">✓</span> Basic demand forecasting</div>
                <div class="pricing-feature"><span class="check">✓</span> Inventory level alerts</div>
                <div class="pricing-feature"><span class="check">✓</span> 5 user accounts</div>
                <div class="pricing-feature"><span class="check">✓</span> Standard dashboards</div>
                <div class="pricing-feature"><span class="check">✓</span> Email support</div>
                <div class="pricing-feature"><span class="check">✓</span> Monthly reports</div>
              </div>
              <a href="#/contact" class="btn btn-secondary" id="pricing-page-starter">Start Free Trial</a>
            </div>
            <div class="glass-card pricing-card featured reveal reveal-delay-2">
              <div class="pricing-popular">Most Popular</div>
              <div class="pricing-plan">Growth</div>
              <div class="pricing-price">
                <span class="pricing-currency">₹</span>
                <span class="pricing-amount">7,999</span>
                <span class="pricing-period">/month</span>
              </div>
              <p class="pricing-description">For growing distributors who need advanced AI insights and full automation.</p>
              <div class="pricing-features">
                <div class="pricing-feature"><span class="check">✓</span> Unlimited SKUs</div>
                <div class="pricing-feature"><span class="check">✓</span> Advanced AI demand prediction</div>
                <div class="pricing-feature"><span class="check">✓</span> Route optimization</div>
                <div class="pricing-feature"><span class="check">✓</span> WhatsApp integration</div>
                <div class="pricing-feature"><span class="check">✓</span> Payment risk tracking</div>
                <div class="pricing-feature"><span class="check">✓</span> Retailer intelligence</div>
                <div class="pricing-feature"><span class="check">✓</span> 20 user accounts</div>
                <div class="pricing-feature"><span class="check">✓</span> Priority support (12hr SLA)</div>
                <div class="pricing-feature"><span class="check">✓</span> Custom report builder</div>
              </div>
              <a href="#/contact" class="btn btn-primary" id="pricing-page-growth">Start Free Trial</a>
            </div>
            <div class="glass-card pricing-card reveal reveal-delay-3">
              <div class="pricing-plan">Enterprise</div>
              <div class="pricing-price">
                <span class="pricing-amount">Custom</span>
              </div>
              <p class="pricing-description">For large distributors and FMCG brands needing full-scale, custom deployment.</p>
              <div class="pricing-features">
                <div class="pricing-feature"><span class="check">✓</span> Everything in Growth</div>
                <div class="pricing-feature"><span class="check">✓</span> Custom AI models</div>
                <div class="pricing-feature"><span class="check">✓</span> Full API access</div>
                <div class="pricing-feature"><span class="check">✓</span> Dedicated success manager</div>
                <div class="pricing-feature"><span class="check">✓</span> On-premise deployment option</div>
                <div class="pricing-feature"><span class="check">✓</span> Unlimited users</div>
                <div class="pricing-feature"><span class="check">✓</span> SLA guarantee (99.9%)</div>
                <div class="pricing-feature"><span class="check">✓</span> Custom integrations</div>
                <div class="pricing-feature"><span class="check">✓</span> Training & onboarding</div>
              </div>
              <a href="#/contact" class="btn btn-secondary" id="pricing-page-enterprise">Contact Sales</a>
            </div>
          </div>
        </div>
      </section>

      <!-- FAQ -->
      <section class="section" style="background: var(--gradient-card);">
        <div class="container">
          <div class="section-header reveal">
            <span class="section-badge">❓ FAQ</span>
            <h2 class="section-title">
              Frequently asked <span class="gradient-text">questions</span>
            </h2>
          </div>
          <div style="max-width: 700px; margin: 0 auto;">
            <div class="glass-card reveal reveal-delay-1" style="padding: var(--space-xl); margin-bottom: var(--space-md);">
              <h3 style="font-size: var(--font-base); font-weight: 700; margin-bottom: var(--space-sm);">Is there a free trial?</h3>
              <p style="font-size: var(--font-sm); color: var(--text-secondary); line-height: 1.7;">Yes! All plans come with a 14-day free trial with full access to all features. No credit card required to start.</p>
            </div>
            <div class="glass-card reveal reveal-delay-2" style="padding: var(--space-xl); margin-bottom: var(--space-md);">
              <h3 style="font-size: var(--font-base); font-weight: 700; margin-bottom: var(--space-sm);">Can I switch plans anytime?</h3>
              <p style="font-size: var(--font-sm); color: var(--text-secondary); line-height: 1.7;">Absolutely. You can upgrade or downgrade your plan at any time. Changes take effect from the next billing cycle.</p>
            </div>
            <div class="glass-card reveal reveal-delay-3" style="padding: var(--space-xl); margin-bottom: var(--space-md);">
              <h3 style="font-size: var(--font-base); font-weight: 700; margin-bottom: var(--space-sm);">What data integrations do you support?</h3>
              <p style="font-size: var(--font-sm); color: var(--text-secondary); line-height: 1.7;">We integrate with Tally, Busy, Marg, and most popular billing software used by Indian distributors. CSV upload is also supported.</p>
            </div>
            <div class="glass-card reveal reveal-delay-4" style="padding: var(--space-xl); margin-bottom: var(--space-md);">
              <h3 style="font-size: var(--font-base); font-weight: 700; margin-bottom: var(--space-sm);">Is my data secure?</h3>
              <p style="font-size: var(--font-sm); color: var(--text-secondary); line-height: 1.7;">Yes. We use bank-grade encryption (AES-256) for data at rest and in transit. Your data is stored on ISO 27001 certified servers in India.</p>
            </div>
            <div class="glass-card reveal reveal-delay-5" style="padding: var(--space-xl); margin-bottom: var(--space-md);">
              <h3 style="font-size: var(--font-base); font-weight: 700; margin-bottom: var(--space-sm);">Do you offer onboarding support?</h3>
              <p style="font-size: var(--font-sm); color: var(--text-secondary); line-height: 1.7;">Yes, all plans include guided onboarding. Growth and Enterprise plans get dedicated onboarding specialists to ensure a smooth transition.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- CTA -->
      <section class="cta-section">
        <div class="container">
          <div class="cta-box reveal">
            <h2 class="cta-title">Still have <span class="text-gradient">questions</span>?</h2>
            <p class="cta-description">Our team is here to help. Get a personalized walkthrough of Driplytics.</p>
            <div class="cta-buttons">
              <a href="#/contact" class="btn btn-primary btn-lg" id="pricing-cta-demo">Book a Demo</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;
}

export function initPricing() {
  initScrollReveal();
}
