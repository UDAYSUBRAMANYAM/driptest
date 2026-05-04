// ===== DRIPLYTICS ADVANCED KPI ENGINE =====
// Extends kpi-engine.js with: advanced fulfillment, performance, target, risk, product shortage, customer segment KPIs.
// All KPIs use the standardised { name, value, unit, status } metadata format.
// Available KPIs render first; unavailable (missing data) render at bottom as NA.

// ── HELPERS ──
const safeDiv = (a, b) => b === 0 ? 0 : a / b;
const round2 = n => Math.round(n * 100) / 100;
const parseDate = s => { if (!s) return null; const d = new Date(s); return isNaN(d.getTime()) ? null : d; };
const daysBetween = (a, b) => { const da = parseDate(a), db = parseDate(b); if (!da || !db) return null; return Math.round((db - da) / 86400000); };

// ── KPI METADATA WRAPPER ──
function kpiMeta(name, value, unit = '', category = 'general') {
  const isNA = value === null || value === undefined || value === 'NA';
  return { name, value: isNA ? 'NA' : value, unit, status: isNA ? 'unavailable' : 'available', category };
}

// ── TASK 3 & 4: CLASSIFY KPIs ──
export function classifyKPIs(flatKPIList) {
  return {
    availableKPIs: flatKPIList.filter(k => k.status === 'available'),
    unavailableKPIs: flatKPIList.filter(k => k.status === 'unavailable')
  };
}

// ──────────────────────────────────────
// 📦 ADVANCED FULFILLMENT KPIs
// ──────────────────────────────────────
export function computeAdvancedFulfillmentKPIs(data) {
  const has = field => data.some(r => r[field] != null);
  const hasOQty = has('orderedQty') || has('orderQty');
  const hasDQty = has('deliveredQty');
  const hasOnTime = has('onTime');
  const hasInFull = has('inFull');
  const hasOtif = has('otif');
  const hasExpected = has('expectedDate');
  const hasDelivery = has('deliveryDate');
  const hasOrder = has('orderDate');

  // Fill counts
  let totalOrdered = 0, totalDelivered = 0, fillGapTotal = 0;
  let otifFail = 0, lateCount = 0, n = 0;
  let totalDeliveryDays = 0, deliveryDaysCount = 0;
  let totalCycleDays = 0, cycleDaysCount = 0;

  const productDelayMap = {};

  data.forEach(row => {
    const oQty = row.orderedQty ?? row.orderQty ?? null;
    const dQty = row.deliveredQty ?? null;

    if (oQty != null) {
      n++;
      totalOrdered += oQty;
      totalDelivered += dQty ?? 0;
      const gap = Math.max(0, oQty - (dQty ?? 0));
      fillGapTotal += gap;

      // OTIF failure: onTime=false OR inFull=false
      const isOnTime = hasOnTime ? (row.onTime === true || row.onTime === 1 || String(row.onTime).toLowerCase() === 'yes') : null;
      const isInFull = hasInFull ? (row.inFull === true || row.inFull === 1 || String(row.inFull).toLowerCase() === 'yes') : null;
      const isOtif = hasOtif ? (row.otif === true || row.otif === 1 || String(row.otif).toLowerCase() === 'yes')
        : (isOnTime !== null && isInFull !== null ? isOnTime && isInFull : null);

      if (isOtif === false) otifFail++;

      // Late delivery
      const daysLate = (hasExpected && hasDelivery)
        ? daysBetween(row.expectedDate, row.deliveryDate)
        : null;
      if (daysLate !== null && daysLate > 0) {
        lateCount++;
        if (row.product) productDelayMap[row.product] = (productDelayMap[row.product] || 0) + 1;
      }

      // Avg delivery time (ship → delivery)
      if (hasDelivery && hasOrder) {
        const dt = daysBetween(row.orderDate || row.date, row.deliveryDate);
        if (dt !== null && dt >= 0) { totalDeliveryDays += dt; deliveryDaysCount++; }
      }

      // Order cycle time (order → delivery)
      if (hasExpected && hasOrder) {
        const ct = daysBetween(row.orderDate || row.date, row.expectedDate);
        if (ct !== null && ct >= 0) { totalCycleDays += ct; cycleDaysCount++; }
      }
    }
  });

  const fillGapPct = hasOQty && hasDQty
    ? round2(safeDiv(fillGapTotal, totalOrdered) * 100) : null;
  const otifFailRate = (hasOtif || (hasOnTime && hasInFull))
    ? round2(safeDiv(otifFail, n || 1) * 100) : null;
  const lateRate = (hasExpected && hasDelivery)
    ? round2(safeDiv(lateCount, n || 1) * 100) : null;
  const avgDeliveryTime = deliveryDaysCount > 0
    ? round2(safeDiv(totalDeliveryDays, deliveryDaysCount)) : null;
  const orderCycleTime = cycleDaysCount > 0
    ? round2(safeDiv(totalCycleDays, cycleDaysCount)) : null;

  // Most delayed product
  const mostDelayedProduct = Object.keys(productDelayMap).length > 0
    ? Object.entries(productDelayMap).sort((a, b) => b[1] - a[1])[0][0] : null;

  return [
    kpiMeta('Order Fill Gap (Qty)',   hasOQty && hasDQty ? round2(fillGapTotal) : null, 'units', 'fulfillment'),
    kpiMeta('Fill Gap %',             fillGapPct,     '%', 'fulfillment'),
    kpiMeta('OTIF Failure Rate %',    otifFailRate,   '%', 'fulfillment'),
    kpiMeta('Late Delivery Rate %',   lateRate,       '%', 'fulfillment'),
    kpiMeta('Avg Delivery Time',      avgDeliveryTime,'days', 'performance'),
    kpiMeta('Order Cycle Time',       orderCycleTime, 'days', 'performance'),
    kpiMeta('Most Delayed Product',   mostDelayedProduct, '', 'product')
  ];
}

