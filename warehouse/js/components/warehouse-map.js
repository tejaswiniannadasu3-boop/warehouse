// 2D Digital Twin Warehouse Floor Map & Interactive Grid Component
import { store } from '../store.js';
import { getBinCoordinates, optimizePickingRoute } from '../intelligence/routing-engine.js';

export function renderWarehouseMap(container) {
  const state = store.getState();
  const selectedBinCode = state.selectedBin || 'A-01-02';
  const selectedProduct = state.products.find(p => p.primaryBin === selectedBinCode || p.secondaryBins.includes(selectedBinCode));

  // Get active picking items for route visualization
  const activePickingOrders = state.orders.filter(o => o.status === 'Picking' || o.status === 'Allocated');
  const pickItems = [];
  activePickingOrders.forEach(o => {
    o.items.forEach(i => {
      const prod = state.products.find(p => p.sku === i.sku);
      if (prod) {
        pickItems.push({
          orderId: o.id,
          sku: i.sku,
          name: i.name,
          primaryBin: prod.primaryBin
        });
      }
    });
  });

  const routeData = optimizePickingRoute(pickItems);

  container.innerHTML = `
    <div class="view-header">
      <div class="view-title-group">
        <h1>
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" fill="none" stroke-width="2">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="3" y1="9" x2="21" y2="9"></line>
            <line x1="9" y1="21" x2="9" y2="9"></line>
          </svg>
          2D Digital Twin Warehouse Map
        </h1>
        <p class="view-subtitle">Interactive floor layout • Real-time bin occupancy • Active picking path trails</p>
      </div>
      <div class="view-actions">
        <button class="btn btn-secondary" id="btn-toggle-heatmap">
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" fill="none" stroke-width="2">
            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
          </svg>
          Toggle Density Heatmap
        </button>
        <button class="btn btn-primary" id="btn-recalc-route">
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" fill="none" stroke-width="2">
            <circle cx="12" cy="12" r="10"></circle>
            <polygon points="10 8 16 12 10 16 10 8"></polygon>
          </svg>
          Simulate Picker Run
        </button>
      </div>
    </div>

    <div class="warehouse-view-layout">
      <!-- Main Warehouse Floor Canvas -->
      <div class="warehouse-canvas-card">
        <div class="map-control-bar">
          <div class="map-legend">
            <div class="legend-item"><span class="legend-dot normal"></span> Stock Normal</div>
            <div class="legend-item"><span class="legend-dot low"></span> Low Safety Stock</div>
            <div class="legend-item"><span class="legend-dot out"></span> Critical / Shortage</div>
            <div class="legend-item"><span class="legend-dot damaged"></span> Damaged Stock</div>
            <div class="legend-item"><span class="legend-dot path"></span> AI Optimized Pick Path</div>
          </div>
          <span style="font-size: 0.75rem; color: var(--text-muted);">Click any bin to inspect</span>
        </div>

        <div class="warehouse-grid-wrapper" id="canvas-wrapper">
          <canvas class="warehouse-canvas" id="warehouse-canvas" width="820" height="480"></canvas>
        </div>

        <!-- Route Optimization Metric Box -->
        <div class="route-optimization-box">
          <div class="route-stat">
            AI Pick Route: <strong>${routeData.totalDistanceMeters}m</strong> (saved <strong>${routeData.savedDistancePercent}%</strong> distance)
          </div>
          <div class="route-stat">
            Est. Walk Time: <strong>${routeData.estimatedTimeMinutes} min</strong>
          </div>
          <div class="route-stat">
            Active Waypoints: <strong>${routeData.waypoints.length} stops</strong>
          </div>
        </div>
      </div>

      <!-- Right Column: Bin Inspector Panel -->
      <div class="bin-inspector-panel" id="bin-inspector">
        <div class="bin-inspector-header">
          <div>
            <div style="font-size: 0.72rem; text-transform: uppercase; color: var(--text-muted);">Selected Storage Bin</div>
            <div class="bin-code" id="inspector-bin-code">${selectedBinCode}</div>
          </div>
          <span class="badge ${selectedProduct ? (selectedProduct.availableStock <= selectedProduct.minSafetyStock ? 'badge-warning' : 'badge-success') : 'badge-neutral'}">
            ${selectedProduct ? (selectedProduct.availableStock === 0 ? 'Empty' : 'Occupied') : 'Available'}
          </span>
        </div>

        ${selectedProduct ? `
          <div class="bin-stock-breakdown">
            <div style="font-size: 0.95rem; font-weight: 700; color: var(--text-primary);">
              ${selectedProduct.name}
            </div>
            <div style="font-family: var(--font-mono); font-size: 0.78rem; color: var(--accent-cyan);">
              SKU: ${selectedProduct.sku} • ${selectedProduct.category}
            </div>

            <div style="margin-top: 8px; display: flex; flex-direction: column; gap: 8px; background: rgba(0,0,0,0.25); padding: 12px; border-radius: var(--radius-sm);">
              <div class="stock-row">
                <span class="stock-row-label">Available Stock:</span>
                <span class="stock-row-value" style="color: var(--accent-cyan); font-size: 1.1rem;">${selectedProduct.availableStock} units</span>
              </div>
              <div class="stock-row">
                <span class="stock-row-label">Allocated / Reserved:</span>
                <span class="stock-row-value">${selectedProduct.reservedStock} units</span>
              </div>
              <div class="stock-row">
                <span class="stock-row-label">Damaged in Bin:</span>
                <span class="stock-row-value" style="color: ${selectedProduct.damagedStock > 0 ? 'var(--critical-red)' : 'var(--text-muted)'};">
                  ${selectedProduct.damagedStock} units
                </span>
              </div>
              <div class="stock-row">
                <span class="stock-row-label">Min Safety Threshold:</span>
                <span class="stock-row-value">${selectedProduct.minSafetyStock} units</span>
              </div>
              <div class="stock-row">
                <span class="stock-row-label">Lead Time Restock:</span>
                <span class="stock-row-value">${selectedProduct.leadTimeDays} days</span>
              </div>
            </div>

            <div style="display: flex; flex-direction: column; gap: 8px; margin-top: 12px;">
              ${selectedProduct.damagedStock > 0 ? `
                <button class="btn btn-sm btn-critical" id="btn-bin-quarantine" data-sku="${selectedProduct.sku}">
                  Quarantine Damaged Unit to Q-01
                </button>
              ` : `
                <button class="btn btn-sm btn-secondary" id="btn-bin-report-damage" data-sku="${selectedProduct.sku}">
                  Report Damaged Unit
                </button>
              `}
              <button class="btn btn-sm btn-primary" id="btn-bin-reorder" data-sku="${selectedProduct.sku}">
                Trigger Emergency Restock PO
              </button>
            </div>
          </div>
        ` : `
          <div style="padding: 20px 0; text-align: center; color: var(--text-muted); font-size: 0.85rem;">
            Empty storage location. Ready for incoming pallet putaway.
          </div>
        `}
      </div>
    </div>
  `;

  // Draw Warehouse Canvas
  setupWarehouseCanvas(container, routeData);
  attachWarehouseMapHandlers(container, selectedProduct);
}

