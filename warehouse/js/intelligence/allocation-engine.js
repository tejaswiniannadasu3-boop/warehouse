// Smart Inventory Allocation Engine & Shortage Resolution

import { calculateOrderPriority } from './priority-engine.js';

export function analyzeStockAllocation(orders, products) {
  const pendingOrders = orders.filter(o => o.status === 'Pending Allocation' || o.status === 'Shortage Exception');
  const sortedPending = [...pendingOrders].sort((a, b) => {
    const prioA = calculateOrderPriority(a, products).score;
    const prioB = calculateOrderPriority(b, products).score;
    return prioB - prioA;
  });

  const skuDemandMap = {};
  const allocationRecommendations = [];
  const productStockClone = products.map(p => ({ ...p, tempAvailable: p.availableStock }));

  // Aggregate pending demand per SKU
  sortedPending.forEach(order => {
    order.items.forEach(item => {
      if (!skuDemandMap[item.sku]) {
        skuDemandMap[item.sku] = {
          sku: item.sku,
          name: item.name,
          totalDemand: 0,
          ordersCompeting: []
        };
      }
      skuDemandMap[item.sku].totalDemand += item.requiredQty;
      skuDemandMap[item.sku].ordersCompeting.push({
        orderId: order.id,
        customer: order.customer,
        customerTier: order.customerTier,
        urgency: order.urgencyLevel,
        requiredQty: item.requiredQty,
        orderPriority: calculateOrderPriority(order, products).score
      });
    });
  });

  // Evaluate allocation decisions for each SKU with contention
  Object.keys(skuDemandMap).forEach(sku => {
    const demandInfo = skuDemandMap[sku];
    const product = productStockClone.find(p => p.sku === sku);
    const available = product ? product.tempAvailable : 0;

    if (demandInfo.totalDemand > available) {
      // Stock Contention Detected!
      const topOrder = demandInfo.ordersCompeting[0];
      const lowerOrders = demandInfo.ordersCompeting.slice(1);
      const allocatedToTop = Math.min(available, topOrder.requiredQty);
      const shortageForTop = topOrder.requiredQty - allocatedToTop;
      const totalShortage = demandInfo.totalDemand - available;

      allocationRecommendations.push({
        sku,
        productName: demandInfo.name,
        availableStock: available,
        totalDemand: demandInfo.totalDemand,
        shortage: totalShortage,
        competingOrdersCount: demandInfo.ordersCompeting.length,
        primaryBeneficiary: topOrder,
        displacedOrders: lowerOrders,
        recommendedAction: {
          actionType: 'SMART_PRIORITY_ALLOCATE',
          title: `Smart Allocate ${allocatedToTop} units to Priority #${topOrder.orderId}`,
          description: `Allocate all ${allocatedToTop} available units to urgent ${topOrder.customerTier} order ${topOrder.orderId}. Place ${shortageForTop > 0 ? `${shortageForTop} remaining units and ` : ''}lower-tier orders on automated backorder + trigger supplier replenishment.`,
          allocationBreakdown: [
            {
              orderId: topOrder.orderId,
              customer: topOrder.customer,
              tier: topOrder.customerTier,
              allocatedQty: allocatedToTop,
              backorderQty: shortageForTop,
              status: shortageForTop === 0 ? 'Fully Allocated' : 'Partially Allocated (Ready to Pick Partial)'
            },
            ...lowerOrders.map(lo => ({
              orderId: lo.orderId,
              customer: lo.customer,
              tier: lo.customerTier,
              allocatedQty: 0,
              backorderQty: lo.requiredQty,
              status: 'Backordered (Awaiting Replenishment)'
            }))
          ],
          suggestedPOQty: Math.max(product ? product.minSafetyStock * 2 : 20, totalShortage + 10)
        }
      });
    } else {
      // Stock is fully sufficient
      allocationRecommendations.push({
        sku,
        productName: demandInfo.name,
        availableStock: available,
        totalDemand: demandInfo.totalDemand,
        shortage: 0,
        competingOrdersCount: demandInfo.ordersCompeting.length,
        recommendedAction: {
          actionType: 'AUTO_ALLOCATE_ALL',
          title: `Auto-Allocate 100% for SKU ${sku}`,
          description: `Sufficient on-hand stock (${available} units) to fully satisfy all ${demandInfo.ordersCompeting.length} pending orders.`,
          allocationBreakdown: demandInfo.ordersCompeting.map(o => ({
            orderId: o.orderId,
            customer: o.customer,
            tier: o.customerTier,
            allocatedQty: o.requiredQty,
            backorderQty: 0,
            status: 'Fully Allocated'
          }))
        }
      });
    }
  });

  return {
    skuDemandMap,
    recommendations: allocationRecommendations,
    hasContention: allocationRecommendations.some(r => r.shortage > 0)
  };
}

export function executeSmartAllocation(sku, orders, products) {
  // Returns updated copies of orders and products after applying smart allocation
  const updatedOrders = JSON.parse(JSON.stringify(orders));
  const updatedProducts = JSON.parse(JSON.stringify(products));

  const product = updatedProducts.find(p => p.sku === sku);
  if (!product) return { orders: updatedOrders, products: updatedProducts, success: false };

  let available = product.availableStock;
  const pendingOrdersForSku = updatedOrders
    .filter(o => (o.status === 'Pending Allocation' || o.status === 'Shortage Exception') && o.items.some(i => i.sku === sku))
    .sort((a, b) => calculateOrderPriority(b, updatedProducts).score - calculateOrderPriority(a, updatedProducts).score);

  pendingOrdersForSku.forEach(order => {
    const item = order.items.find(i => i.sku === sku);
    if (!item) return;

    if (available >= item.requiredQty) {
      item.allocatedQty = item.requiredQty;
      product.availableStock -= item.requiredQty;
      product.reservedStock += item.requiredQty;
      available -= item.requiredQty;
      order.status = 'Allocated';
      order.stage = 'Picking';
    } else if (available > 0) {
      item.allocatedQty = available;
      product.reservedStock += available;
      product.availableStock = 0;
      available = 0;
      order.status = 'Allocated'; // Partial allocation ready to pick
      order.stage = 'Picking';
      order.notes = (order.notes || '') + ` [Smart Allocation: ${item.allocatedQty}/${item.requiredQty} units allocated, remainder on backorder]`;
    } else {
      item.allocatedQty = 0;
      order.status = 'Shortage Exception';
      order.notes = (order.notes || '') + ` [Stockout: Awaiting supplier replenishment for ${item.requiredQty} units]`;
    }
  });

  return {
    orders: updatedOrders,
    products: updatedProducts,
    success: true,
    allocatedSku: sku
  };
}
