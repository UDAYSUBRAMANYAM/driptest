import { signUp, logIn, signInWithGoogle } from '../firebase.js';

let authState = {
  mode: 'signin',  // 'signin' | 'signup'
  loading: false,
  error: ''
};

// ===== RENDER =====
export function renderAuth() {
  return `<div class="auth-page-root" id="auth-root"></div>`;
}

export function initAuth() {
  renderAuthDOM();
}

function renderAuthDOM() {
  const root = document.getElementById('auth-root');
  if (!root) return;
  root.innerHTML = buildAuthHTML();
  attachAuthListeners();
}

function buildAuthHTML() {
  const isSignup = authState.mode === 'signup';

  return `
    <div class="auth-page">
      <!-- Left Panel: Branding -->
      <div class="auth-left">
        <div class="auth-brand">
          <a href="#/" class="auth-logo">
            <svg width="36" height="36" viewBox="0 0 48 48" fill="none">
              <rect width="48" height="48" rx="12" fill="#7c3aed"/>
              <path d="M14 24L24 14L34 24L24 34L14 24Z" stroke="white" stroke-width="3" stroke-linejoin="round"/>
            </svg>
            <span>DRIPLYTICS</span>
          </a>
        </div>
        <div class="auth-left-content">
          <div class="auth-headline">
            <h2>Turn your sales data into<br><span class="auth-headline-accent">AI-powered growth</span></h2>
            <p>Join thousands of FMCG distributors using Driplytics to forecast demand, eliminate dead stock, and make smarter decisions every day.</p>
          </div>
          <div class="auth-features">
            <div class="auth-feature-item">
              <div class="auth-feature-icon">📈</div>
              <div>
                <strong>AI Business Insights</strong>
                <p>Cerebras AI analyzes your data in seconds</p>
              </div>
            </div>
            <div class="auth-feature-item">
              <div class="auth-feature-icon">📦</div>
              <div>
                <strong>Smart Inventory Alerts</strong>
                <p>Never overstock or face stockouts again</p>
              </div>
            </div>
            <div class="auth-feature-item">
              <div class="auth-feature-icon">🔮</div>
              <div>
                <strong>7-Day Demand Forecast</strong>
                <p>Plan ahead with accurate weekly projections</p>
              </div>
            </div>
          </div>
          <div class="auth-trust">
            <div class="auth-trust-avatars">
              <span style="background:#e0d4fc;">SK</span>
              <span style="background:#d4e8fc;">PM</span>
              <span style="background:#fce4d4;">RK</span>
              <span style="background:#d4fce4;">AS</span>
            </div>
            <div>
              <strong>500+ FMCG distributors</strong> trust Driplytics
              <div class="auth-stars">★★★★★ <span>4.9/5</span></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Panel: Form -->
      <div class="auth-right">
        <div class="auth-form-container">
          <!-- Mode Toggle Header -->
          <div class="auth-mode-tabs">
            <button class="auth-tab ${!isSignup ? 'active' : ''}" id="tab-signin">Sign In</button>
            <button class="auth-tab ${isSignup ? 'active' : ''}" id="tab-signup">Create Account</button>
          </div>

          <div class="auth-form-card">
            ${authState.error ? `
              <div class="auth-error-banner">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                ${authState.error}
              </div>
            ` : ''}

            <!-- Google Button (both modes) -->
            <button class="auth-google-btn" id="btn-google" ${authState.loading ? 'disabled' : ''}>
              <svg width="20" height="20" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
              Continue with Google
            </button>

            <div class="auth-divider"><span>or</span></div>

            ${isSignup ? buildSignupForm() : buildSigninForm()}

            <button class="auth-submit-btn" id="auth-submit" ${authState.loading ? 'disabled' : ''}>
              ${authState.loading
                ? '<span class="auth-spinner"></span> Please wait...'
                : (isSignup ? 'Create Account & Start Free Trial' : 'Sign In to Dashboard')
              }
            </button>

            <p class="auth-switch-text">
              ${isSignup
                ? 'Already have an account? <a href="#" id="auth-switch">Sign in</a>'
                : "Don't have an account? <a href=\"#\" id=\"auth-switch\">Create one free</a>"
              }
            </p>
          </div>

          ${isSignup ? `
            <p class="auth-terms">
              By creating an account you agree to our <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.
              Your first 100 reports are free.
            </p>
          ` : ''}
        </div>
      </div>
    </div>

    <style>
      /* ===== AUTH PAGE STYLES ===== */
      .auth-page-root { min-height: 100vh; }
      .auth-page {
        display: flex;
        min-height: 100vh;
        font-family: 'Inter', -apple-system, sans-serif;
      }

      /* Left branding panel */
      .auth-left {
        flex: 1;
        background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 60%, #312e81 100%);
        display: flex;
        flex-direction: column;
        padding: 40px 48px;
        position: relative;
        overflow: hidden;
      }
      .auth-left::before {
        content: '';
        position: absolute;
        top: -100px; right: -100px;
        width: 400px; height: 400px;
        background: radial-gradient(circle, rgba(124,58,237,0.3) 0%, transparent 70%);
        pointer-events: none;
      }
      .auth-left::after {
        content: '';
        position: absolute;
        bottom: -80px; left: -80px;
        width: 300px; height: 300px;
        background: radial-gradient(circle, rgba(59,130,246,0.2) 0%, transparent 70%);
        pointer-events: none;
      }
      .auth-brand { margin-bottom: 64px; position: relative; z-index: 1; }
      .auth-logo {
        display: flex; align-items: center; gap: 12px;
        text-decoration: none; color: white;
        font-weight: 800; font-size: 18px; letter-spacing: -0.5px;
      }
      .auth-left-content { flex: 1; display: flex; flex-direction: column; justify-content: center; position: relative; z-index: 1; }
      .auth-headline { margin-bottom: 48px; }
      .auth-headline h2 {
        font-size: clamp(24px, 3vw, 36px); font-weight: 800;
        color: white; line-height: 1.2; margin-bottom: 16px; letter-spacing: -0.5px;
      }
      .auth-headline-accent {
        background: linear-gradient(135deg, #a78bfa, #60a5fa);
        -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
      }
      .auth-headline p { color: rgba(255,255,255,0.65); font-size: 15px; line-height: 1.6; max-width: 360px; }
      .auth-features { display: flex; flex-direction: column; gap: 20px; margin-bottom: 48px; }
      .auth-feature-item {
        display: flex; align-items: flex-start; gap: 16px;
        background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1);
        border-radius: 12px; padding: 16px 20px;
        backdrop-filter: blur(8px);
      }
      .auth-feature-icon { font-size: 24px; min-width: 32px; }
      .auth-feature-item strong { display: block; color: white; font-size: 14px; font-weight: 700; margin-bottom: 2px; }
      .auth-feature-item p { color: rgba(255,255,255,0.55); font-size: 12px; margin: 0; }
      .auth-trust { display: flex; align-items: center; gap: 14px; }
      .auth-trust-avatars { display: flex; }
      .auth-trust-avatars span {
        width: 36px; height: 36px; border-radius: 50%;
        display: flex; align-items: center; justify-content: center;
        font-size: 11px; font-weight: 800; color: #0f172a;
        border: 2px solid rgba(255,255,255,0.3);
        margin-left: -8px;
      }
      .auth-trust-avatars span:first-child { margin-left: 0; }
      .auth-trust strong { display: block; color: white; font-size: 13px; margin-bottom: 2px; }
      .auth-stars { color: #fbbf24; font-size: 12px; }
      .auth-stars span { color: rgba(255,255,255,0.5); margin-left: 4px; }

      /* Right form panel */
      .auth-right {
        width: 520px; min-width: 480px;
        background: #f8fafc;
        display: flex; align-items: center; justify-content: center;
        padding: 40px 48px;
        overflow-y: auto;
      }
      .auth-form-container { width: 100%; max-width: 420px; }
      .auth-mode-tabs {
        display: flex; gap: 4px;
        background: #e2e8f0; border-radius: 12px; padding: 4px;
        margin-bottom: 24px;
      }
      .auth-tab {
        flex: 1; padding: 10px; border: none; border-radius: 9px;
        font-size: 14px; font-weight: 600; cursor: pointer;
        background: transparent; color: #64748b; transition: all 0.2s;
      }
      .auth-tab.active {
        background: #ffffff; color: #0f172a;
        box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      }
      .auth-form-card {
        background: white; border-radius: 20px;
        padding: 28px; border: 1px solid #e2e8f0;
        box-shadow: 0 4px 24px rgba(0,0,0,0.06);
      }
      .auth-error-banner {
        display: flex; align-items: center; gap: 8px;
        background: #fef2f2; border: 1px solid #fee2e2;
        color: #dc2626; padding: 12px 16px;
        border-radius: 10px; font-size: 13px;
        margin-bottom: 16px;
      }
      .auth-google-btn {
        display: flex; align-items: center; justify-content: center; gap: 10px;
        width: 100%; padding: 12px; border: 1.5px solid #e2e8f0;
        border-radius: 12px; background: white;
        font-size: 14px; font-weight: 600; color: #0f172a;
        cursor: pointer; transition: all 0.2s;
      }
      .auth-google-btn:hover { border-color: #7c3aed; box-shadow: 0 0 0 3px rgba(124,58,237,0.08); }
      .auth-divider {
        display: flex; align-items: center; gap: 12px;
        margin: 20px 0; color: #94a3b8; font-size: 12px;
      }
      .auth-divider::before, .auth-divider::after {
        content: ''; flex: 1; height: 1px; background: #e2e8f0;
      }
      .auth-form { display: flex; flex-direction: column; gap: 14px; }
      .auth-form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
      .auth-field { display: flex; flex-direction: column; gap: 6px; }
      .auth-field label {
        font-size: 12px; font-weight: 700; color: #475569;
        text-transform: uppercase; letter-spacing: 0.5px;
      }
      .auth-field input, .auth-field select {
        width: 100%;
        box-sizing: border-box;
        padding: 10px 14px; border: 1.5px solid #e2e8f0;
        border-radius: 10px; font-size: 14px; color: #0f172a;
        background: #f8fafc; outline: none; transition: all 0.2s;
        font-family: inherit;
      }
      .auth-field input:focus, .auth-field select:focus {
        border-color: #7c3aed;
        background: white;
        box-shadow: 0 0 0 3px rgba(124,58,237,0.08);
      }
      .auth-field input::placeholder { color: #94a3b8; }
      .auth-submit-btn {
        width: 100%; margin-top: 8px; padding: 13px;
        background: linear-gradient(135deg, #7c3aed, #6d28d9);
        color: white; border: none; border-radius: 12px;
        font-size: 15px; font-weight: 700; cursor: pointer;
        transition: all 0.2s; letter-spacing: -0.2px;
        display: flex; align-items: center; justify-content: center; gap: 8px;
      }
      .auth-submit-btn:hover { transform: translateY(-1px); box-shadow: 0 8px 20px rgba(124,58,237,0.3); }
      .auth-submit-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
      .auth-spinner {
        width: 16px; height: 16px; border: 2px solid rgba(255,255,255,0.4);
        border-top-color: white; border-radius: 50%;
        animation: spin 0.7s linear infinite;
        display: inline-block;
      }
      @keyframes spin { to { transform: rotate(360deg); } }
      .auth-switch-text {
        text-align: center; font-size: 13px; color: #64748b; margin-top: 14px; margin-bottom: 0;
      }
      .auth-switch-text a { color: #7c3aed; font-weight: 700; text-decoration: none; }
      .auth-terms {
        text-align: center; font-size: 11px; color: #94a3b8;
        margin-top: 16px; line-height: 1.5;
      }
      .auth-terms a { color: #7c3aed; text-decoration: none; }

      /* Section label inside signup form */
      .auth-section-label {
        font-size: 11px; font-weight: 800; color: #94a3b8;
        text-transform: uppercase; letter-spacing: 1px;
        margin: 4px 0 -4px;
        padding-bottom: 4px; border-bottom: 1px solid #f1f5f9;
      }

      /* Responsive */
      @media (max-width: 900px) {
        .auth-left { display: none; }
        .auth-right { width: 100%; min-width: unset; padding: 24px 20px; }
      }
    </style>
  `;
}