// ──────────────────────────────────────
// 🎯 TARGET KPIs
// ──────────────────────────────────────
export function computeTargetKPIs(data, actualSales, actualQty) {
  const hasTargetVal = data.some(r => r.targetValue != null);
  const hasTargetQty = data.some(r => r.targetQty != null);

  let totalTargetValue = 0, totalTargetQty = 0;
  data.forEach(row => {
    if (row.targetValue != null) totalTargetValue += parseFloat(row.targetValue) || 0;
    if (row.targetQty != null) totalTargetQty += parseFloat(row.targetQty) || 0;
  });

  const achievementPct = hasTargetVal
    ? round2(safeDiv(actualSales, totalTargetValue) * 100) : null;
  const targetGap = hasTargetVal
    ? round2(totalTargetValue - actualSales) : null;
  const qtyAchievementPct = hasTargetQty
    ? round2(safeDiv(actualQty, totalTargetQty) * 100) : null;

  return [
    kpiMeta('Target Achievement %', achievementPct, '%', 'targets'),
    kpiMeta('Target Gap (Revenue)', targetGap,       '₹', 'targets'),
    kpiMeta('Qty Achievement %',    qtyAchievementPct,'%', 'targets')
  ];
}

// ──────────────────────────────────────
// 🧠 RISK KPIs
// ──────────────────────────────────────
export function computeRiskKPIs(data, fulfillmentKPIs) {
  const hasOQty = data.some(r => r.orderedQty != null || r.orderQty != null);
  const hasDQty = data.some(r => r.deliveredQty != null);

  // High-risk = fill rate < 70% OR late delivery on that row
  let highRiskCount = 0;
  data.forEach(row => {
    const oQty = row.orderedQty ?? row.orderQty ?? null;
    const dQty = row.deliveredQty ?? null;
    if (oQty == null) return;
    const rowFillRate = safeDiv(dQty ?? 0, oQty) * 100;
    const hasExpected = row.expectedDate != null;
    const hasDelivery = row.deliveryDate != null;
    const isLate = hasExpected && hasDelivery
      ? (daysBetween(row.expectedDate, row.deliveryDate) || 0) > 0 : false;
    if (rowFillRate < 70 || isLate) highRiskCount++;
  });

  const n = data.filter(r => (r.orderedQty ?? r.orderQty) != null).length || 1;
  const riskPct = hasOQty ? round2(safeDiv(highRiskCount, n) * 100) : null;

  // Product shortage rate: products with fill < 80%
  const productFill = {};
  data.forEach(row => {
    const oQty = row.orderedQty ?? row.orderQty ?? null;
    if (!oQty || !row.product) return;
    if (!productFill[row.product]) productFill[row.product] = { ordered: 0, delivered: 0 };
    productFill[row.product].ordered += oQty;
    productFill[row.product].delivered += row.deliveredQty ?? 0;
  });
  const shortageCount = Object.values(productFill)
    .filter(p => safeDiv(p.delivered, p.ordered) * 100 < 80).length;
  const shortageRate = hasOQty && hasDQty
    ? round2(safeDiv(shortageCount, Object.keys(productFill).length || 1) * 100) : null;

  return [
    kpiMeta('High Risk Orders',     hasOQty ? highRiskCount : null, 'orders', 'risk'),
    kpiMeta('Risk %',               riskPct,     '%', 'risk'),
    kpiMeta('Product Shortage Rate',shortageRate,'%', 'risk')
  ];
}

