// Central Reactive State Management & Action Dispatcher for Smart Warehouse Operations and Intelligent Order Fulfillment System

import { INITIAL_PRODUCTS, INITIAL_ORDERS, INITIAL_EXCEPTIONS, WAREHOUSE_ZONES, WAREHOUSE_WORKERS } from './mock-data.js';
import { calculateWarehouseHealth } from './intelligence/health-score.js';
import { generateDecisionCards } from './intelligence/decision-engine.js';
import { calculateOrderPriority, sortOrdersByPriority } from './intelligence/priority-engine.js';
import { executeSmartAllocation as runSmartAllocation } from './intelligence/allocation-engine.js';

class WarehouseStore {
  constructor() {
    this.listeners = [];
    this.state = this.loadInitialState();
    this.auditLog = [];
  }

  loadInitialState() {
    try {
      const saved = localStorage.getItem('logiq_warehouse_state_v1');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Could not load from localStorage, initializing fresh state');
    }

    return {
      products: JSON.parse(JSON.stringify(INITIAL_PRODUCTS)),
      orders: JSON.parse(JSON.stringify(INITIAL_ORDERS)),
      exceptions: JSON.parse(JSON.stringify(INITIAL_EXCEPTIONS)),
      zones: JSON.parse(JSON.stringify(WAREHOUSE_ZONES)),
      workers: JSON.parse(JSON.stringify(WAREHOUSE_WORKERS)),
      purchaseOrders: [],
      activeScenario: null,
      selectedBin: 'A-01-02',
      activeView: 'decision-center',
      lastEventMessage: 'System operational. Decision intelligence active.'
    };
  }

  saveState() {
    try {
      localStorage.setItem('logiq_warehouse_state_v1', JSON.stringify(this.state));
    } catch (e) {
      console.error('Failed to save state to localStorage', e);
    }
  }

  getState() {
    return this.state;
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    this.saveState();
    this.listeners.forEach(listener => listener(this.state));
  }