function buildSigninForm() {
  return `
    <div class="auth-form" id="signin-form">
      <div class="auth-field">
        <label>Email Address</label>
        <input type="email" id="si-email" placeholder="you@company.com" autocomplete="email">
      </div>
      <div class="auth-field">
        <label>Password</label>
        <input type="password" id="si-pass" placeholder="••••••••" autocomplete="current-password">
      </div>
    </div>
  `;
}

function buildSignupForm() {
  return `
    <div class="auth-form" id="signup-form">
      <p class="auth-section-label">Personal Info</p>
      <div class="auth-form-row">
        <div class="auth-field">
          <label>Full Name</label>
          <input type="text" id="su-name" placeholder="Jane Doe" autocomplete="name">
        </div>
        <div class="auth-field">
          <label>Phone Number</label>
          <input type="tel" id="su-phone" placeholder="+91 XXXXX XXXXX">
        </div>
      </div>
      <div class="auth-form-row">
        <div class="auth-field">
          <label>City</label>
          <input type="text" id="su-city" placeholder="Mumbai">
        </div>
        <div class="auth-field">
          <label>Email Address</label>
          <input type="email" id="su-email" placeholder="you@company.com" autocomplete="email">
        </div>
      </div>
      <div class="auth-field">
        <label>Password</label>
        <input type="password" id="su-pass" placeholder="Min. 6 characters" autocomplete="new-password">
      </div>

      <p class="auth-section-label">Business Info</p>
      <div class="auth-form-row">
        <div class="auth-field">
          <label>Business Name</label>
          <input type="text" id="su-biz" placeholder="Acme Distributors">
        </div>
        <div class="auth-field">
          <label>Business Type</label>
          <select id="su-type">
            <option value="Distributor">Distributor</option>
            <option value="Super Stockist">Super Stockist</option>
            <option value="Retailer">Retailer</option>
            <option value="Manufacturer">Manufacturer</option>
            <option value="C&F Agent">C&F Agent</option>
          </select>
        </div>
      </div>
      <div class="auth-form-row">
        <div class="auth-field">
          <label>FMCG Category / Type</label>
          <input type="text" id="su-category" placeholder="Snacks, Beverages...">
        </div>
        <div class="auth-field">
          <label>SKU Capacity (No. of SKUs)</label>
          <select id="su-sku">
            <option value="1-100">1 – 100 SKUs</option>
            <option value="100-500">100 – 500 SKUs</option>
            <option value="500-1000">500 – 1,000 SKUs</option>
            <option value="1000-5000">1,000 – 5,000 SKUs</option>
            <option value="5000+">5,000+ SKUs</option>
          </select>
        </div>
      </div>
      <div class="auth-form-row">
        <div class="auth-field">
          <label>Monthly Revenue Range</label>
          <select id="su-revenue">
            <option value="<10L">Below ₹10L</option>
            <option value="10L-50L">₹10L – ₹50L</option>
            <option value="50L-1Cr">₹50L – ₹1 Crore</option>
            <option value="1Cr-5Cr">₹1Cr – ₹5 Crore</option>
            <option value="5Cr+">₹5 Crore+</option>
          </select>
        </div>
        <div class="auth-field">
          <label>Distribution Area</label>
          <input type="text" id="su-area" placeholder="North Delhi, Bandra...">
        </div>
      </div>
    </div>
  `;
}

