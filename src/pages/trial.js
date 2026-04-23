import { initScrollReveal } from '../components/animations.js';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';

let appState = {
  step: 1,
  userData: {
    name: '',
    businessName: '',
    phone: '',
    city: '',
    businessType: 'Distributor'
  },
  businessContext: {
    categories: [],
    skus: '100-500',
    revenue: '10L-50L',
    area: ''
  },
  data: [],
  analytics: null
};

// ===== LOCAL STORAGE SIMULATION =====
function loadStateFromStorage() {
  try {
    const saved = localStorage.getItem('driplytics_onboarding');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.userData) appState.userData = { ...appState.userData, ...parsed.userData };
      if (parsed.businessContext) appState.businessContext = { ...appState.businessContext, ...parsed.businessContext };
    }
  } catch(e) {
    console.error('Could not load saved data', e);
  }
}

function saveStateToStorage() {
  try {
    localStorage.setItem('driplytics_onboarding', JSON.stringify({
      userData: appState.userData,
      businessContext: appState.businessContext
    }));
  } catch(e) {}
}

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
  if (container) {
    if (appState.step <= 3) {
      container.innerHTML = `
        <section class="section">
          <div class="container step-container">
            ${renderProgressBar()}
            <div class="glass-card onboarding-card step-content">
              ${appState.step === 1 ? renderStep1() : appState.step === 2 ? renderStep2() : renderStep3()}
            </div>
          </div>
        </section>
      `;
    } else if (appState.step === 4) {
      container.innerHTML = renderProcessingView();
      simulateProcessing();
    } else if (appState.step === 5) {
      container.innerHTML = renderDashboardPreview();
    }
    attachEventListeners();
    initScrollReveal();
  }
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
        <div class="data-option-desc">Drop your .csv or .xlsx file here</div>
        <input type="file" id="inp-csv" accept=".csv, .xlsx" style="display:none;">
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
      appState.analytics = runAnalytics(appState.data);
      setTimeout(() => {
        appState.step = 5;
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
            <div class="saas-header-title">Megamart Distributor Dashboard</div>
            <div class="saas-header-sub">AI-POWERED INSIGHTS</div>
          </div>
          <div class="saas-actions">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2" style="cursor:pointer;"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
            <div style="width: 36px; height: 36px; background: #cbd5e1; border-radius: 50%; overflow: hidden; display: flex; align-items:center; justify-content:center; font-weight:700; color:#fff;">USR</div>
          </div>
        </div>

        <div class="saas-content">
          <!-- KPIs -->
          <div class="saas-kpi-grid">
            <div class="saas-card" style="animation-delay: 0.1s; min-height: 140px;">
            </div>
            <div class="saas-card" style="animation-delay: 0.2s; min-height: 140px;">
            </div>
            <div class="saas-card" style="animation-delay: 0.3s; min-height: 140px;">
            </div>
            <div class="saas-card" style="animation-delay: 0.4s; min-height: 140px;">
            </div>
          </div>

          <!-- Chart & Insights -->
          <div class="saas-main-row">
            <div class="saas-card" style="display: flex; flex-direction: column; animation-delay: 0.5s; min-height: 400px;">
            </div>
            
            <div style="display: flex; flex-direction: column;">
              <div style="font-size: 14px; font-weight: 800; letter-spacing: 0.5px; color: #0f172a; margin-bottom: 16px;">SMART INSIGHTS</div>
              
              <div class="insight-card green" style="animation-delay: 0.6s; min-height: 80px;">
                <div class="bg-glow"></div>
              </div>
              
              <div class="insight-card red" style="animation-delay: 0.7s; min-height: 80px;">
                <div class="bg-glow"></div>
              </div>
              
              <div class="insight-card teal" style="animation-delay: 0.8s; min-height: 80px;">
                <div class="bg-glow"></div>
              </div>
              
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}
function renderFinalCTA() {}

// ===== EVENT LISTENERS =====
function attachEventListeners() {
  if (appState.step === 1) {
    const btnNext1 = document.getElementById('btn-next-1');
    if (btnNext1) {
      btnNext1.addEventListener('click', () => {
        const name = document.getElementById('inp-name').value.trim();
        const biz = document.getElementById('inp-biz').value.trim();
        const phone = document.getElementById('inp-phone').value.trim();
        const city = document.getElementById('inp-city').value.trim();
        
        if (!name || !biz || !phone || !city) {
          alert("Please fill in all details before proceeding.");
          return;
        }

        appState.userData.name = name;
        appState.userData.businessName = biz;
        appState.userData.phone = phone;
        appState.userData.city = city;
        appState.userData.businessType = document.getElementById('inp-type').value;
        saveStateToStorage();
        appState.step = 2;
        updateAppDOM();
      });
    }
  }

  if (appState.step === 2) {
    const btnBack2 = document.getElementById('btn-back-2');
    const btnNext2 = document.getElementById('btn-next-2');
    if (btnBack2) btnBack2.addEventListener('click', () => { appState.step = 1; updateAppDOM(); });
    if (btnNext2) {
      btnNext2.addEventListener('click', () => {
        const cats = document.getElementById('inp-cats').value.trim();
        const area = document.getElementById('inp-area').value.trim();
        
        if (!cats || !area) {
          alert("Please fill out your FMCG Categories and Distribution Area.");
          return;
        }

        appState.businessContext.categories = cats.split(',').map(s=>s.trim()).filter(Boolean);
        appState.businessContext.skus = document.getElementById('inp-skus').value;
        appState.businessContext.revenue = document.getElementById('inp-rev').value;
        appState.businessContext.area = area;
        saveStateToStorage();
        appState.step = 3;
        updateAppDOM();
      });
    }
  }

  if (appState.step === 3) {
    const btnBack3 = document.getElementById('btn-back-3');
    if (btnBack3) btnBack3.addEventListener('click', () => { appState.step = 2; updateAppDOM(); });

    // Option 1: CSV
    const optCsv = document.getElementById('opt-csv');
    const inpCsv = document.getElementById('inp-csv');
    if (optCsv && inpCsv) {
      optCsv.addEventListener('click', () => inpCsv.click());
      inpCsv.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
          const proceed = (data) => {
            if (data && data.length > 0) {
              const cleanData = data.filter(r => Object.keys(r).some(k => r[k] !== null && r[k] !== ''));
              console.log("Parsed User Dataset:", cleanData);
              if (cleanData.length > 0) {
                appState.data = cleanData;
                appState.step = 4;
                updateAppDOM();
              } else {
                alert('Uploaded file is empty or invalid.');
              }
            } else {
              alert('Error parsing uploaded file.');
            }
          };

          if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
            const reader = new FileReader();
            reader.onload = (ev) => {
              const data = new Uint8Array(ev.target.result);
              const workbook = XLSX.read(data, {type: 'array'});
              const firstSheetName = workbook.SheetNames[0];
              const worksheet = workbook.Sheets[firstSheetName];
              const json = XLSX.utils.sheet_to_json(worksheet, { defval: "" });
              proceed(json);
            };
            reader.readAsArrayBuffer(file);
          } else {
            Papa.parse(file, {
              header: true,
              dynamicTyping: true,
              skipEmptyLines: true,
              complete: function(results) {
                proceed(results.data);
              }
            });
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
  // Let the first cycle render via innerHTML in initTrial based on appState
  return `<div class="page-transition" id="trial-container"></div>`;
}

export function initTrial() {
  loadStateFromStorage();
  appState.step = 1; // Reset on init
  updateAppDOM();
}
