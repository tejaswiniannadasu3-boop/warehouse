// Exception Handling & Guided Resolution Engine Component
// Follows: Exception -> Decision -> Resolution
import { store } from '../store.js';

export function renderExceptionBoard(container) {
  const state = store.getState();
  const activeExceptions = state.exceptions.filter(e => e.status !== 'Resolved');
  const resolvedExceptions = state.exceptions.filter(e => e.status === 'Resolved');

  container.innerHTML = `
    <div class="view-header">
      <div class="view-title-group">
        <h1>
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" fill="none" stroke-width="2">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
            <line x1="12" y1="9" x2="12" y2="13"></line>
            <line x1="12" y1="17" x2="12.01" y2="17"></line>
          </svg>
          Exception Handling & Guided Resolution Engine
        </h1>
        <p class="view-subtitle">Autonomous Triage • Exception → Root Cause → Guided Decision → 1-Click Resolution</p>
      </div>
      <div class="view-actions">
        <button class="btn btn-primary" id="btn-resolve-all-exceptions">
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" fill="none" stroke-width="2">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
          Auto-Resolve All Triaged Exceptions
        </button>
      </div>
    </div>

    <!-- Exception Overview Metrics -->
    <div class="stats-grid">
      <div class="stat-card ${activeExceptions.some(e => e.severity === 'Critical') ? 'critical' : ''}">
        <div class="stat-header">
          <span>Active Warehouse Exceptions</span>
          <span class="badge ${activeExceptions.length > 0 ? 'badge-critical' : 'badge-success'}">Triage</span>
        </div>
        <div class="stat-value">${activeExceptions.length} <span style="font-size: 1rem; color: var(--text-muted);">open</span></div>
        <div class="stat-footer">
          <span>${activeExceptions.filter(e => e.severity === 'Critical').length} Critical • ${activeExceptions.filter(e => e.severity === 'Warning').length} Warnings</span>
        </div>
      </div>

      <div class="stat-card success">
        <div class="stat-header">
          <span>Resolved Today</span>
          <span class="badge badge-success">Closed</span>
        </div>
        <div class="stat-value">${resolvedExceptions.length} <span style="font-size: 1rem; color: var(--text-muted);">resolved</span></div>
        <div class="stat-footer">
          <span>Mean Resolution Time: 4.2 min</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <span>Exception Resolution Rate</span>
          <span class="badge badge-info">Efficiency</span>
        </div>
        <div class="stat-value">${Math.round((resolvedExceptions.length / Math.max(1, activeExceptions.length + resolvedExceptions.length)) * 100)}%</div>
        <div class="stat-footer">
          <span>Guided automated action rate</span>
        </div>
      </div>
    </div>

    <!-- Active Exceptions Triage Stream -->
    <div style="display: flex; flex-direction: column; gap: 16px; margin-bottom: 30px;">
      <h3 style="font-size: 1.1rem; color: var(--text-primary); display: flex; align-items: center; gap: 8px;">
        <span class="pulse-dot" style="background: var(--critical-red); box-shadow: 0 0 8px var(--critical-red);"></span>
        Active Exceptions Requiring Decision (${activeExceptions.length})
      </h3>

      ${activeExceptions.length === 0 ? `
        <div class="card" style="text-align: center; padding: 40px;">
          <svg viewBox="0 0 24 24" width="48" height="48" stroke="var(--success-green)" fill="none" stroke-width="2" style="margin-bottom: 10px;">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
          </svg>
          <h4 style="color: var(--text-primary); font-size: 1.1rem;">Zero Active Exceptions</h4>
          <p style="color: var(--text-secondary); font-size: 0.85rem; margin-top: 4px;">
            All fulfillment exceptions have been successfully resolved and logged.
          </p>
        </div>
      ` : activeExceptions.map(exc => `
        <div class="card" style="border-left: 4px solid ${exc.severity === 'Critical' ? 'var(--critical-red)' : 'var(--warning-orange)'};">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; flex-wrap: wrap; gap: 8px;">
            <div style="display: flex; align-items: center; gap: 10px;">
              <span class="badge ${exc.severity === 'Critical' ? 'badge-critical' : 'badge-warning'}">${exc.severity}</span>
              <span class="badge badge-neutral">${exc.type}</span>
              <strong style="color: var(--text-primary); font-size: 1rem;">${exc.title}</strong>
            </div>
            <span style="font-size: 0.75rem; color: var(--text-muted);">
              Target: <strong>${exc.entityId}</strong> • SKU: <strong>${exc.sku}</strong>
            </span>
          </div>

          <!-- Structured 3-Stage Resolution Box -->
          <div class="decision-triad-grid" style="margin-bottom: 14px;">
            <div class="triad-box">
              <div class="triad-label observe">
                <span>1. Problem Description</span>
              </div>
              <div class="triad-body">${exc.description}</div>
            </div>

            <div class="triad-box">
              <div class="triad-label analyze">
                <span>2. Root Cause Analysis</span>
              </div>
              <div class="triad-body">${exc.rootCause}</div>
            </div>
          </div>

          <!-- Guided Resolution Paths -->
          <div class="decision-action-box">
            <div style="display: flex; flex-direction: column; gap: 2px;">
              <div style="font-size: 0.72rem; text-transform: uppercase; color: var(--accent-cyan); font-weight: 700;">
                💡 Recommended Resolution Protocol
              </div>
              <div style="font-size: 0.88rem; font-weight: 600; color: #e0e7ff;">
                ${exc.recommendedAction.title}
              </div>
              <div style="font-size: 0.78rem; color: var(--text-muted);">
                ${exc.recommendedAction.details}
              </div>
            </div>

            <div style="display: flex; gap: 8px; flex-wrap: wrap;">
              <button class="btn btn-sm btn-primary btn-execute-resolution"
                data-exc-id="${exc.id}"
                data-action="${exc.recommendedAction.actionId}"
                data-sku="${exc.sku}">
                Apply Resolution
              </button>
            </div>
          </div>
        </div>
      `).join('')}
    </div>

    <!-- Resolved Exceptions Audit History -->
    <div>
      <h3 style="font-size: 1rem; color: var(--text-secondary); margin-bottom: 12px;">
        Resolved Exceptions Audit Trail (${resolvedExceptions.length})
      </h3>
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>Exception ID</th>
              <th>Type</th>
              <th>Target Entity</th>
              <th>Resolution Applied</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${resolvedExceptions.map(exc => `
              <tr>
                <td style="font-family: var(--font-mono); font-weight: 700; color: var(--text-primary);">${exc.id}</td>
                <td>${exc.type}</td>
                <td style="font-family: var(--font-mono);">${exc.entityId}</td>
                <td>${exc.recommendedAction.title}</td>
                <td><span class="badge badge-success">Resolved & Logged</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  attachExceptionHandlers(container);
}

