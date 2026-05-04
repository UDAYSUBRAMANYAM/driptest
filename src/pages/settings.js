import { onAuthChange, getUserProfile, updateUserProfile, logOutUser } from '../firebase.js';

let settingsState = {
  user: null,
  profile: null,
  loading: true,
  saving: false,
  saved: false,
  error: ''
};

export function renderSettings() {
  return `<div id="settings-root"></div>`;
}

export function initSettings() {
  renderSettingsDOM();
  onAuthChange(async (user) => {
    if (!user) {
      window.location.hash = '#/auth';
      return;
    }
    settingsState.user = user;
    try {
      settingsState.profile = await getUserProfile(user.uid);
    } catch (e) {
      settingsState.profile = {};
    }
    settingsState.loading = false;
    renderSettingsDOM();
  });
}

function p(key, fallback = '') {
  return settingsState.profile?.[key] ?? fallback;
}

function renderSettingsDOM() {
  const root = document.getElementById('settings-root');
  if (!root) return;
  root.innerHTML = buildSettingsHTML();
  attachSettingsListeners();
}

function buildSettingsHTML() {
  if (settingsState.loading) {
    return `
      <div style="min-height:80vh;display:flex;align-items:center;justify-content:center;font-family:'Inter',sans-serif;">
        <div style="text-align:center;">
          <div style="font-size:48px;margin-bottom:16px;">💧</div>
          <p style="color:#64748b;font-size:14px;">Loading your profile...</p>
        </div>
      </div>`;
  }

  const credits = p('trialCredits', 100);
  const isPremium = p('isPremiumUser', false);
  const creditsPercent = Math.min(100, (credits / 100) * 100);

  return `
    <div class="settings-page">
      <style>
        .settings-page {
          min-height: 100vh;
          background: #f8fafc;
          font-family: 'Inter', -apple-system, sans-serif;
          padding-top: 80px;
        }
        .settings-container { max-width: 900px; margin: 0 auto; padding: 40px 24px 80px; }
        .settings-header {
          display: flex; justify-content: space-between; align-items: center;
          margin-bottom: 40px; flex-wrap: wrap; gap: 16px;
        }
        .settings-header h1 { font-size: 28px; font-weight: 800; color: #0f172a; letter-spacing: -0.5px; margin: 0; }
        .settings-header p { color: #64748b; font-size: 14px; margin: 4px 0 0; }
        .settings-header-actions { display: flex; gap: 12px; align-items: center; }

        .settings-grid { display: grid; grid-template-columns: 1fr 300px; gap: 24px; align-items: start; }

        .settings-card {
          background: white; border-radius: 20px; border: 1px solid #e2e8f0;
          box-shadow: 0 4px 20px rgba(0,0,0,0.04);
          overflow: hidden; margin-bottom: 24px;
        }
        .settings-card-header {
          padding: 20px 28px; border-bottom: 1px solid #f1f5f9;
          display: flex; align-items: center; gap: 12px;
        }
        .settings-card-icon {
          width: 40px; height: 40px; border-radius: 10px;
          display: flex; align-items: center; justify-content: center; font-size: 18px;
        }
        .settings-card-icon.purple { background: #f5f0ff; }
        .settings-card-icon.blue { background: #eff6ff; }
        .settings-card-icon.green { background: #f0fdf4; }
        .settings-card-header h3 { font-size: 15px; font-weight: 700; color: #0f172a; margin: 0; }
        .settings-card-header p { font-size: 12px; color: #64748b; margin: 2px 0 0; }
        .settings-card-body { padding: 24px 28px; }

        .settings-form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px; }
        .settings-field { display: flex; flex-direction: column; gap: 6px; }
        .settings-field label {
          font-size: 11px; font-weight: 700; color: #64748b;
          text-transform: uppercase; letter-spacing: 0.5px;
        }
        .settings-field input, .settings-field select {
          padding: 10px 14px; border: 1.5px solid #e2e8f0; border-radius: 10px;
          font-size: 14px; color: #0f172a; background: #f8fafc;
          outline: none; transition: all 0.2s; font-family: inherit;
        }
        .settings-field input:focus, .settings-field select:focus {
          border-color: #7c3aed; background: white;
          box-shadow: 0 0 0 3px rgba(124,58,237,0.08);
        }
        .settings-field input::placeholder { color: #94a3b8; }
        .settings-field input[readonly] {
          background: #f1f5f9; color: #94a3b8; cursor: not-allowed;
        }

        .settings-save-btn {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 11px 28px; background: linear-gradient(135deg, #7c3aed, #6d28d9);
          color: white; border: none; border-radius: 12px;
          font-size: 14px; font-weight: 700; cursor: pointer; transition: all 0.2s;
        }
        .settings-save-btn:hover { transform: translateY(-1px); box-shadow: 0 6px 16px rgba(124,58,237,0.3); }
        .settings-save-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
        .settings-success-msg {
          display: inline-flex; align-items: center; gap: 6px;
          color: #059669; font-size: 13px; font-weight: 600; padding: 8px 16px;
          background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 10px;
        }

        /* Right sidebar cards */
        .settings-status-card {
          background: white; border-radius: 20px; border: 1px solid #e2e8f0;
          box-shadow: 0 4px 20px rgba(0,0,0,0.04); padding: 24px; margin-bottom: 20px;
        }
        .plan-badge {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 6px 14px; border-radius: 100px;
          font-size: 12px; font-weight: 800; letter-spacing: 0.5px;
        }
        .plan-badge.free { background: #f5f0ff; color: #7c3aed; }
        .plan-badge.premium { background: #fffbeb; color: #d97706; }
        .credits-bar-bg {
          height: 8px; background: #f1f5f9; border-radius: 4px; overflow: hidden; margin: 12px 0;
        }
        .credits-bar-fill {
          height: 100%; border-radius: 4px; transition: width 0.8s ease;
          background: linear-gradient(90deg, #7c3aed, #a78bfa);
        }
        .settings-logout-btn {
          width: 100%; padding: 11px; border: 1.5px solid #fee2e2;
          border-radius: 12px; background: white; color: #dc2626;
          font-size: 14px; font-weight: 600; cursor: pointer; transition: all 0.2s;
        }
        .settings-logout-btn:hover { background: #fef2f2; }

        @media (max-width: 768px) {
          .settings-grid { grid-template-columns: 1fr; }
          .settings-form-row { grid-template-columns: 1fr; }
        }
      </style>

      <div class="settings-container">
        <div class="settings-header">
          <div>
            <h1>⚙️ Account Settings</h1>
            <p>Manage your profile and business details</p>
          </div>
          <div class="settings-header-actions">
            <a href="#/trial" class="btn btn-primary" style="text-decoration:none;padding:10px 20px;font-size:14px;">→ Go to Trial Engine</a>
          </div>
        </div>

        ${settingsState.error ? `<div style="background:#fef2f2;border:1px solid #fee2e2;color:#dc2626;padding:14px 20px;border-radius:12px;font-size:13px;margin-bottom:24px;">${settingsState.error}</div>` : ''}

        <div class="settings-grid">
          <!-- Left: Main forms -->
          <div>
            <!-- Personal Info Card -->
            <div class="settings-card">
              <div class="settings-card-header">
                <div class="settings-card-icon purple">👤</div>
                <div>
                  <h3>Personal Information</h3>
                  <p>Your name, contact details, and location</p>
                </div>
              </div>
              <div class="settings-card-body">
                <div class="settings-form-row">
                  <div class="settings-field">
                    <label>Full Name</label>
                    <input type="text" id="s-name" value="${p('name')}" placeholder="Jane Doe">
                  </div>
                  <div class="settings-field">
                    <label>Phone Number</label>
                    <input type="tel" id="s-phone" value="${p('phone')}" placeholder="+91 XXXXX XXXXX">
                  </div>
                </div>
                <div class="settings-form-row">
                  <div class="settings-field">
                    <label>Email Address</label>
                    <input type="email" id="s-email" value="${p('email')}" readonly>
                  </div>
                  <div class="settings-field">
                    <label>City</label>
                    <input type="text" id="s-city" value="${p('city')}" placeholder="Mumbai">
                  </div>
                </div>
              </div>
            </div>

            <!-- Business Info Card -->
            <div class="settings-card">
              <div class="settings-card-header">
                <div class="settings-card-icon blue">🏢</div>
                <div>
                  <h3>Business Information</h3>
                  <p>Your FMCG business details that power AI insights</p>
                </div>
              </div>
              <div class="settings-card-body">
                <div class="settings-form-row">
                  <div class="settings-field">
                    <label>Business Name</label>
                    <input type="text" id="s-biz" value="${p('businessName')}" placeholder="Acme Distributors">
                  </div>
                  <div class="settings-field">
                    <label>Business Type</label>
                    <select id="s-type">
                      ${['Distributor','Super Stockist','Retailer','Manufacturer','C&F Agent'].map(t =>
                        `<option value="${t}" ${p('businessType') === t ? 'selected' : ''}>${t}</option>`
                      ).join('')}
                    </select>
                  </div>
                </div>
                <div class="settings-form-row">
                  <div class="settings-field">
                    <label>FMCG Category / Type</label>
                    <input type="text" id="s-category" value="${p('fmcgCategory')}" placeholder="Snacks, Beverages, Dairy...">
                  </div>
                  <div class="settings-field">
                    <label>SKU Capacity</label>
                    <select id="s-sku">
                      ${['1-100','100-500','500-1000','1000-5000','5000+'].map(v =>
                        `<option value="${v}" ${p('skuCapacity') === v ? 'selected' : ''}>${v} SKUs</option>`
                      ).join('')}
                    </select>
                  </div>
                </div>
                <div class="settings-form-row">
                  <div class="settings-field">
                    <label>Monthly Revenue Range</label>
                    <select id="s-revenue">
                      ${[['<10L','Below ₹10L'],['10L-50L','₹10L – ₹50L'],['50L-1Cr','₹50L – ₹1Cr'],['1Cr-5Cr','₹1Cr – ₹5Cr'],['5Cr+','₹5Cr+']].map(([v,l]) =>
                        `<option value="${v}" ${p('monthlyRevenue') === v ? 'selected' : ''}>${l}</option>`
                      ).join('')}
                    </select>
                  </div>
                  <div class="settings-field">
                    <label>Distribution Area</label>
                    <input type="text" id="s-area" value="${p('distributionArea')}" placeholder="North Delhi, Bandra...">
                  </div>
                </div>
                <div style="margin-top:8px;display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
                  <button class="settings-save-btn" id="btn-save-settings" ${settingsState.saving ? 'disabled' : ''}>
                    ${settingsState.saving ? '⏳ Saving...' : '💾 Save Changes'}
                  </button>
                  ${settingsState.saved ? `<div class="settings-success-msg">✅ Profile updated successfully!</div>` : ''}
                </div>
              </div>
            </div>
          </div>

          <!-- Right sidebar -->
          <div>
            <!-- Account Status -->
            <div class="settings-status-card">
              <h3 style="font-size:14px;font-weight:800;color:#0f172a;margin:0 0 16px;">Account Status</h3>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                <span style="font-size:13px;color:#64748b;">Current Plan</span>
                <span class="plan-badge ${isPremium ? 'premium' : 'free'}">${isPremium ? '⭐ Premium' : '🆓 Free Trial'}</span>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                <span style="font-size:13px;color:#64748b;">Trial Credits</span>
                <span style="font-size:14px;font-weight:700;color:#0f172a;">${credits} / 100</span>
              </div>
              <div class="credits-bar-bg">
                <div class="credits-bar-fill" style="width:${creditsPercent}%"></div>
              </div>
              <p style="font-size:11px;color:#94a3b8;margin:8px 0 16px;">Each saved report uses 1 credit.</p>
              ${!isPremium ? `<a href="#/pricing" style="display:block;text-align:center;padding:11px;background:linear-gradient(135deg,#7c3aed,#6d28d9);color:white;border-radius:12px;font-size:13px;font-weight:700;text-decoration:none;">⚡ Upgrade to Premium</a>` : ''}
            </div>

            <!-- Avatar card -->
            <div class="settings-status-card">
              <h3 style="font-size:14px;font-weight:800;color:#0f172a;margin:0 0 16px;">Profile</h3>
              <div style="display:flex;align-items:center;gap:14px;">
                <div style="width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg,#7c3aed,#6d28d9);display:flex;align-items:center;justify-content:center;color:white;font-size:20px;font-weight:800;flex-shrink:0;">
                  ${(p('name') || settingsState.user?.email || 'U')[0].toUpperCase()}
                </div>
                <div>
                  <div style="font-weight:700;font-size:14px;color:#0f172a;">${p('name') || 'Your Name'}</div>
                  <div style="font-size:12px;color:#64748b;">${p('email') || settingsState.user?.email || ''}</div>
                  <div style="font-size:12px;color:#7c3aed;font-weight:600;margin-top:2px;">${p('businessName') || 'Your Business'}</div>
                </div>
              </div>
            </div>

            <!-- Sign Out -->
            <button class="settings-logout-btn" id="btn-signout">🚪 Sign Out</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function attachSettingsListeners() {
  const btnSave = document.getElementById('btn-save-settings');
  if (btnSave) {
    btnSave.addEventListener('click', async () => {
      const uid = settingsState.user?.uid;
      if (!uid) return;

      settingsState.saving = true;
      settingsState.saved = false;
      settingsState.error = '';
      renderSettingsDOM();

      const updates = {
        name:             document.getElementById('s-name')?.value.trim() || '',
        phone:            document.getElementById('s-phone')?.value.trim() || '',
        city:             document.getElementById('s-city')?.value.trim() || '',
        businessName:     document.getElementById('s-biz')?.value.trim() || '',
        businessType:     document.getElementById('s-type')?.value || '',
        fmcgCategory:     document.getElementById('s-category')?.value.trim() || '',
        skuCapacity:      document.getElementById('s-sku')?.value || '',
        monthlyRevenue:   document.getElementById('s-revenue')?.value || '',
        distributionArea: document.getElementById('s-area')?.value.trim() || '',
      };

      try {
        await updateUserProfile(uid, updates);
        // Merge updates into local profile state
        settingsState.profile = { ...settingsState.profile, ...updates };
        settingsState.saving = false;
        settingsState.saved = true;
        renderSettingsDOM();

        // Clear the success message after 3s
        setTimeout(() => {
          settingsState.saved = false;
          renderSettingsDOM();
        }, 3000);
      } catch (err) {
        settingsState.saving = false;
        settingsState.error = 'Failed to save: ' + (err.message || 'Unknown error');
        renderSettingsDOM();
      }
    });
  }

  const btnSignout = document.getElementById('btn-signout');
  if (btnSignout) {
    btnSignout.addEventListener('click', async () => {
      await logOutUser();
      window.location.hash = '#/auth';
    });
  }
}
