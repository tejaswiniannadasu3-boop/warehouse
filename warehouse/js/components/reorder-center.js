// Smart Reorder & Predictive Replenishment Component
import { store } from '../store.js';
import { analyzeInventoryReorderNeeds } from '../intelligence/forecast-engine.js';

export function renderReorderCenter(container) {
  const state = store.getState();
  const reorderAnalysis = analyzeInventoryReorderNeeds(state.products, state.orders);
  const purchaseOrders = state.purchaseOrders || [];

  container.innerHTML = `
    <div class="view-header">
      <div class="view-title-group">
        <h1>
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" fill="none" stroke-width="2">
            <circle cx="12" cy="12" r="10"></circle>
            <polyline points="12 6 12 12 14 14"></polyline>
          </svg>
          Smart Reorder & Predictive Replenishment
        </h1>
        <p class="view-subtitle">ROP = (Daily Demand × Lead Time) + Safety Stock • Stockout countdown • 1-Click PO issuance</p>
      </div>
      <div class="view-actions">
        <button class="btn btn-primary" id="btn-reorder-all-critical">
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" fill="none" stroke-width="2">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
          Issue All Critical Replenishment POs
        </button>
      </div>
    </div>

    <!-- Reorder Stats Grid -->
    <div class="stats-grid">
      <div class="stat-card ${reorderAnalysis.criticalCount > 0 ? 'critical' : ''}">
        <div class="stat-header">
          <span>Critical Stockout Risk SKUs</span>
          <span class="badge ${reorderAnalysis.criticalCount > 0 ? 'badge-critical' : 'badge-success'}">Urgent</span>
        </div>
        <div class="stat-value">${reorderAnalysis.criticalCount}</div>
        <div class="stat-footer">
          <span>Stockout predicted within 24-48 hours</span>
        </div>
      </div>

      <div class="stat-card warning">
        <div class="stat-header">
          <span>Approaching Safety Level</span>
          <span class="badge badge-warning">Watchlist</span>
        </div>
        <div class="stat-value">${reorderAnalysis.totalAtRiskCount}</div>
        <div class="stat-footer">
          <span>Lead time buffer recommended</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <span>Active Purchase Orders</span>
          <span class="badge badge-info">In-Transit</span>
        </div>
        <div class="stat-value">${purchaseOrders.length}</div>
        <div class="stat-footer">
          <span>${purchaseOrders.reduce((sum, po) => sum + po.quantity, 0)} units expected</span>
        </div>
      </div>
    </div>

    <!-- Predictive Reorder Recommendations Table -->
    <div style="margin-bottom: 30px;">
      <h3 style="font-size: 1.1rem; color: var(--text-primary); margin-bottom: 14px; display: flex; align-items: center; gap: 8px;">
        <svg viewBox="0 0 24 24" width="18" height="18" stroke="var(--accent-cyan)" fill="none" stroke-width="2">
          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path>
        </svg>
        Predictive Restock Recommendations (${reorderAnalysis.recommendations.length})
      </h3>

      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>SKU & Product Name</th>
              <th>Current Stock</th>
              <th>Safety Level</th>
              <th>Pending Demand</th>
              <th>Lead Time</th>
              <th>Time to Stockout</th>
              <th>Suggested Order Qty</th>
              <th>Est. PO Cost</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${reorderAnalysis.recommendations.map(rec => `
              <tr>
                <td>
                  <div style="font-weight: 700; color: var(--text-primary);">${rec.productName}</div>
                  <div style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--accent-cyan);">${rec.sku} • ${rec.vendor}</div>
                </td>
                <td>
                  <span style="font-family: var(--font-mono); font-weight: 700; color: ${rec.currentStock <= rec.safetyStock ? 'var(--critical-red)' : 'var(--text-primary)'}; font-size: 1rem;">
                    ${rec.currentStock} units
                  </span>
                </td>
                <td style="font-family: var(--font-mono);">${rec.safetyStock}</td>
                <td style="font-family: var(--font-mono); font-weight: 600; color: var(--warning-orange);">${rec.pendingDemand}</td>
                <td style="font-family: var(--font-mono);">${rec.leadTimeDays} days</td>
                <td>
                  <span class="badge ${rec.hoursUntilStockout <= 24 ? 'badge-critical' : 'badge-warning'}">
                    ⏱️ ${rec.hoursUntilStockout} hrs
                  </span>
                </td>
                <td>
                  <strong style="color: #ffffff; font-family: var(--font-mono); font-size: 0.95rem;">
                    +${rec.suggestedOrderQty} units
                  </strong>
                </td>
                <td style="font-family: var(--font-mono); font-weight: 600; color: var(--text-secondary);">
                  $${rec.estimatedCost.toLocaleString()}
                </td>
                <td>
                  <button class="btn btn-sm btn-primary btn-issue-po"
                    data-sku="${rec.sku}"
                    data-qty="${rec.suggestedOrderQty}"
                    data-vendor="${rec.vendor}"
                    data-cost="${rec.estimatedCost}">
                    Issue PO
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <!-- Active Purchase Orders Log -->
    <div>
      <h3 style="font-size: 1rem; color: var(--text-secondary); margin-bottom: 12px;">
        Issued Purchase Orders & Inbound Pipeline (${purchaseOrders.length})
      </h3>
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>PO Number</th>
              <th>SKU & Product</th>
              <th>Quantity</th>
              <th>Supplier</th>
              <th>Total Cost</th>
              <th>Inbound ETA</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${purchaseOrders.length === 0 ? `
              <tr>
                <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 24px;">
                  No active purchase orders currently open.
                </td>
              </tr>
            ` : purchaseOrders.map(po => `
              <tr>
                <td style="font-family: var(--font-mono); font-weight: 700; color: var(--accent-cyan);">${po.id}</td>
                <td>
                  <strong>${po.productName}</strong>
                  <div style="font-family: var(--font-mono); font-size: 0.72rem; color: var(--text-muted);">${po.sku}</div>
                </td>
                <td style="font-family: var(--font-mono); font-weight: 700; color: #ffffff;">${po.quantity} units</td>
                <td>${po.vendor}</td>
                <td style="font-family: var(--font-mono);">$${po.estimatedCost.toLocaleString()}</td>
                <td style="font-family: var(--font-mono);">${po.etaDays} days</td>
                <td><span class="badge badge-warning">${po.status}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  attachReorderHandlers(container, reorderAnalysis);
}

function attachReorderHandlers(container, reorderAnalysis) {
  container.querySelectorAll('.btn-issue-po').forEach(btn => {
    btn.addEventListener('click', () => {
      const sku = btn.getAttribute('data-sku');
      const qty = parseInt(btn.getAttribute('data-qty'), 10) || 20;
      const vendor = btn.getAttribute('data-vendor');
      const cost = parseFloat(btn.getAttribute('data-cost')) || 5000;

      store.createPurchaseOrder(sku, qty, vendor, cost);
      window.app.showToast(`Purchase Order issued for ${qty}x ${sku} to ${vendor}!`, 'success');
      window.app.playSound('success');
      renderReorderCenter(container);
    });
  });

  const reorderAllBtn = container.querySelector('#btn-reorder-all-critical');
  if (reorderAllBtn) {
    reorderAllBtn.addEventListener('click', () => {
      reorderAnalysis.recommendations.filter(r => r.urgency === 'Critical').forEach(rec => {
        store.createPurchaseOrder(rec.sku, rec.suggestedOrderQty, rec.vendor, rec.estimatedCost);
      });
      window.app.showToast('All critical replenishment orders issued to suppliers!', 'success');
      window.app.playSound('success');
      renderReorderCenter(container);
    });
  }
}
