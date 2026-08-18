// Fulfillment Stage Bottleneck & Throughput Velocity Engine

export function analyzeBottlenecks(orders, workers) {
  // Fulfillment Pipeline Stages:
  // 1. Allocation -> 2. Picking -> 3. Packing -> 4. Quality Check -> 5. Dispatch

  const stages = [
    { id: 'Allocation', name: 'Smart Allocation', targetCycleMin: 2.0, actualCycleMin: 2.5, capacity: 30 },
    { id: 'Picking', name: 'Order Picking', targetCycleMin: 6.0, actualCycleMin: 6.8, capacity: 15 },
    { id: 'Packing', name: 'Packing & Cartonizing', targetCycleMin: 4.5, actualCycleMin: 9.2, capacity: 8 }, // Bottleneck stage!
    { id: 'Quality Check', name: 'QA Verification', targetCycleMin: 3.0, actualCycleMin: 3.2, capacity: 12 },
    { id: 'Dispatch', name: 'Carrier Dispatch', targetCycleMin: 2.0, actualCycleMin: 2.1, capacity: 25 }
  ];

  // Count active orders per stage
  const stageStats = stages.map(stage => {
    const queueOrders = orders.filter(o => {
      if (stage.id === 'Allocation') return o.stage === 'Allocation' || o.status.includes('Allocation') || o.status.includes('Shortage');
      if (stage.id === 'Picking') return o.stage === 'Picking' || o.status === 'Allocated' || o.status === 'Picking';
      if (stage.id === 'Packing') return o.stage === 'Packing' || o.status === 'Packing';
      if (stage.id === 'Quality Check') return o.stage === 'Quality Check' || o.status === 'Quality Check';
      if (stage.id === 'Dispatch') return o.stage === 'Dispatch' || o.status === 'Ready for Dispatch';
      return false;
    });

    const activeWorkerCount = workers.filter(w => {
      if (stage.id === 'Picking') return w.role === 'Picker' && w.status !== 'Idle';
      if (stage.id === 'Packing') return w.role === 'Packer';
      if (stage.id === 'Quality Check') return w.role === 'QA Inspector';
      if (stage.id === 'Dispatch') return w.role === 'Dispatcher';
      return false;
    }).length;

    const queueDepth = queueOrders.length;
    const isDelaySpike = stage.actualCycleMin > stage.targetCycleMin * 1.35;
    const isQueueCongested = queueDepth > 3 && activeWorkerCount < 2;
    const isBottleneck = isDelaySpike || isQueueCongested;

    return {
      ...stage,
      queueDepth,
      activeOrders: queueOrders,
      activeWorkerCount,
      isBottleneck,
      delayMultiplier: Math.round((stage.actualCycleMin / stage.targetCycleMin) * 10) / 10,
      severity: (stage.actualCycleMin > stage.targetCycleMin * 1.7) ? 'Critical' : isBottleneck ? 'Warning' : 'Normal'
    };
  });

  const bottlenecks = stageStats.filter(s => s.isBottleneck);

  // Generate remediation advice
  const remediations = bottlenecks.map(bn => {
    // Look for idle or less utilized workers in adjacent roles
    const idlePickers = workers.filter(w => w.role === 'Picker' && w.status === 'Idle');
    let suggestedReallocation = null;

    if (bn.id === 'Packing' && idlePickers.length > 0) {
      suggestedReallocation = {
        actionType: 'REALLOCATE_WORKFORCE',
        fromRole: 'Picker',
        toRole: 'Packer',
        workerName: idlePickers[0].name,
        targetStation: 'Packing Station 2',
        expectedThroughputGain: '+45% packing clearance rate'
      };
    }

    return {
      stageId: bn.id,
      stageName: bn.name,
      severity: bn.severity,
      queueCount: bn.queueDepth,
      cycleTimeMin: bn.actualCycleMin,
      targetMin: bn.targetCycleMin,
      delayMultiplier: bn.delayMultiplier,
      diagnosis: `${bn.name} is taking ${bn.delayMultiplier}x longer than SLA benchmark with ${bn.queueDepth} orders waiting.`,
      recommendedAction: suggestedReallocation
    };
  });

  return {
    stageStats,
    bottlenecks,
    hasActiveBottleneck: bottlenecks.length > 0,
    remediations
  };
}
