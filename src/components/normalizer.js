// ===== DRIPLYTICS DATA NORMALIZATION ENGINE =====
// Converts arbitrary CSV/XLSX column names into a standard internal schema.
// Handles messy real-world datasets with mixed casing, special chars, synonyms.

// ──────────────────────────────────────
// 🧱 STANDARD SCHEMA (INTERNAL CONTRACT)
// ──────────────────────────────────────
export const STANDARD_SCHEMA = {
  date: null,
  product: null,
  quantity: null,
  price: null,
  total: null,
  customer: null
};

// ──────────────────────────────────────
// 🗺️ FIELD MAP — SYNONYM DEFINITIONS
// ──────────────────────────────────────
export const FIELD_MAP = {
  date: [
    'date', 'orderdate', 'salesdate', 'invoicedate', 'billdate',
    'txndate', 'transactiondate', 'saledate', 'purchasedate', 'dt',
    'sodate', 'ordercreateddate', 'salesorderdate'
  ],
  product: [
    'product', 'item', 'sku', 'productname', 'itemname',
    'description', 'material', 'productdescription', 'itemdescription',
    'goods', 'article', 'skucode', 'prodname', 'skuname'
  ],
  quantity: [
    'quantity', 'qty', 'units', 'unitssold', 'pcs', 'pieces',
    'volume', 'quantitysold', 'qtyshipped', 'qtysold', 'count',
    'nos', 'numbers', 'totalqty', 'orderqty', 'orderedqty', 'qtyordered'
  ],
  price: [
    'price', 'unitprice', 'rate', 'mrp', 'sellingprice', 'cost',
    'unitcost', 'priceperunit', 'rateperunit', 'sp', 'cp'
  ],
  total: [
    'total', 'amount', 'revenue', 'sales', 'netamount', 'value',
    'gross', 'grossamount', 'totalamount', 'totalvalue', 'netvalue',
    'salesamount', 'invoiceamount', 'billamount', 'lineamount',
    'ordervalue', 'orderamount'
  ],
  customer: [
    'customer', 'client', 'buyer', 'party', 'dealer', 'retailer',
    'distributor', 'customername', 'clientname', 'buyername',
    'partyname', 'account', 'accountname', 'soldto'
  ]
};

// Additional columns to detect for fulfillment data (optional)
export const FULFILLMENT_MAP = {
  orderedQty: [
    'orderedqty', 'orderedquantity', 'orderqty', 'orderquantity',
    'demandqty', 'requestedqty', 'qtyordered'
  ],
  deliveredQty: [
    'deliveredqty', 'deliveredquantity', 'shippedqty', 'fulfilledqty',
    'actualqty', 'dispatchqty', 'qtydelivered', 'delivered'
  ],
  expectedDate: [
    'expecteddate', 'promiseddate', 'duedate', 'requireddate',
    'expecteddelivery', 'promiseddelivery'
  ],
  deliveryDate: [
    'deliverydate', 'actualdeliverydate', 'shippeddate', 'dispatchdate',
    'receiveddate', 'actualdate'
  ],
  onTime: [
    'ontime', 'isontime', 'on_time', 'is_on_time', 'timelydelivery', 'deliveredontime'
  ],
  inFull: [
    'infull', 'isinfull', 'in_full', 'is_in_full', 'fullydelivered'
  ],
  otif: [
    'otif', 'ontimeinfull', 'on_time_in_full', 'otifstatus'
  ],
  targetQty: [
    'targetqty', 'target_qty', 'salestarget', 'targetvolume', 'plannedqty', 'forecastqty'
  ],
  targetValue: [
    'targetvalue', 'target_value', 'targetrevenue', 'planrevenue', 'budgetrevenue'
  ],
  orderDate: [
    'orderdate', 'order_date', 'sodate', 'ordercreateddate', 'salesorderdate'
  ],
  category: [
    'category', 'productcategory', 'itemcategory', 'group',
    'productgroup', 'itemgroup', 'type', 'segment', 'division'
  ]
};

// ──────────────────────────────────────
// 🔧 COLUMN NAME NORMALIZER
// ──────────────────────────────────────
/**
 * Normalize a column name for matching:
 * - lowercase
 * - strip spaces, underscores, hyphens, dots, special chars
 */
