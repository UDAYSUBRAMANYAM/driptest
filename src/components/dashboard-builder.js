// ===== DRIPLYTICS DASHBOARD BUILDER =====
// Renders 5 dashboards + AI Insights from computed KPIs.

// ── CHART HELPERS ──
function fmt(val) {
  if (val >= 100000) return '₹' + (val/100000).toFixed(2) + ' L';
  if (val >= 1000) return '₹' + (val/1000).toFixed(1) + ' K';
  return '₹' + Math.round(val).toLocaleString();
}

function pctColor(v) { return v >= 0 ? '#10b981' : '#ef4444'; }
function pctArrow(v) { return v >= 0 ? '↑' : '↓'; }

function kpiCard(title, value, subtitle, trend, delay) {
  const trendHtml = trend !== null && trend !== undefined
    ? `<span style="font-size:12px;font-weight:600;color:${pctColor(trend)};display:flex;align-items:center;gap:3px;">${pctArrow(trend)} ${Math.abs(trend).toFixed(1)}%</span>`
    : '';
  return `<div class="saas-card" style="animation-delay:${delay}s;min-height:130px;">
    <div class="saas-card-title">${title} ${trendHtml}</div>
    <div class="saas-value" style="font-size:${String(value).length > 12 ? '20px' : '30px'}">${value}</div>
    <div style="font-size:12px;color:#64748b;margin-top:8px;">${subtitle}</div>
  </div>`;
}

function svgLineChart(data, width, height) {
  if (!data || data.length < 2) return '<div style="color:#94a3b8;text-align:center;padding:40px;">Not enough data for chart</div>';
  const max = Math.max(...data.map(d => d.value), 1);
  const pts = data.map((d, i) => ({
    x: (i / (data.length - 1)) * width,
    y: height - (d.value / max) * height * 0.85 - 10
  }));
  let path = `M ${pts[0].x},${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const cx = (pts[i-1].x + pts[i].x) / 2;
    path += ` C ${cx},${pts[i-1].y} ${cx},${pts[i].y} ${pts[i].x},${pts[i].y}`;
  }
  const area = path + ` L ${width},${height} L 0,${height} Z`;
  const labels = data.map((d, i) => `<text x="${pts[i].x}" y="${height + 16}" text-anchor="middle" fill="#64748b" font-size="11" font-weight="600">${d.label}</text>`).join('');
  const dots = pts.map((p, i) => `<circle cx="${p.x}" cy="${p.y}" r="4" fill="#fff" stroke="#3b82f6" stroke-width="2"/>`).join('');
  return `<svg viewBox="0 0 ${width} ${height + 24}" preserveAspectRatio="none" style="width:100%;height:100%;">
    <defs><linearGradient id="lg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3b82f6" stop-opacity="0.15"/><stop offset="100%" stop-color="#3b82f6" stop-opacity="0"/></linearGradient></defs>
    <path d="${area}" fill="url(#lg1)"/><path d="${path}" fill="none" stroke="#3b82f6" stroke-width="2.5" stroke-linecap="round"/>
    ${dots}${labels}</svg>`;
}

function svgBarChart(items, width, height, color) {
  if (!items || items.length === 0) return '';
  const max = Math.max(...items.map(d => d.value), 1);
  const barW = Math.min(40, (width / items.length) * 0.6);
  const gap = (width - barW * items.length) / (items.length + 1);
  const bars = items.map((d, i) => {
    const h = (d.value / max) * (height - 30);
    const x = gap + i * (barW + gap);
    const y = height - 30 - h;
    return `<rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="4" fill="${color || '#3b82f6'}" opacity="0.85"/>
      <text x="${x + barW/2}" y="${height - 10}" text-anchor="middle" fill="#64748b" font-size="10" font-weight="600">${d.label.length > 8 ? d.label.slice(0,8) + '..' : d.label}</text>
      <text x="${x + barW/2}" y="${y - 5}" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="700">${typeof d.display === 'string' ? d.display : fmt(d.value)}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" style="width:100%;height:100%;">${bars}</svg>`;
}

