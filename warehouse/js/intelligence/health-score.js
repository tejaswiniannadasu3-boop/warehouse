// Warehouse Operational Health Score Calculator (0 - 100 Index)

export function calculateWarehouseHealth(state) {
  const { products = [], orders = [], exceptions = [], workers = [] } = state;

  // 1. Inventory Availability Score (25% Weight)
  const totalSkus = products.length;
  const inStockSkus = products.filter(p => p.availableStock >= p.minSafetyStock).length;
  const lowStockSkus = products.filter(p => p.availableStock > 0 && p.availableStock < p.minSafetyStock).length;
  const outOfStockSkus = products.filter(p => p.availableStock === 0).length;

  let inventoryScore = 100;
  if (totalSkus > 0) {
    inventoryScore = Math.round(((inStockSkus * 1.0 + lowStockSkus * 0.5) / totalSkus) * 100);
  }

  // 2. SLA On-Time Fulfillment Readiness (25% Weight)
  const activeOrders = orders.filter(o => o.status !== 'Dispatched');
  const now = Date.now();
  let onTimeScore = 100;
  if (activeOrders.length > 0) {
    let breachedOrNearBreach = 0;
    activeOrders.forEach(o => {
      const remainingMin = (new Date(o.slaDeadline).getTime() - now) / 60000;
      if (remainingMin <= 0) breachedOrNearBreach += 1.0;
      else if (remainingMin <= 45 && (o.stage === 'Allocation' || o.stage === 'Picking')) breachedOrNearBreach += 0.5;
    });
    onTimeScore = Math.max(20, Math.round(100 - (breachedOrNearBreach / activeOrders.length) * 100));
  }

  // 3. Picking Efficiency & Velocity (15% Weight)
  const pickers = workers.filter(w => w.role === 'Picker');
  const avgPickerEfficiency = pickers.length > 0
    ? Math.round(pickers.reduce((acc, w) => acc + (w.efficiencyScore || 90), 0) / pickers.length)
    : 90;
  const pickingScore = Math.min(100, avgPickerEfficiency);

  // 4. Packing & QA Throughput (15% Weight)
  const packers = workers.filter(w => w.role === 'Packer' || w.role === 'QA Inspector');
  const avgPackerEfficiency = packers.length > 0
    ? Math.round(packers.reduce((acc, w) => acc + (w.efficiencyScore || 88), 0) / packers.length)
    : 88;
  const packingScore = Math.min(100, avgPackerEfficiency);

  // 5. Exception & Error Rate (10% Weight)
  const activeExceptions = exceptions.filter(e => e.status !== 'Resolved');
  let exceptionScore = 100;
  if (activeExceptions.length > 0) {
    const criticalExceptions = activeExceptions.filter(e => e.severity === 'Critical').length;
    const warningExceptions = activeExceptions.filter(e => e.severity === 'Warning').length;
    exceptionScore = Math.max(10, Math.round(100 - (criticalExceptions * 25 + warningExceptions * 10)));
  }

  // 6. Stock Integrity & Damage Rate (10% Weight)
  const totalUnits = products.reduce((acc, p) => acc + p.availableStock + p.reservedStock + p.damagedStock, 0);
  const totalDamagedUnits = products.reduce((acc, p) => acc + p.damagedStock, 0);
  const damageRatio = totalUnits > 0 ? (totalDamagedUnits / totalUnits) : 0;
  const integrityScore = Math.max(30, Math.round((1 - damageRatio * 10) * 100));

  // Overall Composite Score
  const compositeScore = Math.round(
    (inventoryScore * 0.25) +
    (onTimeScore * 0.25) +
    (pickingScore * 0.15) +
    (packingScore * 0.15) +
    (exceptionScore * 0.10) +
    (integrityScore * 0.10)
  );

  let ratingLabel = 'Excellent';
  let ratingClass = 'success';
  if (compositeScore < 60) {
    ratingLabel = 'Critical Attention Required';
    ratingClass = 'critical';
  } else if (compositeScore < 80) {
    ratingLabel = 'Fair - Bottlenecks Present';
    ratingClass = 'warning';
  } else if (compositeScore < 90) {
    ratingLabel = 'Good Operational Health';
    ratingClass = 'info';
  }

  return {
    score: compositeScore,
    ratingLabel,
    ratingClass,
    dimensions: [
      { name: 'Inventory Availability', score: inventoryScore, weight: '25%', status: inventoryScore >= 80 ? 'good' : 'warn' },
      { name: 'SLA On-Time Readiness', score: onTimeScore, weight: '25%', status: onTimeScore >= 80 ? 'good' : 'warn' },
      { name: 'Picking Efficiency', score: pickingScore, weight: '15%', status: pickingScore >= 85 ? 'good' : 'warn' },
      { name: 'Packing & QA Flow', score: packingScore, weight: '15%', status: packingScore >= 85 ? 'good' : 'warn' },
      { name: 'Exception Control', score: exceptionScore, weight: '10%', status: exceptionScore >= 70 ? 'good' : 'critical' },
      { name: 'Stock Integrity', score: integrityScore, weight: '10%', status: integrityScore >= 90 ? 'good' : 'warn' }
    ]
  };
}
