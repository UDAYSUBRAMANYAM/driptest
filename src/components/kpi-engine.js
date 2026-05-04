// ===== DRIPLYTICS KPI ENGINE =====
// Pure JavaScript KPI computation — no AI used here.
// All calculations are deterministic and based on normalized dataset.

// ──────────────────────────────────────
// 🔧 UTILITY HELPERS
// ──────────────────────────────────────
function safeDiv(a, b) { return b === 0 ? 0 : a / b; }
function pctChange(curr, prev) { return prev === 0 ? (curr > 0 ? 100 : 0) : ((curr - prev) / prev) * 100; }
function round2(n) { return Math.round(n * 100) / 100; }

function parseDate(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? null : d;
}

function getMonthKey(dateStr) {
  const d = parseDate(dateStr);
  if (!d) return null;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function getDayKey(dateStr) {
  const d = parseDate(dateStr);
  if (!d) return null;
  return d.toISOString().split('T')[0];
}

// ──────────────────────────────────────
// 📊 MAIN KPI COMPUTATION
// ──────────────────────────────────────
/**
 * Compute all KPIs from normalized data.
 * @param {Object[]} data - Array of normalized rows { date, product, quantity, price, total, customer, category?, orderedQty?, deliveredQty?, ... }
 * @returns {Object} Full KPI object
 */
export function computeKPIs(data) {
  if (!data || data.length === 0) {
    return emptyKPIs();
  }

  const sales = computeSalesKPIs(data);
  const product = computeProductKPIs(data, sales.totalSales);
  const customer = computeCustomerKPIs(data, sales.totalSales);
  const time = computeTimeKPIs(data);
  const fulfillment = computeFulfillmentKPIs(data);

  return { sales, product, customer, time, fulfillment };
}

// ──────────────────────────────────────
// 💰 SALES KPIs
// ──────────────────────────────────────
function computeSalesKPIs(data) {
  let totalSales = 0;
  let totalQuantity = 0;
  const orderDays = new Set();
  const monthSales = {};

  data.forEach(row => {
    totalSales += row.total || 0;
    totalQuantity += row.quantity || 0;
    const dayKey = getDayKey(row.date);
    if (dayKey) orderDays.add(dayKey);
    const monthKey = getMonthKey(row.date);
    if (monthKey) {
      monthSales[monthKey] = (monthSales[monthKey] || 0) + (row.total || 0);
    }
  });

  const totalOrders = data.length;
  const avgOrderValue = round2(safeDiv(totalSales, totalOrders));
  const uniqueDays = orderDays.size || 1;
  const avgDailySales = round2(safeDiv(totalSales, uniqueDays));

  // Sales growth: current vs previous month
  const sortedMonths = Object.keys(monthSales).sort();
  let salesGrowth = 0;
  let currentMonthSales = 0;
  let prevMonthSales = 0;

  if (sortedMonths.length >= 2) {
    currentMonthSales = monthSales[sortedMonths[sortedMonths.length - 1]] || 0;
    prevMonthSales = monthSales[sortedMonths[sortedMonths.length - 2]] || 0;
    salesGrowth = round2(pctChange(currentMonthSales, prevMonthSales));
  } else if (sortedMonths.length === 1) {
    currentMonthSales = monthSales[sortedMonths[0]] || 0;
  }

  // Top product contribution
  const productRevMap = {};
  data.forEach(row => {
    const p = row.product || 'Unknown';
    productRevMap[p] = (productRevMap[p] || 0) + (row.total || 0);
  });
  const topProductRev = Math.max(...Object.values(productRevMap), 0);
  const topProductContribution = round2(safeDiv(topProductRev, totalSales) * 100);

  // Monthly sales trend array
  const monthlySalesTrend = sortedMonths.map(m => ({
    month: m,
    label: formatMonthLabel(m),
    sales: round2(monthSales[m] || 0)
  }));

  return {
    totalSales: round2(totalSales),
    totalQuantity,
    totalOrders,
    avgOrderValue,
    avgDailySales,
    salesGrowth,
    currentMonthSales: round2(currentMonthSales),
    prevMonthSales: round2(prevMonthSales),
    topProductContribution,
    monthlySalesTrend,
    sortedMonths,
    monthSales
  };
}

// ──────────────────────────────────────
// 🏷️ PRODUCT KPIs
// ──────────────────────────────────────
function computeProductKPIs(data, totalSales) {
  const stats = {};

  data.forEach(row => {
    const p = row.product || 'Unknown';
    if (!stats[p]) stats[p] = { name: p, qty: 0, rev: 0, orders: 0, category: row.category || null };
    stats[p].qty += row.quantity || 0;
    stats[p].rev += row.total || 0;
    stats[p].orders += 1;
    if (row.category && !stats[p].category) stats[p].category = row.category;
  });

  const allProducts = Object.values(stats).sort((a, b) => b.rev - a.rev);
  const topProducts = allProducts.slice(0, 10);
  const lowPerformers = allProducts.slice(-5).reverse();

  // Product contribution (% of total revenue)
  const productContribution = allProducts.map(p => ({
    name: p.name,
    revenue: round2(p.rev),
    quantity: p.qty,
    orders: p.orders,
    share: round2(safeDiv(p.rev, totalSales) * 100),
    category: p.category
  }));

  // Category breakdown
  const categoryMap = {};
  allProducts.forEach(p => {
    const cat = p.category || 'Uncategorized';
    if (!categoryMap[cat]) categoryMap[cat] = { name: cat, revenue: 0, quantity: 0 };
    categoryMap[cat].revenue += p.rev;
    categoryMap[cat].quantity += p.qty;
  });
  const categories = Object.values(categoryMap).sort((a, b) => b.revenue - a.revenue);

  return {
    totalSKUs: allProducts.length,
    topProducts,
    lowPerformers,
    productContribution,
    categories,
    allProducts
  };
}

// ──────────────────────────────────────
// 👥 CUSTOMER KPIs
// ──────────────────────────────────────
function computeCustomerKPIs(data, totalSales) {
  const stats = {};

  data.forEach(row => {
    const c = row.customer || 'Unknown';
    if (!stats[c]) stats[c] = { name: c, orders: 0, revenue: 0, quantity: 0 };
    stats[c].orders += 1;
    stats[c].revenue += row.total || 0;
    stats[c].quantity += row.quantity || 0;
  });

  const allCustomers = Object.values(stats).sort((a, b) => b.revenue - a.revenue);
  const activeCustomers = allCustomers.length;
  const ordersPerCustomer = round2(safeDiv(data.length, activeCustomers));
  const topCustomers = allCustomers.slice(0, 10);

  const customerContribution = allCustomers.map(c => ({
    name: c.name,
    revenue: round2(c.revenue),
    orders: c.orders,
    quantity: c.quantity,
    share: round2(safeDiv(c.revenue, totalSales) * 100)
  }));

  return {
    activeCustomers,
    ordersPerCustomer,
    topCustomers,
    customerContribution,
    allCustomers
  };
}

// ──────────────────────────────────────
// ⏰ TIME-BASED KPIs
// ──────────────────────────────────────
function computeTimeKPIs(data) {
  const monthData = {};
  const dailyData = {};

  data.forEach(row => {
    const mk = getMonthKey(row.date);
    const dk = getDayKey(row.date);
    if (mk) {
      if (!monthData[mk]) monthData[mk] = { sales: 0, qty: 0, orders: 0 };
      monthData[mk].sales += row.total || 0;
      monthData[mk].qty += row.quantity || 0;
      monthData[mk].orders += 1;
    }
    if (dk) {
      if (!dailyData[dk]) dailyData[dk] = { sales: 0, qty: 0, orders: 0 };
      dailyData[dk].sales += row.total || 0;
      dailyData[dk].qty += row.quantity || 0;
      dailyData[dk].orders += 1;
    }
  });

  const sortedMonths = Object.keys(monthData).sort();
  const currentMonth = sortedMonths.length > 0 ? {
    key: sortedMonths[sortedMonths.length - 1],
    ...monthData[sortedMonths[sortedMonths.length - 1]]
  } : null;

  const previousMonth = sortedMonths.length > 1 ? {
    key: sortedMonths[sortedMonths.length - 2],
    ...monthData[sortedMonths[sortedMonths.length - 2]]
  } : null;

  let salesGrowth = 0;
  let orderGrowth = 0;
  let qtyGrowth = 0;
  if (currentMonth && previousMonth) {
    salesGrowth = round2(pctChange(currentMonth.sales, previousMonth.sales));
    orderGrowth = round2(pctChange(currentMonth.orders, previousMonth.orders));
    qtyGrowth = round2(pctChange(currentMonth.qty, previousMonth.qty));
  }

  const monthlyTrend = sortedMonths.map(m => ({
    month: m,
    label: formatMonthLabel(m),
    sales: round2(monthData[m].sales),
    orders: monthData[m].orders,
    quantity: monthData[m].qty
  }));

  const sortedDays = Object.keys(dailyData).sort();
  const dailyTrend = sortedDays.map(d => ({
    date: d,
    sales: round2(dailyData[d].sales),
    orders: dailyData[d].orders
  }));

  return {
    currentMonth,
    previousMonth,
    salesGrowth,
    orderGrowth,
    qtyGrowth,
    monthlyTrend,
    dailyTrend,
    totalMonths: sortedMonths.length,
    totalDays: sortedDays.length
  };
}

// ──────────────────────────────────────
// 📦 FULFILLMENT KPIs
// ──────────────────────────────────────
function computeFulfillmentKPIs(data) {
  // Only compute if fulfillment columns exist in data
  const hasOrderedQty = data.some(r => r.orderedQty != null);
  const hasDeliveredQty = data.some(r => r.deliveredQty != null);
  const hasExpectedDate = data.some(r => r.expectedDate != null);
  const hasDeliveryDate = data.some(r => r.deliveryDate != null);

  if (!hasOrderedQty && !hasDeliveredQty) {
    return {
      available: false,
      fillRate: null,
      otif: null,
      onTime: null,
      inFull: null,
      delayedOrders: null,
      message: 'Fulfillment data not available. Upload data with ordered/delivered quantity columns for fulfillment KPIs.'
    };
  }

  let totalOrdered = 0;
  let totalDelivered = 0;
  let onTimeCount = 0;
  let inFullCount = 0;
  let otifCount = 0;
  let delayedCount = 0;
  let totalWithFulfillment = 0;

  data.forEach(row => {
    if (row.orderedQty == null) return;
    totalWithFulfillment++;
    const ordered = row.orderedQty || 0;
    const delivered = row.deliveredQty || 0;
    totalOrdered += ordered;
    totalDelivered += delivered;

    const isFull = delivered >= ordered;
    if (isFull) inFullCount++;

    let isOnTime = true;
    if (hasExpectedDate && hasDeliveryDate && row.expectedDate && row.deliveryDate) {
      const expected = parseDate(row.expectedDate);
      const actual = parseDate(row.deliveryDate);
      if (expected && actual) {
        isOnTime = actual <= expected;
        if (!isOnTime) delayedCount++;
      }
    }
    if (isOnTime) onTimeCount++;
    if (isFull && isOnTime) otifCount++;
  });

  const n = totalWithFulfillment || 1;

  return {
    available: true,
    fillRate: round2(safeDiv(totalDelivered, totalOrdered) * 100),
    otif: round2(safeDiv(otifCount, n) * 100),
    onTime: round2(safeDiv(onTimeCount, n) * 100),
    inFull: round2(safeDiv(inFullCount, n) * 100),
    delayedOrders: round2(safeDiv(delayedCount, n) * 100),
    totalOrdered,
    totalDelivered,
    totalWithFulfillment: n
  };
}

// ──────────────────────────────────────
// 🤖 AI SUMMARY BUILDER (COST-OPTIMAL)
// ──────────────────────────────────────
/**
 * Build a compact summary for the AI insights layer.
 * Returns ONLY computed KPI values — never raw data.
 * This is what gets sent to Cerebras AI.
 * @param {Object} kpis - Full KPI object from computeKPIs()
 * @returns {Object} Compact summary (~500 bytes)
 */
export function buildAISummary(kpis) {
  const { sales, product, customer, time, fulfillment } = kpis;

  return {
    sales_change: `${sales.salesGrowth >= 0 ? '+' : ''}${sales.salesGrowth}% MoM`,
    total_revenue: sales.totalSales,
    total_orders: sales.totalOrders,
    avg_order_value: sales.avgOrderValue,
    avg_daily_sales: sales.avgDailySales,

    top_products: product.topProducts.slice(0, 5).map(p => ({
      name: p.name,
      revenue: p.rev,
      qty: p.qty
    })),

    low_performers: product.lowPerformers.slice(0, 3).map(p => ({
      name: p.name,
      revenue: p.rev,
      qty: p.qty
    })),

    active_customers: customer.activeCustomers,
    orders_per_customer: customer.ordersPerCustomer,
    top_customers: customer.topCustomers.slice(0, 3).map(c => c.name),

    total_skus: product.totalSKUs,
    months_of_data: time.totalMonths,

    fulfillment_available: fulfillment.available,
    fill_rate: fulfillment.fillRate,
    otif: fulfillment.otif,
    delayed_pct: fulfillment.delayedOrders,

    trends: {
      sales_growth: time.salesGrowth,
      order_growth: time.orderGrowth,
      qty_growth: time.qtyGrowth
    },

    risks: identifyRisks(kpis),
    issues: identifyIssues(kpis)
  };
}

/**
 * Identify business risks from KPIs.
 */
function identifyRisks(kpis) {
  const risks = [];
  const { sales, product, fulfillment } = kpis;

  if (sales.salesGrowth < -10) {
    risks.push(`Sales declining ${Math.abs(sales.salesGrowth)}% month-over-month`);
  }
  if (product.lowPerformers.length > 0) {
    const names = product.lowPerformers.slice(0, 2).map(p => p.name).join(', ');
    risks.push(`Dead stock risk: ${names}`);
  }
  if (fulfillment.available && fulfillment.fillRate < 80) {
    risks.push(`Low fill rate: ${fulfillment.fillRate}%`);
  }
  if (fulfillment.available && fulfillment.delayedOrders > 20) {
    risks.push(`High delay rate: ${fulfillment.delayedOrders}%`);
  }
  if (sales.topProductContribution > 50) {
    risks.push(`Revenue concentration: top product is ${sales.topProductContribution}% of total`);
  }

  return risks;
}

/**
 * Identify actionable issues from KPIs.
 */
function identifyIssues(kpis) {
  const issues = [];
  const { sales, product, customer } = kpis;

  if (product.totalSKUs < 5) {
    issues.push('Low product diversity — consider expanding SKU range');
  }
  if (customer.activeCustomers < 3) {
    issues.push('Very few active customers — customer acquisition needed');
  }
  if (sales.avgOrderValue < 100) {
    issues.push('Low average order value — consider bundling or upselling');
  }

  return issues;
}

// ──────────────────────────────────────
// 🛠️ HELPERS
// ──────────────────────────────────────
function formatMonthLabel(monthKey) {
  try {
    const d = new Date(monthKey + '-01');
    return d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
  } catch {
    return monthKey;
  }
}

function emptyKPIs() {
  return {
    sales: {
      totalSales: 0, totalQuantity: 0, totalOrders: 0, avgOrderValue: 0,
      avgDailySales: 0, salesGrowth: 0, currentMonthSales: 0, prevMonthSales: 0,
      topProductContribution: 0, monthlySalesTrend: [], sortedMonths: [], monthSales: {}
    },
    product: {
      totalSKUs: 0, topProducts: [], lowPerformers: [],
      productContribution: [], categories: [], allProducts: []
    },
    customer: {
      activeCustomers: 0, ordersPerCustomer: 0,
      topCustomers: [], customerContribution: [], allCustomers: []
    },
    time: {
      currentMonth: null, previousMonth: null,
      salesGrowth: 0, orderGrowth: 0, qtyGrowth: 0,
      monthlyTrend: [], dailyTrend: [], totalMonths: 0, totalDays: 0
    },
    fulfillment: {
      available: false, fillRate: null, otif: null,
      onTime: null, inFull: null, delayedOrders: null,
      message: 'No data'
    }
  };
}