function attachExceptionHandlers(container) {
  // Execute resolution
  container.querySelectorAll('.btn-execute-resolution').forEach(btn => {
    btn.addEventListener('click', () => {
      const excId = btn.getAttribute('data-exc-id');
      const action = btn.getAttribute('data-action');
      const sku = btn.getAttribute('data-sku');

      if (action === 'SMART_ALLOCATE_SPLIT') {
        store.executeSmartAllocation(sku);
      } else if (action === 'ISOLATE_DAMAGED_TRANSFER') {
        store.quarantineDamagedStock(sku, excId);
      } else if (action === 'REALLOCATE_PICKER_TO_PACK') {
        store.reallocateWorker('Sarah Lin', 'Packer', 'Packing Station 2');
      }

      window.app.showToast(`Exception #${excId} resolved via automated protocol!`, 'success');
      window.app.playSound('success');
      renderExceptionBoard(container);
    });
  });

  // Auto-resolve all
  const resolveAllBtn = container.querySelector('#btn-resolve-all-exceptions');
  if (resolveAllBtn) {
    resolveAllBtn.addEventListener('click', () => {
      store.executeSmartAllocation('SKU-1001');
      store.quarantineDamagedStock('SKU-1001', 'EXC-202');
      store.reallocateWorker('Sarah Lin', 'Packer', 'Packing Station 2');

      window.app.showToast('All active exceptions successfully resolved!', 'success');
      window.app.playSound('success');
      renderExceptionBoard(container);
    });
  }
}