function svgDonutChart(items, size) {
  if (!items || items.length === 0) return '';
  const total = items.reduce((s, d) => s + d.value, 0) || 1;
  const colors = ['#3b82f6','#8b5cf6','#10b981','#f59e0b','#ef4444','#06b6d4','#ec4899','#64748b'];
  const r = size / 2 - 10, cx = size / 2, cy = size / 2;
  let angle = -90;
  const paths = items.slice(0, 8).map((d, i) => {
    const pct = d.value / total;
    const sweep = pct * 360;
    const startRad = (angle * Math.PI) / 180;
    const endRad = ((angle + sweep) * Math.PI) / 180;
    const x1 = cx + r * Math.cos(startRad), y1 = cy + r * Math.sin(startRad);
    const x2 = cx + r * Math.cos(endRad), y2 = cy + r * Math.sin(endRad);
    const large = sweep > 180 ? 1 : 0;
    angle += sweep;
    return `<path d="M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z" fill="${colors[i % colors.length]}" opacity="0.85"/>`;
  }).join('');
  const innerR = r * 0.55;
  const legend = items.slice(0, 6).map((d, i) => `<div style="display:flex;align-items:center;gap:6px;font-size:11px;"><span style="width:8px;height:8px;border-radius:50%;background:${colors[i % colors.length]};flex-shrink:0;"></span><span style="color:#334155;font-weight:600;">${d.label}</span><span style="color:#94a3b8;margin-left:auto;">${(d.value/total*100).toFixed(1)}%</span></div>`).join('');
  return `<div style="display:flex;align-items:center;gap:24px;">
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${paths}<circle cx="${cx}" cy="${cy}" r="${innerR}" fill="white"/></svg>
    <div style="display:flex;flex-direction:column;gap:6px;min-width:120px;">${legend}</div></div>`;
}

function dataTable(headers, rows, maxRows) {
  const ths = headers.map(h => `<th style="text-align:${h.align || 'left'};padding:12px 14px;font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:0.5px;">${h.label}</th>`).join('');
  const trs = rows.slice(0, maxRows || 10).map((cells, ri) => {
    const tds = cells.map((c, ci) => `<td style="padding:12px 14px;text-align:${headers[ci]?.align || 'left'};font-weight:${ci === 0 ? '700' : '600'};color:#0f172a;font-size:13px;">${c}</td>`).join('');
    return `<tr style="border-bottom:1px solid #f1f5f9;" onmouseover="this.style.background='#f8fafc'" onmouseout="this.style.background=''">${tds}</tr>`;
  }).join('');
  return `<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;"><thead><tr style="border-bottom:2px solid #e2e8f0;">${ths}</tr></thead><tbody>${trs}</tbody></table></div>`;
}

// ── DASHBOARD RENDERERS ──

