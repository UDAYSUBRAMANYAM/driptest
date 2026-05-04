// ===== DRIPLYTICS MANUAL MAPPING UI =====
// Fallback UI shown when auto-detection can't find critical fields (product, quantity).
// Renders dropdown selectors so user can manually map columns.

import { suggestMappingWithAI, STANDARD_SCHEMA } from './normalizer.js';

/**
 * Render the mapping UI HTML.
 * @param {string[]} missingFields - Standard fields that need manual mapping
 * @param {string[]} availableColumns - All raw column names from the dataset
 * @param {Object} detectedMapping - Already auto-detected mappings
 * @returns {string} HTML string
 */
export function renderMappingUI(missingFields, availableColumns, detectedMapping = {}) {
  const fieldLabels = {
    date: 'Date',
    product: 'Product / Item Name',
    quantity: 'Quantity / Units',
    price: 'Price / Rate',
    total: 'Total / Revenue',
    customer: 'Customer / Client'
  };

  // Show all standard fields, pre-select detected ones, highlight missing
  const allFields = Object.keys(STANDARD_SCHEMA);

  const rows = allFields.map(field => {
    const isMissing = missingFields.includes(field);
    const detected = detectedMapping[field] || '';
    const isRequired = ['product', 'quantity'].includes(field);

    return `
      <div class="mapping-row ${isMissing ? 'mapping-missing' : 'mapping-detected'}">
        <div class="mapping-label">
          <span class="mapping-field-name">${fieldLabels[field] || field}</span>
          ${isRequired ? '<span class="mapping-required">Required</span>' : '<span class="mapping-optional">Optional</span>'}
        </div>
        <select class="mapping-select" id="map-${field}" data-field="${field}">
          <option value="">— Select Column —</option>
          ${availableColumns.map(col => `
            <option value="${col}" ${col === detected ? 'selected' : ''}>${col}</option>
          `).join('')}
        </select>
        ${detected ? '<span class="mapping-auto-badge">Auto-detected</span>' : ''}
      </div>
    `;
  }).join('');

  return `
    <div class="mapping-container">
      <div class="mapping-header">
        <div class="mapping-icon">🔗</div>
        <div>
          <h3 class="mapping-title">Column Mapping Required</h3>
          <p class="mapping-subtitle">We couldn't auto-detect some columns. Please map them manually or let AI help.</p>
        </div>
      </div>

      <div class="mapping-fields">
        ${rows}
      </div>

      <div class="mapping-actions">
        <button class="mapping-btn mapping-btn-ai" id="btn-ai-suggest">
          <span>✨</span> Ask AI to Map
        </button>
        <button class="mapping-btn mapping-btn-apply" id="btn-apply-mapping">
          Apply & Continue →
        </button>
      </div>

      <div class="mapping-ai-status" id="mapping-ai-status" style="display:none;">
        <div class="mapping-spinner"></div>
        <span>AI is analyzing your columns...</span>
      </div>
    </div>

    <style>
      .mapping-container {
        background: white;
        border-radius: 20px;
        padding: 32px;
        border: 1px solid #e2e8f0;
        box-shadow: 0 4px 24px rgba(0,0,0,0.06);
        max-width: 560px;
        margin: 0 auto;
      }
      .mapping-header {
        display: flex;
        align-items: flex-start;
        gap: 16px;
        margin-bottom: 28px;
      }
      .mapping-icon {
        width: 48px; height: 48px;
        background: #f5f0ff;
        border-radius: 14px;
        display: flex; align-items: center; justify-content: center;
        font-size: 22px;
        flex-shrink: 0;
      }
      .mapping-title {
        font-size: 18px;
        font-weight: 800;
        color: #0f172a;
        margin: 0 0 4px;
        letter-spacing: -0.3px;
      }
      .mapping-subtitle {
        font-size: 13px;
        color: #64748b;
        margin: 0;
        line-height: 1.5;
      }
      .mapping-fields {
        display: flex;
        flex-direction: column;
        gap: 12px;
        margin-bottom: 24px;
      }
      .mapping-row {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px 16px;
        border-radius: 12px;
        border: 1.5px solid #e2e8f0;
        background: #f8fafc;
        transition: all 0.2s;
      }
      .mapping-row.mapping-missing {
        border-color: #fecaca;
        background: #fef2f2;
      }
      .mapping-row.mapping-detected {
        border-color: #bbf7d0;
        background: #f0fdf4;
      }
      .mapping-label {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .mapping-field-name {
        font-size: 13px;
        font-weight: 700;
        color: #0f172a;
      }
      .mapping-required {
        font-size: 10px;
        font-weight: 700;
        color: #dc2626;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }
      .mapping-optional {
        font-size: 10px;
        font-weight: 600;
        color: #94a3b8;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }
      .mapping-select {
        width: 200px;
        padding: 8px 12px;
        border: 1.5px solid #e2e8f0;
        border-radius: 8px;
        font-size: 13px;
        font-family: inherit;
        color: #0f172a;
        background: white;
        cursor: pointer;
        outline: none;
        transition: all 0.2s;
      }
      .mapping-select:focus {
        border-color: #7c3aed;
        box-shadow: 0 0 0 3px rgba(124,58,237,0.08);
      }
      .mapping-auto-badge {
        font-size: 10px;
        font-weight: 700;
        color: #10b981;
        background: #ecfdf5;
        padding: 3px 8px;
        border-radius: 6px;
        white-space: nowrap;
      }
      .mapping-actions {
        display: flex;
        gap: 12px;
      }
      .mapping-btn {
        flex: 1;
        padding: 12px 20px;
        border: none;
        border-radius: 12px;
        font-size: 14px;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.2s;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
      }
      .mapping-btn-ai {
        background: #f5f0ff;
        color: #7c3aed;
        border: 1.5px solid #e8dff5;
      }
      .mapping-btn-ai:hover {
        background: #ede9fe;
        border-color: #7c3aed;
      }
      .mapping-btn-apply {
        background: #0f172a;
        color: #fff;
      }
      .mapping-btn-apply:hover {
        background: #1e293b;
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(15,23,42,0.2);
      }
      .mapping-ai-status {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-top: 16px;
        padding: 12px 16px;
        background: #f5f0ff;
        border-radius: 10px;
        font-size: 13px;
        color: #7c3aed;
        font-weight: 600;
      }
      .mapping-spinner {
        width: 16px; height: 16px;
        border: 2px solid #e8dff5;
        border-top-color: #7c3aed;
        border-radius: 50%;
        animation: mappingSpin 0.7s linear infinite;
      }
      @keyframes mappingSpin { to { transform: rotate(360deg); } }
    </style>
  `;
}

