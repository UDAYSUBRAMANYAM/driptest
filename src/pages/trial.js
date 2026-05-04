import { initScrollReveal } from '../components/animations.js';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import {
  logOutUser, onAuthChange,
  getUserProfile, deductCredit,
  saveReport, getUserReports,
  saveUserMapping, getUserMapping,
  saveDataset
} from '../firebase.js';
import { normalizeDataset } from '../components/normalizer.js';
import { renderMappingUI, attachMappingListeners } from '../components/mapping-ui.js';
import { computeKPIs, buildAISummary } from '../components/kpi-engine.js';
import { computeAdvancedKPIs } from '../components/advanced-kpis.js';
import { processMultiTable, buildDataModel, joinTables } from '../components/data-model.js';
import {
  buildExecutiveDashboard, buildSalesDashboard,
  buildFulfillmentDashboard, buildProductDashboard,
  buildCustomerDashboard, buildAIInsightsPanel,
  buildAdvancedKpiPanel
} from '../components/dashboard-builder.js';

let appState = {
  user: null,
  userProfile: null,
  reports: [],
  step: 'loading',
  data: [],
  normalizedData: [],
  kpis: null,
  advancedKPIs: null,
  parsedTables: [],
  analytics: null,
  fileName: '',
  isRealProcessing: false,
  activeTab: 'executive',
  aiInsights: null,
  aiInsightsLoading: false,
  mappingResult: null
};

// ===== SAMPLE DATA GENERATOR =====
function generateSampleData() {
  const products = [
    { name: 'Parle-G Biscuit', category: 'Biscuits', basePrice: 10, baseDemand: 320 },
    { name: 'Maggi Noodles', category: 'Noodles', basePrice: 14, baseDemand: 280 },
    { name: 'Tata Tea Gold', category: 'Beverages', basePrice: 250, baseDemand: 150 },
    { name: 'Surf Excel', category: 'Home Care', basePrice: 180, baseDemand: 120 },
    { name: 'Dove Soap', category: 'Personal Care', basePrice: 55, baseDemand: 200 },
    { name: 'Amul Butter', category: 'Dairy', basePrice: 56, baseDemand: 180 },
    { name: 'Coca-Cola 500ml', category: 'Beverages', basePrice: 40, baseDemand: 250 },
    { name: 'Lays Classic', category: 'Snacks', basePrice: 20, baseDemand: 300 },
    { name: 'Colgate MaxFresh', category: 'Personal Care', basePrice: 85, baseDemand: 170 },
    { name: 'Vim Liquid', category: 'Home Care', basePrice: 120, baseDemand: 130 },
    { name: 'Bournvita 500g', category: 'Beverages', basePrice: 230, baseDemand: 100 },
    { name: 'Britannia Bread', category: 'Bakery', basePrice: 45, baseDemand: 220 }
  ];

  const rows = [];
  for (let monthOffset = 5; monthOffset >= 0; monthOffset--) {
    const date = new Date();
    date.setMonth(date.getMonth() - monthOffset);
    
    for (let day = 1; day <= 28; day += Math.floor(Math.random() * 3) + 1) {
      const numProducts = Math.floor(Math.random() * 4) + 2;
      for (let p = 0; p < numProducts; p++) {
        const product = products[Math.floor(Math.random() * products.length)];
        const qty = Math.max(1, Math.floor(product.baseDemand / 30 * (0.6 + Math.random() * 0.8)));
        const price = product.basePrice;
        
        const d = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        rows.push({
          Date: d,
          Product: product.name,
          Category: product.category,
          Quantity: qty,
          Unit_Price: price,
          Total: qty * price
        });
      }
    }
  }
  return rows;
}

// (Legacy CSV parser removed - using PapaParse instead)

// ===== ANALYTICS ENGINE =====
function runAnalytics(data) {
  const getField = (row, keys) => {
    for (const key of keys) {
      for (const k of Object.keys(row)) {
        if (k.toLowerCase().replace(/[_\s]/g, '') === key.toLowerCase().replace(/[_\s]/g, '')) return row[k];
      }
    }
    return null;
  };

  let totalRev = 0;
  let totalQty = 0;
  const productStats = {};
  const monthlyRev = {};

  data.forEach(r => {
    const pName = getField(r, ['Product', 'ProductName', 'Item']);
    const qty = getField(r, ['Quantity', 'Qty', 'QuantitySold']) || 0;
    const price = getField(r, ['Price', 'UnitPrice', 'Unit_Price']) || 0;
    let rev = getField(r, ['Total', 'Revenue', 'Sales']);
    if (!rev && qty && price) rev = qty * price;
    if (!rev) rev = 0;

    totalRev += rev;
    totalQty += qty;

    if (pName) {
      if (!productStats[pName]) productStats[pName] = { qty: 0, rev: 0 };
      productStats[pName].qty += qty;
      productStats[pName].rev += rev;
    }

    const date = getField(r, ['Date', 'SaleDate']);
    if (date) {
      const month = String(date).substring(0, 7);
      monthlyRev[month] = (monthlyRev[month] || 0) + rev;
    }
  });

  const pList = Object.entries(productStats).map(([name, s]) => ({ name, ...s })).sort((a,b) => b.qty - a.qty);
  const topProduct = pList[0] || { name: 'N/A', qty: 0 };
  const deadStockProducts = pList.slice(-2);
  const days = new Set(data.map(r => getField(r, ['Date', 'SaleDate']))).size || 1;
  const avgDailySales = totalRev / days;

  let sortedMonths = Object.keys(monthlyRev).sort();
  let nextWeekDemand = avgDailySales * 7;

  return {
    totalRev,
    totalQty,
    topProduct,
    deadStockProducts,
    avgDailySales,
    monthlyRev,
    sortedMonths,
    nextWeekDemand,
    pList
  };
}

// ===== RENDER HELPERS =====
function formatCurrency(val) {
  if (val >= 100000) return '₹' + (val / 100000).toFixed(2) + ' L';
  if (val >= 1000) return '₹' + (val / 1000).toFixed(1) + ' K';
  return '₹' + Math.round(val).toLocaleString();
}

function updateAppDOM() {
  const container = document.getElementById('trial-container');
  if (!container) return;

  if (appState.step === 'loading') {
    container.innerHTML = renderLoadingScreen();
  } else if (appState.step === 'reports') {
    container.innerHTML = renderReportsDashboard();
  } else if (appState.step === 3) {
    container.innerHTML = `
      <section class="section">
        <div class="container step-container">
          <div class="glass-card onboarding-card step-content">
            ${renderStep3()}
          </div>
        </div>
      </section>
    `;
  } else if (appState.step === 'mapping') {
    const mr = appState.mappingResult;
    container.innerHTML = `
      <section class="section">
        <div class="container step-container">
          <div class="glass-card onboarding-card step-content">
            ${renderMappingUI(mr.missingFields, mr.availableColumns, mr.detectedMapping)}
          </div>
        </div>
      </section>
    `;
    attachMappingListeners(mr.availableColumns, (overrides) => {
      const result = normalizeDataset(appState.data, overrides);
      if (result.status === 'ok') {
        if (appState.user) saveUserMapping(appState.user.uid, overrides).catch(console.error);
        appState.normalizedData = result.data;
        appState.kpis = computeKPIs(result.data);
        appState.analytics = legacyAnalyticsFromKPIs(appState.kpis, result.data);
        appState.step = 5;
      } else {
        appState.mappingResult = result;
      }
      updateAppDOM();
    });
  } else if (appState.step === 4) {
    container.innerHTML = renderProcessingView();
    if (!appState.isRealProcessing) {
      simulateProcessing();
    }
  } else if (appState.step === 5) {
    container.innerHTML = renderNewDashboard();
  }
  attachEventListeners();
  initScrollReveal();
}

// ===== LOADING SCREEN =====
function renderLoadingScreen() {
  return `
    <section class="section" style="min-height: 60vh; display: flex; align-items: center; justify-content: center;">
      <div style="text-align: center;">
        <div class="processing-animation" style="width:80px;height:80px;">
          <div class="processing-ring"></div>
          <div class="processing-ring ring-2"></div>
          <div class="processing-icon" style="font-size:24px;">💧</div>
        </div>
        <p style="color: var(--text-secondary); margin-top: var(--space-lg);">Loading Driplytics...</p>
      </div>
    </section>
  `;
}