// ──────────────────────────────────────
// 👥 ADVANCED CUSTOMER KPIs
// ──────────────────────────────────────
export function computeAdvancedCustomerKPIs(allCustomers, totalSales) {
  if (!allCustomers || allCustomers.length === 0) {
    return [
      kpiMeta('High Value Customers', null, '', 'customer'),
      kpiMeta('Low Activity Customers', null, '', 'customer')
    ];
  }

  // High-value: top 20% by revenue
  const sorted = [...allCustomers].sort((a, b) => b.revenue - a.revenue);
  const top20pctCount = Math.max(1, Math.ceil(sorted.length * 0.2));
  const highValueCustomers = sorted.slice(0, top20pctCount);

  // Low-activity: bottom 20% by orders
  const sortedByOrders = [...allCustomers].sort((a, b) => a.orders - b.orders);
  const lowActivityCount = Math.max(1, Math.ceil(sortedByOrders.length * 0.2));
  const lowActivityCustomers = sortedByOrders.slice(0, lowActivityCount);

  const highValueRevShare = round2(
    safeDiv(highValueCustomers.reduce((s, c) => s + (c.revenue || 0), 0), totalSales) * 100
  );

  return [
    kpiMeta('High Value Customers (top 20%)', highValueCustomers.length, 'customers', 'customer'),
    kpiMeta('HVC Revenue Share',              highValueRevShare, '%', 'customer'),
    kpiMeta('Low Activity Customers',         lowActivityCustomers.length, 'customers', 'customer')
  ];
}

// ──────────────────────────────────────
// 🧩 MASTER: COMPUTE ALL ADVANCED KPIs
// ──────────────────────────────────────
/**
 * Compute all advanced KPIs and return classified { availableKPIs, unavailableKPIs }.
 * @param {Object[]} data - Normalized rows
 * @param {Object} baseKPIs - Result of computeKPIs() from kpi-engine.js
 * @returns {{ availableKPIs: Object[], unavailableKPIs: Object[], flat: Object[] }}
 */
export function computeAdvancedKPIs(data, baseKPIs) {
  const fulfillmentList = computeAdvancedFulfillmentKPIs(data);
  const targetList = computeTargetKPIs(
    data,
    baseKPIs.sales.totalSales,
    baseKPIs.sales.totalQuantity
  );
  const riskList = computeRiskKPIs(data, baseKPIs.fulfillment);
  const customerList = computeAdvancedCustomerKPIs(
    baseKPIs.customer.allCustomers,
    baseKPIs.sales.totalSales
  );

  // Core KPIs as metadata format
  const coreList = [
    kpiMeta('Total Revenue',     baseKPIs.sales.totalSales,    '₹', 'sales'),
    kpiMeta('Total Orders',      baseKPIs.sales.totalOrders,   '',  'sales'),
    kpiMeta('Sales Growth %',    baseKPIs.sales.salesGrowth,   '%', 'sales'),
    kpiMeta('Avg Order Value',   baseKPIs.sales.avgOrderValue, '₹', 'sales'),
    kpiMeta('Total SKUs',        baseKPIs.product.totalSKUs,   '',  'product'),
    kpiMeta('Active Customers',  baseKPIs.customer.activeCustomers, '', 'customer'),
    kpiMeta('Fill Rate %',       baseKPIs.fulfillment.available ? baseKPIs.fulfillment.fillRate : null, '%', 'fulfillment'),
    kpiMeta('OTIF %',            baseKPIs.fulfillment.available ? baseKPIs.fulfillment.otif : null,     '%', 'fulfillment'),
    kpiMeta('On-Time %',         baseKPIs.fulfillment.available ? baseKPIs.fulfillment.onTime : null,   '%', 'fulfillment'),
    kpiMeta('In-Full %',         baseKPIs.fulfillment.available ? baseKPIs.fulfillment.inFull : null,   '%', 'fulfillment'),
    kpiMeta('Delayed Orders %',  baseKPIs.fulfillment.available ? baseKPIs.fulfillment.delayedOrders : null, '%', 'fulfillment')
  ];

  const flat = [...coreList, ...fulfillmentList, ...targetList, ...riskList, ...customerList];
  return { ...classifyKPIs(flat), flat };
}