export function buildExecutiveDashboard(kpis) {
  const { sales, product, time, fulfillment } = kpis;
  const lineData = sales.monthlySalesTrend.map(m => ({ label: m.label, value: m.sales }));
  const barData = product.topProducts.slice(0, 6).map(p => ({ label: p.name, value: p.rev, display: fmt(p.rev) }));
  const risks = [];
  if (sales.salesGrowth < 0) risks.push({ icon: '📉', text: `Sales declining ${Math.abs(sales.salesGrowth)}% MoM`, color: 'red' });
  if (product.lowPerformers.length > 0) risks.push({ icon: '⚠️', text: `Dead stock: ${product.lowPerformers.slice(0,2).map(p=>p.name).join(', ')}`, color: 'red' });
  if (fulfillment.available && fulfillment.fillRate < 85) risks.push({ icon: '📦', text: `Fill rate only ${fulfillment.fillRate}%`, color: 'red' });
  if (risks.length === 0) risks.push({ icon: '✅', text: 'No critical risks detected', color: 'green' });

  return `
    <div class="saas-kpi-grid">${kpiCard('Total Revenue', fmt(sales.totalSales), `${product.totalSKUs} products`, sales.salesGrowth, 0.1)}
      ${kpiCard('Total Orders', sales.totalOrders.toLocaleString(), `Avg: ${fmt(sales.avgOrderValue)}`, null, 0.2)}
      ${kpiCard('Sales Growth', `${sales.salesGrowth >= 0 ? '+' : ''}${sales.salesGrowth}%`, 'Month over month', sales.salesGrowth, 0.3)}
      ${kpiCard('Avg Daily Sales', fmt(sales.avgDailySales), `${time.totalDays} days of data`, null, 0.4)}</div>
    <div class="saas-main-row">
      <div class="saas-card" style="animation-delay:0.5s;min-height:320px;"><div style="font-size:15px;font-weight:800;color:#0f172a;margin-bottom:4px;">Revenue Trend</div>
        <div style="font-size:12px;color:#64748b;margin-bottom:16px;">Monthly revenue over ${time.totalMonths} months</div>
        <div style="height:220px;">${svgLineChart(lineData, 700, 200)}</div></div>
      <div style="display:flex;flex-direction:column;gap:16px;">
        <div class="saas-card" style="animation-delay:0.6s;"><div style="font-size:14px;font-weight:800;color:#0f172a;margin-bottom:12px;">🏆 Top Products</div>
          <div style="height:200px;">${svgBarChart(barData, 350, 200, '#8b5cf6')}</div></div>
        <div class="saas-card" style="animation-delay:0.7s;"><div style="font-size:14px;font-weight:800;color:#0f172a;margin-bottom:12px;">⚠️ Risk Alerts</div>
          ${risks.map(r => `<div style="display:flex;align-items:center;gap:10px;padding:8px 12px;background:${r.color==='red'?'#fef2f2':'#f0fdf4'};border-radius:10px;margin-bottom:8px;font-size:13px;font-weight:600;color:${r.color==='red'?'#dc2626':'#059669'};">${r.icon} ${r.text}</div>`).join('')}</div>
      </div>
    </div>`;
}

export function buildSalesDashboard(kpis) {
  const { sales, product } = kpis;
  const lineData = sales.monthlySalesTrend.map(m => ({ label: m.label, value: m.sales }));
  const barData = product.topProducts.slice(0, 8).map(p => ({ label: p.name, value: p.rev, display: fmt(p.rev) }));
  const catData = product.categories.slice(0, 6).map(c => ({ label: c.name, value: c.revenue }));

  return `
    <div class="saas-kpi-grid" style="grid-template-columns:repeat(5,1fr);">
      ${kpiCard('Total Sales', fmt(sales.totalSales), 'All-time revenue', sales.salesGrowth, 0.1)}
      ${kpiCard('Sales Growth', `${sales.salesGrowth>=0?'+':''}${sales.salesGrowth}%`, 'vs last month', sales.salesGrowth, 0.15)}
      ${kpiCard('Total Orders', sales.totalOrders.toLocaleString(), 'Transactions', null, 0.2)}
      ${kpiCard('Avg Order Value', fmt(sales.avgOrderValue), 'Per transaction', null, 0.25)}
      ${kpiCard('Top Product', `${sales.topProductContribution}%`, 'Revenue share', null, 0.3)}</div>
    <div class="saas-main-row">
      <div class="saas-card" style="animation-delay:0.4s;min-height:320px;"><div style="font-size:15px;font-weight:800;margin-bottom:16px;">📈 Sales Trend (Line)</div>
        <div style="height:230px;">${svgLineChart(lineData, 700, 210)}</div></div>
      <div class="saas-card" style="animation-delay:0.5s;"><div style="font-size:15px;font-weight:800;margin-bottom:16px;">🍩 Category Split</div>
        ${catData.length > 0 ? svgDonutChart(catData, 160) : '<div style="color:#94a3b8;padding:20px;">No category data</div>'}</div>
    </div>
    <div class="saas-card" style="animation-delay:0.6s;margin-top:24px;"><div style="font-size:15px;font-weight:800;margin-bottom:16px;">📊 Top Products by Revenue (Bar)</div>
      <div style="height:260px;">${svgBarChart(barData, 800, 240, '#3b82f6')}</div></div>`;
}