// ===== EVENT LISTENERS =====
function attachAuthListeners() {
  // Tab switches
  const tabSignin = document.getElementById('tab-signin');
  const tabSignup = document.getElementById('tab-signup');
  if (tabSignin) tabSignin.addEventListener('click', () => { authState.mode = 'signin'; authState.error = ''; renderAuthDOM(); });
  if (tabSignup) tabSignup.addEventListener('click', () => { authState.mode = 'signup'; authState.error = ''; renderAuthDOM(); });

  // Switch text link
  const switchLink = document.getElementById('auth-switch');
  if (switchLink) {
    switchLink.addEventListener('click', (e) => {
      e.preventDefault();
      authState.mode = authState.mode === 'signin' ? 'signup' : 'signin';
      authState.error = '';
      renderAuthDOM();
    });
  }

  // Google Sign-In
  const btnGoogle = document.getElementById('btn-google');
  if (btnGoogle) {
    btnGoogle.addEventListener('click', async () => {
      setLoading(true);
      try {
        await signInWithGoogle();
        window.location.hash = '#/trial';
      } catch (err) {
        setError(friendlyError(err));
      }
    });
  }

  // Email/Password Submit
  const btnSubmit = document.getElementById('auth-submit');
  if (btnSubmit) {
    btnSubmit.addEventListener('click', async () => {
      if (authState.mode === 'signin') {
        await handleSignIn();
      } else {
        await handleSignUp();
      }
    });
  }

  // Allow Enter key to submit
  document.addEventListener('keydown', handleEnterKey);
}

