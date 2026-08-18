// Interactive Warehouse Scenario Runner & Simulation Injector
import { store } from '../store.js';

export function runScenario(scenarioKey) {
  if (scenarioKey === 'SCENARIO_STOCKOUT_CONTENTION') {
    // Inject the classic problem statement test case
    const state = store.getState();
    const laptopProd = state.products.find(p => p.sku === 'SKU-1001');
    if (laptopProd) {
      laptopProd.availableStock = 7;
      laptopProd.reservedStock = 0;
    }

    // Reset ORD-101 and ORD-102 to pending
    const ord101 = state.orders.find(o => o.id === 'ORD-101');
    if (ord101) {
      ord101.status = 'Pending Allocation';
      ord101.stage = 'Allocation';
      ord101.items[0].allocatedQty = 0;
    }

    const ord102 = state.orders.find(o => o.id === 'ORD-102');
    if (ord102) {
      ord102.status = 'Pending Allocation';
      ord102.stage = 'Allocation';
      ord102.items[0].allocatedQty = 0;
    }

    store.logAction('SCENARIO_INJECT', 'Scenario: Stockout Contention Injected (Urgent ORD-101 needs 10, Standard ORD-102 needs 5, Available 7).');
    store.setView('decision-center');
    window.app.showToast('Scenario Injected: Stock Contention! Check Decision Center for AI recommendation.', 'warning');
    window.app.playSound('alert');
  } 
  else if (scenarioKey === 'SCENARIO_DAMAGED_ITEM') {
    store.adjustStock('SKU-1003', 0, 2, 'Pallet drop during transport in Bin B-01-03');
    store.setView('exceptions');
    window.app.showToast('Scenario Injected: 2 damaged units in Bin B-01-03! Exception triage triggered.', 'critical');
    window.app.playSound('alert');
  } 
  else if (scenarioKey === 'SCENARIO_PACKING_JAM') {
    // Add 4 more orders in packing stage
    for (let i = 1; i <= 3; i++) {
      store.createOrder({
        customer: `Rush Commercial Client #${i}`,
        customerTier: 'Enterprise',
        urgencyLevel: 'High',
        slaHours: 2,
        destination: 'Denver, CO',
        items: [{ sku: 'SKU-1004', name: 'Precision Ergonomic Optical Mouse', requiredQty: 4, allocatedQty: 4, pickedQty: 4, packedQty: 0, price: 65 }]
      });
    }
    store.setView('bottlenecks');
    window.app.showToast('Scenario Injected: Sudden packing surge! Packing Station 2 Bottleneck flagged.', 'warning');
    window.app.playSound('alert');
  }
  else if (scenarioKey === 'SCENARIO_RAPID_DEPLETION') {
    const state = store.getState();
    const chair = state.products.find(p => p.sku === 'SKU-1005');
    if (chair) {
      chair.availableStock = 2; // Critical safety threshold
    }
    store.setView('reorders');
    window.app.showToast('Scenario Injected: High demand depleted Ergonomic Chairs to 2 units! ROP Alert triggered.', 'warning');
    window.app.playSound('alert');
  }
  else if (scenarioKey === 'RESET_BASELINE') {
    store.resetToDefaults();
    store.setView('decision-center');
    window.app.showToast('Warehouse operational environment reset to baseline.', 'info');
    window.app.playSound('action');
  }
}
