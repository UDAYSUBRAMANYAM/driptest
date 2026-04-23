export function renderFooter() {
  const footer = document.getElementById('footer-container');
  footer.innerHTML = `
    <div class="footer">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <h3>💧 Driplytics</h3>
            <p>AI-powered analytics platform designed for FMCG distributors. Optimize your inventory, predict demand, and grow your business with intelligent insights.</p>
            <div class="footer-social">
              <a href="#" aria-label="Twitter" id="social-twitter">𝕏</a>
              <a href="#" aria-label="LinkedIn" id="social-linkedin">in</a>
              <a href="#" aria-label="GitHub" id="social-github">⌨</a>
              <a href="#" aria-label="YouTube" id="social-youtube">▶</a>
            </div>
          </div>
          <div class="footer-column">
            <h4>Product</h4>
            <a href="#/features">Features</a>
            <a href="#/pricing">Pricing</a>
            <a href="#/solutions">Solutions</a>
            <a href="#">API</a>
            <a href="#">Integrations</a>
          </div>
          <div class="footer-column">
            <h4>Company</h4>
            <a href="#">About Us</a>
            <a href="#">Careers</a>
            <a href="#">Blog</a>
            <a href="#/contact">Contact</a>
            <a href="#">Partners</a>
          </div>
          <div class="footer-column">
            <h4>Resources</h4>
            <a href="#">Documentation</a>
            <a href="#">Help Center</a>
            <a href="#">Status</a>
            <a href="#">Changelog</a>
            <a href="#">Community</a>
          </div>
        </div>
        <div class="footer-bottom">
          <p>© 2026 Driplytics. All rights reserved.</p>
          <div class="footer-bottom-links">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Cookie Policy</a>
          </div>
        </div>
      </div>
    </div>
  `;
}
