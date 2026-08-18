// Predictive Replenishment & Reorder Point (ROP) Engine

export function analyzeInventoryReorderNeeds(products, orders = []) {
  const recommendations = [];

  // Calculate pending demand per SKU from unfulfilled orders
  const pendingDemandMap = {};
  orders.forEach(order => {
    if (order.status !== 'Dispatched') {
      order.items.forEach(item => {
        pendingDemandMap[item.sku] = (pendingDemandMap[item.sku] || 0) + (item.requiredQty - (item.pickedQty || 0));
      });
    }
  });

  products.forEach(product => {
    const pendingDemand = pendingDemandMap[product.sku] || 0;
    const effectiveStock = product.availableStock;
    const dailyDemand = product.dailyDemand || 5.0;
    const leadTime = product.leadTimeDays || 3;
    const safetyStock = product.minSafetyStock || 10;

    // Standard Reorder Point Formula: ROP = (Daily Demand * Lead Time) + Safety Stock
    const reorderPoint = Math.round((dailyDemand * leadTime) + safetyStock);
    
    // Net Position = Available + In-Transit - Pending Demand
    const netPosition = effectiveStock + product.inTransitStock - pendingDemand;

    // Depletion velocity
    const daysUntilStockout = dailyDemand > 0 ? (effectiveStock / dailyDemand) : 99;
    const hoursUntilStockout = Math.max(0, Math.round(daysUntilStockout * 24 * 10) / 10);

    let riskLevel = 'Healthy';
    let urgency = 'Low';

    if (effectiveStock === 0 || (effectiveStock - pendingDemand) < 0) {
      riskLevel = 'Stockout';
      urgency = 'Critical';
    } else if (effectiveStock <= safetyStock || netPosition <= reorderPoint) {
      riskLevel = 'At Risk';
      urgency = 'High';
    } else if (effectiveStock <= reorderPoint * 1.25) {
      riskLevel = 'Approaching Safety Threshold';
      urgency = 'Medium';
    }

    if (riskLevel !== 'Healthy') {
      // Calculate suggested PO quantity to bring stock up to max capacity
      const suggestedOrderQty = Math.max(
        product.minSafetyStock * 3,
        (product.maxCapacity || 50) - (effectiveStock + product.inTransitStock) + pendingDemand
      );

      recommendations.push({
        sku: product.sku,
        productName: product.name,
        category: product.category,
        currentStock: effectiveStock,
        safetyStock,
        reorderPoint,
        pendingDemand,
        inTransitStock: product.inTransitStock,
        netPosition,
        leadTimeDays: leadTime,
        hoursUntilStockout,
        riskLevel,
        urgency,
        suggestedOrderQty: Math.round(suggestedOrderQty),
        estimatedCost: Math.round(suggestedOrderQty * product.unitCost),
        primaryBin: product.primaryBin,
        vendor: product.category === 'Electronics' ? 'Apex Silicon Direct' : product.category === 'Office Bulk' ? 'ErgoSupply International' : 'Global Logistics Hardware Ltd'
      });
    }
  });

  return {
    recommendations: recommendations.sort((a, b) => {
      const urgencyRank = { Critical: 3, High: 2, Medium: 1, Low: 0 };
      return urgencyRank[b.urgency] - urgencyRank[a.urgency];
    }),
    totalAtRiskCount: recommendations.length,
    criticalCount: recommendations.filter(r => r.urgency === 'Critical').length
  };
}
