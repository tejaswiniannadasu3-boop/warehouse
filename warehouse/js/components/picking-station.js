// Smart Picking Management & Interactive Picker Execution View
import { store } from '../store.js';
import { optimizePickingRoute } from '../intelligence/routing-engine.js';

export function renderPickingStation(container) {
  const state = store.getState();
  const pickingOrders = state.orders.filter(o => o.status === 'Picking' || o.status === 'Allocated');
  const activeOrder = pickingOrders[0] || state.orders[0];

  // Pick tasks items for the active order
  const activeItems = activeOrder ? activeOrder.items.map(i => {
    const prod = state.products.find(p => p.sku === i.sku);
    return {
      ...i,
      primaryBin: prod ? prod.primaryBin : 'A-01-01',
      secondaryBins: prod ? prod.secondaryBins : [],
      weightKg: prod ? prod.weightKg : 1.0,
      barcode: prod ? prod.barcode : '8901234567890'
    };
  }) : [];

  const route = optimizePickingRoute(activeItems);

  container.innerHTML = `
    <div class="view-header">
      <div class="view-title-group">
        <h1>
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" fill="none" stroke-width="2">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
          </svg>
          Smart Picking Management & Execution
        </h1>
        <p class="view-subtitle">Dynamic route sequencing • Barcode validation • Alternate location lookup</p>
      </div>
      <div class="view-actions">
        <span class="badge badge-info">Active Picker: Marcus Vance (Zone A)</span>
      </div>
    </div>

    <!-- Active Picking Stats -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-header">
          <span>Active Picking Orders</span>
          <span class="badge badge-info">In Flight</span>
        </div>
        <div class="stat-value">${pickingOrders.length}</div>
        <div class="stat-footer">
          <span>${activeOrder ? `Current: #${activeOrder.id}` : 'No active picks'}</span>
        </div>
      </div>

      <div class="stat-card success">
        <div class="stat-header">
          <span>Route Optimization Gain</span>
          <span class="badge badge-success">AI Saved</span>
        </div>
        <div class="stat-value">-${route.savedDistancePercent}% <span style="font-size: 1rem; color: var(--text-muted);">distance</span></div>
        <div class="stat-footer">
          <span>Walk time reduced to ${route.estimatedTimeMinutes} min</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <span>Picker Speed & Accuracy</span>
          <span class="badge badge-success">98.4%</span>
        </div>
        <div class="stat-value">42 <span style="font-size: 1rem; color: var(--text-muted);">picks/hr</span></div>
        <div class="stat-footer">
          <span>Marcus Vance • Zone A Leader</span>
        </div>
      </div>
    </div>

    <!-- Active Picking Terminal Grid -->
    <div style="display: grid; grid-template-columns: 1.2fr 1fr; gap: 24px;">
      <!-- Left Column: Interactive Pick Execution List -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">
            <svg viewBox="0 0 24 24" width="18" height="18" stroke="var(--accent-cyan)" fill="none" stroke-width="2">
              <path d="M9 11l3 3L22 4"></path>
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
            </svg>
            Active Pick List: Order #${activeOrder?.id || 'ORD-103'} (${activeOrder?.customer || 'Client'})
          </div>
          <span class="badge badge-warning">${activeOrder?.priorityTier || 'HIGH'} PRIORITY</span>
        </div>

        <div style="display: flex; flex-direction: column; gap: 14px;">
          ${route.orderedItems.map((item, idx) => {
            const isPicked = (item.pickedQty || 0) >= item.requiredQty;
            return `
              <div class="card" style="background: ${isPicked ? 'rgba(16, 185, 129, 0.08)' : 'var(--bg-tertiary)'}; border-color: ${isPicked ? 'var(--success-green)' : 'var(--border-subtle)'}; padding: 16px;">
                <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
                  <div style="display: flex; align-items: center; gap: 10px;">
                    <span class="priority-pill ${isPicked ? 'priority-low' : 'priority-high'}">Stop #${idx + 1}</span>
                    <strong style="color: var(--text-primary); font-size: 0.95rem;">${item.name}</strong>
                  </div>
                  <span style="font-family: var(--font-mono); font-weight: 700; color: ${isPicked ? 'var(--success-green)' : 'var(--accent-cyan)'}; font-size: 1rem;">
                    📍 Bin: ${item.coords?.label || item.primaryBin}
                  </span>
                </div>

                <div style="display: flex; align-items: center; justify-content: space-between; font-size: 0.82rem; color: var(--text-secondary); margin-bottom: 12px; flex-wrap: wrap; gap: 8px;">
                  <span>SKU: <strong style="color: var(--accent-cyan); font-family: var(--font-mono);">${item.sku}</strong></span>
                  <span>Qty to Pick: <strong style="color: #ffffff; font-family: var(--font-mono);">${item.requiredQty} units</strong></span>
                  <span>Weight: ${item.weightKg} kg</span>
                  <span>Barcode: <code style="color: var(--text-muted);">${item.barcode}</code></span>
                </div>

                <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;">
                  <div>
                    ${item.secondaryBins && item.secondaryBins.length > 0 ? `
                      <span style="font-size: 0.75rem; color: var(--text-muted);">
                        Alternate Bin: <strong>${item.secondaryBins.join(', ')}</strong>
                      </span>
                    ` : ''}
                  </div>
                  <div style="display: flex; gap: 8px;">
                    <button class="btn btn-sm btn-outline btn-report-pick-issue" 
                      data-order-id="${activeOrder.id}" 
                      data-sku="${item.sku}"
                      data-bin="${item.coords?.label || item.primaryBin}">
                      ⚠️ Report Empty/Damaged
                    </button>
                    <button class="btn btn-sm ${isPicked ? 'btn-success' : 'btn-primary'} btn-confirm-pick" 
                      data-order-id="${activeOrder.id}" 
                      data-sku="${item.sku}" 
                      data-qty="${item.requiredQty}"
                      ${isPicked ? 'disabled' : ''}>
                      ${isPicked ? '✓ Pick Complete' : 'Confirm Pick & Scan'}
                    </button>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div style="margin-top: 20px; display: flex; justify-content: flex-end;">
          <button class="btn btn-success btn-lg" id="btn-handover-packing" data-order-id="${activeOrder?.id || ''}">
            Transfer Picked Tote to Packing Station ➜
          </button>
        </div>
      </div>

      <!-- Right Column: Queue & Route Instructions -->
      <div style="display: flex; flex-direction: column; gap: 20px;">
        <div class="card">
          <div class="card-header">
            <div class="card-title">
              <svg viewBox="0 0 24 24" width="18" height="18" stroke="var(--accent-cyan)" fill="none" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 14 14"></polyline>
              </svg>
              Optimal Picking Sequence
            </div>
          </div>
          <div style="display: flex; flex-direction: column; gap: 10px; font-size: 0.85rem;">
            <div style="background: rgba(0,0,0,0.25); padding: 12px; border-radius: var(--radius-sm); color: var(--text-secondary);">
              <p>🤖 <strong>Intelligent Route Optimizer:</strong> Arranged in Serpentine S-Curve through Aisle A01 ➜ A02 to eliminate backtracking across bays.</p>
            </div>
            <div style="display: flex; flex-direction: column; gap: 8px;">
              <div style="display: flex; justify-content: space-between;">
                <span>Total Travel Distance:</span>
                <strong style="color: var(--accent-cyan); font-family: var(--font-mono);">${route.totalDistanceMeters} meters</strong>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span>Naive Sequential Distance:</span>
                <span style="color: var(--text-muted); text-decoration: line-through; font-family: var(--font-mono);">${route.naiveDistanceMeters} meters</span>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span>Est. Completion Time:</span>
                <strong style="color: var(--success-green); font-family: var(--font-mono);">${route.estimatedTimeMinutes} minutes</strong>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div class="card-title">Pending Orders in Pick Queue</div>
          </div>
          <div style="display: flex; flex-direction: column; gap: 8px;">
            ${pickingOrders.map(o => `
              <div style="background: var(--bg-tertiary); padding: 10px 12px; border-radius: var(--radius-sm); display: flex; align-items: center; justify-content: space-between;">
                <div>
                  <strong style="font-family: var(--font-mono); font-size: 0.85rem; color: var(--text-primary);">#${o.id}</strong>
                  <div style="font-size: 0.72rem; color: var(--text-muted);">${o.customer}</div>
                </div>
                <span class="badge ${o.priorityTier === 'CRITICAL' ? 'badge-critical' : 'badge-warning'}">${o.priorityScore} pts</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;

  attachPickingHandlers(container);
}

function attachPickingHandlers(container) {
  // Confirm single item pick
  container.querySelectorAll('.btn-confirm-pick').forEach(btn => {
    btn.addEventListener('click', () => {
      const orderId = btn.getAttribute('data-order-id');
      const sku = btn.getAttribute('data-sku');
      const qty = parseInt(btn.getAttribute('data-qty'), 10) || 1;

      store.pickItem(orderId, sku, qty);
      window.app.showToast(`Scanned & picked ${qty}x ${sku}!`, 'success');
      window.app.playSound('success');
      renderPickingStation(container);
    });
  });

  // Report pick issue
  container.querySelectorAll('.btn-report-pick-issue').forEach(btn => {
    btn.addEventListener('click', () => {
      const sku = btn.getAttribute('data-sku');
      const bin = btn.getAttribute('data-bin');
      store.adjustStock(sku, 0, 1, `Damaged/missing item in ${bin}`);
      window.app.showToast(`Issue reported for ${sku} in ${bin}. Alternate location lookup triggered!`, 'warning');
      window.app.playSound('action');
      store.setView('exceptions');
    });
  });

  // Handover to packing
  const handoverBtn = container.querySelector('#btn-handover-packing');
  if (handoverBtn) {
    handoverBtn.addEventListener('click', () => {
      const orderId = handoverBtn.getAttribute('data-order-id');
      window.app.showToast(`Tote for Order #${orderId} delivered to Packing Station 2!`, 'success');
      window.app.playSound('success');
      store.setView('packing');
    });
  }
}
