// Master Smart Decision Center & Next Best Action (NBA) Engine
// Implements: Observe -> Analyze -> Decide -> Act

import { analyzeStockAllocation } from './allocation-engine.js';
import { analyzeBottlenecks } from './bottleneck-engine.js';
import { analyzeInventoryReorderNeeds } from './forecast-engine.js';
import { calculateOrderPriority } from './priority-engine.js';

export function generateDecisionCards(state) {
  const { products = [], orders = [], exceptions = [], workers = [] } = state;
  const decisionCards = [];
  const nextBestActions = [];

  // 1. EVALUATE STOCK ALLOCATION & CONTENTION
  const allocationAnalysis = analyzeStockAllocation(orders, products);
  allocationAnalysis.recommendations.forEach(rec => {
    if (rec.shortage > 0) {
      decisionCards.push({
        id: `DEC-ALLOC-${rec.sku}`,
        severity: 'Critical',
        severityRank: 1,
        category: 'Inventory Allocation',
        title: `Urgent Stock Contention on ${rec.productName} (${rec.sku})`,
        entityId: rec.primaryBeneficiary.orderId,
        sku: rec.sku,
        timestamp: 'Just now',
        observe: `Order #${rec.primaryBeneficiary.orderId} (${rec.primaryBeneficiary.customerTier}) needs ${rec.primaryBeneficiary.requiredQty} units. Only ${rec.availableStock} units available in stock. Competing order #${rec.displacedOrders[0]?.orderId || 'ORD-102'} is also waiting for ${rec.displacedOrders[0]?.requiredQty || 5} units.`,
        analyze: `Simultaneous order contention causes SLA breach risk within 45 minutes for VIP customer. Total demand is ${rec.totalDemand} against ${rec.availableStock} on-hand.`,
        decide: `Allocate all ${rec.availableStock} available units to urgent Order #${rec.primaryBeneficiary.orderId}. Backorder remaining units and trigger immediate supplier purchase order for ${rec.recommendedAction.suggestedPOQty} units.`,
        action: {
          actionId: 'EXECUTE_SMART_ALLOCATION',
          label: `Apply Smart Allocation (${rec.availableStock} to #${rec.primaryBeneficiary.orderId})`,
          sku: rec.sku,
          orderId: rec.primaryBeneficiary.orderId,
          suggestedPOQty: rec.recommendedAction.suggestedPOQty
        }
      });

      nextBestActions.push({
        id: `NBA-ALLOC-${rec.sku}`,
        rank: 1,
        title: `Resolve Order #${rec.primaryBeneficiary.orderId} stock shortage`,
        description: `Allocate ${rec.availableStock} available ${rec.productName} to VIP order #${rec.primaryBeneficiary.orderId}.`,
        impact: 'Prevents $12.5k VIP SLA breach penalty',
        actionId: 'EXECUTE_SMART_ALLOCATION',
        sku: rec.sku,
        orderId: rec.primaryBeneficiary.orderId,
        suggestedPOQty: rec.recommendedAction.suggestedPOQty
      });
    }
  });

  // 2. EVALUATE BOTTLENECKS & FLOW CONGESTION
  const bottleneckAnalysis = analyzeBottlenecks(orders, workers);
  bottleneckAnalysis.remediations.forEach(remedy => {
    if (remedy.recommendedAction) {
      decisionCards.push({
        id: `DEC-BOTTLENECK-${remedy.stageId}`,
        severity: 'Attention',
        severityRank: 3,
        category: 'Workforce & Flow',
        title: `${remedy.stageName} Bottleneck Detected (+${Math.round((remedy.delayMultiplier - 1) * 100)}% Delay)`,
        entityId: remedy.stageId,
        sku: 'ALL',
        timestamp: '5 min ago',
        observe: `${remedy.diagnosis}`,
        analyze: `High volume of multi-item orders created a local queue. Packing cycle times are spiking while idle picking capacity exists in adjacent zones.`,
        decide: `Divert idle picker ${remedy.recommendedAction.workerName} to ${remedy.recommendedAction.targetStation} for the next 45 minutes to clear backlog.`,
        action: {
          actionId: 'EXECUTE_WORKFORCE_DIVERSION',
          label: `Divert ${remedy.recommendedAction.workerName} to Packing`,
          workerName: remedy.recommendedAction.workerName,
          targetStation: remedy.recommendedAction.targetStation
        }
      });

      nextBestActions.push({
        id: `NBA-BOTTLENECK-${remedy.stageId}`,
        rank: 3,
        title: `Reinforce Packing Station 2 with ${remedy.recommendedAction.workerName}`,
        description: `Clear 14 pending packing orders before scheduled carrier pickup window.`,
        impact: remedy.recommendedAction.expectedThroughputGain,
        actionId: 'EXECUTE_WORKFORCE_DIVERSION',
        workerName: remedy.recommendedAction.workerName,
        targetStation: remedy.recommendedAction.targetStation
      });
    }
  });

  // 3. EVALUATE PREDICTIVE REORDER & REPLENISHMENT
  const reorderAnalysis = analyzeInventoryReorderNeeds(products, orders);
  reorderAnalysis.recommendations.forEach(reorder => {
    if (reorder.urgency === 'Critical' || reorder.urgency === 'High') {
      decisionCards.push({
        id: `DEC-REORDER-${reorder.sku}`,
        severity: reorder.urgency === 'Critical' ? 'Critical' : 'Warning',
        severityRank: reorder.urgency === 'Critical' ? 1 : 2,
        category: 'Procurement & Safety Stock',
        title: `${reorder.urgency} Replenishment Required: ${reorder.productName}`,
        entityId: reorder.sku,
        sku: reorder.sku,
        timestamp: '12 min ago',
        observe: `Current stock is ${reorder.currentStock} units (Safety Level: ${reorder.safetyStock}, Pending Demand: ${reorder.pendingDemand} units). Estimated stockout in ${reorder.hoursUntilStockout} hrs.`,
        analyze: `Lead time is ${reorder.leadTimeDays} days. Failure to reorder now will cause recurring stockouts for 8 upcoming scheduled customer shipments.`,
        decide: `Generate expedited Purchase Order for ${reorder.suggestedOrderQty} units to ${reorder.vendor} (Est. cost: $${reorder.estimatedCost.toLocaleString()}).`,
        action: {
          actionId: 'GENERATE_PURCHASE_ORDER',
          label: `Create Expedited PO (${reorder.suggestedOrderQty} units)`,
          sku: reorder.sku,
          suggestedQty: reorder.suggestedOrderQty,
          vendor: reorder.vendor,
          estimatedCost: reorder.estimatedCost
        }
      });

      nextBestActions.push({
        id: `NBA-REORDER-${reorder.sku}`,
        rank: 2,
        title: `Replenish ${reorder.productName} (${reorder.sku})`,
        description: `Issue PO for ${reorder.suggestedOrderQty} units to prevent stockout in ${reorder.hoursUntilStockout}h.`,
        impact: `Protects $${Math.round(reorder.estimatedCost * 1.4).toLocaleString()} in pipeline revenue`,
        actionId: 'GENERATE_PURCHASE_ORDER',
        sku: reorder.sku,
        suggestedQty: reorder.suggestedOrderQty,
        vendor: reorder.vendor,
        estimatedCost: reorder.estimatedCost
      });
    }
  });

  // 4. EVALUATE ACTIVE EXCEPTIONS (e.g. Damaged Items in Bin)
  exceptions.filter(e => e.status !== 'Resolved').forEach(exc => {
    if (exc.type === 'Damaged Stock in Bin') {
      decisionCards.push({
        id: `DEC-EXC-${exc.id}`,
        severity: exc.severity === 'Critical' ? 'Critical' : 'Warning',
        severityRank: exc.severity === 'Critical' ? 1 : 2,
        category: 'Quality & Integrity',
        title: exc.title,
        entityId: exc.entityId,
        sku: exc.sku,
        timestamp: '20 min ago',
        observe: exc.description,
        analyze: `${exc.rootCause} If not quarantined, damaged units may be picked accidentally and cause customer return.`,
        decide: `${exc.recommendedAction.details}`,
        action: {
          actionId: 'QUARANTINE_DAMAGED_ITEM',
          label: 'Quarantine to Bin Q-01 & Sync Inventory',
          exceptionId: exc.id,
          sku: exc.sku
        }
      });

      nextBestActions.push({
        id: `NBA-EXC-${exc.id}`,
        rank: 4,
        title: `Quarantine damaged stock in ${exc.entityId}`,
        description: `Move 1 damaged unit to quarantine bin and re-sync available count.`,
        impact: 'Prevents defective shipment and return RMA cost',
        actionId: 'QUARANTINE_DAMAGED_ITEM',
        exceptionId: exc.id,
        sku: exc.sku
      });
    }
  });

  // 5. EVALUATE READY FOR DISPATCH / STAGING
  const readyOrders = orders.filter(o => o.status === 'Quality Check' || o.status === 'Ready for Dispatch');
  if (readyOrders.length > 0) {
    decisionCards.push({
      id: 'DEC-DISPATCH-READY',
      severity: 'Recommendation',
      severityRank: 4,
      category: 'Outbound Logistics',
      title: `${readyOrders.length} Verified Orders Staged for Carrier Pickup`,
      entityId: 'DOCK-01-02',
      sku: 'ALL',
      timestamp: 'Just now',
      observe: `${readyOrders.length} customer orders have passed QA inspection and weight check. FedEx/AirExpress pickup is in 40 minutes.`,
      analyze: `Immediate carrier handover maximizes on-time dispatch SLA score from 94% to 99%.`,
      decide: `Generate master shipping manifests and authorize loading onto Dock 01 and Dock 02.`,
      action: {
        actionId: 'DISPATCH_ALL_READY',
        label: `Dispatch & Manifest ${readyOrders.length} Ready Orders`,
        orderIds: readyOrders.map(o => o.id)
      }
    });

    nextBestActions.push({
      id: 'NBA-DISPATCH',
      rank: 5,
      title: `Dispatch ${readyOrders.length} QA-cleared orders to Carrier Docks`,
      description: `Generate shipping labels and manifest for immediate courier transfer.`,
      impact: 'Secures 100% on-time daily dispatch SLA',
      actionId: 'DISPATCH_ALL_READY',
      orderIds: readyOrders.map(o => o.id)
    });
  }

  // Sort decision cards by severity rank
  const sortedCards = decisionCards.sort((a, b) => a.severityRank - b.severityRank);
  const sortedNBA = nextBestActions.sort((a, b) => a.rank - b.rank);

  return {
    decisionCards: sortedCards,
    nextBestActions: sortedNBA,
    summaryCounts: {
      critical: sortedCards.filter(c => c.severity === 'Critical').length,
      warning: sortedCards.filter(c => c.severity === 'Warning').length,
      attention: sortedCards.filter(c => c.severity === 'Attention').length,
      recommendation: sortedCards.filter(c => c.severity === 'Recommendation').length
    }
  };
}