// ===== REPORTS DASHBOARD =====
function renderReportsDashboard() {
  const profile = appState.userProfile;
  const credits = profile ? profile.trialCredits : 0;
  const reports = appState.reports || [];

  let reportRows = '';
  if (reports.length > 0) {
    reportRows = reports.map((r, i) => {
      const date = r.createdAt?.toDate ? r.createdAt.toDate().toLocaleDateString('en-IN', {day:'numeric', month:'short', year:'numeric'}) : 'N/A';
      const rev = r.analytics?.totalRev ? formatCurrency(r.analytics.totalRev) : '—';
      return `
        <div class="glass-card" style="padding: var(--space-lg); display: flex; align-items: center; justify-content: space-between; gap: var(--space-md); cursor: pointer; transition: all 0.2s;" id="report-${i}">
          <div style="display:flex;align-items:center;gap:var(--space-md);">
            <div style="width:44px;height:44px;border-radius:var(--radius-md);background:#f5f0ff;display:flex;align-items:center;justify-content:center;font-size:20px;">📊</div>
            <div>
              <div style="font-weight:700;font-size:var(--font-sm);color:#000;">${r.fileName || 'Untitled Report'}</div>
              <div style="font-size:var(--font-xs);color:var(--text-secondary);">${date} · Revenue: ${rev}</div>
            </div>
          </div>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#999" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>
        </div>
      `;
    }).join('');
  } else {
    reportRows = `
      <div style="text-align:center;padding:var(--space-3xl);color:var(--text-secondary);">
        <div style="font-size:48px;margin-bottom:var(--space-md);">📁</div>
        <p style="font-size:var(--font-base);font-weight:600;color:#000;margin-bottom:4px;">No reports yet</p>
        <p style="font-size:var(--font-sm);">Upload your first dataset to generate AI-powered insights.</p>
      </div>
    `;
  }

  return `
    <section class="section" style="padding-top: 120px;">
      <div class="container" style="max-width: 800px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:var(--space-2xl);flex-wrap:wrap;gap:var(--space-md);">
          <div>
            <h2 class="section-title" style="font-size: var(--font-3xl); margin-bottom: 4px;">Your Reports</h2>
            <p style="color:var(--text-secondary);font-size:var(--font-sm);">Welcome back${profile?.name ? ', ' + profile.name : ''}!</p>
          </div>
          <div style="display:flex;align-items:center;gap:var(--space-md);">
            <div style="background:#f5f0ff;border:1px solid #e8dff5;padding:8px 16px;border-radius:var(--radius-full);font-size:var(--font-xs);font-weight:700;color:#7c3aed;">
              ${credits} trial${credits !== 1 ? 's' : ''} left
            </div>
            <button class="btn btn-primary" id="btn-new-report" ${credits <= 0 ? 'disabled style="opacity:0.5;cursor:not-allowed;"' : ''}>
              + New Report
            </button>
            <button class="btn btn-secondary btn-sm" id="btn-logout" style="padding:8px 16px;">Sign Out</button>
          </div>
        </div>

        ${credits <= 0 ? `
          <div style="background:#fef3c7;border:1px solid #fde68a;color:#92400e;padding:14px 20px;border-radius:var(--radius-md);font-size:var(--font-sm);margin-bottom:var(--space-xl);">
            ⚠️ You've used all 10 free trial reports. <a href="#/pricing" style="color:#7c3aed;font-weight:700;">Upgrade your plan</a> to continue.
          </div>
        ` : ''}

        <div style="display:flex;flex-direction:column;gap:var(--space-md);">
          ${reportRows}
        </div>
      </div>
    </section>
  `;
}

function renderProgressBar() {
  const steps = [
    { num: 1, label: 'User Details' },
    { num: 2, label: 'Business' },
    { num: 3, label: 'Data Input' },
    { num: 4, label: 'Preview' },
    { num: 5, label: 'Done' }
  ];

  return `
    <div class="step-progress-bar">
      ${steps.map(s => `
        <div class="step-indicator ${s.num < appState.step ? 'completed' : s.num === appState.step ? 'active' : ''}">
          ${s.num < appState.step ? '✓' : s.num}
          <div class="step-indicator-label">${s.label}</div>
        </div>
      `).join('')}
    </div>
  `;
}

function renderStep1() {
  return `
    <div style="text-align: center; margin-bottom: var(--space-2xl);">
       <h2 class="section-title" style="font-size: var(--font-3xl); margin-bottom: var(--space-xs);">Let's get to know you</h2>
       <p style="color: var(--text-secondary); font-size: var(--font-sm);">Enter your core details to personalize the experience.</p>
    </div>
    
    <div class="form-grid">
      <div class="form-group" style="animation: fadeInStep 0.4s ease-out 0.1s both;">
        <label class="form-label">Full Name</label>
        <div class="form-input-wrapper">
          <input type="text" class="form-input" id="inp-name" value="${appState.userData.name}" placeholder="Jane Doe">
        </div>
      </div>
      <div class="form-group" style="animation: fadeInStep 0.4s ease-out 0.2s both;">
        <label class="form-label">Business Name</label>
        <div class="form-input-wrapper">
          <input type="text" class="form-input" id="inp-biz" value="${appState.userData.businessName}" placeholder="Acme Distributors">
        </div>
      </div>
    </div>
    
    <div class="form-grid">
      <div class="form-group" style="animation: fadeInStep 0.4s ease-out 0.3s both;">
        <label class="form-label">Phone Number</label>
        <div class="form-input-wrapper">
          <input type="tel" class="form-input" id="inp-phone" value="${appState.userData.phone}" placeholder="+91 XXXXX XXXXX">
        </div>
      </div>
      <div class="form-group" style="animation: fadeInStep 0.4s ease-out 0.4s both;">
        <label class="form-label">City</label>
        <div class="form-input-wrapper">
          <input type="text" class="form-input" id="inp-city" value="${appState.userData.city}" placeholder="Mumbai">
        </div>
      </div>
    </div>
    
    <div class="form-group" style="animation: fadeInStep 0.4s ease-out 0.5s both;">
      <label class="form-label">Business Type</label>
      <div class="form-input-wrapper">
        <select class="form-select" id="inp-type">
          <option ${appState.userData.businessType === 'Distributor' ? 'selected' : ''}>Distributor</option>
          <option ${appState.userData.businessType === 'Super Stockist' ? 'selected' : ''}>Super Stockist</option>
          <option ${appState.userData.businessType === 'Retailer' ? 'selected' : ''}>Retailer</option>
        </select>
      </div>
    </div>
    
    <div class="btn-row" style="justify-content: flex-end; animation: fadeInStep 0.4s ease-out 0.6s both;">
      <button class="btn btn-primary btn-lg" id="btn-next-1">Next Step →</button>
    </div>
  `;
}

function renderStep2() {
  return `
    <div style="text-align: center; margin-bottom: var(--space-2xl);">
       <h2 class="section-title" style="font-size: var(--font-3xl); margin-bottom: var(--space-xs);">Tell us about your business</h2>
       <p style="color: var(--text-secondary); font-size: var(--font-sm);">This helps AI optimize the dashboard algorithms for your scale.</p>
    </div>

    <div class="form-grid">
      <div class="form-group" style="animation: fadeInStep 0.4s ease-out 0.1s both;">
        <label class="form-label">FMCG Categories</label>
        <div class="form-input-wrapper">
          <input type="text" class="form-input" id="inp-cats" value="${appState.businessContext.categories.join(', ')}" placeholder="Snacks, Beverages...">
        </div>
      </div>
      <div class="form-group" style="animation: fadeInStep 0.4s ease-out 0.2s both;">
        <label class="form-label">Number of SKUs</label>
        <div class="form-input-wrapper">
          <select class="form-select" id="inp-skus">
            <option ${appState.businessContext.skus === '1-50' ? 'selected' : ''}>1-50</option>
            <option ${appState.businessContext.skus === '50-100' ? 'selected' : ''}>50-100</option>
            <option ${appState.businessContext.skus === '100-500' ? 'selected' : ''}>100-500</option>
            <option ${appState.businessContext.skus === '500+' ? 'selected' : ''}>500+</option>
          </select>
        </div>
      </div>
    </div>

    <div class="form-grid">
      <div class="form-group" style="animation: fadeInStep 0.4s ease-out 0.3s both;">
        <label class="form-label">Monthly Revenue Range</label>
        <div class="form-input-wrapper">
          <select class="form-select" id="inp-rev">
            <option ${appState.businessContext.revenue === 'Under 10L' ? 'selected' : ''}>Under 10L</option>
            <option ${appState.businessContext.revenue === '10L-50L' ? 'selected' : ''}>10L-50L</option>
            <option ${appState.businessContext.revenue === '50L-1Cr' ? 'selected' : ''}>50L-1Cr</option>
            <option ${appState.businessContext.revenue === 'Over 1Cr' ? 'selected' : ''}>Over 1Cr</option>
          </select>
        </div>
      </div>
      <div class="form-group" style="animation: fadeInStep 0.4s ease-out 0.4s both;">
        <label class="form-label">Distribution Area</label>
        <div class="form-input-wrapper">
          <input type="text" class="form-input" id="inp-area" value="${appState.businessContext.area}" placeholder="Regions or Districts">
        </div>
      </div>
    </div>

    <div class="btn-row" style="animation: fadeInStep 0.4s ease-out 0.5s both;">

      <button class="btn btn-secondary btn-lg" id="btn-back-2">← Back</button>
      <button class="btn btn-primary btn-lg" id="btn-next-2">Next Step →</button>
    </div>
  `;
}

