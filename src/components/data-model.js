// ===== DRIPLYTICS MULTI-TABLE DATA MODEL =====
import { normalizeColumnName, normalizeDataset } from './normalizer.js';

// ── EXTENDED FIELD MAP ──
export const EXTENDED_FIELD_MAP = {
  orderId:      ['orderid','ordernumber','order_id','order_no','salesorderid','so_number'],
  productId:    ['productid','skuid','itemid','product_id','sku_id','item_id','materialid'],
  customerId:   ['customerid','clientid','customer_id','client_id','partyid','buyerid'],
  orderQty:     ['orderqty','orderedqty','qtyordered','order_qty','ordered_qty','qty_ordered'],
  deliveredQty: ['deliveredqty','qtydelivered','delivered_qty','qty_delivered','shippedqty'],
  onTime:       ['ontime','isontime','on_time','is_on_time','timelydelivery'],
  inFull:       ['infull','isinfull','in_full','is_in_full'],
  otif:         ['otif','ontimeinfull','on_time_in_full'],
  targetQty:    ['targetqty','target_qty','salesTarget','plannedqty','forecastqty'],
  targetValue:  ['targetvalue','target_value','targetrevenue','budgetrevenue'],
  orderDate:    ['orderdate','order_date','sodate','ordercreateddate'],
  shipDate:     ['shipdate','ship_date','dispatchdate','shippeddate'],
  deliveryDate: ['deliverydate','delivery_date','actualdeliverydate','receiveddate'],
  expectedDate: ['expecteddate','expected_date','promiseddate','duedate']
};

// ── BUILD DATA MODEL ──
export function buildDataModel(tables) {
  if (!tables || tables.length === 0) return { joins: {}, tableRoles: {}, primaryTable: null };

  const JOIN_SYNONYMS = {
    order_id:    ['orderid','order_id','ordernumber','salesorderid'],
    product_id:  ['productid','product_id','skuid','sku_id','itemid','item_id'],
    customer_id: ['customerid','customer_id','clientid','client_id','partyid'],
    date:        ['date','orderdate','order_date','salesdate','txndate']
  };

  const ROLE_PATTERNS = {
    fact_orders: ['order','aggregate','fact','sales','transaction'],
    fact_lines:  ['line','detail','lineitem'],
    dim_products:['product','sku','material','article'],
    dim_customers:['customer','client','party','buyer'],
    dim_date:    ['date','calendar','time','period'],
    dim_targets: ['target','budget','plan','forecast']
  };

  const tableRoles = {};
  const tableColumns = {};

  tables.forEach(t => {
    const nameLower = (t.name || '').toLowerCase().replace(/[_\-\.]/g, '');
    const cols = t.data.length > 0 ? Object.keys(t.data[0]).map(c => normalizeColumnName(c)) : [];
    tableColumns[t.name] = cols;
    let role = 'unknown';
    for (const [r, patterns] of Object.entries(ROLE_PATTERNS)) {
      if (patterns.some(p => nameLower.includes(p))) { role = r; break; }
    }
    if (role === 'unknown') role = cols.length > 8 ? 'fact_orders' : 'dimension';
    tableRoles[t.name] = role;
  });

  const joins = {};
  for (let i = 0; i < tables.length; i++) {
    for (let j = i + 1; j < tables.length; j++) {
      const tA = tables[i], tB = tables[j];
      const colsA = tableColumns[tA.name], colsB = tableColumns[tB.name];
      for (const [keyName, synonyms] of Object.entries(JOIN_SYNONYMS)) {
        const matchA = colsA.find(c => synonyms.includes(c));
        const matchB = colsB.find(c => synonyms.includes(c));
        if (matchA && matchB) {
          joins[`${tA.name}__to__${tB.name}`] = { key: keyName, colA: matchA, colB: matchB };
        }
      }
    }
  }

  const primaryTable = tables.find(t =>
    ['fact_orders','fact_lines'].includes(tableRoles[t.name])
  )?.name || tables[0]?.name;

  return { joins, tableRoles, primaryTable };
}

// ── JOIN ENGINE ──
export function joinTables(tables, dataModel) {
  const { joins, primaryTable } = dataModel;
  const tableMap = Object.fromEntries(tables.map(t => [t.name, t.data]));
  let result = tableMap[primaryTable] ? [...tableMap[primaryTable]] : [...tables[0].data];

  for (const [joinKey, info] of Object.entries(joins)) {
    const [tableAName, tableBName] = joinKey.split('__to__');
    const isAPrimary = tableAName === primaryTable;
    const dimName = isAPrimary ? tableBName : tableAName;
    const dimCol = isAPrimary ? info.colB : info.colA;
    const factCol = isAPrimary ? info.colA : info.colB;
    const dimData = tableMap[dimName];
    if (!dimData) continue;

    const lookup = {};
    dimData.forEach(row => {
      const rawKey = Object.keys(row).find(k => normalizeColumnName(k) === dimCol);
      if (rawKey) lookup[String(row[rawKey]).trim().toLowerCase()] = row;
    });

    result = result.map(factRow => {
      const rawFactCol = Object.keys(factRow).find(k => normalizeColumnName(k) === factCol);
      if (!rawFactCol) return factRow;
      const dimRow = lookup[String(factRow[rawFactCol]).trim().toLowerCase()];
      return dimRow ? { ...dimRow, ...factRow } : factRow;
    });
  }
  return result;
}

// ── FULL MULTI-TABLE PIPELINE ──
export function processMultiTable(tables, userOverrides = {}) {
  if (!tables || tables.length === 0) return { status: 'error', error: 'No tables provided' };
  if (tables.length === 1) return normalizeDataset(tables[0].data, userOverrides);

  const dataModel = buildDataModel(tables);
  const mergedData = joinTables(tables, dataModel);
  const normResult = normalizeDataset(mergedData, userOverrides);
  return { ...normResult, dataModel };
}

// ── MAPPING CONFIDENCE ──
export function scoreMappingConfidence(mapping, required = ['product', 'quantity', 'total']) {
  const detected = required.filter(f => mapping[f]);
  return Math.round((detected.length / required.length) * 100);
}

// ── AI MULTI-TABLE MAPPING ──
export async function suggestMultiTableMappingWithAI(tableHeaders, apiKey) {
  const allFields = ['date','product','quantity','price','total','customer',
    'orderId','productId','customerId','orderQty','deliveredQty','onTime','inFull','otif'];
  const headerSummary = tableHeaders.map(t => `"${t.name}": [${t.headers.join(', ')}]`).join('\n');
  const prompt = `Tables:\n${headerSummary}\nMap each column to one of: ${allFields.join(', ')}\nReturn JSON: { "TableName": { "Col": "field" } }`;

  try {
    const res = await fetch('/cerebras/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: 'llama3.1-8b',
        messages: [
          { role: 'system', content: 'Data mapping expert. Output ONLY valid JSON.' },
          { role: 'user', content: prompt }
        ],
        stream: false, response_format: { type: 'json_object' }
      })
    });
    const data = await res.json();
    return JSON.parse(data.choices[0].message.content);
  } catch (err) {
    console.error('AI multi-table mapping failed:', err);
    return {};
  }
}