export function buildFulfillmentDashboard(kpis) {
  const f = kpis.fulfillment;
  if (!f.available) {
    return `<div class="saas-card" style="animation-delay:0.1s;text-align:center;padding:60px 40px;">
      <div style="font-size:48px;margin-bottom:16px;">📦</div>
      <div style="font-size:18px;font-weight:800;color:#0f172a;margin-bottom:8px;">Fulfillment Data Not Available</div>
      <div style="font-size:14px;color:#64748b;max-width:400px;margin:0 auto;line-height:1.6;">${f.message || 'Upload data with ordered/delivered quantity columns to see fulfillment KPIs like Fill Rate, OTIF, On-Time %, and Delay analysis.'}</div></div>`;
  }
  const bars = [
    { label: 'Ordered', value: f.totalOrdered, display: f.totalOrdered.toLocaleString() },
    { label: 'Delivered', value: f.totalDelivered, display: f.totalDelivered.toLocaleString() }
  ];
  return `
    <div class="saas-kpi-grid" style="grid-template-columns:repeat(5,1fr);">
      ${kpiCard('Fill Rate', f.fillRate + '%', 'Delivered / Ordered', null, 0.1)}
      ${kpiCard('OTIF', f.otif + '%', 'On-Time In-Full', null, 0.15)}
      ${kpiCard('On-Time', f.onTime + '%', 'Delivered on time', null, 0.2)}
      ${kpiCard('In-Full', f.inFull + '%', 'Full qty delivered', null, 0.25)}
      ${kpiCard('Delayed', f.delayedOrders + '%', 'Late deliveries', f.delayedOrders > 10 ? -f.delayedOrders : null, 0.3)}</div>
    <div class="saas-card" style="animation-delay:0.4s;margin-top:24px;"><div style="font-size:15px;font-weight:800;margin-bottom:16px;">📊 Ordered vs Delivered</div>
      <div style="height:240px;">${svgBarChart(bars, 400, 220, '#8b5cf6')}</div></div>`;
}

export function buildProductDashboard(kpis) {
  const { product } = kpis;
  const barData = product.topProducts.slice(0, 8).map(p => ({ label: p.name, value: p.rev, display: fmt(p.rev) }));
  const donutData = product.productContribution.slice(0, 8).map(p => ({ label: p.name, value: p.revenue }));
  const headers = [
    { label: '#', align: 'left' }, { label: 'Product', align: 'left' },
    { label: 'Qty Sold', align: 'right' }, { label: 'Revenue', align: 'right' }, { label: 'Share', align: 'right' }
  ];
  const rows = product.productContribution.slice(0, 12).map((p, i) => [
    i + 1, p.name, p.quantity.toLocaleString(), fmt(p.revenue), p.share + '%'
  ]);
  const lowHeaders = [{ label: 'Product', align: 'left' }, { label: 'Qty', align: 'right' }, { label: 'Revenue', align: 'right' }];
  const lowRows = product.lowPerformers.map(p => [p.name, p.qty.toLocaleString(), fmt(p.rev)]);

  return `
    <div class="saas-kpi-grid" style="grid-template-columns:repeat(3,1fr);">
      ${kpiCard('Total SKUs', product.totalSKUs, 'Active products', null, 0.1)}
      ${kpiCard('Top Product', product.topProducts[0]?.name || 'N/A', product.topProducts[0] ? fmt(product.topProducts[0].rev) : '', null, 0.2)}
      ${kpiCard('Top Contribution', product.productContribution[0] ? product.productContribution[0].share + '%' : 'N/A', 'Revenue share of #1', null, 0.3)}</div>
    <div class="saas-main-row">
      <div class="saas-card" style="animation-delay:0.4s;"><div style="font-size:15px;font-weight:800;margin-bottom:16px;">📊 Revenue by Product (Bar)</div>
        <div style="height:250px;">${svgBarChart(barData, 700, 230, '#3b82f6')}</div></div>
      <div class="saas-card" style="animation-delay:0.5s;"><div style="font-size:15px;font-weight:800;margin-bottom:16px;">🍩 Product Contribution</div>
        ${svgDonutChart(donutData, 160)}</div>
    </div>
    <div style="display:grid;grid-template-columns:2fr 1fr;gap:24px;margin-top:24px;">
      <div class="saas-card" style="animation-delay:0.6s;"><div style="font-size:15px;font-weight:800;margin-bottom:16px;">🏆 All Products</div>${dataTable(headers, rows, 12)}</div>
      <div class="saas-card" style="animation-delay:0.7s;"><div style="font-size:15px;font-weight:800;margin-bottom:12px;color:#dc2626;">⚠️ Low Performers</div>${dataTable(lowHeaders, lowRows, 5)}</div>
    </div>`;
}

