import { initScrollReveal } from '../components/animations.js';

export function renderContact() {
  return `
    <div class="page-transition">
      <section class="page-hero">
        <div class="container">
          <div class="hero-content">
            <span class="section-badge">📬 Get in Touch</span>
            <h1 class="section-title" style="font-size: clamp(2.5rem, 5vw, 4rem);">
              Let's talk about <br><span class="gradient-text">your growth</span>
            </h1>
            <p class="section-subtitle">
              Whether you want a demo, have questions, or are ready to get started — we're here to help.
            </p>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="contact-grid">
            <div class="contact-info">
              <div class="glass-card contact-info-item reveal reveal-delay-1">
                <div class="contact-info-icon">📧</div>
                <div class="contact-info-text">
                  <h4>Email Us</h4>
                  <p>hello@driplytics.io</p>
                  <p>We respond within 4 hours</p>
                </div>
              </div>
              <div class="glass-card contact-info-item reveal reveal-delay-2">
                <div class="contact-info-icon">📱</div>
                <div class="contact-info-text">
                  <h4>Call Us</h4>
                  <p>+91 98765 43210</p>
                  <p>Mon—Sat, 9 AM — 7 PM IST</p>
                </div>
              </div>
              <div class="glass-card contact-info-item reveal reveal-delay-3">
                <div class="contact-info-icon">📍</div>
                <div class="contact-info-text">
                  <h4>Visit Us</h4>
                  <p>Driplytics HQ</p>
                  <p>HSR Layout, Bengaluru 560102</p>
                </div>
              </div>
              <div class="glass-card contact-info-item reveal reveal-delay-4">
                <div class="contact-info-icon">💬</div>
                <div class="contact-info-text">
                  <h4>WhatsApp</h4>
                  <p>+91 98765 43210</p>
                  <p>Quick support via chat</p>
                </div>
              </div>
            </div>

            <div class="glass-card contact-form reveal reveal-delay-2">
              <h3 style="font-size: var(--font-xl); font-weight: 700; margin-bottom: var(--space-xl);">Send us a message</h3>
              <form id="contact-form" onsubmit="return false;">
                <div class="form-row">
                  <div class="form-group">
                    <label for="contact-name">Full Name</label>
                    <input type="text" id="contact-name" name="name" placeholder="Rajesh Kumar" required />
                  </div>
                  <div class="form-group">
                    <label for="contact-email">Email Address</label>
                    <input type="email" id="contact-email" name="email" placeholder="rajesh@example.com" required />
                  </div>
                </div>
                <div class="form-row">
                  <div class="form-group">
                    <label for="contact-phone">Phone Number</label>
                    <input type="tel" id="contact-phone" name="phone" placeholder="+91 98765 43210" />
                  </div>
                  <div class="form-group">
                    <label for="contact-company">Company Name</label>
                    <input type="text" id="contact-company" name="company" placeholder="Your Distribution Co." />
                  </div>
                </div>
                <div class="form-group">
                  <label for="contact-interest">I'm interested in</label>
                  <select id="contact-interest" name="interest">
                    <option value="">Select an option</option>
                    <option value="demo">Product Demo</option>
                    <option value="starter">Starter Plan</option>
                    <option value="growth">Growth Plan</option>
                    <option value="enterprise">Enterprise Plan</option>
                    <option value="partnership">Partnership</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div class="form-group">
                  <label for="contact-message">Message</label>
                  <textarea id="contact-message" name="message" placeholder="Tell us about your business and what you're looking for..."></textarea>
                </div>
                <button type="submit" class="btn btn-primary btn-lg" style="width: 100%;" id="contact-submit">
                  Send Message →
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <!-- CTA -->
      <section class="cta-section">
        <div class="container">
          <div class="cta-box reveal">
            <h2 class="cta-title">Prefer a <span class="text-gradient">live demo</span>?</h2>
            <p class="cta-description">Book a personalized 30-minute walkthrough with our product specialist.</p>
            <div class="cta-buttons">
              <a href="#" class="btn btn-primary btn-lg" id="contact-cta-book">Book Demo Call</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;
}

export function initContact() {
  initScrollReveal();

  // Form submission handler
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = document.getElementById('contact-submit');
      const originalText = btn.textContent;
      btn.textContent = '✓ Message Sent!';
      btn.style.background = 'linear-gradient(135deg, #34d399, #06b6d4)';
      setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = '';
        form.reset();
      }, 3000);
    });
  }
}
