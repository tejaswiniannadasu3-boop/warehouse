// Dynamic Multi-Factor Order Prioritization Engine

export function calculateOrderPriority(order, products = []) {
  // 1. Urgency Level Weight: 35%
  let urgencyScore = 40;
  if (order.urgencyLevel === 'Urgent') urgencyScore = 100;
  else if (order.urgencyLevel === 'High') urgencyScore = 75;
  else if (order.urgencyLevel === 'Normal') urgencyScore = 40;
  else if (order.urgencyLevel === 'Low') urgencyScore = 15;

  // 2. SLA Deadline Remaining Weight: 25%
  let slaScore = 30;
  const now = Date.now();
  const deadline = new Date(order.slaDeadline).getTime();
  const minutesRemaining = Math.max(0, (deadline - now) / 60000);

  if (minutesRemaining <= 30) slaScore = 100;
  else if (minutesRemaining <= 60) slaScore = 90;
  else if (minutesRemaining <= 120) slaScore = 75;
  else if (minutesRemaining <= 240) slaScore = 55;
  else if (minutesRemaining <= 480) slaScore = 40;
  else slaScore = 20;

  // 3. Customer Priority Tier Weight: 20%
  let customerScore = 35;
  if (order.customerTier === 'VIP') customerScore = 100;
  else if (order.customerTier === 'Enterprise') customerScore = 75;
  else if (order.customerTier === 'Standard') customerScore = 35;

  // 4. Waiting Time in Queue Weight: 10%
  const createdAt = new Date(order.createdAt).getTime();
  const minutesWaiting = Math.max(0, (now - createdAt) / 60000);
  const waitScore = Math.min(100, Math.round((minutesWaiting / 120) * 100));

  // 5. Stock Readiness Weight: 10%
  let stockScore = 100;
  let totalRequired = 0;
  let totalAvailable = 0;

  if (order.items && order.items.length > 0) {
    for (const item of order.items) {
      totalRequired += item.requiredQty;
      const product = products.find(p => p.sku === item.sku);
      if (product) {
        totalAvailable += Math.min(item.requiredQty, product.availableStock);
      }
    }
    const availabilityRatio = totalRequired > 0 ? (totalAvailable / totalRequired) : 1;
    stockScore = Math.round(availabilityRatio * 100);
  }

  // Composite Priority Score Formula
  const finalScore = Math.round(
    (urgencyScore * 0.35) +
    (slaScore * 0.25) +
    (customerScore * 0.20) +
    (waitScore * 0.10) +
    (stockScore * 0.10)
  );

  return {
    score: Math.min(100, Math.max(1, finalScore)),
    urgencyScore,
    slaScore,
    customerScore,
    waitScore,
    stockScore,
    minutesRemaining: Math.round(minutesRemaining),
    minutesWaiting: Math.round(minutesWaiting),
    priorityTier: finalScore >= 80 ? 'CRITICAL' : finalScore >= 60 ? 'HIGH' : finalScore >= 40 ? 'NORMAL' : 'LOW'
  };
}

export function sortOrdersByPriority(orders, products) {
  return [...orders].map(order => {
    const priority = calculateOrderPriority(order, products);
    return {
      ...order,
      priorityScore: priority.score,
      priorityTier: priority.priorityTier,
      priorityDetails: priority
    };
  }).sort((a, b) => b.priorityScore - a.priorityScore);
}
