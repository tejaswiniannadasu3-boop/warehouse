// Real-time Inventory & Stock Monitoring Component
import { store } from '../store.js';

export function renderInventoryViewer(container) {
  const state = store.getState();
  const products = state.products;

  const totalAvailable = products.reduce((acc, p) => acc + p.availableStock, 0);
  const totalReserved = products.reduce((acc, p) => acc + p.reservedStock, 0);
  const totalDamaged = products.reduce((acc, p) => acc + p.damagedStock, 0);
  const totalInTransit = products.reduce((acc, p) => acc + p.inTransitStock, 0);

  container.innerHTML = `
    <div class="view-header">
      <div class="view-title-group">
        <h1>
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" fill="none" stroke-width="2">
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
            <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
            <line x1="12" y1="22.08" x2="12" y2="12"></line>
          </svg>
          Inventory & Real-Time Stock Monitoring
        </h1>
        <p class="view-subtitle">Live SKU levels across Zones A–F • Safety thresholds • Damage tracking</p>
      </div>
      <div class="view-actions">
        <button class="btn btn-secondary" id="btn-open-stock-adjust">
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" fill="none" stroke-width="2">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
          </svg>
          Adjust Stock / Report Damage
        </button>
        <button class="btn btn-primary" id="btn-nav-reorder">
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" fill="none" stroke-width="2">
            <circle cx="12" cy="12" r="10"></circle>
            <polyline points="12 6 12 12 14 14"></polyline>
          </svg>
          View Predictive Reorders
        </button>
      </div>
    </div>

    <!-- Inventory Overview Stats -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-header">
          <span>Available Saleable Stock</span>
          <span class="badge badge-success">Ready</span>
        </div>
        <div class="stat-value">${totalAvailable} <span style="font-size: 1rem; color: var(--text-muted);">units</span></div>
        <div class="stat-footer">
          <span>Across ${products.length} catalog SKUs</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <span>Allocated & Reserved</span>
          <span class="badge badge-info">Picking</span>
        </div>
        <div class="stat-value">${totalReserved} <span style="font-size: 1rem; color: var(--text-muted);">units</span></div>
        <div class="stat-footer">
          <span>Locked for active customer orders</span>
        </div>
      </div>

      <div class="stat-card ${totalDamaged > 0 ? 'critical' : ''}">
        <div class="stat-header">
          <span>Damaged / Quarantined</span>
          <span class="badge ${totalDamaged > 0 ? 'badge-critical' : 'badge-neutral'}">Quality</span>
        </div>
        <div class="stat-value">${totalDamaged} <span style="font-size: 1rem; color: var(--text-muted);">units</span></div>
        <div class="stat-footer">
          <span>Isolated in safety bins</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <span>Incoming In-Transit</span>
          <span class="badge badge-warning">PO Active</span>
        </div>
        <div class="stat-value">${totalInTransit} <span style="font-size: 1rem; color: var(--text-muted);">units</span></div>
        <div class="stat-footer">
          <span>Expected within 2-4 days</span>
        </div>
      </div>
    </div>

    <!-- Filter Bar -->
    <div class="filter-bar">
      <div class="search-box">
        <svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <input type="text" class="form-input" id="inventory-search-input" placeholder="Search SKU, Product Name, Category, Bin...">
      </div>
      <div style="display: flex; gap: 8px; flex-wrap: wrap;">
        <button class="btn btn-sm btn-outline inv-filter-btn active" data-filter="ALL">All Items (${products.length})</button>
        <button class="btn btn-sm btn-outline inv-filter-btn" data-filter="LOW">Low Stock</button>
        <button class="btn btn-sm btn-outline inv-filter-btn" data-filter="DAMAGED">Damaged Units</button>
        <button class="btn btn-sm btn-outline inv-filter-btn" data-filter="ELECTRONICS">Electronics</button>
        <button class="btn btn-sm btn-outline inv-filter-btn" data-filter="PERIPHERALS">Peripherals</button>
      </div>
    </div>

    <!-- Inventory Table -->
    <div class="table-container">
      <table class="data-table" id="inventory-table">
        <thead>
          <tr>
            <th>SKU & Product</th>
            <th>Primary Location</th>
            <th>Available Stock</th>
            <th>Reserved</th>
            <th>Damaged</th>
            <th>Safety Threshold</th>
            <th>Stock Health Status</th>
            <th>Daily Demand</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${products.map(p => {
            const isLow = p.availableStock <= p.minSafetyStock;
            const isCritical = p.availableStock === 0 || p.availableStock <= 4;
            const statusLabel = isCritical ? 'Critical Shortage' : isLow ? 'Low Stock Warning' : 'Healthy Level';
            const statusBadge = isCritical ? 'badge-critical' : isLow ? 'badge-warning' : 'badge-success';

            return `
              <tr class="inventory-row" 
                data-category="${p.category.toUpperCase()}" 
                data-is-low="${isLow}" 
                data-has-damaged="${p.damagedStock > 0}"
              >
                <td>
                  <div style="display: flex; flex-direction: column;">
                    <strong style="color: var(--text-primary); font-size: 0.9rem;">${p.name}</strong>
                    <div style="display: flex; gap: 8px; align-items: center; margin-top: 2px;">
                      <span style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--accent-cyan);">${p.sku}</span>
                      <span class="badge badge-neutral">${p.category}</span>
                      <span style="font-size: 0.72rem; color: var(--text-muted);">$${p.unitCost} / unit</span>
                    </div>
                  </div>
                </td>
                <td>
                  <div style="font-family: var(--font-mono); font-weight: 700; color: #a5b4fc;">
                    📍 ${p.primaryBin}
                  </div>
                  ${p.secondaryBins.length > 0 ? `
                    <div style="font-size: 0.72rem; color: var(--text-muted);">
                      Alt: ${p.secondaryBins.join(', ')}
                    </div>
                  ` : ''}
                </td>
                <td>
                  <span style="font-family: var(--font-mono); font-size: 1.1rem; font-weight: 700; color: ${isCritical ? 'var(--critical-red)' : isLow ? 'var(--warning-orange)' : 'var(--text-primary)'};">
                    ${p.availableStock}
                  </span>
                  <div class="progress-bar-container" style="width: 70px; height: 4px; margin-top: 4px;">
                    <div class="progress-bar-fill ${isCritical ? 'critical' : isLow ? 'warning' : 'success'}" 
                      style="width: ${Math.min(100, Math.round((p.availableStock / (p.maxCapacity || 50)) * 100))}%;"></div>
                  </div>
                </td>
                <td style="font-family: var(--font-mono); font-weight: 600;">${p.reservedStock}</td>
                <td>
                  <span style="font-family: var(--font-mono); font-weight: 700; color: ${p.damagedStock > 0 ? 'var(--critical-red)' : 'var(--text-muted)'};">
                    ${p.damagedStock > 0 ? `⚠️ ${p.damagedStock}` : '0'}
                  </span>
                </td>
                <td>
                  <div style="font-family: var(--font-mono); font-size: 0.82rem;">Min: ${p.minSafetyStock}</div>
                  <div style="font-size: 0.72rem; color: var(--text-muted);">Max: ${p.maxCapacity}</div>
                </td>
                <td>
                  <span class="badge ${statusBadge}">${statusLabel}</span>
                </td>
                <td>
                  <div style="font-family: var(--font-mono); font-size: 0.82rem;">${p.dailyDemand} / day</div>
                  <div style="font-size: 0.72rem; color: var(--text-muted);">Lead: ${p.leadTimeDays}d</div>
                </td>
                <td>
                  <button class="btn btn-sm btn-outline btn-locate-bin" data-bin="${p.primaryBin}">
                    Map View
                  </button>
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>

    <!-- Stock Adjust Modal -->
    <div class="modal-overlay" id="stock-adjust-modal">
      <div class="modal-content">
        <div class="modal-header">
          <h3 style="font-size: 1.1rem; color: var(--text-primary);">Manual Stock Adjustment & Damage Reporting</h3>
          <button class="btn-icon" id="btn-close-adjust-modal">✕</button>
        </div>
        <div class="modal-body">
          <form id="stock-adjust-form">
            <div class="form-group">
              <label class="form-label">Select SKU</label>
              <select class="form-select" id="adjust-sku-select">
                ${products.map(p => `
                  <option value="${p.sku}">
                    ${p.sku} - ${p.name} (Available: ${p.availableStock}, Damaged: ${p.damagedStock})
                  </option>
                `).join('')}
              </select>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
              <div class="form-group">
                <label class="form-label">Available Stock Adjustment (+/-)</label>
                <input type="number" class="form-input" id="adjust-available-delta" value="0">
                <span style="font-size: 0.72rem; color: var(--text-muted);">e.g. +5 for replenishment or -2 for physical loss</span>
              </div>

              <div class="form-group">
                <label class="form-label">Report Newly Damaged Units</label>
                <input type="number" class="form-input" id="adjust-damaged-delta" value="0" min="0">
                <span style="font-size: 0.72rem; color: var(--text-muted);">Triggers automated quarantine & decision card</span>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Reason / Audit Log Note</label>
              <input type="text" class="form-input" id="adjust-reason" placeholder="e.g. Broken packaging discovered in Bin A-01-02">
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" id="btn-cancel-adjust">Cancel</button>
          <button class="btn btn-primary" id="btn-submit-adjust">Update Inventory</button>
        </div>
      </div>
    </div>
  `;

  attachInventoryHandlers(container);
}

function attachInventoryHandlers(container) {
  // Search
  const searchInput = container.querySelector('#inventory-search-input');
  const rows = container.querySelectorAll('.inventory-row');

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase();
      rows.forEach(row => {
        const text = row.innerText.toLowerCase();
        row.style.display = text.includes(q) ? '' : 'none';
      });
    });
  }

  // Filter Buttons
  const filterBtns = container.querySelectorAll('.inv-filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.getAttribute('data-filter');

      rows.forEach(row => {
        if (filter === 'ALL') {
          row.style.display = '';
        } else if (filter === 'LOW') {
          row.style.display = row.getAttribute('data-is-low') === 'true' ? '' : 'none';
        } else if (filter === 'DAMAGED') {
          row.style.display = row.getAttribute('data-has-damaged') === 'true' ? '' : 'none';
        } else {
          row.style.display = row.getAttribute('data-category').includes(filter) ? '' : 'none';
        }
      });
    });
  });

  // Modal
  const modal = container.querySelector('#stock-adjust-modal');
  const openBtn = container.querySelector('#btn-open-stock-adjust');
  const closeBtn = container.querySelector('#btn-close-adjust-modal');
  const cancelBtn = container.querySelector('#btn-cancel-adjust');

  if (openBtn) openBtn.addEventListener('click', () => modal.classList.add('active'));
  if (closeBtn) closeBtn.addEventListener('click', () => modal.classList.remove('active'));
  if (cancelBtn) cancelBtn.addEventListener('click', () => modal.classList.remove('active'));

  // Submit stock adjust
  const submitBtn = container.querySelector('#btn-submit-adjust');
  if (submitBtn) {
    submitBtn.addEventListener('click', () => {
      const sku = container.querySelector('#adjust-sku-select').value;
      const availDelta = parseInt(container.querySelector('#adjust-available-delta').value, 10) || 0;
      const dmgDelta = parseInt(container.querySelector('#adjust-damaged-delta').value, 10) || 0;
      const reason = container.querySelector('#adjust-reason').value;

      store.adjustStock(sku, availDelta, dmgDelta, reason);
      modal.classList.remove('active');
      window.app.showToast(`Stock updated for ${sku}!`, 'success');
      window.app.playSound('action');
    });
  }

  // Map view jump
  container.querySelectorAll('.btn-locate-bin').forEach(btn => {
    btn.addEventListener('click', () => {
      const bin = btn.getAttribute('data-bin');
      store.selectBin(bin);
      store.setView('warehouse-map');
    });
  });

  // Reorder jump
  const reorderBtn = container.querySelector('#btn-nav-reorder');
  if (reorderBtn) {
    reorderBtn.addEventListener('click', () => {
      store.setView('reorders');
    });
  }
}
