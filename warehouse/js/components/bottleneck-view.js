// Fulfillment Pipeline Bottleneck Detector & Stage Throughput Component
import { store } from '../store.js';
import { analyzeBottlenecks } from '../intelligence/bottleneck-engine.js';

export function renderBottleneckView(container) {
  const state = store.getState();
  const bottleneckData = analyzeBottlenecks(state.orders, state.workers);

  container.innerHTML = `
    <div class="view-header">
      <div class="view-title-group">
        <h1>
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" fill="none" stroke-width="2">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
          </svg>
          Fulfillment Stage Bottleneck & Flow Radar
        </h1>
        <p class="view-subtitle">End-to-End Cycle Time Monitoring (Inventory Allocation → Picking → Packing → QA → Dispatch)</p>
      </div>
      <div class="view-actions">
        <button class="btn btn-primary" id="btn-auto-balance-workforce">
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" fill="none" stroke-width="2">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
          </svg>
          Rebalance Workforce Capacity
        </button>
      </div>
    </div>

    <!-- Active Bottleneck Alert Banner -->
    ${bottleneckData.hasActiveBottleneck ? `
      <div class="card critical" style="margin-bottom: 24px; border-left: 4px solid var(--critical-red); background: linear-gradient(90deg, rgba(244, 63, 94, 0.1), var(--bg-card) 40%);">
        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 14px;">
          <div style="display: flex; align-items: center; gap: 12px;">
            <span class="badge badge-critical" style="font-size: 0.85rem; padding: 6px 12px;">🔴 Active Bottleneck</span>
            <div>
              <h3 style="color: var(--text-primary); font-size: 1.05rem;">
                ${bottleneckData.bottlenecks[0].name} is Causing Fulfillment Delays
              </h3>
              <p style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 2px;">
                Average cycle time is ${bottleneckData.bottlenecks[0].actualCycleMin} min vs ${bottleneckData.bottlenecks[0].targetCycleMin} min target (${bottleneckData.bottlenecks[0].delayMultiplier}x delay).
              </p>
            </div>
          </div>
          <button class="btn btn-primary" id="btn-remedy-bottleneck" data-worker="Sarah Lin" data-target="Packing Station 2">
            Divert Idle Picker (Sarah Lin) to Packing
          </button>
        </div>
      </div>
    ` : `
      <div class="card success" style="margin-bottom: 24px; border-left: 4px solid var(--success-green);">
        <div style="display: flex; align-items: center; gap: 10px;">
          <span class="badge badge-success">✓ Pipeline Flow Optimal</span>
          <span style="font-size: 0.9rem; color: var(--text-primary);">All 5 fulfillment stages are processing within SLA benchmark cycle times.</span>
        </div>
      </div>
    `}

    <!-- 5-Stage Visual Fulfillment Pipeline -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 30px;">
      ${bottleneckData.stageStats.map((stage, idx) => {
        const isProblem = stage.isBottleneck;
        const color = isProblem ? 'var(--critical-red)' : 'var(--accent-cyan)';

        return `
          <div class="card" style="border-top: 3px solid ${color}; position: relative;">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px;">
              <span style="font-family: var(--font-mono); font-size: 0.72rem; color: var(--text-muted);">Stage 0${idx + 1}</span>
              <span class="badge ${isProblem ? 'badge-critical' : 'badge-success'}">
                ${isProblem ? '⚠️ Congested' : 'Normal'}
              </span>
            </div>

            <h4 style="font-size: 1rem; color: var(--text-primary); margin-bottom: 8px;">${stage.name}</h4>

            <div style="display: flex; flex-direction: column; gap: 6px; font-size: 0.82rem; color: var(--text-secondary);">
              <div style="display: flex; justify-content: space-between;">
                <span>Queue Depth:</span>
                <strong style="color: ${stage.queueDepth > 3 ? 'var(--warning-orange)' : 'var(--text-primary)'}; font-family: var(--font-mono); font-size: 0.95rem;">
                  ${stage.queueDepth} orders
                </strong>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span>Avg Cycle Time:</span>
                <strong style="color: ${isProblem ? 'var(--critical-red)' : 'var(--text-primary)'}; font-family: var(--font-mono);">
                  ${stage.actualCycleMin} min
                </strong>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span>Benchmark SLA:</span>
                <span style="color: var(--text-muted); font-family: var(--font-mono);">${stage.targetCycleMin} min</span>
              </div>
            </div>

            <div class="progress-bar-container" style="margin-top: 14px; height: 6px;">
              <div class="progress-bar-fill ${isProblem ? 'critical' : 'success'}" 
                style="width: ${Math.min(100, Math.round((stage.actualCycleMin / (stage.targetCycleMin * 2)) * 100))}%;"></div>
            </div>
          </div>
        `;
      }).join('')}
    </div>

    <!-- Active Floor Workforce Deployment -->
    <div>
      <h3 style="font-size: 1.1rem; color: var(--text-primary); margin-bottom: 14px;">
        Floor Workforce Real-Time Deployment & Utilization
      </h3>
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>Worker Name</th>
              <th>Current Role</th>
              <th>Assigned Location</th>
              <th>Current Status</th>
              <th>Efficiency Score</th>
              <th>Tasks Fulfilled Today</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${state.workers.map(w => `
              <tr>
                <td><strong>${w.name}</strong></td>
                <td><span class="badge badge-neutral">${w.role}</span></td>
                <td style="font-family: var(--font-mono);">${w.currentZone}</td>
                <td>
                  <span class="badge ${w.status.includes('Active') ? 'badge-success' : 'badge-warning'}">
                    ${w.status}
                  </span>
                </td>
                <td style="font-family: var(--font-mono); font-weight: 700; color: var(--accent-cyan);">${w.efficiencyScore}%</td>
                <td style="font-family: var(--font-mono);">${w.tasksCompletedToday} tasks</td>
                <td>
                  ${w.role === 'Picker' ? `
                    <button class="btn btn-sm btn-outline btn-reassign-worker" data-worker="${w.name}" data-role="Packer" data-zone="Zone E">
                      Shift to Packing Station
                    </button>
                  ` : `
                    <button class="btn btn-sm btn-outline btn-reassign-worker" data-worker="${w.name}" data-role="Picker" data-zone="Zone A">
                      Shift to Picking
                    </button>
                  `}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  attachBottleneckHandlers(container);
}

