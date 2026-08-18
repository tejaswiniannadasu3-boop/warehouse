// Packing & Quality Verification (QA Workbench) Component
import { store } from '../store.js';

export function renderPackingStation(container) {
  const state = store.getState();
  const packingOrders = state.orders.filter(o => o.status === 'Packing' || o.status === 'Quality Check');
  const currentOrder = packingOrders[0] || state.orders.find(o => o.status !== 'Dispatched') || state.orders[0];

  // Calculate total payload weight
  let totalWeight = 0;
  if (currentOrder) {
    currentOrder.items.forEach(i => {
      const p = state.products.find(prod => prod.sku === i.sku);
      totalWeight += (p ? p.weightKg : 1.0) * i.requiredQty;
    });
  }
  totalWeight = Math.round(totalWeight * 10) / 10;

  // Box recommendation
  let boxRec = 'Standard Heavy Duty B-2 (40x30x20cm)';
  if (totalWeight > 10) boxRec = 'Reinforced Bulk Pallet Box C-4 (70x70x100cm)';
  else if (totalWeight < 1.5) boxRec = 'Padded Mailer Bag M-1 (25x20cm)';

  container.innerHTML = `
    <div class="view-header">
      <div class="view-title-group">
        <h1>
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" fill="none" stroke-width="2">
            <polyline points="21 8 21 21 3 21 3 8"></polyline>
            <rect x="1" y="3" width="22" height="5"></rect>
            <line x1="10" y1="12" x2="14" y2="12"></line>
          </svg>
          Packing & Quality Verification (QA Station)
        </h1>
        <p class="view-subtitle">Barcode scan verification • Cartonizer recommendation • Seal & tamper check</p>
      </div>
      <div class="view-actions">
        <span class="badge badge-attention">Station: Pack-02 • Elena Rostova</span>
      </div>
    </div>

    <!-- Active Packing Stats -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-header">
          <span>Totes at Packing Station</span>
          <span class="badge badge-warning">Queue</span>
        </div>
        <div class="stat-value">${packingOrders.length} <span style="font-size: 1rem; color: var(--text-muted);">orders</span></div>
        <div class="stat-footer">
          <span>Active: #${currentOrder ? currentOrder.id : 'None'}</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <span>Verified Total Weight</span>
          <span class="badge badge-info">Scale</span>
        </div>
        <div class="stat-value">${totalWeight} <span style="font-size: 1rem; color: var(--text-muted);">kg</span></div>
        <div class="stat-footer">
          <span>Carton Tare: 0.35 kg included</span>
        </div>
      </div>

      <div class="stat-card success">
        <div class="stat-header">
          <span>Quality Accuracy Rate</span>
          <span class="badge badge-success">99.8%</span>
        </div>
        <div class="stat-value">0 <span style="font-size: 1rem; color: var(--text-muted);">mismatches</span></div>
        <div class="stat-footer">
          <span>Inspector David Chen (QA-1)</span>
        </div>
      </div>
    </div>

    <!-- Workbench Grid -->
    <div class="packing-workbench-grid">
      <!-- Left Column: Verification Workbench -->
      <div class="workbench-card">
        <div class="card-header">
          <div class="card-title">
            Order #${currentOrder?.id || 'ORD-104'} Verification Workbench
          </div>
          <span class="badge ${currentOrder?.customerTier === 'VIP' ? 'badge-critical' : 'badge-neutral'}">
            ${currentOrder?.customer || 'Client'} (${currentOrder?.shippingMethod || 'Courier'})
          </span>
        </div>

        <!-- Barcode Scanner Simulator -->
        <div class="scanner-sim-box" id="scanner-box">
          <div style="font-size: 0.82rem; font-weight: 700; color: var(--accent-cyan); text-transform: uppercase;">
            📷 Laser Barcode Scanner Simulator
          </div>
          <p style="font-size: 0.8rem; color: var(--text-muted); margin-top: 4px;">
            Scan product barcode to verify item against order manifest
          </p>
          <div class="scan-input-group">
            <input type="text" class="form-input" id="barcode-scan-input" placeholder="Scan or enter SKU (e.g. SKU-1005)...">
            <button class="btn btn-primary" id="btn-trigger-scan">Scan Item</button>
          </div>
        </div>

        <!-- Item Verification Checklist -->
        <div style="margin-top: 14px;">
          <h4 style="font-size: 0.88rem; color: var(--text-secondary); margin-bottom: 10px;">
            Manifest Item Verification:
          </h4>
          <div class="packing-item-list">
            ${currentOrder?.items.map(item => {
              const isPacked = (item.packedQty || 0) >= item.requiredQty;
              return `
                <div class="packing-item-card ${isPacked ? 'verified' : ''}">
                  <div class="packing-item-info">
                    <span class="packing-item-sku">${item.sku}</span>
                    <span class="packing-item-name">${item.name}</span>
                    <span style="font-size: 0.75rem; color: var(--text-muted);">Required: ${item.requiredQty} unit(s)</span>
                  </div>
                  <div style="display: flex; align-items: center; gap: 12px;">
                    <span class="packing-item-qty">Packed: ${item.packedQty || 0}/${item.requiredQty}</span>
                    <button class="btn btn-sm ${isPacked ? 'btn-success' : 'btn-primary'} btn-quick-pack-item" 
                      data-order-id="${currentOrder.id}" 
                      data-sku="${item.sku}"
                      ${isPacked ? 'disabled' : ''}>
                      ${isPacked ? '✓ Verified' : 'Verify & Pack'}
                    </button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>

      <!-- Right Column: QA Checklist, Box Selector & Complete Dispatch -->
      <div style="display: flex; flex-direction: column; gap: 20px;">
        <div class="workbench-card">
          <div class="card-header">
            <div class="card-title">
              <svg viewBox="0 0 24 24" width="18" height="18" stroke="var(--accent-cyan)" fill="none" stroke-width="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
              </svg>
              Quality Assurance Checklist
            </div>
          </div>

          <div class="qa-checklist-group">
            <label class="qa-check-item">
              <input type="checkbox" class="qa-check-checkbox" id="qa-check-sku" checked>
              <span>SKU barcodes match customer manifest 100%</span>
            </label>
            <label class="qa-check-item">
              <input type="checkbox" class="qa-check-checkbox" id="qa-check-damage" checked>
              <span>Physical inspection: No dents, tears, or broken seals</span>
            </label>
            <label class="qa-check-item">
              <input type="checkbox" class="qa-check-checkbox" id="qa-check-fragile" checked>
              <span>Fragile dunnage & anti-static padding applied</span>
            </label>
            <label class="qa-check-item">
              <input type="checkbox" class="qa-check-checkbox" id="qa-check-tamper" checked>
              <span>Security anti-tamper barcode tape sealed</span>
            </label>
          </div>

          <!-- AI Cartonizer Recommendation -->
          <div class="carton-rec-box" style="margin-top: 14px;">
            <div>
              <div style="font-size: 0.72rem; text-transform: uppercase; color: var(--accent-cyan); font-weight: 700;">
                🤖 AI Smart Carton Recommendation
              </div>
              <div style="font-size: 0.88rem; font-weight: 700; color: #ffffff;">
                ${boxRec}
              </div>
              <div style="font-size: 0.75rem; color: var(--text-muted);">
                Calculated for ${totalWeight} kg payload volume
              </div>
            </div>
            <span class="badge badge-success">Optimal Fit</span>
          </div>

          <div style="margin-top: 20px; display: flex; flex-direction: column; gap: 10px;">
            <button class="btn btn-success btn-lg" id="btn-complete-packing-qa" data-order-id="${currentOrder?.id || ''}">
              ✓ Sign-off QA & Stage for Dispatch
            </button>
            <button class="btn btn-outline" id="btn-report-pack-discrepancy" data-order-id="${currentOrder?.id || ''}">
              ⚠️ Report Packing Discrepancy Exception
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  attachPackingHandlers(container, currentOrder);
}