let animationFrameId = null;
let pickerProgress = 0;
let showHeatmap = false;

function setupWarehouseCanvas(container, routeData) {
  const canvas = container.querySelector('#warehouse-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const state = store.getState();

  // Bins geometry
  const zones = state.zones;
  const products = state.products;

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 1. Draw Zones background & borders
    zones.forEach(zone => {
      ctx.fillStyle = showHeatmap ? 'rgba(30, 41, 59, 0.4)' : 'rgba(15, 23, 42, 0.6)';
      ctx.fillRect(zone.x, zone.y, zone.width, zone.height);
      ctx.strokeStyle = zone.color;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(zone.x, zone.y, zone.width, zone.height);

      // Zone Label
      ctx.fillStyle = zone.color;
      ctx.font = 'bold 11px Inter, sans-serif';
      ctx.fillText(zone.name, zone.x + 10, zone.y + 18);
    });

    // 2. Draw Shelves and Bins inside Zones A, B, C, D
    ['A', 'B', 'C', 'D'].forEach(zoneLetter => {
      const zone = zones.find(z => z.id === `ZONE-${zoneLetter}`);
      if (!zone) return;

      for (let aisle = 1; aisle <= 4; aisle++) {
        for (let rack = 1; rack <= 4; rack++) {
          const binCode = `${zoneLetter}-0${aisle}-0${rack}`;
          const coords = getBinCoordinates(binCode);
          const product = products.find(p => p.primaryBin === binCode || p.secondaryBins.includes(binCode));

          let binColor = 'rgba(59, 130, 246, 0.25)'; // default occupied
          let borderColor = 'rgba(59, 130, 246, 0.6)';

          if (product) {
            if (product.damagedStock > 0) {
              binColor = 'rgba(168, 85, 247, 0.4)';
              borderColor = '#a855f7';
            } else if (product.availableStock === 0) {
              binColor = 'rgba(244, 63, 94, 0.4)';
              borderColor = '#f43f5e';
            } else if (product.availableStock <= product.minSafetyStock) {
              binColor = 'rgba(234, 179, 8, 0.4)';
              borderColor = '#eab308';
            }
          } else {
            binColor = 'rgba(255, 255, 255, 0.04)';
            borderColor = 'rgba(255, 255, 255, 0.1)';
          }

          if (state.selectedBin === binCode) {
            borderColor = '#06b6d4';
            binColor = 'rgba(6, 182, 212, 0.5)';
          }

          // Draw Bin Rectangle
          const binW = 32;
          const binH = 22;
          ctx.fillStyle = binColor;
          ctx.fillRect(coords.x, coords.y, binW, binH);
          ctx.strokeStyle = borderColor;
          ctx.lineWidth = (state.selectedBin === binCode) ? 2 : 1;
          ctx.strokeRect(coords.x, coords.y, binW, binH);

          // Draw Bin Label
          ctx.fillStyle = '#cbd5e1';
          ctx.font = '8px "JetBrains Mono", monospace';
          ctx.fillText(`0${aisle}-0${rack}`, coords.x + 3, coords.y + 14);
        }
      }
    });

    // 3. Draw Zone E Packing Benches & Zone F Docks
    // Zone E (Packing)
    ctx.fillStyle = 'rgba(244, 114, 182, 0.15)';
    ctx.fillRect(320, 300, 80, 50);
    ctx.fillRect(420, 300, 80, 50);
    ctx.fillStyle = '#f472b6';
    ctx.font = '10px Inter';
    ctx.fillText('Pack Station 1', 325, 325);
    ctx.fillText('Pack Station 2', 425, 325);

    // Zone F (Docks)
    ctx.fillStyle = 'rgba(167, 139, 250, 0.15)';
    ctx.fillRect(570, 300, 80, 50);
    ctx.fillRect(670, 300, 80, 50);
    ctx.fillStyle = '#a78bfa';
    ctx.fillText('Dock 01 (Air)', 575, 325);
    ctx.fillText('Dock 02 (Ground)', 675, 325);

    // 4. Draw Optimized Picking Path Trail
    if (routeData.waypoints && routeData.waypoints.length > 1) {
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();

      routeData.waypoints.forEach((pt, i) => {
        const px = pt.x + 15;
        const py = pt.y + 10;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw waypoints stops
      routeData.waypoints.forEach((pt, i) => {
        const px = pt.x + 15;
        const py = pt.y + 10;
        ctx.fillStyle = i === 0 ? '#10b981' : (i === routeData.waypoints.length - 1 ? '#f472b6' : '#06b6d4');
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });

      // 5. Draw Animated Picker Avatar moving along path
      pickerProgress += 0.005;
      if (pickerProgress > 1) pickerProgress = 0;

      const totalSegments = routeData.waypoints.length - 1;
      const segIndex = Math.min(totalSegments - 1, Math.floor(pickerProgress * totalSegments));
      const segT = (pickerProgress * totalSegments) - segIndex;

      const p1 = routeData.waypoints[segIndex];
      const p2 = routeData.waypoints[segIndex + 1];
      if (p1 && p2) {
        const curX = p1.x + 15 + (p2.x - p1.x) * segT;
        const curY = p1.y + 10 + (p2.y - p1.y) * segT;

        // Draw Picker Pin
        ctx.fillStyle = '#f43f5e';
        ctx.shadowColor = 'rgba(244, 63, 94, 0.8)';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(curX, curY, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 8px Inter';
        ctx.fillText('👤', curX - 4, curY + 3);
      }
    }

    animationFrameId = requestAnimationFrame(render);
  }

  if (animationFrameId) cancelAnimationFrame(animationFrameId);
  render();

  // Canvas Click Handler: Select Bins
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const clickX = (e.clientX - rect.left) * (canvas.width / rect.width);
    const clickY = (e.clientY - rect.top) * (canvas.height / rect.height);

    // Detect if user clicked on any bin in Zones A-D
    ['A', 'B', 'C', 'D'].forEach(zoneLetter => {
      for (let aisle = 1; aisle <= 4; aisle++) {
        for (let rack = 1; rack <= 4; rack++) {
          const binCode = `${zoneLetter}-0${aisle}-0${rack}`;
          const coords = getBinCoordinates(binCode);
          if (clickX >= coords.x && clickX <= coords.x + 32 && clickY >= coords.y && clickY <= coords.y + 22) {
            store.selectBin(binCode);
            renderWarehouseMap(container);
            window.app.playSound('click');
          }
        }
      }
    });
  });
}

function attachWarehouseMapHandlers(container, selectedProduct) {
  // Toggle Heatmap
  const heatBtn = container.querySelector('#btn-toggle-heatmap');
  if (heatBtn) {
    heatBtn.addEventListener('click', () => {
      showHeatmap = !showHeatmap;
      heatBtn.classList.toggle('btn-primary', showHeatmap);
      window.app.showToast(`Density Heatmap ${showHeatmap ? 'Enabled' : 'Disabled'}`, 'info');
    });
  }

  // Simulate picker run
  const runBtn = container.querySelector('#btn-recalc-route');
  if (runBtn) {
    runBtn.addEventListener('click', () => {
      pickerProgress = 0;
      window.app.showToast('Simulating live picker traversal along optimal path...', 'info');
      window.app.playSound('action');
    });
  }

  // Quarantine button from inspector
  const quarBtn = container.querySelector('#btn-bin-quarantine');
  if (quarBtn) {
    quarBtn.addEventListener('click', () => {
      const sku = quarBtn.getAttribute('data-sku');
      store.quarantineDamagedStock(sku, 'EXC-202');
      window.app.showToast(`Unit of ${sku} moved to Quarantine Bin Q-01`, 'warning');
      window.app.playSound('action');
      renderWarehouseMap(container);
    });
  }

  // Report damage from inspector
  const dmgBtn = container.querySelector('#btn-bin-report-damage');
  if (dmgBtn) {
    dmgBtn.addEventListener('click', () => {
      const sku = dmgBtn.getAttribute('data-sku');
      store.adjustStock(sku, 0, 1, 'Reported damaged on warehouse map inspection');
      window.app.showToast(`Reported damaged unit for ${sku}`, 'warning');
      window.app.playSound('action');
      renderWarehouseMap(container);
    });
  }

  // Reorder from inspector
  const reorderBtn = container.querySelector('#btn-bin-reorder');
  if (reorderBtn) {
    reorderBtn.addEventListener('click', () => {
      const sku = reorderBtn.getAttribute('data-sku');
      store.createPurchaseOrder(sku, 25, 'Apex Silicon Direct');
      window.app.showToast(`Emergency Restock PO issued for 25x ${sku}`, 'success');
      window.app.playSound('success');
      renderWarehouseMap(container);
    });
  }
}