export function buildCustomerDashboard(kpis) {
  const { customer } = kpis;
  const barData = customer.topCustomers.slice(0, 8).map(c => ({ label: c.name, value: c.revenue, display: fmt(c.revenue) }));
  const donutData = customer.customerContribution.slice(0, 8).map(c => ({ label: c.name, value: c.revenue }));
  const headers = [
    { label: '#', align: 'left' }, { label: 'Customer', align: 'left' },
    { label: 'Orders', align: 'right' }, { label: 'Revenue', align: 'right' }, { label: 'Share', align: 'right' }
  ];
  const rows = customer.customerContribution.slice(0, 12).map((c, i) => [
    i + 1, c.name, c.orders, fmt(c.revenue), c.share + '%'
  ]);
  return `
    <div class="saas-kpi-grid" style="grid-template-columns:repeat(3,1fr);">
      ${kpiCard('Active Customers', customer.activeCustomers, 'Unique buyers', null, 0.1)}
      ${kpiCard('Orders / Customer', customer.ordersPerCustomer.toFixed(1), 'Average', null, 0.2)}
      ${kpiCard('Top Customer', customer.topCustomers[0]?.name || 'N/A', customer.topCustomers[0] ? fmt(customer.topCustomers[0].revenue) + ' revenue' : '', null, 0.3)}</div>
    <div class="saas-main-row">
      <div class="saas-card" style="animation-delay:0.4s;"><div style="font-size:15px;font-weight:800;margin-bottom:16px;">📊 Revenue by Customer (Bar)</div>
        <div style="height:250px;">${svgBarChart(barData, 700, 230, '#10b981')}</div></div>
      <div class="saas-card" style="animation-delay:0.5s;"><div style="font-size:15px;font-weight:800;margin-bottom:16px;">🍩 Customer Share</div>
        ${svgDonutChart(donutData, 160)}</div>
    </div>
    <div class="saas-card" style="animation-delay:0.6s;margin-top:24px;"><div style="font-size:15px;font-weight:800;margin-bottom:16px;">👥 All Customers</div>${dataTable(headers, rows, 12)}</div>`;
}

export function buildAIInsightsPanel(aiInsights, loading) {
  if (loading) {
    return `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:400px;gap:20px;">
      <div style="width:48px;height:48px;border:3px solid #e2e8f0;border-top-color:#7c3aed;border-radius:50%;animation:spin 0.8s linear infinite;"></div>
      <div style="font-size:15px;font-weight:700;color:#0f172a;">Generating AI Insights...</div>
      <div style="font-size:13px;color:#64748b;">Cerebras AI is analyzing your KPIs</div></div>`;
  }
  if (!aiInsights) {
    return `<div class="saas-card" style="text-align:center;padding:60px;animation-delay:0.1s;">
      <div style="font-size:48px;margin-bottom:16px;">✨</div>
      <div style="font-size:18px;font-weight:800;color:#0f172a;margin-bottom:8px;">AI Insights</div>
      <div style="font-size:14px;color:#64748b;margin-bottom:24px;">Click below to generate AI-powered business insights from your KPIs.</div>
      <button id="btn-generate-ai" style="padding:12px 28px;background:#7c3aed;color:#fff;border:none;border-radius:12px;font-size:14px;font-weight:700;cursor:pointer;">✨ Generate Insights</button></div>`;
  }
  const insights = Array.isArray(aiInsights) ? aiInsights : Object.values(aiInsights);
  const colors = ['green', 'red', 'teal', 'green', 'teal'];
  const bgMap = { green: '#ecfdf5', red: '#fef2f2', teal: '#f0fdfa' };
  const borderMap = { green: '#d1fae5', red: '#fee2e2', teal: '#ccfbf1' };
  const cards = insights.map((ins, i) => {
    const c = ins.color || colors[i % colors.length];
    return `<div style="background:${bgMap[c]};border:1px solid ${borderMap[c]};border-radius:16px;padding:20px;display:flex;gap:14px;animation:slideUp 0.5s ${0.1+i*0.1}s both;">
      <div style="width:44px;height:44px;min-width:44px;border-radius:12px;background:rgba(255,255,255,0.8);display:flex;align-items:center;justify-content:center;font-size:20px;">${ins.icon || '💡'}</div>
      <div><div style="font-size:11px;font-weight:800;color:#0f172a;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:6px;">${ins.title || ''}</div>
        <div style="font-size:13px;color:#334155;font-weight:500;line-height:1.5;">${ins.desc || ins.description || ''}</div></div></div>`;
  }).join('');
  return `<div style="display:flex;flex-direction:column;gap:16px;">${cards}</div>`;
}