function handleEnterKey(e) {
  if (e.key === 'Enter') {
    const btn = document.getElementById('auth-submit');
    if (btn) btn.click();
  }
}

async function handleSignIn() {
  const email = document.getElementById('si-email')?.value.trim();
  const pass  = document.getElementById('si-pass')?.value;
  if (!email || !pass) { setError('Please enter your email and password.'); return; }
  setLoading(true);
  try {
    await logIn(email, pass);
    window.location.hash = '#/trial';
  } catch (err) {
    setError(friendlyError(err));
  }
}

async function handleSignUp() {
  const name     = document.getElementById('su-name')?.value.trim();
  const phone    = document.getElementById('su-phone')?.value.trim();
  const city     = document.getElementById('su-city')?.value.trim();
  const email    = document.getElementById('su-email')?.value.trim();
  const pass     = document.getElementById('su-pass')?.value;
  const biz      = document.getElementById('su-biz')?.value.trim();
  const type     = document.getElementById('su-type')?.value;
  const category = document.getElementById('su-category')?.value.trim();
  const sku      = document.getElementById('su-sku')?.value;
  const revenue  = document.getElementById('su-revenue')?.value;
  const area     = document.getElementById('su-area')?.value.trim();

  if (!name || !email || !pass || !biz || !phone || !city) {
    setError('Please fill in all required fields (Name, Email, Password, Business Name, Phone, City).');
    return;
  }

  setLoading(true);
  try {
    await signUp(email, pass, {
      name, phone, city, businessName: biz,
      businessType: type, fmcgCategory: category,
      skuCapacity: sku, monthlyRevenue: revenue,
      distributionArea: area
    });
    window.location.hash = '#/trial';
  } catch (err) {
    setError(friendlyError(err));
  }
}

function setLoading(val) {
  authState.loading = val;
  if (!val) return; // Only re-render when setting loading (not clearing, to avoid error wipe)
  renderAuthDOM();
}

function setError(msg) {
  authState.loading = false;
  authState.error = msg;
  renderAuthDOM();
}

function friendlyError(err) {
  const code = err.code || '';
  if (code === 'auth/email-already-in-use') return 'This email is already registered. Try signing in.';
  if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') return 'Incorrect email or password.';
  if (code === 'auth/user-not-found') return 'No account found with this email. Create one first.';
  if (code === 'auth/weak-password') return 'Password must be at least 6 characters.';
  if (code === 'auth/invalid-email') return 'Please enter a valid email address.';
  if (code === 'auth/popup-closed-by-user') return 'Google sign-in was cancelled. Please try again.';
  return err.message || 'Something went wrong. Please try again.';
}