function attachBottleneckHandlers(container) {
  // Rebalance workforce button
  const autoBalanceBtn = container.querySelector('#btn-auto-balance-workforce');
  if (autoBalanceBtn) {
    autoBalanceBtn.addEventListener('click', () => {
      store.reallocateWorker('Sarah Lin', 'Packer', 'Packing Station 2');
      window.app.showToast('Workforce rebalanced! Sarah Lin reassigned to relieve Packing backlog.', 'success');
      window.app.playSound('success');
      renderBottleneckView(container);
    });
  }

  // Remedy bottleneck button
  const remedyBtn = container.querySelector('#btn-remedy-bottleneck');
  if (remedyBtn) {
    remedyBtn.addEventListener('click', () => {
      const worker = remedyBtn.getAttribute('data-worker');
      const target = remedyBtn.getAttribute('data-target');
      store.reallocateWorker(worker, 'Packer', target);
      window.app.showToast(`Diverted ${worker} to ${target}! Backlog cleared.`, 'success');
      window.app.playSound('success');
      renderBottleneckView(container);
    });
  }

  // Individual worker reassignment
  container.querySelectorAll('.btn-reassign-worker').forEach(btn => {
    btn.addEventListener('click', () => {
      const worker = btn.getAttribute('data-worker');
      const role = btn.getAttribute('data-role');
      const zone = btn.getAttribute('data-zone');
      store.reallocateWorker(worker, role, zone);
      window.app.showToast(`Worker ${worker} reassigned to ${role} in ${zone}`, 'info');
      window.app.playSound('action');
      renderBottleneckView(container);
    });
  });
}