function renderStep3() {
  return `
    <h2 class="section-title" style="font-size: var(--font-3xl); margin-bottom: var(--space-xl); text-align: center;">Upload Your Sales Data</h2>
    <p style="text-align: center; color: var(--text-secondary); margin-bottom: var(--space-xl);">Choose how you want to provide data to generate your custom AI dashboard.</p>
    
    <div class="data-options-grid">
      <div class="data-option" id="opt-csv">
        <span class="data-option-icon">📁</span>
        <div class="data-option-title">Upload Excel / CSV</div>
        <div class="data-option-desc">Drop your .csv or .xlsx files here (Dim & Fact)</div>
        <input type="file" id="inp-csv" accept=".csv, .xlsx" multiple style="display:none;">
      </div>
      
      <div class="data-option" id="opt-manual">
        <span class="data-option-icon">✍️</span>
        <div class="data-option-title">Manual Entry</div>
        <div class="data-option-desc">Add product rows dynamically</div>
      </div>
      
      <div class="data-option" id="opt-software">
        <span class="data-option-icon">🔌</span>
        <div class="data-option-title">Connect Software</div>
        <div class="data-option-desc">Integrate Tally, Zoho, etc.</div>
      </div>
      
      <div class="data-option" id="opt-demo">
        <span class="data-option-icon">⚡</span>
        <div class="data-option-title">Try Demo Data</div>
        <div class="data-option-desc">Use a full 6-month sample dataset</div>
      </div>
    </div>

    <!-- Hidden Manual Entry Box -->
    <div id="manual-box" style="display:none; margin-top: var(--space-xl); padding: var(--space-lg); border: 1px solid var(--border-glass); border-radius: var(--radius-md);">
      <h3 style="margin-bottom: var(--space-md);">Quick Add Row</h3>
      <div style="display: flex; gap: 10px;">
        <input type="text" class="form-input" id="man-prod" placeholder="Product Name">
        <input type="number" class="form-input" id="man-qty" placeholder="Qty">
        <input type="number" class="form-input" id="man-val" placeholder="Total">
        <button class="btn btn-secondary" id="btn-add-man">Add</button>
      </div>
      <button class="btn btn-primary" id="btn-submit-man" style="width: 100%; margin-top: 15px;">Analyze Manual Data</button>
    </div>

    <div class="btn-row">
      <button class="btn btn-secondary btn-lg" id="btn-back-3">← Back</button>
    </div>
  `;
}

function renderProcessingView() {
  return `
    <section class="processing-section" style="min-height: 80vh; display: flex; align-items: center;">
      <div class="container" style="max-width: 600px; text-align: center;">
        <div class="processing-animation">
          <div class="processing-ring"></div>
          <div class="processing-ring ring-2"></div>
          <div class="processing-icon">🧠</div>
        </div>
        <h2 class="processing-title" style="font-size: var(--font-3xl); margin: var(--space-xl) 0;">Building your Dashboard...</h2>
        <div class="processing-steps" style="text-align: left; max-width: 300px; margin: 0 auto; font-size: var(--font-lg);">
          <div class="proc-step active" id="ps-1"><span class="proc-check">○</span> Uploading data...</div>
          <div class="proc-step" id="ps-2"><span class="proc-check">○</span> Cleaning dataset...</div>
          <div class="proc-step" id="ps-3"><span class="proc-check">○</span> Analyzing sales trends...</div>
          <div class="proc-step" id="ps-4"><span class="proc-check">○</span> Generating insights...</div>
        </div>
      </div>
    </section>
  `;
}

function updateProcessingStatus(stepId, text) {
  const el = document.getElementById(stepId);
  if (el) {
    el.classList.add('active');
    el.innerHTML = '<span class="proc-check" style="color: #000;">✓</span> ' + text;
  }
}

function simulateProcessing() {
  const steps = ['ps-1', 'ps-2', 'ps-3', 'ps-4'];
  let idx = 0;
  
  const int = setInterval(() => {
    if (idx < steps.length) {
      const el = document.getElementById(steps[idx]);
      if (el) {
        el.classList.add('active');
        el.innerHTML = '<span class="proc-check" style="color: #000;">✓</span> ' + el.innerText.substring(2);
      }
      idx++;
    } else {
      clearInterval(int);
      const result = normalizeDataset(appState.data);
      if (result.status === 'ok') {
        appState.normalizedData = result.data;
        appState.kpis = computeKPIs(result.data);
        appState.advancedKPIs = computeAdvancedKPIs(result.data, appState.kpis);
        appState.analytics = legacyAnalyticsFromKPIs(appState.kpis, result.data);
      } else {
        appState.analytics = runAnalytics(appState.data);
        appState.normalizedData = appState.data;
        appState.kpis = computeKPIs(appState.data);
        appState.advancedKPIs = computeAdvancedKPIs(appState.data, appState.kpis);
      }
      setTimeout(() => {
        appState.step = 5;
        appState.activeTab = 'executive';
        appState.aiInsights = null;
        updateAppDOM();
      }, 500);
    }
  }, 800);
}