// ──────────────────────────────────────
// 🧩 ADVANCED KPI GRID (Task 5: available first, unavailable at bottom)
// ──────────────────────────────────────
/**
 * Render available KPIs first, then dimmed unavailable KPIs.
 * @param {{ availableKPIs: Object[], unavailableKPIs: Object[] }} classified
 */
export function buildAdvancedKpiPanel(classified) {
  if (!classified) return '';

  const catIcons = {
    sales: '💰', fulfillment: '📦', product: '🏷️',
    customer: '👥', performance: '📊', targets: '🎯', risk: '🧠', general: '📋'
  };

  function renderKpiChip(kpi, dim = false) {
    const valDisplay = kpi.value === 'NA' ? 'N/A' : `${kpi.value}${kpi.unit || ''}`;
    const dimStyle = dim ? 'opacity:0.45;filter:grayscale(1);' : '';
    const bg = dim ? '#f8fafc' : '#fff';
    const borderColor = dim ? '#e2e8f0' : '#c7d2fe';
    return `<div style="${dimStyle}background:${bg};border:1px solid ${borderColor};border-radius:14px;padding:16px 18px;display:flex;flex-direction:column;gap:6px;">
      <div style="font-size:10px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:0.5px;">${catIcons[kpi.category] || '📋'} ${kpi.category || ''}</div>
      <div style="font-size:22px;font-weight:800;color:${dim ? '#94a3b8' : '#0f172a'};">${valDisplay}</div>
      <div style="font-size:12px;font-weight:600;color:${dim ? '#94a3b8' : '#475569'};">${kpi.name}</div>
      ${dim ? '<div style="font-size:10px;color:#94a3b8;font-weight:600;">⊘ Data unavailable</div>' : ''}
    </div>`;
  }

  const availHtml = classified.availableKPIs.map(k => renderKpiChip(k, false)).join('');
  const unavailHtml = classified.unavailableKPIs.map(k => renderKpiChip(k, true)).join('');

  return `
    <div>
      ${classified.availableKPIs.length > 0 ? `
        <div style="font-size:13px;font-weight:800;color:#0f172a;margin-bottom:14px;display:flex;align-items:center;gap:8px;">
          <span style="width:8px;height:8px;border-radius:50%;background:#10b981;display:inline-block;"></span>
          Available KPIs (${classified.availableKPIs.length})
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:14px;margin-bottom:28px;">
          ${availHtml}
        </div>` : ''}

      ${classified.unavailableKPIs.length > 0 ? `
        <div style="font-size:13px;font-weight:800;color:#94a3b8;margin-bottom:14px;display:flex;align-items:center;gap:8px;">
          <span style="width:8px;height:8px;border-radius:50%;background:#94a3b8;display:inline-block;"></span>
          Unavailable KPIs — Upload richer data to unlock (${classified.unavailableKPIs.length})
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:14px;">
          ${unavailHtml}
        </div>` : ''}
    </div>`;
}