/**
 * Gather user selections from the mapping UI.
 * @returns {Object} User overrides { "RawColumn": "standardField" }
 */
export function getMappingSelections() {
  const overrides = {};
  const allFields = Object.keys(STANDARD_SCHEMA);

  for (const field of allFields) {
    const select = document.getElementById(`map-${field}`);
    if (select && select.value) {
      overrides[select.value] = field;
    }
  }

  return overrides;
}

/**
 * Wire up event handlers for the mapping UI.
 * @param {string[]} columns - Available column names
 * @param {Function} onApply - Callback with user overrides
 */
export function attachMappingListeners(columns, onApply) {
  const btnAI = document.getElementById('btn-ai-suggest');
  const btnApply = document.getElementById('btn-apply-mapping');
  const aiStatus = document.getElementById('mapping-ai-status');

  if (btnAI) {
    btnAI.addEventListener('click', async () => {
      aiStatus.style.display = 'flex';
      btnAI.disabled = true;

      try {
        const apiKey = import.meta.env.VITE_CEREBRAS_API_KEY;
        const suggestions = await suggestMappingWithAI(columns, apiKey);

        // Auto-fill dropdowns with AI suggestions
        for (const [col, field] of Object.entries(suggestions)) {
          const select = document.getElementById(`map-${field}`);
          if (select) {
            select.value = col;
            // Highlight the row
            const row = select.closest('.mapping-row');
            if (row) {
              row.classList.remove('mapping-missing');
              row.classList.add('mapping-detected');
            }
          }
        }
      } catch (err) {
        console.error('AI suggestion error:', err);
      }

      aiStatus.style.display = 'none';
      btnAI.disabled = false;
    });
  }

  if (btnApply) {
    btnApply.addEventListener('click', () => {
      const overrides = getMappingSelections();
      if (onApply) onApply(overrides);
    });
  }
}