function renderDashboardPreview() {
  const a = appState.analytics;
  const sortedMonths = a.sortedMonths || [];
  const maxRev = Math.max(...Object.values(a.monthlyRev), 100);
  
  let chartHtml = '';
  if (sortedMonths.length > 0) {
    const points = sortedMonths.map((m, i) => {
      const val = a.monthlyRev[m] || 0;
      const perc = (val / maxRev) * 100;
      const left = sortedMonths.length > 1 ? (i / (sortedMonths.length - 1)) * 100 : 50;
      return {m, val, perc, left};
    });

    const svgWidth = 800;
    const svgHeight = 200;
    const pathPoints = points.map(p => ({
       x: (p.left / 100) * svgWidth,
       y: svgHeight - (p.perc / 100) * svgHeight * 0.8
    }));
    
    let lineD = `M ${pathPoints[0].x},${pathPoints[0].y}`;
    for(let i=1; i<pathPoints.length; i++) {
       const prev = pathPoints[i-1], curr = pathPoints[i];
       const cpX = (prev.x + curr.x)/2;
       lineD += ` C ${cpX},${prev.y} ${cpX},${curr.y} ${curr.x},${curr.y}`;
    }
    const areaD = lineD + ` L ${svgWidth},${svgHeight} L 0,${svgHeight} Z`;
    const gridLines = [20, 50, 80].map(top => `<div class="chart-grid-line" style="top:${top}%;"></div>`).join('');

    const bars = points.map((p, i) => {
      const label = new Date(p.m + '-01').toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
      const h = p.perc * 0.8; 
      return `
        <div class="saas-bar-group" style="left:${p.left}%; height: 100%;">
          <div class="saas-tooltip">
            <div style="font-weight:700; font-size:12px; margin-bottom:4px; color:#1a1b2e">${new Date(p.m + '-01').toLocaleDateString('en-IN', {month:'short', year:'numeric'})}</div>
            <div style="display:flex; align-items:center; gap:6px; color:#64748b; font-size:11px;">
               <span style="width:8px; height:8px; border-radius:50%; background:#3b82f6"></span> Rev: ${formatCurrency(p.val)}
            </div>
          </div>
          <div style="height:${h}%; width:100%; display:flex; flex-direction:column; justify-content:flex-end; gap:2px;">
            <div class="saas-bar-part light" style="height:${h*0.2}%; animation-delay:${0.3 + i*0.1}s"></div>
            <div class="saas-bar-part med" style="height:${h*0.3}%; animation-delay:${0.2 + i*0.1}s"></div>
            <div class="saas-bar-part dark" style="height:${h*0.5}%; animation-delay:${0.1 + i*0.1}s"></div>
          </div>
          <div class="x-label">${label}</div>
        </div>`;
    }).join('');

    chartHtml = `
      <div class="chart-container-inner" style="position:relative; flex:1; margin-top:32px; padding-bottom:24px;">
         ${gridLines}
         <svg class="saas-curve-overlay" viewBox="0 0 ${svgWidth} ${svgHeight}" preserveAspectRatio="none" style="position:absolute; top:0; left:0; width:100%; height:100%; z-index:1;">
            <defs>
               <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.2"/>
                  <stop offset="100%" stop-color="#3b82f6" stop-opacity="0"/>
               </linearGradient>
            </defs>
            <path d="${areaD}" style="fill:url(#chartGrad); opacity:0; animation: fadeIn 1s 1s forwards;" />
            <path d="${lineD}" style="fill:none; stroke:#3b82f6; stroke-width:3; stroke-linecap:round; animation: drawDash 2s cubic-bezier(0.16,1,0.3,1) forwards; stroke-dasharray:1000; stroke-dashoffset:1000;" />
            ${pathPoints.map((p,i)=>`<circle cx="${p.x}" cy="${p.y}" r="4" fill="#fff" stroke="#3b82f6" stroke-width="2" style="animation: fadeIn 0.5s ${1+i*0.1}s forwards; opacity:0;"/>`).join('')}
         </svg>
         ${bars}
      </div>`;
  }

  return `
    <div class="saas-dashboard animate-fade-in">
      <style>
        .saas-dashboard { position: fixed; top: 0; left: 0; right: 0; bottom: 0; z-index: 99999; background: #f8fafc; display: flex; font-family: 'Inter', -apple-system, sans-serif; color: #0f172a; overflow: hidden; }
        .saas-sidebar { width: 260px; background: #fff; border-right: 1px solid #e2e8f0; display: flex; flex-direction: column; padding: 24px 20px; z-index: 10; }
        .saas-logo { display: flex; align-items: center; gap: 12px; margin-bottom: 40px; }
        .saas-logo svg { border-radius: 8px; }
        .saas-nav { flex: 1; }
        .saas-nav-item { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 12px; color: #64748b; font-weight: 600; font-size: 14px; cursor: pointer; transition: all 0.2s; margin-bottom: 4px; }
        .saas-nav-item svg { width: 20px; height: 20px; stroke: currentColor; stroke-width: 2; fill: none; }
        .saas-nav-item.active { background: #0f172a; color: #fff; box-shadow: 0 4px 12px rgba(15,23,42,0.15); }
        .saas-nav-item:hover:not(.active) { background: #f1f5f9; color: #0f172a; }
        
        .saas-trial-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 16px; padding: 16px; margin-top: auto; }
        .saas-trial-header { display: flex; justify-content: space-between; font-size: 13px; font-weight: 600; margin-bottom: 12px; color: #1e293b; }
        
        .saas-main { flex: 1; display: flex; flex-direction: column; overflow-y: auto; background: linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%); }
        .saas-header { padding: 24px 40px; display: flex; justify-content: space-between; align-items: center; background: rgba(255,255,255,0.8); backdrop-filter: blur(12px); border-bottom: 1px solid #e2e8f0; position: sticky; top: 0; z-index: 100; }
        .saas-header-title { font-size: 24px; font-weight: 800; letter-spacing: -0.5px; color: #0f172a; }
        .saas-header-sub { font-size: 12px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 1px; }
        .saas-actions { display: flex; align-items: center; gap: 16px; }
        
        .saas-content { padding: 32px 40px; max-width: 1400px; margin: 0 auto; width: 100%; }
        
        .saas-kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; margin-bottom: 24px; }
        .saas-card { background: rgba(255,255,255,0.7); backdrop-filter: blur(16px); border: 1px solid #ffffff; border-radius: 20px; padding: 24px; box-shadow: 0 4px 20px rgba(0,0,0,0.03); transition: all 0.3s cubic-bezier(0.16,1,0.3,1); position: relative; overflow: hidden; opacity:0; animation: slideUp 0.6s forwards; }
        .saas-card:hover { transform: translateY(-4px); box-shadow: 0 12px 30px rgba(0,0,0,0.06); }
        .saas-card-title { font-size: 12px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
        .trend { font-size: 12px; font-weight: 600; display:flex; align-items:center; gap:4px; }
        .trend.pos { color: #10b981; }
        .trend.neg { color: #ef4444; }
        .saas-value { font-size: 32px; font-weight: 800; letter-spacing: -1px; color: #0f172a; }
        
        .saas-main-row { display: grid; grid-template-columns: 2fr 1fr; gap: 24px; }
        .saas-chart-header { display: flex; justify-content: space-between; align-items: center; }
        .saas-filters { display: flex; gap: 8px; }
        .saas-filter { padding: 6px 12px; border-radius: 10px; background: #f1f5f9; border: 1px solid transparent; font-size: 12px; font-weight: 600; color: #475569; cursor: pointer; display: flex; align-items: center; gap: 6px; }
        .saas-filter:hover { background: #e2e8f0; color: #0f172a; }
        
        .saas-chart-wrapper { min-height: 350px; display: flex; flex-direction: column; margin-top: 16px; }
        .chart-grid-line { position: absolute; width: 100%; border-bottom: 1px dashed #cbd5e1; }
        .saas-bar-group { position: absolute; display: flex; flex-direction: column; align-items: center; transform: translateX(-50%); width: 40px; cursor: pointer; z-index:2; }
        .saas-bar-part { width: 100%; border-radius: 4px; opacity:0; transform-origin: bottom; animation: popUp 0.6s cubic-bezier(0.16,1,0.3,1) forwards; transition: all 0.3s; }
        .saas-bar-part.dark { background: #0f172a; }
        .saas-bar-part.med { background: #64748b; }
        .saas-bar-part.light { background: #cbd5e1; }
        .saas-bar-group:hover .saas-bar-part { filter: brightness(1.2); }
        .saas-bar-group:hover .saas-tooltip { opacity: 1; visibility: visible; transform: translate(-50%, -10px); }
        .x-label { position: absolute; bottom: -28px; font-size: 12px; font-weight: 600; color: #64748b; white-space: nowrap; }
        .saas-tooltip { position: absolute; bottom: 100%; left: 50%; width: 140px; transform: translate(-50%, 0); background: #ffffff; padding: 12px; border-radius: 12px; box-shadow: 0 10px 25px rgba(0,0,0,0.1); border: 1px solid #e2e8f0; opacity: 0; visibility: hidden; transition: all 0.2s; pointer-events: none; z-index: 10; text-align:left; }
        
        .insight-card { border-radius: 16px; padding: 20px; display: flex; gap: 16px; margin-bottom: 16px; position: relative; overflow: hidden; opacity:0; animation: slideLeft 0.6s forwards; box-shadow: 0 4px 15px rgba(0,0,0,0.02); transition: all 0.2s; cursor:pointer;}
        .insight-card:hover { transform: translateX(-4px); box-shadow: 0 8px 25px rgba(0,0,0,0.05); }
        .insight-card.green { background: #ecfdf5; border: 1px solid #d1fae5; }
        .insight-card.red { background: #fef2f2; border: 1px solid #fee2e2; }
        .insight-card.teal { background: #f0fdfa; border: 1px solid #ccfbf1; }
        .insight-icon { width: 44px; height: 44px; min-width: 44px; border-radius: 12px; background: rgba(255,255,255,0.8); display: flex; align-items: center; justify-content: center; font-size: 20px; box-shadow: 0 4px 10px rgba(0,0,0,0.05); }
        .insight-content { flex: 1; position: relative; z-index: 1; }
        .insight-title { font-size: 11px; font-weight: 800; letter-spacing: 0.5px; margin-bottom: 6px; color: #0f172a; text-transform: uppercase; }
        .insight-desc { font-size: 13px; color: #334155; font-weight: 500; line-height: 1.4; margin-bottom: 12px; }
        .insight-btn { padding: 8px 16px; border-radius: 8px; font-size: 12px; font-weight: 700; cursor: pointer; transition: all 0.2s; background: #fff; border: 1px solid transparent; }
        .insight-card.green .insight-btn { color: #059669; border-color: #a7f3d0; }
        .insight-card.red .insight-btn { color: #dc2626; border-color: #fecaca; }
        .insight-card.teal .insight-btn { color: #0d9488; border-color: #99f6e4; }
        .insight-btn:hover { background: #f8fafc; }

        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideLeft { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes fadeIn { to { opacity: 1; } }
        @keyframes popUp { from { transform: scaleY(0); opacity: 0; } to { transform: scaleY(1); opacity: 1; } }
        @keyframes drawDash { to { stroke-dashoffset: 0; } }
        @keyframes countUp { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
      </style>

      <!-- Sidebar -->
      <div class="saas-sidebar">
        <div class="saas-logo">
          <svg width="40" height="40" viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="12" fill="#0f172a"/><path d="M14 24L24 14L34 24L24 34L14 24Z" stroke="white" stroke-width="3" stroke-linejoin="round"/></svg>
          <div>
            <div style="font-weight: 800; font-size: 16px; letter-spacing: -0.5px; color: #0f172a; line-height: 1.1">DRIPLYTICS</div>
            <div style="font-size: 10px; font-weight: 700; color: #64748b; letter-spacing: 1px">FOR FMCG</div>
          </div>
        </div>
        <div class="saas-nav">
          <div class="saas-nav-item active"><svg viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg> Dashboard</div>
          <div class="saas-nav-item"><svg viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg> Products</div>
          <div class="saas-nav-item"><svg viewBox="0 0 24 24"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg> Orders</div>
          <div class="saas-nav-item"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg> Inventory</div>
          <div class="saas-nav-item"><svg viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg> Reports</div>
          <div class="saas-nav-item"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg> Settings</div>
        </div>
        <div class="saas-trial-box">
          <div class="saas-trial-header"><span>Free Trial</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg></div>
          <div style="background: #e2e8f0; height: 6px; border-radius: 3px; overflow: hidden;"><div style="background: #0f172a; width: 45%; height: 100%;"></div></div>
        </div>
      </div>

      <!-- Main Area -->
      <div class="saas-main">
        <div class="saas-header">
          <div>
            <div class="saas-header-title">${appState.userData.businessName || 'Your'} Dashboard</div>
            <div class="saas-header-sub">AI-POWERED INSIGHTS · ${appState.data.length} RECORDS ANALYZED</div>
          </div>
          <div class="saas-actions">
            <button id="btn-done-save" style="display:inline-flex;align-items:center;gap:8px;padding:10px 24px;background:#0f172a;color:#fff;border:none;border-radius:12px;font-size:14px;font-weight:700;cursor:pointer;transition:all 0.2s;">✓ Done — Save Report</button>
            <button id="btn-back-reports" style="display:inline-flex;align-items:center;gap:6px;padding:10px 18px;background:#f1f5f9;color:#475569;border:1px solid #e2e8f0;border-radius:12px;font-size:13px;font-weight:600;cursor:pointer;transition:all 0.2s;">← Back</button>
          </div>
        </div>

        <div class="saas-content">
          <!-- KPIs -->
          <div class="saas-kpi-grid">
            <div class="saas-card" style="animation-delay: 0.1s; min-height: 140px;">
              <div class="saas-card-title">Total Revenue <span class="trend pos">↑ ${sortedMonths.length}mo</span></div>
              <div class="saas-value">${formatCurrency(a.totalRev)}</div>
              <div style="font-size:12px;color:#64748b;margin-top:8px;">Across ${a.pList.length} products</div>
            </div>
            <div class="saas-card" style="animation-delay: 0.2s; min-height: 140px;">
              <div class="saas-card-title">Units Sold <span class="trend pos">↑ Active</span></div>
              <div class="saas-value">${a.totalQty.toLocaleString()}</div>
              <div style="font-size:12px;color:#64748b;margin-top:8px;">Total quantity moved</div>
            </div>
            <div class="saas-card" style="animation-delay: 0.3s; min-height: 140px;">
              <div class="saas-card-title">Top Product <span class="trend pos">🏆 #1</span></div>
              <div class="saas-value" style="font-size:22px;">${a.topProduct.name}</div>
              <div style="font-size:12px;color:#64748b;margin-top:8px;">${a.topProduct.qty.toLocaleString()} units · ${formatCurrency(a.topProduct.rev || 0)}</div>
            </div>
            <div class="saas-card" style="animation-delay: 0.4s; min-height: 140px;">
              <div class="saas-card-title">Avg Daily Sales <span class="trend ${a.avgDailySales > 0 ? 'pos' : 'neg'}">${a.avgDailySales > 0 ? '↑' : '—'}</span></div>
              <div class="saas-value">${formatCurrency(a.avgDailySales)}</div>
              <div style="font-size:12px;color:#64748b;margin-top:8px;">Next week forecast: ${formatCurrency(a.nextWeekDemand)}</div>
            </div>
          </div>

          <!-- Chart & Insights -->
          <div class="saas-main-row">
            <div class="saas-card" style="display: flex; flex-direction: column; animation-delay: 0.5s; min-height: 400px;">
              <div class="saas-chart-header">
                <div>
                  <div style="font-size:16px;font-weight:800;color:#0f172a;margin-bottom:4px;">Revenue Trend</div>
                  <div style="font-size:12px;color:#64748b;">Monthly revenue over ${sortedMonths.length} months</div>
                </div>
                <div class="saas-filters">
                  <div class="saas-filter" style="background:#0f172a;color:#fff;border-color:#0f172a;">Revenue</div>
                  <div class="saas-filter">Quantity</div>
                </div>
              </div>
              ${chartHtml || '<div style="flex:1;display:flex;align-items:center;justify-content:center;color:#94a3b8;">No date-based data to chart</div>'}
            </div>
            
            <div style="display: flex; flex-direction: column;">
              <div style="font-size: 14px; font-weight: 800; letter-spacing: 0.5px; color: #0f172a; margin-bottom: 16px;">SMART INSIGHTS ✨</div>
              
              ${a.aiInsights ? Object.values(a.aiInsights).map((insight, idx) => `
              <div class="insight-card ${insight.color || 'green'}" style="animation-delay: ${0.6 + idx*0.1}s;">
                <div class="insight-icon">${insight.icon || '💡'}</div>
                <div class="insight-content">
                  <div class="insight-title">${insight.title}</div>
                  <div class="insight-desc">${insight.desc}</div>
                  <div class="insight-btn">${insight.btn || 'View →'}</div>
                </div>
              </div>
              `).join('') : `
              <div class="insight-card green" style="animation-delay: 0.6s;">
                <div class="insight-icon">📈</div>
                <div class="insight-content">
                  <div class="insight-title">Top Performer</div>
                  <div class="insight-desc"><strong>${a.topProduct.name}</strong> leads with ${a.topProduct.qty.toLocaleString()} units sold, generating ${formatCurrency(a.topProduct.rev || 0)} in revenue.</div>
                  <div class="insight-btn">Stock Up →</div>
                </div>
              </div>
              
              <div class="insight-card red" style="animation-delay: 0.7s;">
                <div class="insight-icon">⚠️</div>
                <div class="insight-content">
                  <div class="insight-title">Dead Stock Alert</div>
                  <div class="insight-desc">${a.deadStockProducts.length > 0 ? '<strong>' + a.deadStockProducts.map(d => d.name).join('</strong> & <strong>') + '</strong> are your slowest movers — consider clearance pricing.' : 'No dead stock detected. All products are moving well.'}</div>
                  <div class="insight-btn">Review SKUs →</div>
                </div>
              </div>
              
              <div class="insight-card teal" style="animation-delay: 0.8s;">
                <div class="insight-icon">🔮</div>
                <div class="insight-content">
                  <div class="insight-title">7-Day Demand Forecast</div>
                  <div class="insight-desc">Projected next-week demand is <strong>${formatCurrency(a.nextWeekDemand)}</strong> based on your avg daily run-rate of ${formatCurrency(a.avgDailySales)}/day.</div>
                  <div class="insight-btn">Plan Inventory →</div>
                </div>
              </div>
              `}

              ${!a.aiInsights && a.pList.length > 3 ? `
              <div class="insight-card green" style="animation-delay: 0.9s; background:#f0f9ff; border-color:#bae6fd;">
                <div class="insight-icon">📊</div>
                <div class="insight-content">
                  <div class="insight-title">Product Mix</div>
                  <div class="insight-desc">You have <strong>${a.pList.length} active SKUs</strong>. Top 3: ${a.pList.slice(0,3).map(p => p.name).join(', ')}.</div>
                  <div class="insight-btn" style="color:#0284c7;border-color:#7dd3fc;">View All →</div>
                </div>
              </div>` : ''}
              
            </div>
          </div>

          <!-- Products Table -->
          <div class="saas-card" style="animation-delay: 1s; margin-top: 24px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
              <div>
                <div style="font-size:16px;font-weight:800;color:#0f172a;margin-bottom:4px;">Product Performance</div>
                <div style="font-size:12px;color:#64748b;">All ${a.pList.length} products ranked by quantity sold</div>
              </div>
            </div>
            <div style="overflow-x:auto;">
              <table style="width:100%;border-collapse:collapse;font-size:13px;">
                <thead>
                  <tr style="border-bottom:2px solid #e2e8f0;">
                    <th style="text-align:left;padding:12px 16px;font-weight:700;color:#64748b;font-size:11px;text-transform:uppercase;letter-spacing:0.5px;">#</th>
                    <th style="text-align:left;padding:12px 16px;font-weight:700;color:#64748b;font-size:11px;text-transform:uppercase;letter-spacing:0.5px;">Product</th>
                    <th style="text-align:right;padding:12px 16px;font-weight:700;color:#64748b;font-size:11px;text-transform:uppercase;letter-spacing:0.5px;">Qty Sold</th>
                    <th style="text-align:right;padding:12px 16px;font-weight:700;color:#64748b;font-size:11px;text-transform:uppercase;letter-spacing:0.5px;">Revenue</th>
                    <th style="text-align:right;padding:12px 16px;font-weight:700;color:#64748b;font-size:11px;text-transform:uppercase;letter-spacing:0.5px;">Share</th>
                  </tr>
                </thead>
                <tbody>
                  ${a.pList.slice(0, 10).map((p, i) => {
                    const share = a.totalRev > 0 ? ((p.rev / a.totalRev) * 100).toFixed(1) : 0;
                    return `
                    <tr style="border-bottom:1px solid #f1f5f9;transition:background 0.15s;" onmouseover="this.style.background='#f8fafc'" onmouseout="this.style.background='transparent'">
                      <td style="padding:14px 16px;font-weight:600;color:#94a3b8;">${i + 1}</td>
                      <td style="padding:14px 16px;">
                        <div style="display:flex;align-items:center;gap:12px;">
                          <div style="width:36px;height:36px;border-radius:10px;background:${i === 0 ? '#ecfdf5' : i < 3 ? '#f0f9ff' : '#f8fafc'};display:flex;align-items:center;justify-content:center;font-size:14px;">${i === 0 ? '🏆' : i < 3 ? '📦' : '📋'}</div>
                          <div>
                            <div style="font-weight:700;color:#0f172a;">${p.name}</div>
                          </div>
                        </div>
                      </td>
                      <td style="padding:14px 16px;text-align:right;font-weight:600;color:#0f172a;">${p.qty.toLocaleString()}</td>
                      <td style="padding:14px 16px;text-align:right;font-weight:700;color:#0f172a;">${formatCurrency(p.rev)}</td>
                      <td style="padding:14px 16px;text-align:right;">
                        <div style="display:flex;align-items:center;justify-content:flex-end;gap:8px;">
                          <div style="width:60px;height:6px;background:#e2e8f0;border-radius:3px;overflow:hidden;">
                            <div style="height:100%;background:${i === 0 ? '#10b981' : i < 3 ? '#3b82f6' : '#94a3b8'};width:${share}%;border-radius:3px;"></div>
                          </div>
                          <span style="font-weight:600;color:#64748b;font-size:12px;">${share}%</span>
                        </div>
                      </td>
                    </tr>`;
                  }).join('')}
                </tbody>
              </table>
              ${a.pList.length > 10 ? `<div style="text-align:center;padding:16px;font-size:13px;color:#64748b;font-weight:600;">+ ${a.pList.length - 10} more products</div>` : ''}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}
function renderFinalCTA() {}

// ===== NEW MULTI-TAB DASHBOARD =====
function renderNewDashboard() {
  const kpis = appState.kpis;
  const tab = appState.activeTab || 'executive';
  const tabs = [
    { id: 'executive', icon: '📊', label: 'Executive' },
    { id: 'sales', icon: '💰', label: 'Sales' },
    { id: 'fulfillment', icon: '📦', label: 'Fulfillment' },
    { id: 'products', icon: '🏷️', label: 'Products' },
    { id: 'customers', icon: '👥', label: 'Customers' },
    { id: 'kpi-overview', icon: '🧩', label: 'KPI Overview' },
    { id: 'ai', icon: '✨', label: 'AI Insights' }
  ];

  let content = '';
  const advKPIs = appState.advancedKPIs;
  if (kpis) {
    if (tab === 'executive') {
      content = buildExecutiveDashboard(kpis);
      if (advKPIs) content += `<div class="saas-card" style="margin-top:24px;animation-delay:0.8s;"><div style="font-size:15px;font-weight:800;margin-bottom:20px;">🧩 Advanced KPI Overview</div>${buildAdvancedKpiPanel(advKPIs)}</div>`;
    } else if (tab === 'sales') content = buildSalesDashboard(kpis);
    else if (tab === 'fulfillment') content = buildFulfillmentDashboard(kpis);
    else if (tab === 'products') content = buildProductDashboard(kpis);
    else if (tab === 'customers') content = buildCustomerDashboard(kpis);
    else if (tab === 'kpi-overview') {
      content = `<div class="saas-card" style="animation-delay:0.1s;">
        <div style="font-size:18px;font-weight:800;margin-bottom:6px;color:#0f172a;">🧩 All KPIs — Available & Unavailable</div>
        <div style="font-size:13px;color:#64748b;margin-bottom:24px;">Available KPIs are shown first. Unavailable KPIs appear dimmed — upload richer data to unlock them.</div>
        ${advKPIs ? buildAdvancedKpiPanel(advKPIs) : '<div style="color:#94a3b8;">No advanced KPIs computed yet.</div>'}</div>`;
    } else if (tab === 'ai') content = buildAIInsightsPanel(appState.aiInsights, appState.aiInsightsLoading);
  } else {
    content = '<div style="text-align:center;padding:60px;color:#64748b;">No data to display</div>';
  }

  const profile = appState.userProfile;
  const dataLen = (appState.normalizedData || appState.data || []).length;

  return `
    <div class="saas-dashboard animate-fade-in">
      <style>
        .saas-dashboard { position:fixed;top:0;left:0;right:0;bottom:0;z-index:99999;background:#f8fafc;display:flex;font-family:'Inter',-apple-system,sans-serif;color:#0f172a;overflow:hidden; }
        .saas-sidebar { width:240px;background:#fff;border-right:1px solid #e2e8f0;display:flex;flex-direction:column;padding:24px 16px;z-index:10; }
        .saas-logo { display:flex;align-items:center;gap:12px;margin-bottom:32px;padding:0 4px; }
        .saas-nav { flex:1; }
        .saas-nav-item { display:flex;align-items:center;gap:12px;padding:11px 14px;border-radius:12px;color:#64748b;font-weight:600;font-size:13px;cursor:pointer;transition:all 0.2s;margin-bottom:3px; }
        .saas-nav-item:hover:not(.active) { background:#f1f5f9;color:#0f172a; }
        .saas-nav-item.active { background:#0f172a;color:#fff;box-shadow:0 4px 12px rgba(15,23,42,0.15); }
        .saas-nav-divider { height:1px;background:#e2e8f0;margin:12px 8px; }
        .saas-main { flex:1;display:flex;flex-direction:column;overflow-y:auto;background:linear-gradient(180deg,#f8fafc 0%,#f1f5f9 100%); }
        .saas-header { padding:20px 36px;display:flex;justify-content:space-between;align-items:center;background:rgba(255,255,255,0.8);backdrop-filter:blur(12px);border-bottom:1px solid #e2e8f0;position:sticky;top:0;z-index:100; }
        .saas-content { padding:28px 36px;max-width:1400px;margin:0 auto;width:100%; }
        .saas-kpi-grid { display:grid;grid-template-columns:repeat(4,1fr);gap:20px;margin-bottom:24px; }
        .saas-card { background:rgba(255,255,255,0.8);backdrop-filter:blur(16px);border:1px solid #e8ecf1;border-radius:18px;padding:22px;box-shadow:0 2px 16px rgba(0,0,0,0.03);transition:all 0.3s;position:relative;overflow:hidden;opacity:0;animation:slideUp 0.5s forwards; }
        .saas-card:hover { transform:translateY(-3px);box-shadow:0 8px 24px rgba(0,0,0,0.06); }
        .saas-card-title { font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:0.5px;display:flex;justify-content:space-between;align-items:center;margin-bottom:14px; }
        .saas-value { font-size:30px;font-weight:800;letter-spacing:-1px;color:#0f172a; }
        .saas-main-row { display:grid;grid-template-columns:2fr 1fr;gap:24px;margin-bottom:24px; }
        .saas-trial-box { background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:14px;margin-top:auto; }
        @keyframes slideUp { from { opacity:0;transform:translateY(16px); } to { opacity:1;transform:translateY(0); } }
        @keyframes spin { to { transform:rotate(360deg); } }
      </style>

      <div class="saas-sidebar">
        <div class="saas-logo">
          <svg width="36" height="36" viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="12" fill="#0f172a"/><path d="M14 24L24 14L34 24L24 34L14 24Z" stroke="white" stroke-width="3" stroke-linejoin="round"/></svg>
          <div><div style="font-weight:800;font-size:15px;letter-spacing:-0.5px;color:#0f172a;">DRIPLYTICS</div><div style="font-size:10px;font-weight:700;color:#64748b;letter-spacing:1px;">FOR FMCG</div></div>
        </div>
        <div class="saas-nav">
          ${tabs.map(t => `<div class="saas-nav-item ${tab === t.id ? 'active' : ''}" data-tab="${t.id}">${t.icon} ${t.label}</div>`).join('')}
          <div class="saas-nav-divider"></div>
          <div class="saas-nav-item" data-tab="settings">⚙️ Settings</div>
        </div>
        <div class="saas-trial-box">
          <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;margin-bottom:10px;color:#1e293b;"><span>Free Trial</span></div>
          <div style="background:#e2e8f0;height:6px;border-radius:3px;overflow:hidden;"><div style="background:#0f172a;width:${Math.max(5, ((appState.userProfile?.trialCredits || 0) / 100) * 100)}%;height:100%;"></div></div>
          <div style="font-size:11px;color:#64748b;margin-top:6px;">${appState.userProfile?.trialCredits || 0} credits left</div>
        </div>
      </div>

      <div class="saas-main">
        <div class="saas-header">
          <div>
            <div style="font-size:22px;font-weight:800;letter-spacing:-0.5px;color:#0f172a;">${profile?.businessName || 'Your'} Dashboard</div>
            <div style="font-size:11px;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:1px;">AI-POWERED INSIGHTS · ${dataLen} RECORDS</div>
          </div>
          <div style="display:flex;align-items:center;gap:12px;">
            <button id="btn-done-save" style="display:inline-flex;align-items:center;gap:8px;padding:10px 22px;background:#0f172a;color:#fff;border:none;border-radius:12px;font-size:13px;font-weight:700;cursor:pointer;">✓ Save Report</button>
            <button id="btn-back-reports" style="display:inline-flex;align-items:center;gap:6px;padding:10px 16px;background:#f1f5f9;color:#475569;border:1px solid #e2e8f0;border-radius:12px;font-size:12px;font-weight:600;cursor:pointer;">← Back</button>
          </div>
        </div>
        <div class="saas-content">${content}</div>
      </div>
    </div>
  `;
}

// Bridge: generate legacy analytics object from new KPIs for backward compat
function legacyAnalyticsFromKPIs(kpis, data) {
  const { sales, product, time } = kpis;
  return {
    totalRev: sales.totalSales,
    totalQty: sales.totalQuantity,
    topProduct: product.topProducts[0] ? { name: product.topProducts[0].name, qty: product.topProducts[0].qty, rev: product.topProducts[0].rev } : { name: 'N/A', qty: 0, rev: 0 },
    deadStockProducts: product.lowPerformers.map(p => ({ name: p.name, qty: p.qty })),
    avgDailySales: sales.avgDailySales,
    monthlyRev: sales.monthSales || {},
    sortedMonths: sales.sortedMonths || [],
    nextWeekDemand: sales.avgDailySales * 7,
    pList: product.allProducts
  };
}

async function generateAIInsights() {
  if (appState.aiInsightsLoading || !appState.kpis) return;
  appState.aiInsightsLoading = true;
  updateAppDOM();

  try {
    const summary = buildAISummary(appState.kpis);
    const prompt = `Here are the computed KPIs for an FMCG distributor's sales data:
${JSON.stringify(summary, null, 2)}

Provide exactly 4 actionable business insights. Return a JSON array where each element has: title, desc (2-3 sentences), icon (emoji), color (green/red/teal).`;

    const res = await fetch('/cerebras/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${import.meta.env.VITE_CEREBRAS_API_KEY}`
      },
      body: JSON.stringify({
        model: 'llama3.1-8b',
        messages: [
          { role: 'system', content: 'You are an expert FMCG Business Analyst. Output ONLY valid JSON. No markdown.' },
          { role: 'user', content: prompt }
        ],
        stream: false,
        response_format: { type: 'json_object' }
      })
    });
    const data = await res.json();
    let parsed = JSON.parse(data.choices[0].message.content);
    // Handle if response is wrapped in an object
    if (parsed && !Array.isArray(parsed)) {
      parsed = Object.values(parsed).flat().filter(v => v && typeof v === 'object' && v.title);
    }
    appState.aiInsights = parsed;
  } catch (err) {
    console.error('AI insights error:', err);
    appState.aiInsights = [{ title: 'Error', desc: 'Could not generate insights. Please try again.', icon: '⚠️', color: 'red' }];
  }

  appState.aiInsightsLoading = false;
  updateAppDOM();
}


function attachEventListeners() {

  // --- REPORTS DASHBOARD ---
  if (appState.step === 'reports') {
    const btnNew = document.getElementById('btn-new-report');
    const btnLogout = document.getElementById('btn-logout');

    if (btnNew) {
      btnNew.addEventListener('click', () => {
        appState.data = [];
        appState.analytics = null;
        appState.fileName = '';
        appState.step = 3;
        updateAppDOM();
      });
    }

    if (btnLogout) {
      btnLogout.addEventListener('click', async () => {
        await logOutUser();
        // onAuthChange will redirect to auth
      });
    }

    // View existing report
    (appState.reports || []).forEach((r, i) => {
      const el = document.getElementById(`report-${i}`);
      if (el) {
        el.addEventListener('click', () => {
          appState.analytics = r.analytics;
          appState.data = r.rawData || [];
          appState.fileName = r.fileName || 'Report';
          // Compute KPIs from saved data
          const result = normalizeDataset(appState.data);
          if (result.status === 'ok') {
            appState.normalizedData = result.data;
            appState.kpis = computeKPIs(result.data);
          } else {
            appState.normalizedData = appState.data;
            appState.kpis = computeKPIs(appState.data);
          }
          appState.activeTab = 'executive';
          appState.aiInsights = null;
          appState.step = 5;
          updateAppDOM();
        });
      }
    });
  }

  // --- DONE BUTTON (Step 5) ---
  if (appState.step === 5) {
    const btnDone = document.getElementById('btn-done-save');
    const btnBack = document.getElementById('btn-back-reports');

    if (btnDone && appState.user) {
      btnDone.addEventListener('click', async () => {
        btnDone.disabled = true;
        btnDone.textContent = 'Saving...';

        try {
          await saveReport(appState.user.uid, {
            fileName: appState.fileName || 'Untitled',
            rawData: appState.data,
            analytics: appState.analytics
          });
          await deductCredit(appState.user.uid);

          // Refresh profile and reports
          appState.userProfile = await getUserProfile(appState.user.uid);
          appState.reports = await getUserReports(appState.user.uid);
          appState.step = 'reports';
          updateAppDOM();
        } catch (err) {
          console.error('Error saving report:', err);
          btnDone.textContent = 'Error — Retry';
          btnDone.disabled = false;
        }
      });
    }

    if (btnBack) {
      btnBack.addEventListener('click', () => {
        appState.step = 'reports';
        updateAppDOM();
      });
    }

    // Dashboard tab navigation
    document.querySelectorAll('.saas-nav-item[data-tab]').forEach(item => {
      item.addEventListener('click', () => {
        const tab = item.dataset.tab;
        if (tab === 'settings') {
          window.location.hash = '#/settings';
          return;
        }
        appState.activeTab = tab;
        // Auto-trigger AI on first visit
        if (tab === 'ai' && !appState.aiInsights && !appState.aiInsightsLoading) {
          generateAIInsights();
          return;
        }
        updateAppDOM();
      });
    });

    // AI generate button (inside AI tab)
    const btnGenAI = document.getElementById('btn-generate-ai');
    if (btnGenAI) {
      btnGenAI.addEventListener('click', () => generateAIInsights());
    }
  }


  if (appState.step === 3) {
    const btnBack3 = document.getElementById('btn-back-3');
    if (btnBack3) btnBack3.addEventListener('click', () => {
      appState.step = appState.user ? 'reports' : 2;
      updateAppDOM();
    });

    // Option 1: CSV
    const optCsv = document.getElementById('opt-csv');
    const inpCsv = document.getElementById('inp-csv');
    if (optCsv && inpCsv) {
      optCsv.addEventListener('click', () => inpCsv.click());
      inpCsv.addEventListener('change', async (e) => {
        const files = Array.from(e.target.files);
        if (files.length > 0) {
          appState.fileName = files.map(f => f.name).join(', ');
          
          appState.isRealProcessing = true;
          appState.step = 4;
          updateAppDOM(); // Show processing screen
          
          try {
            // 1. Parse all files
            const parsedFiles = await Promise.all(files.map(file => {
              return new Promise((resolve) => {
                if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
                  const reader = new FileReader();
                  reader.onload = (ev) => {
                    const data = new Uint8Array(ev.target.result);
                    const workbook = XLSX.read(data, {type: 'array'});
                    const json = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { defval: "" });
                    resolve({ name: file.name, data: json });
                  };
                  reader.readAsArrayBuffer(file);
                } else {
                  Papa.parse(file, {
                    header: true, dynamicTyping: true, skipEmptyLines: true,
                    complete: function(results) { resolve({ name: file.name, data: results.data }); }
                  });
                }
              });
            }));

            let finalData = [];

            // 2. Determine join logic if multiple files
            if (parsedFiles.length > 1) {
              updateProcessingStatus('ps-2', 'Asking Cerebras AI for join logic...');
              
              const schemas = parsedFiles.map(pf => {
                const sample = pf.data.slice(0, 3);
                return `File: ${pf.name}\nColumns: ${Object.keys(sample[0] || {}).join(', ')}\nSample Data: ${JSON.stringify(sample)}`;
              }).join('\n\n');

              const systemJoin = "You are an expert data engineer. Output ONLY a valid JSON object. Do NOT output any data rows. Do NOT wrap in markdown.";
              const prompt = `I have multiple files and I need to join them into a single flat table.
Here are the files and their schemas:
${schemas}

Return ONLY a JSON object specifying how to join them.
Format exactly like this:
{
  "primaryFile": "name of the main fact table file",
  "joins": [
    {
      "dimFile": "name of dimension file",
      "factKey": "column name in fact table",
      "dimKey": "column name in dimension table"
    }
  ]
}`;

              const joinRes = await fetch('/cerebras/v1/chat/completions', {
                method: 'POST',
                headers: { 
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${import.meta.env.VITE_CEREBRAS_API_KEY}`
                },
                body: JSON.stringify({ 
                  model: 'llama3.1-8b', 
                  messages: [
                    { role: 'system', content: systemJoin },
                    { role: 'user', content: prompt }
                  ], 
                  stream: false, 
                  response_format: { type: 'json_object' } 
                })
              });
              const joinData = await joinRes.json();
              console.log('Raw Cerebras Join Output:', joinData);
              let joinLogic = { primaryFile: parsedFiles[0].name, joins: [] };
              try {
                joinLogic = JSON.parse(joinData.choices[0].message.content);
                console.log('Cerebras Join Logic:', joinLogic);
              } catch (e) {
                console.error('Failed to parse Cerebras Join Output:', e);
              }

              // Execute Join
              updateProcessingStatus('ps-2', 'Joining datasets...');
              const factTable = parsedFiles.find(f => f.name === joinLogic.primaryFile) || parsedFiles[0];
              finalData = factTable.data.map(factRow => {
                let joinedRow = { ...factRow };
                (joinLogic.joins || []).forEach(j => {
                  const dimTable = parsedFiles.find(f => f.name === j.dimFile);
                  if (dimTable) {
                    const dimRow = dimTable.data.find(r => String(r[j.dimKey]) === String(factRow[j.factKey]));
                    if (dimRow) {
                       joinedRow = { ...dimRow, ...joinedRow }; // fact overrides dim
                    }
                  }
                });
                return joinedRow;
              });
            } else {
              finalData = parsedFiles[0].data;
            }

            finalData = finalData.filter(r => Object.keys(r).some(k => r[k] !== null && r[k] !== ''));
            if (finalData.length === 0) throw new Error('Data is empty after processing.');
            
            appState.data = finalData;
            appState.parsedTables = parsedFiles;

            // 3. Normalize + Compute KPIs (multi-table aware)
            updateProcessingStatus('ps-3', 'Normalizing & analyzing data...');
            const normResult = parsedFiles.length > 1
              ? processMultiTable(parsedFiles)
              : normalizeDataset(finalData);

            if (normResult.status === 'ok') {
              appState.normalizedData = normResult.data;
              appState.kpis = computeKPIs(normResult.data);
              appState.advancedKPIs = computeAdvancedKPIs(normResult.data, appState.kpis);
              appState.analytics = legacyAnalyticsFromKPIs(appState.kpis, normResult.data);
              if (appState.user && normResult.mapping) {
                saveUserMapping(appState.user.uid, normResult.mapping).catch(console.error);
              }
            } else if (normResult.status === 'needs_mapping') {
              appState.mappingResult = normResult;
              appState.isRealProcessing = false;
              appState.step = 'mapping';
              updateAppDOM();
              return;
            } else {
              appState.analytics = runAnalytics(finalData);
              appState.normalizedData = finalData;
              appState.kpis = computeKPIs(finalData);
              appState.advancedKPIs = computeAdvancedKPIs(finalData, appState.kpis);
            }

            // 4. Auto-save dataset to Firestore by filename
            updateProcessingStatus('ps-4', 'Saving to cloud...');
            if (appState.user) {
              saveDataset(appState.user.uid, appState.fileName || 'Untitled', {
                fileName: appState.fileName,
                normalizedData: appState.normalizedData,
                kpis: appState.kpis,
                advancedKPIs: appState.advancedKPIs,
                mapping: normResult.mapping || {},
                tables: parsedFiles.map(f => ({ name: f.name }))
              }).catch(console.error);
            }

            appState.isRealProcessing = false;
            appState.step = 5;
            appState.activeTab = 'executive';
            appState.aiInsights = null;
            updateAppDOM();
            
          } catch (error) {
            console.error('Error processing files or calling Cerebras AI:', error);
            alert('Failed to process data or connect to Cerebras AI.');
            appState.isRealProcessing = false;
            appState.step = 3;
            updateAppDOM();
          }
        }
      });
    }

    // Option 2: Manual
    const optMan = document.getElementById('opt-manual');
    const manBox = document.getElementById('manual-box');
    const btnAddMan = document.getElementById('btn-add-man');
    const btnSubMan = document.getElementById('btn-submit-man');
    let manData = [];
    
    if (optMan) {
      optMan.addEventListener('click', () => {
        manBox.style.display = manBox.style.display === 'block' ? 'none' : 'block';
      });
      btnAddMan.addEventListener('click', () => {
        const p = document.getElementById('man-prod').value;
        const q = parseFloat(document.getElementById('man-qty').value);
        const v = parseFloat(document.getElementById('man-val').value);
        if (p && q && v) {
          manData.push({ Product: p, Quantity: q, Total: v, Date: new Date().toISOString() });
          document.getElementById('man-prod').value = '';
          document.getElementById('man-qty').value = '';
          document.getElementById('man-val').value = '';
          alert('Row added! Rows so far: ' + manData.length);
        }
      });
      btnSubMan.addEventListener('click', () => {
        if (manData.length > 0) {
          appState.data = manData;
          appState.step = 4;
          updateAppDOM();
        } else {
          alert('Add at least 1 product row');
        }
      });
    }

    // Option 3: Software
    const optSoft = document.getElementById('opt-software');
    if (optSoft) {
      optSoft.addEventListener('click', () => {
        alert('Software integration is just a UI preview. Please Try Demo Data.');
      });
    }

    // Option 4: Demo
    const optDemo = document.getElementById('opt-demo');
    if (optDemo) {
      optDemo.addEventListener('click', () => {
        appState.data = generateSampleData();
        appState.step = 4;
        updateAppDOM();
      });
    }
  }
}

// ===== MAIN EXPORTS =====
export function renderTrial() {
  return `<div class="page-transition" id="trial-container"></div>`;
}

export function initTrial() {
  // Route Protection: Show loading while checking auth
  appState.step = 'loading';
  updateAppDOM();

  onAuthChange(async (user) => {
    if (!user) {
      // Not logged in — redirect to auth page
      window.location.hash = '#/auth';
      return;
    }

    // User is authenticated
    appState.user = user;
    try {
      appState.userProfile = await getUserProfile(user.uid);
      appState.reports = await getUserReports(user.uid);
    } catch (e) {
      console.error('Error loading user data:', e);
      appState.userProfile = { trialCredits: 100 };
      appState.reports = [];
    }

    // Returning user with reports → show reports dashboard
    // New or fresh user → go straight to data upload (step 3)
    if (appState.reports.length > 0) {
      appState.step = 'reports';
    } else {
      appState.step = 3;
    }

    updateAppDOM();
  });
}