  logAction(type, description) {
    const entry = {
      id: `LOG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toLocaleTimeString(),
      type,
      description
    };
    this.auditLog.unshift(entry);
    if (this.auditLog.length > 50) this.auditLog.pop();
    this.state.lastEventMessage = `[${entry.type}] ${description}`;
  }

  // === MUTATION ACTIONS ===

  setView(viewName) {
    this.state.activeView = viewName;
    this.notify();
  }

  selectBin(binCode) {
    this.state.selectedBin = binCode;
    this.notify();
  }

  // 1. Smart Allocation Execution
  executeSmartAllocation(sku) {
    const result = runSmartAllocation(sku, this.state.orders, this.state.products);
    if (result.success) {
      this.state.orders = result.orders;
      this.state.products = result.products;
      
      // Auto-resolve stock shortage exception for this SKU if present
      const exc = this.state.exceptions.find(e => e.sku === sku && e.type.includes('Stock Shortage'));
      if (exc) {
        exc.status = 'Resolved';
      }

      this.logAction('SMART_ALLOCATION', `Executed Smart Allocation for ${sku}. Available units prioritized to VIP order.`);
      this.notify();
      return true;
    }
    return false;
  }

  // 2. Workforce Diversion Action
  reallocateWorker(workerName, newRole, targetStation) {
    const worker = this.state.workers.find(w => w.name === workerName);
    if (worker) {
      worker.role = newRole;
      worker.status = 'Active ' + newRole;
      worker.currentZone = 'Zone E';
      
      // Resolve bottleneck exception
      const exc = this.state.exceptions.find(e => e.type.includes('Packing Stage Bottleneck'));
      if (exc) {
        exc.status = 'Resolved';
      }

      this.logAction('WORKFORCE_REASSIGN', `Diverted ${workerName} to ${targetStation}. Packing capacity reinforced.`);
      this.notify();
      return true;
    }
    return false;
  }

  // 3. Quarantine Damaged Item
  quarantineDamagedStock(sku, exceptionId) {
    const product = this.state.products.find(p => p.sku === sku);
    if (product) {
      if (product.damagedStock > 0) {
        product.damagedStock -= 1;
      }
    }
    const exc = this.state.exceptions.find(e => e.id === exceptionId);
    if (exc) {
      exc.status = 'Resolved';
    }
    this.logAction('QUARANTINE_RESOLVED', `Quarantined damaged unit for SKU ${sku} into safety bin Q-01.`);
    this.notify();
  }

  // 4. Create Supplier Purchase Order
  createPurchaseOrder(sku, quantity, vendor, estimatedCost) {
    const product = this.state.products.find(p => p.sku === sku);
    const poNumber = `PO-${Math.floor(1000 + Math.random() * 9000)}`;
    const newPO = {
      id: poNumber,
      sku,
      productName: product ? product.name : sku,
      quantity,
      vendor: vendor || 'Premier Global Supply',
      estimatedCost: estimatedCost || (product ? product.unitCost * quantity : 5000),
      createdAt: new Date().toISOString(),
      etaDays: product ? product.leadTimeDays : 3,
      status: 'Issued & In-Transit'
    };

    if (product) {
      product.inTransitStock += quantity;
    }

    this.state.purchaseOrders.unshift(newPO);
    this.logAction('PURCHASE_ORDER', `Issued PO #${poNumber} for ${quantity}x ${sku} (${newPO.productName}).`);
    this.notify();
    return newPO;
  }

  // 5. Dispatch All Ready Orders
  dispatchOrders(orderIds) {
    this.state.orders.forEach(order => {
      if (orderIds.includes(order.id)) {
        order.status = 'Dispatched';
        order.stage = 'Dispatch';
        order.dispatchedAt = new Date().toISOString();
      }
    });
    this.logAction('DISPATCH_MANIFEST', `Generated carrier manifest and dispatched ${orderIds.length} orders.`);
    this.notify();
  }

  // 6. Picking Lifecycle Actions
  pickItem(orderId, sku, pickedQty) {
    const order = this.state.orders.find(o => o.id === orderId);
    if (order) {
      const item = order.items.find(i => i.sku === sku);
      if (item) {
        item.pickedQty = (item.pickedQty || 0) + pickedQty;
        // Check if all items in order are fully picked
        const allPicked = order.items.every(i => (i.pickedQty || 0) >= i.requiredQty);
        if (allPicked) {
          order.status = 'Packing';
          order.stage = 'Packing';
        } else {
          order.status = 'Picking';
          order.stage = 'Picking';
        }
      }
    }
    this.logAction('PICK_ITEM', `Picked ${pickedQty}x ${sku} for Order #${orderId}.`);
    this.notify();
  }

  // 7. Packing & QA Verification
  packItem(orderId, sku) {
    const order = this.state.orders.find(o => o.id === orderId);
    if (order) {
      const item = order.items.find(i => i.sku === sku);
      if (item) {
        item.packedQty = (item.packedQty || 0) + 1;
      }
    }
    this.notify();
  }

  completePackingAndQA(orderId, cartonType = 'Standard Heavy Duty B-2', weightKg = 3.4) {
    const order = this.state.orders.find(o => o.id === orderId);
    if (order) {
      order.status = 'Ready for Dispatch';
      order.stage = 'Dispatch';
      order.packingDetails = {
        cartonType,
        weightKg,
        verifiedAt: new Date().toISOString(),
        inspector: 'David Chen (QA-1)'
      };
    }
    this.logAction('QA_CLEARED', `Order #${orderId} completed packing & QA inspection. Staged at Dock 01.`);
    this.notify();
  }

  // 8. Custom Order Creator
  createOrder(orderData) {
    const newOrder = {
      id: `ORD-${Math.floor(200 + Math.random() * 800)}`,
      customer: orderData.customer || 'New Commercial Client',
      customerTier: orderData.customerTier || 'Enterprise',
      createdAt: new Date().toISOString(),
      slaDeadline: new Date(Date.now() + (orderData.slaHours || 3) * 3600000).toISOString(),
      urgencyLevel: orderData.urgencyLevel || 'High',
      status: 'Pending Allocation',
      stage: 'Allocation',
      items: orderData.items || [],
      shippingMethod: orderData.shippingMethod || 'Express Air',
      destination: orderData.destination || 'Dallas, TX',
      priorityScore: 75,
      notes: orderData.notes || 'Created via Order Portal'
    };

    this.state.orders.unshift(newOrder);
    this.logAction('ORDER_INGESTED', `Ingested Order #${newOrder.id} (${newOrder.customerTier} / ${newOrder.urgencyLevel}). Priority Engine calculating queue rank.`);
    this.notify();
    return newOrder;
  }

  // 9. Stock Adjustment & Damage Trigger
  adjustStock(sku, availableDelta, damagedDelta, reason) {
    const product = this.state.products.find(p => p.sku === sku);
    if (product) {
      product.availableStock = Math.max(0, product.availableStock + availableDelta);
      if (damagedDelta) {
        product.damagedStock = Math.max(0, product.damagedStock + damagedDelta);
      }

      if (damagedDelta > 0) {
        // Create an active exception
        const excId = `EXC-${Math.floor(300 + Math.random() * 700)}`;
        this.state.exceptions.unshift({
          id: excId,
          type: 'Damaged Stock in Bin',
          severity: 'Warning',
          entityId: product.primaryBin,
          sku: product.sku,
          title: `Damage Alert: ${damagedDelta} damaged unit(s) of ${product.name}`,
          description: `Reported during floor activity: ${reason || 'Physical damage detected'}.`,
          rootCause: 'Operator damage report.',
          detectedAt: new Date().toISOString(),
          status: 'Action Required',
          recommendedAction: {
            actionId: 'ISOLATE_DAMAGED_TRANSFER',
            title: `Quarantine to Bin Q-01`,
            details: `Move damaged unit(s) to quarantine bin to avoid picking misallocations.`
          }
        });
      }

      this.logAction('INVENTORY_ADJUSTED', `Adjusted ${sku}: Available ${availableDelta >= 0 ? '+' : ''}${availableDelta}, Damaged ${damagedDelta || 0}. Reason: ${reason || 'Floor update'}`);
      this.notify();
    }
  }

  // 10. Reset Demo Data
  resetToDefaults() {
    localStorage.removeItem('logiq_warehouse_state_v1');
    this.state = {
      products: JSON.parse(JSON.stringify(INITIAL_PRODUCTS)),
      orders: JSON.parse(JSON.stringify(INITIAL_ORDERS)),
      exceptions: JSON.parse(JSON.stringify(INITIAL_EXCEPTIONS)),
      zones: JSON.parse(JSON.stringify(WAREHOUSE_ZONES)),
      workers: JSON.parse(JSON.stringify(WAREHOUSE_WORKERS)),
      purchaseOrders: [],
      activeScenario: null,
      selectedBin: 'A-01-02',
      activeView: 'decision-center',
      lastEventMessage: 'Warehouse simulation reset to default baseline.'
    };
    this.logAction('SYSTEM_RESET', 'All inventory, order queues, and decision states reset to baseline.');
    this.notify();
  }
}

export const store = new WarehouseStore();
