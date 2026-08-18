// Intelligent Order Management & Dynamic Prioritization View Component
import { store } from '../store.js';
import { sortOrdersByPriority } from '../intelligence/priority-engine.js';
import { analyzeStockAllocation } from '../intelligence/allocation-engine.js';

export function renderOrderManager(container) {
  const state = store.getState();
  const sortedOrders = sortOrdersByPriority(state.orders, state.products);
  const allocationAnalysis = analyzeStockAllocation(state.orders, state.products);

  container.innerHTML = `
    <div class="view-header">
      <div class="view-title-group">
        <h1>
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" fill="none" stroke-width="2">
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
          Intelligent Order Queue & Prioritization
        </h1>
        <p class="view-subtitle">Dynamic Multi-Factor Scoring (Urgency 35% • SLA 25% • VIP Tier 20% • Wait Time 10% • Stock Readiness 10%)</p>
      </div>
      <div class="view-actions">
        <button class="btn btn-secondary" id="btn-open-create-order">
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" fill="none" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          + New Order
        </button>
        <button class="btn btn-primary" id="btn-run-allocation">
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" fill="none" stroke-width="2">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
          </svg>
          Run Smart Allocation Engine
        </button>
      </div>
    </div>

    <!-- Quick Stats Grid -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-header">
          <span>Active Orders</span>
          <span class="badge badge-info">Live</span>
        </div>
        <div class="stat-value">${state.orders.filter(o => o.status !== 'Dispatched').length}</div>
        <div class="stat-footer">
          <span>${state.orders.filter(o => o.status === 'Dispatched').length} fulfilled today</span>
        </div>
      </div>

      <div class="stat-card critical">
        <div class="stat-header">
          <span>Stockout / Shortages</span>
          <span class="badge badge-critical">Attention</span>
        </div>
        <div class="stat-value">${allocationAnalysis.recommendations.filter(r => r.shortage > 0).length}</div>
        <div class="stat-footer">
          <span>SKU contention requiring priority decision</span>
        </div>
      </div>

      <div class="stat-card warning">
        <div class="stat-header">
          <span>Urgent SLA &lt; 60m</span>
          <span class="badge badge-warning">High Risk</span>
        </div>
        <div class="stat-value">${sortedOrders.filter(o => o.priorityDetails.minutesRemaining <= 60 && o.status !== 'Dispatched').length}</div>
        <div class="stat-footer">
          <span>VIP & Express courier shipments</span>
        </div>
      </div>

      <div class="stat-card success">
        <div class="stat-header">
          <span>Ready for Dispatch</span>
          <span class="badge badge-success">Staged</span>
        </div>
        <div class="stat-value">${state.orders.filter(o => o.status === 'Ready for Dispatch' || o.status === 'Quality Check').length}</div>
        <div class="stat-footer">
          <span>Dock staging area ready</span>
        </div>
      </div>
    </div>

    <!-- Filter Toolbar -->
    <div class="filter-bar">
      <div class="search-box">
        <svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <input type="text" class="form-input" id="order-search-input" placeholder="Search Order ID, Customer, SKU...">
      </div>
      <div style="display: flex; gap: 8px; flex-wrap: wrap;">
        <button class="btn btn-sm btn-outline order-filter-btn active" data-status="ALL">All Statuses</button>
        <button class="btn btn-sm btn-outline order-filter-btn" data-status="Pending Allocation">Pending Allocation</button>
        <button class="btn btn-sm btn-outline order-filter-btn" data-status="Picking">Picking</button>
        <button class="btn btn-sm btn-outline order-filter-btn" data-status="Packing">Packing</button>
        <button class="btn btn-sm btn-outline order-filter-btn" data-status="Quality Check">Quality Check</button>
        <button class="btn btn-sm btn-outline order-filter-btn" data-status="Dispatched">Dispatched</button>
      </div>
    </div>

    <!-- Orders Data Table -->
    <div class="table-container">
      <table class="data-table" id="orders-table">
        <thead>
          <tr>
            <th>Priority Rank</th>
            <th>Order ID</th>
            <th>Customer & Tier</th>
            <th>Items & SKUs</th>
            <th>Fulfillment Stage</th>
            <th>SLA Deadline</th>
            <th>Priority Factors Breakdown</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${sortedOrders.map((order, idx) => {
            const p = order.priorityDetails;
            const isStockout = order.status === 'Shortage Exception';
            const totalRequired = order.items.reduce((sum, i) => sum + i.requiredQty, 0);
            const totalAllocated = order.items.reduce((sum, i) => sum + (i.allocatedQty || 0), 0);

            return `
              <tr class="order-table-row" data-status="${order.status}">
                <td>
                  <div style="display: flex; align-items: center; gap: 8px;">
                    <span class="priority-pill ${p.score >= 80 ? 'priority-high' : p.score >= 60 ? 'priority-medium' : 'priority-low'}">
                      #${idx + 1} • ${p.score} pts
                    </span>
                  </div>
                </td>
                <td>
                  <strong style="color: var(--text-primary); font-family: var(--font-mono);">${order.id}</strong>
                  <div style="font-size: 0.72rem; color: var(--text-muted);">${order.shippingMethod}</div>
                </td>
                <td>
                  <div style="font-weight: 600; color: var(--text-primary);">${order.customer}</div>
                  <span class="badge ${order.customerTier === 'VIP' ? 'badge-critical' : order.customerTier === 'Enterprise' ? 'badge-warning' : 'badge-neutral'}">
                    ${order.customerTier}
                  </span>
                </td>
                <td>
                  <div style="display: flex; flex-direction: column; gap: 2px;">
                    ${order.items.map(item => `
                      <span style="font-size: 0.78rem;">
                        <strong>${item.requiredQty}x</strong> ${item.name} 
                        <span style="color: var(--accent-cyan); font-family: var(--font-mono);">(${item.sku})</span>
                      </span>
                    `).join('')}
                    <div style="font-size: 0.72rem; color: ${totalAllocated < totalRequired ? 'var(--warning-orange)' : 'var(--success-green)'};">
                      Allocated: ${totalAllocated}/${totalRequired} units
                    </div>
                  </div>
                </td>
                <td>
                  <span class="badge ${getStatusBadgeClass(order.status)}">${order.status}</span>
                  ${order.notes ? `<div style="font-size: 0.72rem; color: var(--text-muted); max-width: 180px;">${order.notes}</div>` : ''}
                </td>
                <td>
                  <div style="font-family: var(--font-mono); font-size: 0.8rem; color: ${p.minutesRemaining <= 60 ? 'var(--critical-red)' : 'var(--text-primary)'}; font-weight: 600;">
                    ⏱️ ${p.minutesRemaining}m left
                  </div>
                  <div style="font-size: 0.72rem; color: var(--text-muted);">
                    Waiting: ${p.minutesWaiting}m
                  </div>
                </td>
                <td>
                  <div style="font-size: 0.72rem; display: flex; flex-direction: column; gap: 2px; color: var(--text-secondary);">
                    <span>Urgency: <strong>${order.urgencyLevel}</strong> (35%)</span>
                    <span>SLA Score: <strong>${p.slaScore}/100</strong> (25%)</span>
                    <span>Tier Score: <strong>${p.customerScore}/100</strong> (20%)</span>
                    <span>Stock Readiness: <strong>${p.stockScore}%</strong> (10%)</span>
                  </div>
                </td>
                <td>
                  <div style="display: flex; gap: 6px;">
                    ${order.status === 'Pending Allocation' || order.status === 'Shortage Exception' ? `
                      <button class="btn btn-sm btn-primary btn-allocate-single" data-order-id="${order.id}">
                        Smart Allocate
                      </button>
                    ` : order.status === 'Allocated' ? `
                      <button class="btn btn-sm btn-secondary btn-nav-pick" data-order-id="${order.id}">
                        Start Picking
                      </button>
                    ` : order.status === 'Picking' ? `
                      <button class="btn btn-sm btn-secondary btn-nav-pick" data-order-id="${order.id}">
                        Continue Pick
                      </button>
                    ` : order.status === 'Packing' ? `
                      <button class="btn btn-sm btn-secondary btn-nav-pack" data-order-id="${order.id}">
                        Pack Station
                      </button>
                    ` : order.status === 'Quality Check' || order.status === 'Ready for Dispatch' ? `
                      <button class="btn btn-sm btn-success btn-dispatch-single" data-order-id="${order.id}">
                        Dispatch
                      </button>
                    ` : `
                      <span style="font-size: 0.75rem; color: var(--success-green);">✓ Fulfilled</span>
                    `}
                  </div>
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>

    <!-- Create New Order Modal -->
    <div class="modal-overlay" id="create-order-modal">
      <div class="modal-content">
        <div class="modal-header">
          <h3 style="font-size: 1.1rem; color: var(--text-primary); display: flex; align-items: center; gap: 8px;">
            <svg viewBox="0 0 24 24" width="20" height="20" stroke="var(--accent-cyan)" fill="none" stroke-width="2">
              <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
            </svg>
            Create Customer Fulfillment Order
          </h3>
          <button class="btn-icon" id="btn-close-create-order-modal">✕</button>
        </div>
        <div class="modal-body">
          <form id="create-order-form">
            <div class="form-group">
              <label class="form-label">Customer / Organization Name</label>
              <input type="text" class="form-input" id="new-order-customer" required placeholder="e.g. Apex Global Logistics" value="Global Quantum Systems">
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
              <div class="form-group">
                <label class="form-label">Customer Priority Tier</label>
                <select class="form-select" id="new-order-tier">
                  <option value="VIP" selected>VIP Client (Weight: 100)</option>
                  <option value="Enterprise">Enterprise Partner (Weight: 75)</option>
                  <option value="Standard">Standard Retail (Weight: 35)</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Urgency Level</label>
                <select class="form-select" id="new-order-urgency">
                  <option value="Urgent" selected>Urgent (35% Weight - 100 pts)</option>
                  <option value="High">High (75 pts)</option>
                  <option value="Normal">Normal (40 pts)</option>
                  <option value="Low">Low (15 pts)</option>
                </select>
              </div>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
              <div class="form-group">
                <label class="form-label">SLA Delivery Window</label>
                <select class="form-select" id="new-order-sla">
                  <option value="1">1 Hour (Express Air)</option>
                  <option value="3" selected>3 Hours (Same-Day Courier)</option>
                  <option value="8">8 Hours (Standard Next-Day)</option>
                  <option value="24">24 Hours (Ground)</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Destination City</label>
                <input type="text" class="form-input" id="new-order-destination" value="New York, NY">
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Select SKU & Quantity</label>
              <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 10px;">
                <select class="form-select" id="new-order-sku">
                  ${state.products.map(p => `
                    <option value="${p.sku}">
                      ${p.sku} - ${p.name} (Stock: ${p.availableStock})
                    </option>
                  `).join('')}
                </select>
                <input type="number" class="form-input" id="new-order-qty" min="1" max="100" value="8">
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Order Notes / Instructions</label>
              <textarea class="form-textarea" id="new-order-notes" rows="2" placeholder="Special packaging or expedited dispatch notes..."></textarea>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" id="btn-cancel-create-order">Cancel</button>
          <button class="btn btn-primary" id="btn-submit-create-order">Create & Prioritize Order</button>
        </div>
      </div>
    </div>
  `;

  attachOrderManagerHandlers(container);
}

function getStatusBadgeClass(status) {
  if (status === 'Shortage Exception') return 'badge-critical';
  if (status === 'Pending Allocation') return 'badge-warning';
  if (status === 'Picking' || status === 'Allocated') return 'badge-info';
  if (status === 'Packing' || status === 'Quality Check') return 'badge-attention';
  if (status === 'Ready for Dispatch' || status === 'Dispatched') return 'badge-success';
  return 'badge-neutral';
}

function attachOrderManagerHandlers(container) {
  // Search filter
  const searchInput = container.querySelector('#order-search-input');
  const rows = container.querySelectorAll('.order-table-row');

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase();
      rows.forEach(row => {
        const text = row.innerText.toLowerCase();
        row.style.display = text.includes(q) ? '' : 'none';
      });
    });
  }

  // Status filter buttons
  const filterBtns = container.querySelectorAll('.order-filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const status = btn.getAttribute('data-status');
      rows.forEach(row => {
        if (status === 'ALL' || row.getAttribute('data-status') === status) {
          row.style.display = '';
        } else {
          row.style.display = 'none';
        }
      });
    });
  });

  // Modal open / close
  const modal = container.querySelector('#create-order-modal');
  const openModalBtn = container.querySelector('#btn-open-create-order');
  const closeModalBtn = container.querySelector('#btn-close-create-order-modal');
  const cancelModalBtn = container.querySelector('#btn-cancel-create-order');

  if (openModalBtn) openModalBtn.addEventListener('click', () => modal.classList.add('active'));
  if (closeModalBtn) closeModalBtn.addEventListener('click', () => modal.classList.remove('active'));
  if (cancelModalBtn) cancelModalBtn.addEventListener('click', () => modal.classList.remove('active'));

  // Submit new order
  const submitBtn = container.querySelector('#btn-submit-create-order');
  if (submitBtn) {
    submitBtn.addEventListener('click', () => {
      const state = store.getState();
      const customer = container.querySelector('#new-order-customer').value;
      const tier = container.querySelector('#new-order-tier').value;
      const urgency = container.querySelector('#new-order-urgency').value;
      const slaHours = parseInt(container.querySelector('#new-order-sla').value, 10);
      const destination = container.querySelector('#new-order-destination').value;
      const sku = container.querySelector('#new-order-sku').value;
      const qty = parseInt(container.querySelector('#new-order-qty').value, 10) || 1;
      const notes = container.querySelector('#new-order-notes').value;

      const product = state.products.find(p => p.sku === sku);

      store.createOrder({
        customer,
        customerTier: tier,
        urgencyLevel: urgency,
        slaHours,
        destination,
        notes,
        items: [
          {
            sku,
            name: product ? product.name : sku,
            requiredQty: qty,
            allocatedQty: 0,
            pickedQty: 0,
            packedQty: 0,
            price: product ? product.unitCost : 100
          }
        ]
      });

      modal.classList.remove('active');
      window.app.showToast(`Order created successfully for ${customer}!`, 'success');
      window.app.playSound('success');
    });
  }

  // Run Smart Allocation Engine
  const runAllocBtn = container.querySelector('#btn-run-allocation');
  if (runAllocBtn) {
    runAllocBtn.addEventListener('click', () => {
      store.executeSmartAllocation('SKU-1001');
      window.app.showToast('Smart Allocation Engine: Prioritized scarce stock to VIP orders.', 'success');
      window.app.playSound('success');
    });
  }

  // Single order allocate
  container.querySelectorAll('.btn-allocate-single').forEach(btn => {
    btn.addEventListener('click', () => {
      store.executeSmartAllocation('SKU-1001');
      window.app.showToast('Allocated available inventory to order queue.', 'success');
      window.app.playSound('success');
    });
  });

  // Nav to picking / packing
  container.querySelectorAll('.btn-nav-pick').forEach(btn => {
    btn.addEventListener('click', () => {
      store.setView('picking');
    });
  });

  container.querySelectorAll('.btn-nav-pack').forEach(btn => {
    btn.addEventListener('click', () => {
      store.setView('packing');
    });
  });

  // Single dispatch
  container.querySelectorAll('.btn-dispatch-single').forEach(btn => {
    btn.addEventListener('click', () => {
      const orderId = btn.getAttribute('data-order-id');
      store.dispatchOrders([orderId]);
      window.app.showToast(`Order #${orderId} dispatched to courier!`, 'success');
      window.app.playSound('success');
    });
  });
}
