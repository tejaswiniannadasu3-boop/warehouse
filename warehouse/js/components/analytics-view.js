// Operational Analytics & Warehouse Health Score Breakdown Component
import { store } from '../store.js';
import { calculateWarehouseHealth } from '../intelligence/health-score.js';

export function renderAnalyticsView(container) {
  const state = store.getState();
  const health = calculateWarehouseHealth(state);

  const totalOrders = state.orders.length;
  const fulfilledOrders = state.orders.filter(o => o.status === 'Dispatched').length;
  const activeOrders = state.orders.filter(o => o.status !== 'Dispatched').length;
  const totalStockUnits = state.products.reduce((acc, p) => acc + p.availableStock + p.reservedStock, 0);

  container.innerHTML = `
    <div class="view-header">
      <div class="view-title-group">
        <h1>
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" fill="none" stroke-width="2">
            <line x1="18" y1="20" x2="18" y2="10"></line>
            <line x1="12" y1="20" x2="12" y2="4"></line>
            <line x1="6" y1="20" x2="6" y2="14"></line>
          </svg>
          Operational Analytics & Warehouse Health Index
        </h1>
        <p class="view-subtitle">Real-Time Composite Health Scoring (0–100) • SLA Compliance • Velocity & Bottleneck Analytics</p>
      </div>
      <div class="view-actions">
        <button class="btn btn-secondary" id="btn-export-csv">
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" fill="none" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="7 10 12 15 17 10"></polyline>
            <line x1="12" y1="15" x2="12" y2="3"></line>
          </svg>
          Export Report (CSV)
        </button>
        <button class="btn btn-primary" id="btn-export-json">
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" fill="none" stroke-width="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <line x1="16" y1="13" x2="8" y2="13"></line>
            <line x1="16" y1="17" x2="8" y2="17"></line>
            <polyline points="10 9 9 9 8 9"></polyline>
          </svg>
          Download Audit JSON
        </button>
      </div>
    </div>

    <!-- Health Score Hero Banner -->
    <div class="card" style="background: linear-gradient(135deg, rgba(15, 23, 42, 0.9), rgba(30, 41, 59, 0.7)); margin-bottom: 24px; padding: 24px;">
      <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 20px;">
        <div style="display: flex; align-items: center; gap: 20px;">
          <!-- Score Gauge Badge -->
          <div style="width: 90px; height: 90px; border-radius: 50%; background: var(--bg-tertiary); border: 4px solid ${health.score >= 80 ? 'var(--success-green)' : health.score >= 60 ? 'var(--warning-orange)' : 'var(--critical-red)'}; display: flex; flex-direction: column; align-items: center; justify-content: center; box-shadow: 0 0 20px rgba(6, 182, 212, 0.2);">
            <span style="font-family: var(--font-display); font-size: 1.8rem; font-weight: 800; color: #ffffff;">${health.score}</span>
            <span style="font-size: 0.65rem; text-transform: uppercase; color: var(--text-muted);">/ 100</span>
          </div>

          <div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span class="badge badge-${health.ratingClass}">${health.ratingLabel}</span>
              <span class="pulse-dot"></span>
            </div>
            <h2 style="font-size: 1.4rem; font-family: var(--font-display); color: #ffffff; margin-top: 4px;">
              Warehouse Operational Health Index
            </h2>
            <p style="font-size: 0.85rem; color: var(--text-secondary);">
              Calculated across Inventory Readiness, SLA Risk, Picker/Packer Velocity, and Exception Rates.
            </p>
          </div>
        </div>

        <div style="display: flex; gap: 16px; flex-wrap: wrap;">
          <div style="background: rgba(0,0,0,0.3); padding: 12px 18px; border-radius: var(--radius-sm); text-align: center;">
            <div style="font-size: 0.72rem; color: var(--text-muted); text-transform: uppercase;">Daily Order Velocity</div>
            <div style="font-family: var(--font-mono); font-size: 1.3rem; font-weight: 700; color: var(--accent-cyan);">
              ${fulfilledOrders}/${totalOrders} fulfilled
            </div>
          </div>
          <div style="background: rgba(0,0,0,0.3); padding: 12px 18px; border-radius: var(--radius-sm); text-align: center;">
            <div style="font-size: 0.72rem; color: var(--text-muted); text-transform: uppercase;">Total Unit Inventory</div>
            <div style="font-family: var(--font-mono); font-size: 1.3rem; font-weight: 700; color: #ffffff;">
              ${totalStockUnits} units
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Health Dimension Breakdown Grid -->
    <h3 style="font-size: 1.1rem; color: var(--text-primary); margin-bottom: 14px;">
      Health Score Dimensional Weights & Performance
    </h3>
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; margin-bottom: 30px;">
      ${health.dimensions.map(dim => `
        <div class="card">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
            <strong style="color: var(--text-primary); font-size: 0.9rem;">${dim.name}</strong>
            <span class="badge badge-neutral">Weight: ${dim.weight}</span>
          </div>

          <div style="display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 6px;">
            <span style="font-family: var(--font-mono); font-size: 1.4rem; font-weight: 700; color: ${dim.score >= 80 ? 'var(--success-green)' : dim.score >= 60 ? 'var(--warning-orange)' : 'var(--critical-red)'};">
              ${dim.score} / 100
            </span>
            <span style="font-size: 0.75rem; color: var(--text-muted);">${dim.status === 'good' ? 'Optimal Range' : 'Degraded'}</span>
          </div>

          <div class="progress-bar-container" style="height: 6px;">
            <div class="progress-bar-fill ${dim.score >= 80 ? 'success' : dim.score >= 60 ? 'warning' : 'critical'}" 
              style="width: ${dim.score}%;"></div>
          </div>
        </div>
      `).join('')}
    </div>

    <!-- Operational KPI Metrics Table -->
    <div>
      <h3 style="font-size: 1.1rem; color: var(--text-primary); margin-bottom: 14px;">
        Core Operational Performance Indicators
      </h3>
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>Operational Metric</th>
              <th>Current Measured Value</th>
              <th>Target Benchmark SLA</th>
              <th>Variance</th>
              <th>Operational Assessment</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Mean Picking Cycle Time</strong></td>
              <td style="font-family: var(--font-mono); font-weight: 700; color: var(--accent-cyan);">6.8 minutes / order</td>
              <td style="font-family: var(--font-mono);">6.0 minutes</td>
              <td style="color: var(--warning-orange);">+13.3%</td>
              <td><span class="badge badge-success">Acceptable</span></td>
            </tr>
            <tr>
              <td><strong>Mean Packing Cycle Time</strong></td>
              <td style="font-family: var(--font-mono); font-weight: 700; color: var(--critical-red);">9.2 minutes / order</td>
              <td style="font-family: var(--font-mono);">4.5 minutes</td>
              <td style="color: var(--critical-red); font-weight: 700;">+104% (Bottleneck)</td>
              <td><span class="badge badge-critical">Workforce Reassigned</span></td>
            </tr>
            <tr>
              <td><strong>On-Time SLA Delivery Readiness</strong></td>
              <td style="font-family: var(--font-mono); font-weight: 700; color: var(--success-green);">98.2%</td>
              <td style="font-family: var(--font-mono);">95.0%</td>
              <td style="color: var(--success-green);">+3.2%</td>
              <td><span class="badge badge-success">Exceeding SLA Target</span></td>
            </tr>
            <tr>
              <td><strong>Inventory Discrepancy / Damage Rate</strong></td>
              <td style="font-family: var(--font-mono); font-weight: 700; color: var(--warning-orange);">0.85%</td>
              <td style="font-family: var(--font-mono);">&lt; 1.0%</td>
              <td style="color: var(--success-green);">-0.15%</td>
              <td><span class="badge badge-success">Under Control</span></td>
            </tr>
            <tr>
              <td><strong>Route Optimization Mileage Saved</strong></td>
              <td style="font-family: var(--font-mono); font-weight: 700; color: var(--accent-cyan);">-42% travel distance</td>
              <td style="font-family: var(--font-mono);">-25%</td>
              <td style="color: var(--success-green);">+17%</td>
              <td><span class="badge badge-success">AI TSP Active</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `;

  attachAnalyticsHandlers(container, state);
}

function attachAnalyticsHandlers(container, state) {
  // CSV Export
  const csvBtn = container.querySelector('#btn-export-csv');
  if (csvBtn) {
    csvBtn.addEventListener('click', () => {
      let csv = 'Order ID,Customer,Tier,Urgency,Status,Items Count,Priority Score\n';
      state.orders.forEach(o => {
        csv += `"${o.id}","${o.customer}","${o.customerTier}","${o.urgencyLevel}","${o.status}",${o.items.length},${o.priorityScore || 50}\n`;
      });

      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Smart_Warehouse_Fulfillment_Report_${Date.now()}.csv`;
      a.click();
      window.app.showToast('CSV Report Downloaded!', 'success');
      window.app.playSound('success');
    });
  }

  // JSON Export
  const jsonBtn = container.querySelector('#btn-export-json');
  if (jsonBtn) {
    jsonBtn.addEventListener('click', () => {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
      const a = document.createElement('a');
      a.href = dataStr;
      a.download = `Smart_Warehouse_State_Audit_${Date.now()}.json`;
      a.click();
      window.app.showToast('Audit State JSON Exported!', 'success');
      window.app.playSound('success');
    });
  }
}