function attachPackingHandlers(container, currentOrder) {
  // Trigger scan button
  const scanBtn = container.querySelector('#btn-trigger-scan');
  const scanInput = container.querySelector('#barcode-scan-input');
  const scanBox = container.querySelector('#scanner-box');

  function doScan() {
    const val = (scanInput.value || '').trim();
    if (!val || !currentOrder) return;

    scanBox.classList.add('scanning');
    window.app.playSound('action');

    setTimeout(() => {
      scanBox.classList.remove('scanning');
      const item = currentOrder.items.find(i => i.sku.toLowerCase() === val.toLowerCase() || (i.barcode && i.barcode === val));
      if (item) {
        store.packItem(currentOrder.id, item.sku);
        window.app.showToast(`Item verified: ${item.name} (${item.sku})`, 'success');
        window.app.playSound('success');
        renderPackingStation(container);
      } else {
        window.app.showToast(`Barcode mismatch! ${val} not found in Order #${currentOrder.id}`, 'critical');
        window.app.playSound('alert');
      }
      scanInput.value = '';
    }, 400);
  }

  if (scanBtn) scanBtn.addEventListener('click', doScan);
  if (scanInput) {
    scanInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        doScan();
      }
    });
  }

  // Quick pack item button
  container.querySelectorAll('.btn-quick-pack-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const orderId = btn.getAttribute('data-order-id');
      const sku = btn.getAttribute('data-sku');
      store.packItem(orderId, sku);
      window.app.showToast(`Packed item: ${sku}`, 'success');
      window.app.playSound('success');
      renderPackingStation(container);
    });
  });

  // Complete Packing & QA
  const completeBtn = container.querySelector('#btn-complete-packing-qa');
  if (completeBtn) {
    completeBtn.addEventListener('click', () => {
      const orderId = completeBtn.getAttribute('data-order-id');
      if (!orderId) return;

      // Pack all items if not yet packed
      if (currentOrder) {
        currentOrder.items.forEach(i => {
          i.packedQty = i.requiredQty;
        });
      }

      store.completePackingAndQA(orderId);
      window.app.showToast(`Order #${orderId} cleared QA inspection! Staged at Dock 01.`, 'success');
      window.app.playSound('success');
      store.setView('orders');
    });
  }

  // Report discrepancy exception
  const discBtn = container.querySelector('#btn-report-pack-discrepancy');
  if (discBtn) {
    discBtn.addEventListener('click', () => {
      const orderId = discBtn.getAttribute('data-order-id');
      window.app.showToast(`Exception filed for Order #${orderId}. Routed to Exception Triage.`, 'warning');
      window.app.playSound('alert');
      store.setView('exceptions');
    });
  }
}
