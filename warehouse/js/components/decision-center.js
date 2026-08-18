// Smart Decision Center & Next Best Actions (Flagship View Component)
import { generateDecisionCards } from '../intelligence/decision-engine.js';
import { store } from '../store.js';

export function renderDecisionCenter(container) {
  const state = store.getState();
  const { decisionCards, nextBestActions, summaryCounts } = generateDecisionCards(state);

  container.innerHTML = `
    <div class="view-header">
      <div class="view-title-group">
        <h1>
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" fill="none" stroke-width="2">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
          </svg>
          Smart Decision Center
        </h1>
        <p class="view-subtitle">Autonomous Decision Intelligence Engine • Observe → Analyze → Decide → Act</p>
      </div>
      <div class="view-actions">
        <button class="btn btn-primary" id="btn-quick-auto-optimize">
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" fill="none" stroke-width="2">
            <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"></path>
          </svg>
          Auto-Optimize All Queues
        </button>
      </div>
    </div>

    <!-- Severity Filter Tabs -->
    <div class="severity-filter-tabs">
      <button class="severity-tab active" data-filter="ALL">
        <span>All Live Decisions</span>
        <span class="severity-tab-count">${decisionCards.length}</span>
      </button>
      <button class="severity-tab" data-filter="Critical">
        <span style="color: var(--critical-red)">🔴 Critical</span>
        <span class="severity-tab-count">${summaryCounts.critical}</span>
      </button>
      <button class="severity-tab" data-filter="Warning">
        <span style="color: var(--warning-orange)">🟠 Warning</span>
        <span class="severity-tab-count">${summaryCounts.warning}</span>
      </button>
      <button class="severity-tab" data-filter="Attention">
        <span style="color: var(--attention-yellow)">🟡 Attention</span>
        <span class="severity-tab-count">${summaryCounts.attention}</span>
      </button>
      <button class="severity-tab" data-filter="Recommendation">
        <span style="color: var(--success-green)">🟢 Recommendations</span>
        <span class="severity-tab-count">${summaryCounts.recommendation}</span>
      </button>
    </div>

    <!-- Decision Center Layout Grid (Main Stream + NBA Panel) -->
    <div class="decision-center-layout">
      <!-- Left Stream: Active Decision Cards -->
      <div class="decision-stream" id="decision-cards-container">
        ${decisionCards.length === 0 ? `
          <div class="card" style="text-align: center; padding: 40px;">
            <svg viewBox="0 0 24 24" width="48" height="48" stroke="var(--success-green)" fill="none" stroke-width="2" style="margin-bottom: 12px;">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
            <h3 style="color: var(--text-primary);">All Operations Running Smoothly</h3>
            <p style="color: var(--text-secondary); margin-top: 6px; font-size: 0.9rem;">
              No critical bottlenecks or inventory conflicts detected.
            </p>
          </div>
        ` : decisionCards.map(card => `
          <div class="decision-card ${card.severity.toLowerCase()}" data-severity="${card.severity}">
            <div class="decision-card-top">
              <div style="display: flex; align-items: center; gap: 8px;">
                <span class="badge badge-${card.severity.toLowerCase()}">${card.severity}</span>
                <span class="badge badge-neutral">${card.category}</span>
              </div>
              <div class="decision-meta">
                <span>Target: <strong>${card.entityId}</strong></span>
                <span>•</span>
                <span>${card.timestamp}</span>
              </div>
            </div>

            <h2 class="decision-card-title">${card.title}</h2>

            <!-- Observe -> Analyze -> Decide Triad -->
            <div class="decision-triad-grid">
              <div class="triad-box">
                <div class="triad-label observe">
                  <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" fill="none" stroke-width="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <path d="M12 16v-4"></path>
                    <path d="M12 8h.01"></path>
                  </svg>
                  What is happening? (Observe)
                </div>
                <div class="triad-body">${card.observe}</div>
              </div>

              <div class="triad-box">
                <div class="triad-label analyze">
                  <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" fill="none" stroke-width="2">
                    <line x1="18" y1="20" x2="18" y2="10"></line>
                    <line x1="12" y1="20" x2="12" y2="4"></line>
                    <line x1="6" y1="20" x2="6" y2="14"></line>
                  </svg>
                  Why is it happening? (Analyze)
                </div>
                <div class="triad-body">${card.analyze}</div>
              </div>
            </div>

            <!-- Action & Decision Resolution Box -->
            <div class="decision-action-box">
              <div class="decision-recommendation-text">
                <svg viewBox="0 0 24 24" width="16" height="16" stroke="var(--accent-cyan)" fill="none" stroke-width="2">
                  <polyline points="9 11 12 14 22 4"></polyline>
                  <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
                </svg>
                <span>${card.decide}</span>
              </div>
              <div class="decision-button-group">
                <button class="btn btn-sm btn-primary btn-execute-decision" 
                  data-action-id="${card.action.actionId}"
                  data-sku="${card.action.sku || ''}"
                  data-order-id="${card.action.orderId || ''}"
                  data-suggested-po-qty="${card.action.suggestedPOQty || ''}"
                  data-worker-name="${card.action.workerName || ''}"
                  data-target-station="${card.action.targetStation || ''}"
                  data-exception-id="${card.action.exceptionId || ''}"
                  data-vendor="${card.action.vendor || ''}"
                  data-cost="${card.action.estimatedCost || ''}"
                  data-orders="${(card.action.orderIds || []).join(',')}"
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" fill="none" stroke-width="2">
                    <polygon points="5 3 19 12 5 21 5 3"></polygon>
                  </svg>
                  ${card.action.label}
                </button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Right Column: Next Best Action (NBA) Prioritized Queue -->
      <div class="nba-panel">
        <div class="nba-header">
          <div class="nba-title">
            <svg viewBox="0 0 24 24" width="18" height="18" stroke="var(--accent-cyan)" fill="none" stroke-width="2">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
            </svg>
            Next Best Actions (NBA)
          </div>
          <span class="badge badge-info">${nextBestActions.length} Pending</span>
        </div>

        <div class="nba-list">
          ${nextBestActions.map(nba => `
            <div class="nba-item">
              <div class="nba-item-top">
                <span class="nba-rank">#${nba.rank} Priority</span>
                <span class="nba-impact-tag">⚡ ${nba.impact}</span>
              </div>
              <div class="nba-item-desc">${nba.title}</div>
              <p style="font-size: 0.75rem; color: var(--text-muted);">${nba.description}</p>
              <button class="btn btn-sm btn-secondary btn-execute-nba"
                data-action-id="${nba.actionId}"
                data-sku="${nba.sku || ''}"
                data-order-id="${nba.orderId || ''}"
                data-suggested-po-qty="${nba.suggestedPOQty || ''}"
                data-worker-name="${nba.workerName || ''}"
                data-target-station="${nba.targetStation || ''}"
                data-exception-id="${nba.exceptionId || ''}"
                data-vendor="${nba.vendor || ''}"
                data-cost="${nba.estimatedCost || ''}"
                data-orders="${(nba.orderIds || []).join(',')}"
              >
                Execute Action
              </button>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  // Attach Event Handlers
  attachDecisionCenterHandlers(container);
}

function attachDecisionCenterHandlers(container) {
  // Severity filter tabs
  const tabs = container.querySelectorAll('.severity-tab');
  const cards = container.querySelectorAll('.decision-card');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.getAttribute('data-filter');

      cards.forEach(card => {
        if (filter === 'ALL' || card.getAttribute('data-severity') === filter) {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // Action execution buttons (Decision cards & NBA panel)
  const actionButtons = container.querySelectorAll('.btn-execute-decision, .btn-execute-nba');
  actionButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const actionId = btn.getAttribute('data-action-id');
      handleActionExecution(actionId, btn);
    });
  });

  // Auto-optimize all queues button
  const autoOptBtn = container.querySelector('#btn-quick-auto-optimize');
  if (autoOptBtn) {
    autoOptBtn.addEventListener('click', () => {
      // Execute all top decisions in sequence
      store.executeSmartAllocation('SKU-1001');
      store.reallocateWorker('Sarah Lin', 'Packer', 'Packing Station 2');
      store.quarantineDamagedStock('SKU-1001', 'EXC-202');
      store.createPurchaseOrder('SKU-1001', 30, 'Apex Silicon Direct', 37500);
      window.app.showToast('AI Optimization Executed: All queues balanced & inventory contention resolved!', 'success');
      window.app.playSound('success');
    });
  }
}

function handleActionExecution(actionId, btn) {
  if (actionId === 'EXECUTE_SMART_ALLOCATION') {
    const sku = btn.getAttribute('data-sku');
    const poQty = parseInt(btn.getAttribute('data-suggested-po-qty'), 10) || 20;
    store.executeSmartAllocation(sku);
    store.createPurchaseOrder(sku, poQty, 'Apex Silicon Direct');
    window.app.showToast(`Smart Allocation applied for ${sku}! PO issued for shortage balance.`, 'success');
    window.app.playSound('success');
  } else if (actionId === 'EXECUTE_WORKFORCE_DIVERSION') {
    const worker = btn.getAttribute('data-worker-name');
    const station = btn.getAttribute('data-target-station');
    store.reallocateWorker(worker, 'Packer', station);
    window.app.showToast(`Worker ${worker} reassigned to ${station}. Backlog resolving.`, 'info');
    window.app.playSound('action');
  } else if (actionId === 'QUARANTINE_DAMAGED_ITEM') {
    const sku = btn.getAttribute('data-sku');
    const excId = btn.getAttribute('data-exception-id');
    store.quarantineDamagedStock(sku, excId);
    window.app.showToast(`Damaged unit of ${sku} quarantined to Bin Q-01.`, 'warning');
    window.app.playSound('action');
  } else if (actionId === 'GENERATE_PURCHASE_ORDER') {
    const sku = btn.getAttribute('data-sku');
    const qty = parseInt(btn.getAttribute('data-suggested-po-qty'), 10) || 25;
    const vendor = btn.getAttribute('data-vendor');
    const cost = parseFloat(btn.getAttribute('data-cost')) || 10000;
    store.createPurchaseOrder(sku, qty, vendor, cost);
    window.app.showToast(`Purchase Order issued for ${qty}x ${sku}.`, 'success');
    window.app.playSound('success');
  } else if (actionId === 'DISPATCH_ALL_READY') {
    const rawOrders = btn.getAttribute('data-orders');
    const orderIds = rawOrders ? rawOrders.split(',') : [];
    store.dispatchOrders(orderIds);
    window.app.showToast(`Dispatched ${orderIds.length} orders to Carrier Docks!`, 'success');
    window.app.playSound('success');
  }
}