export function normalizeColumnName(col) {
  if (!col || typeof col !== 'string') return '';
  return col.toLowerCase().replace(/[\s_\-\.\/\\()#@!$%^&*+=,;:'"?<>{}[\]|~`]/g, '');
}

// ──────────────────────────────────────
// 🔍 COLUMN AUTO-DETECTION ENGINE
// ──────────────────────────────────────
/**
 * Detect mapping from raw column names to standard schema fields.
 * @param {string[]} columns - Raw column names from CSV/XLSX
 * @param {Object} userOverrides - Optional manual overrides { "Raw Col": "standardField" }
 * @returns {{ mapping: Object, missingFields: string[], extraColumns: string[], fulfillment: Object }}
 */
export function detectMapping(columns, userOverrides = {}) {
  const mapping = {};         // standardField → rawColumnName
  const fulfillment = {};     // fulfillmentField → rawColumnName
  const usedColumns = new Set();

  // 1. Apply user overrides first (highest priority)
  for (const [rawCol, standardField] of Object.entries(userOverrides)) {
    if (columns.includes(rawCol) && STANDARD_SCHEMA.hasOwnProperty(standardField)) {
      mapping[standardField] = rawCol;
      usedColumns.add(rawCol);
    }
  }

  // 2. Auto-detect remaining standard fields
  for (const [field, synonyms] of Object.entries(FIELD_MAP)) {
    if (mapping[field]) continue; // Already mapped by override

    for (const col of columns) {
      if (usedColumns.has(col)) continue;
      const normalized = normalizeColumnName(col);
      if (!normalized) continue;

      for (const syn of synonyms) {
        if (normalized === syn || normalized === syn.replace(/[_\s]/g, '')) {
          mapping[field] = col;
          usedColumns.add(col);
          break;
        }
      }
      if (mapping[field]) break;
    }
  }

  // 3. Partial match fallback for unmapped fields
  for (const [field, synonyms] of Object.entries(FIELD_MAP)) {
    if (mapping[field]) continue;

    for (const col of columns) {
      if (usedColumns.has(col)) continue;
      const normalized = normalizeColumnName(col);
      if (!normalized) continue;

      for (const syn of synonyms) {
        if (normalized.includes(syn) || syn.includes(normalized)) {
          mapping[field] = col;
          usedColumns.add(col);
          break;
        }
      }
      if (mapping[field]) break;
    }
  }

  // 4. Detect optional fulfillment / category columns
  for (const [field, synonyms] of Object.entries(FULFILLMENT_MAP)) {
    for (const col of columns) {
      if (usedColumns.has(col)) continue;
      const normalized = normalizeColumnName(col);
      if (!normalized) continue;

      for (const syn of synonyms) {
        if (normalized === syn || normalized.includes(syn) || syn.includes(normalized)) {
          fulfillment[field] = col;
          usedColumns.add(col);
          break;
        }
      }
      if (fulfillment[field]) break;
    }
  }

  // 5. Find missing required fields
  const requiredFields = ['product', 'quantity'];
  const missingFields = requiredFields.filter(f => !mapping[f]);
  const extraColumns = columns.filter(c => !usedColumns.has(c));

  return { mapping, missingFields, extraColumns, fulfillment };
}

// ──────────────────────────────────────
// 🔄 ROW TRANSFORMATION
// ──────────────────────────────────────
/**
 * Transform a single raw row into STANDARD_SCHEMA format.
 * @param {Object} row - Raw row from CSV/XLSX
 * @param {Object} mapping - { standardField: rawColumnName }
 * @param {Object} fulfillmentMapping - Optional fulfillment columns
 * @returns {Object} Normalized row
 */
export function normalizeRow(row, mapping, fulfillmentMapping = {}) {
  const get = (field) => {
    const col = mapping[field];
    if (!col) return null;
    const val = row[col];
    return (val === undefined || val === null || val === '') ? null : val;
  };

  const getNum = (field) => {
    const val = get(field);
    if (val === null) return null;
    const num = typeof val === 'number' ? val : parseFloat(String(val).replace(/[^0-9.\-]/g, ''));
    return isNaN(num) ? null : num;
  };

  let quantity = getNum('quantity');
  let price = getNum('price');
  let total = getNum('total');

  // Smart fallbacks
  if (total === null && quantity !== null && price !== null) {
    total = quantity * price;
  }
  if (price === null && total !== null && quantity !== null && quantity !== 0) {
    price = total / quantity;
  }

  const dateVal = get('date');
  const normalizedDate = dateVal ? String(dateVal) : new Date().toISOString().split('T')[0];

  const result = {
    date: normalizedDate,
    product: get('product') || 'Unknown Product',
    quantity: quantity || 0,
    price: price || 0,
    total: total || 0,
    customer: get('customer') || 'Unknown'
  };

  // Attach fulfillment fields if available
  if (fulfillmentMapping.category) {
    result.category = row[fulfillmentMapping.category] || null;
  }
  if (fulfillmentMapping.orderedQty) {
    const v = parseFloat(row[fulfillmentMapping.orderedQty]);
    result.orderedQty = isNaN(v) ? null : v;
  }
  if (fulfillmentMapping.deliveredQty) {
    const v = parseFloat(row[fulfillmentMapping.deliveredQty]);
    result.deliveredQty = isNaN(v) ? null : v;
  }
  if (fulfillmentMapping.expectedDate) {
    result.expectedDate = row[fulfillmentMapping.expectedDate] || null;
  }
  if (fulfillmentMapping.deliveryDate) {
    result.deliveryDate = row[fulfillmentMapping.deliveryDate] || null;
  }
  if (fulfillmentMapping.onTime) {
    const v = row[fulfillmentMapping.onTime];
    result.onTime = (v === true || v === 1 || String(v).toLowerCase() === 'yes' || String(v) === '1') ? true : (v != null ? false : null);
  }
  if (fulfillmentMapping.inFull) {
    const v = row[fulfillmentMapping.inFull];
    result.inFull = (v === true || v === 1 || String(v).toLowerCase() === 'yes' || String(v) === '1') ? true : (v != null ? false : null);
  }
  if (fulfillmentMapping.otif) {
    const v = row[fulfillmentMapping.otif];
    result.otif = (v === true || v === 1 || String(v).toLowerCase() === 'yes' || String(v) === '1') ? true : (v != null ? false : null);
  }
  if (fulfillmentMapping.targetQty) {
    const v = parseFloat(row[fulfillmentMapping.targetQty]);
    result.targetQty = isNaN(v) ? null : v;
  }
  if (fulfillmentMapping.targetValue) {
    const v = parseFloat(row[fulfillmentMapping.targetValue]);
    result.targetValue = isNaN(v) ? null : v;
  }
  if (fulfillmentMapping.orderDate) {
    result.orderDate = row[fulfillmentMapping.orderDate] || null;
  }

  return result;
}

// ──────────────────────────────────────
// 🏗️ DATASET NORMALIZATION PIPELINE
// ──────────────────────────────────────
/**
 * Full normalization pipeline.
 * @param {Object[]} rawData - Array of raw rows
 * @param {Object} userOverrides - Optional manual mapping overrides
 * @returns {{ status: string, data?: Object[], mapping?: Object, missingFields?: string[], availableColumns?: string[], fulfillment?: Object }}
 */
export function normalizeDataset(rawData, userOverrides = {}) {
  if (!rawData || rawData.length === 0) {
    return { status: 'error', error: 'No data provided' };
  }

  // Get all column names from first row
  const columns = Object.keys(rawData[0]).filter(c => c && c.trim());

  if (columns.length === 0) {
    return { status: 'error', error: 'No columns detected in data' };
  }

  // Detect mapping
  const { mapping, missingFields, extraColumns, fulfillment } = detectMapping(columns, userOverrides);

  // If critical fields are missing, return needs_mapping
  if (missingFields.length > 0) {
    return {
      status: 'needs_mapping',
      missingFields,
      availableColumns: columns,
      detectedMapping: mapping,
      fulfillment
    };
  }

  // Normalize all rows
  const normalizedData = rawData
    .map(row => normalizeRow(row, mapping, fulfillment))
    .filter(row => {
      // Skip rows where product is unknown AND quantity is 0
      return row.product !== 'Unknown Product' || row.quantity > 0;
    });

  if (normalizedData.length === 0) {
    return { status: 'error', error: 'All rows were filtered out during normalization' };
  }

  return {
    status: 'ok',
    data: normalizedData,
    mapping,
    fulfillment,
    rowCount: normalizedData.length,
    columnsDetected: Object.keys(mapping).filter(k => mapping[k])
  };
}

// ──────────────────────────────────────
// 🤖 AI MAPPING SUGGESTION (COST-OPTIMAL)
// ──────────────────────────────────────
/**
 * Ask Cerebras AI to suggest column mappings.
 * Sends ONLY column headers — never raw data.
 * @param {string[]} columns - Raw column names
 * @param {string} apiKey - Cerebras API key
 * @returns {Object} Suggested mapping { "Raw Col": "standardField" }
 */
export async function suggestMappingWithAI(columns, apiKey) {
  const standardFields = Object.keys(STANDARD_SCHEMA);

  const prompt = `I have a CSV with these column headers:
${JSON.stringify(columns)}

Map each column to one of these standard fields: ${standardFields.join(', ')}

If a column doesn't match any standard field, skip it.
Return ONLY a JSON object like: {"Column Name": "standard_field"}`;

  try {
    const res = await fetch('/cerebras/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'llama3.1-8b',
        messages: [
          { role: 'system', content: 'You are a data mapping expert. Output ONLY valid JSON. No markdown.' },
          { role: 'user', content: prompt }
        ],
        stream: false,
        response_format: { type: 'json_object' }
      })
    });

    const data = await res.json();
    const parsed = JSON.parse(data.choices[0].message.content);

    // Validate: only keep mappings to valid standard fields
    const validated = {};
    for (const [col, field] of Object.entries(parsed)) {
      if (columns.includes(col) && standardFields.includes(field)) {
        validated[col] = field;
      }
    }
    return validated;
  } catch (err) {
    console.error('AI mapping suggestion failed:', err);
    return {};
  }
}
