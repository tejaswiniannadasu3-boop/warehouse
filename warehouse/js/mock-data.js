// Comprehensive Realistic Dataset for Smart Warehouse Operations

export const INITIAL_PRODUCTS = [
  {
    id: 'PROD-001',
    sku: 'SKU-1001',
    name: 'Pro Ultrabook Laptop 16"',
    category: 'Electronics',
    unitCost: 1250,
    availableStock: 7, // Set to 7 to demonstrate Urgent (10) vs Normal (5) contention!
    reservedStock: 0,
    damagedStock: 1,
    inTransitStock: 25,
    minSafetyStock: 10,
    maxCapacity: 50,
    dailyDemand: 6.5,
    leadTimeDays: 3,
    primaryBin: 'A-01-02',
    secondaryBins: ['C-02-04'],
    weightKg: 1.8,
    dimensionsCm: { l: 36, w: 25, h: 2 },
    velocity: 'Fast',
    barcode: '8901234567890'
  },
  {
    id: 'PROD-002',
    sku: 'SKU-1002',
    name: 'Ultra-Wide 34" Curved Monitor 144Hz',
    category: 'Electronics',
    unitCost: 480,
    availableStock: 18,
    reservedStock: 4,
    damagedStock: 0,
    inTransitStock: 10,
    minSafetyStock: 8,
    maxCapacity: 40,
    dailyDemand: 3.2,
    leadTimeDays: 4,
    primaryBin: 'A-02-01',
    secondaryBins: ['C-01-02'],
    weightKg: 7.5,
    dimensionsCm: { l: 82, w: 45, h: 22 },
    velocity: 'Fast',
    barcode: '8901234567891'
  },
  {
    id: 'PROD-003',
    sku: 'SKU-1003',
    name: 'Wireless Mechanical RGB Keyboard',
    category: 'Peripherals',
    unitCost: 95,
    availableStock: 42,
    reservedStock: 12,
    damagedStock: 2,
    inTransitStock: 0,
    minSafetyStock: 15,
    maxCapacity: 100,
    dailyDemand: 8.0,
    leadTimeDays: 2,
    primaryBin: 'B-01-03',
    secondaryBins: ['B-02-01'],
    weightKg: 0.95,
    dimensionsCm: { l: 38, w: 14, h: 4 },
    velocity: 'Fast',
    barcode: '8901234567892'
  },
  {
    id: 'PROD-004',
    sku: 'SKU-1004',
    name: 'Precision Ergonomic Optical Mouse',
    category: 'Peripherals',
    unitCost: 65,
    availableStock: 65,
    reservedStock: 8,
    damagedStock: 0,
    inTransitStock: 50,
    minSafetyStock: 20,
    maxCapacity: 150,
    dailyDemand: 12.0,
    leadTimeDays: 2,
    primaryBin: 'B-02-02',
    secondaryBins: ['B-03-01'],
    weightKg: 0.14,
    dimensionsCm: { l: 12, w: 7, h: 4 },
    velocity: 'Fast',
    barcode: '8901234567893'
  },
  {
    id: 'PROD-005',
    sku: 'SKU-1005',
    name: 'Executive Ergonomic Mesh Chair',
    category: 'Office Bulk',
    unitCost: 320,
    availableStock: 4, // Critical low stock
    reservedStock: 3,
    damagedStock: 1,
    inTransitStock: 15,
    minSafetyStock: 6,
    maxCapacity: 25,
    dailyDemand: 2.1,
    leadTimeDays: 5,
    primaryBin: 'C-01-01',
    secondaryBins: [],
    weightKg: 18.0,
    dimensionsCm: { l: 68, w: 68, h: 110 },
    velocity: 'Medium',
    barcode: '8901234567894'
  },
  {
    id: 'PROD-006',
    sku: 'SKU-1006',
    name: 'Thunderbolt 4 Multi-Port Docking Hub',
    category: 'Peripherals',
    unitCost: 180,
    availableStock: 22,
    reservedStock: 6,
    damagedStock: 0,
    inTransitStock: 20,
    minSafetyStock: 10,
    maxCapacity: 60,
    dailyDemand: 4.5,
    leadTimeDays: 3,
    primaryBin: 'B-03-02',
    secondaryBins: ['B-04-01'],
    weightKg: 0.45,
    dimensionsCm: { l: 20, w: 8, h: 2.5 },
    velocity: 'Medium',
    barcode: '8901234567895'
  },
  {
    id: 'PROD-007',
    sku: 'SKU-1007',
    name: 'Industrial Rugged Barcode Scanner 2D',
    category: 'Supplies',
    unitCost: 210,
    availableStock: 14,
    reservedStock: 2,
    damagedStock: 0,
    inTransitStock: 0,
    minSafetyStock: 8,
    maxCapacity: 30,
    dailyDemand: 1.8,
    leadTimeDays: 4,
    primaryBin: 'D-01-01',
    secondaryBins: [],
    weightKg: 0.38,
    dimensionsCm: { l: 18, w: 10, h: 7 },
    velocity: 'Slow',
    barcode: '8901234567896'
  },
  {
    id: 'PROD-008',
    sku: 'SKU-1008',
    name: 'High-Speed Thermal Shipping Labels (Box 10k)',
    category: 'Supplies',
    unitCost: 45,
    availableStock: 35,
    reservedStock: 5,
    damagedStock: 0,
    inTransitStock: 40,
    minSafetyStock: 15,
    maxCapacity: 100,
    dailyDemand: 9.0,
    leadTimeDays: 2,
    primaryBin: 'D-02-02',
    secondaryBins: ['D-03-01'],
    weightKg: 4.2,
    dimensionsCm: { l: 30, w: 20, h: 15 },
    velocity: 'Fast',
    barcode: '8901234567897'
  },
  {
    id: 'PROD-009',
    sku: 'SKU-1009',
    name: 'ANC Wireless Noise-Cancelling Headset',
    category: 'Electronics',
    unitCost: 230,
    availableStock: 29,
    reservedStock: 5,
    damagedStock: 0,
    inTransitStock: 20,
    minSafetyStock: 12,
    maxCapacity: 80,
    dailyDemand: 5.5,
    leadTimeDays: 3,
    primaryBin: 'A-03-02',
    secondaryBins: ['A-04-01'],
    weightKg: 0.28,
    dimensionsCm: { l: 22, w: 19, h: 8 },
    velocity: 'Fast',
    barcode: '8901234567898'
  },
  {
    id: 'PROD-010',
    sku: 'SKU-1010',
    name: 'Enterprise Virtual Reality Spatial Headset',
    category: 'Electronics',
    unitCost: 890,
    availableStock: 8,
    reservedStock: 2,
    damagedStock: 1,
    inTransitStock: 10,
    minSafetyStock: 5,
    maxCapacity: 30,
    dailyDemand: 1.2,
    leadTimeDays: 6,
    primaryBin: 'A-04-02',
    secondaryBins: [],
    weightKg: 0.62,
    dimensionsCm: { l: 26, w: 18, h: 12 },
    velocity: 'Medium',
    barcode: '8901234567899'
  }
];

export const INITIAL_ORDERS = [
  {
    id: 'ORD-101',
    customer: 'Apex Enterprise Solutions',
    customerTier: 'VIP', // VIP, Enterprise, Standard
    createdAt: new Date(Date.now() - 45 * 60000).toISOString(),
    slaDeadline: new Date(Date.now() + 45 * 60000).toISOString(), // 45m remaining -> urgent!
    urgencyLevel: 'Urgent', // Urgent, High, Normal, Low
    status: 'Pending Allocation', // Pending Allocation, Allocated, Picking, Packing, Quality Check, Ready for Dispatch, Dispatched, Shortage Exception
    stage: 'Allocation',
    items: [
      { sku: 'SKU-1001', name: 'Pro Ultrabook Laptop 16"', requiredQty: 10, allocatedQty: 0, pickedQty: 0, packedQty: 0, price: 1250 }
    ],
    shippingMethod: 'Same-Day Air Express',
    destination: 'Austin, TX',
    priorityScore: 94,
    notes: 'Critical enterprise rollout deadline - immediate dispatch required.'
  },
  {
    id: 'ORD-102',
    customer: 'TechNexus Retailers',
    customerTier: 'Standard',
    createdAt: new Date(Date.now() - 90 * 60000).toISOString(),
    slaDeadline: new Date(Date.now() + 8 * 3600000).toISOString(), // 8 hours
    urgencyLevel: 'Normal',
    status: 'Pending Allocation',
    stage: 'Allocation',
    items: [
      { sku: 'SKU-1001', name: 'Pro Ultrabook Laptop 16"', requiredQty: 5, allocatedQty: 0, pickedQty: 0, packedQty: 0, price: 1250 }
    ],
    shippingMethod: 'Ground Standard',
    destination: 'Denver, CO',
    priorityScore: 48,
    notes: 'Regular stock replenishment for showroom.'
  },
  {
    id: 'ORD-103',
    customer: 'Quantum Gaming Lounge',
    customerTier: 'Enterprise',
    createdAt: new Date(Date.now() - 35 * 60000).toISOString(),
    slaDeadline: new Date(Date.now() + 2 * 3600000).toISOString(),
    urgencyLevel: 'High',
    status: 'Picking',
    stage: 'Picking',
    items: [
      { sku: 'SKU-1002', name: 'Ultra-Wide 34" Curved Monitor 144Hz', requiredQty: 4, allocatedQty: 4, pickedQty: 2, packedQty: 0, price: 480 },
      { sku: 'SKU-1003', name: 'Wireless Mechanical RGB Keyboard', requiredQty: 4, allocatedQty: 4, pickedQty: 4, packedQty: 0, price: 95 }
    ],
    shippingMethod: 'Priority Freight',
    destination: 'Seattle, WA',
    priorityScore: 82,
    assignedPicker: 'Marcus Vance'
  },
  {
    id: 'ORD-104',
    customer: 'Synthetix BioLabs',
    customerTier: 'Enterprise',
    createdAt: new Date(Date.now() - 120 * 60000).toISOString(),
    slaDeadline: new Date(Date.now() + 4 * 3600000).toISOString(),
    urgencyLevel: 'Normal',
    status: 'Packing',
    stage: 'Packing',
    items: [
      { sku: 'SKU-1005', name: 'Executive Ergonomic Mesh Chair', requiredQty: 2, allocatedQty: 2, pickedQty: 2, packedQty: 0, price: 320 },
      { sku: 'SKU-1006', name: 'Thunderbolt 4 Multi-Port Docking Hub', requiredQty: 2, allocatedQty: 2, pickedQty: 2, packedQty: 2, price: 180 }
    ],
    shippingMethod: 'Express Courier',
    destination: 'Boston, MA',
    priorityScore: 66,
    assignedPacker: 'Elena Rostova'
  },
  {
    id: 'ORD-105',
    customer: 'Global Logistics Hub 4',
    customerTier: 'VIP',
    createdAt: new Date(Date.now() - 60 * 60000).toISOString(),
    slaDeadline: new Date(Date.now() + 90 * 60000).toISOString(),
    urgencyLevel: 'High',
    status: 'Quality Check',
    stage: 'Quality Check',
    items: [
      { sku: 'SKU-1007', name: 'Industrial Rugged Barcode Scanner 2D', requiredQty: 2, allocatedQty: 2, pickedQty: 2, packedQty: 2, price: 210 },
      { sku: 'SKU-1008', name: 'High-Speed Thermal Shipping Labels', requiredQty: 5, allocatedQty: 5, pickedQty: 5, packedQty: 5, price: 45 }
    ],
    shippingMethod: 'Next-Flight Out',
    destination: 'Chicago, IL',
    priorityScore: 88,
    assignedQA: 'David Chen'
  },
  {
    id: 'ORD-106',
    customer: 'Metaverse Studios',
    customerTier: 'VIP',
    createdAt: new Date(Date.now() - 20 * 60000).toISOString(),
    slaDeadline: new Date(Date.now() + 3 * 3600000).toISOString(),
    urgencyLevel: 'Urgent',
    status: 'Allocated',
    stage: 'Picking',
    items: [
      { sku: 'SKU-1010', name: 'Enterprise Virtual Reality Spatial Headset', requiredQty: 2, allocatedQty: 2, pickedQty: 0, packedQty: 0, price: 890 },
      { sku: 'SKU-1009', name: 'ANC Wireless Noise-Cancelling Headset', requiredQty: 2, allocatedQty: 2, pickedQty: 0, packedQty: 0, price: 230 }
    ],
    shippingMethod: 'Express Air',
    destination: 'San Francisco, CA',
    priorityScore: 91
  }
];

export const INITIAL_EXCEPTIONS = [
  {
    id: 'EXC-201',
    type: 'Stock Shortage Contention',
    severity: 'Critical',
    entityId: 'ORD-101',
    sku: 'SKU-1001',
    title: 'Urgent Order Stock Shortage Contention',
    description: 'Order #ORD-101 (VIP) requires 10 units of Ultrabook Laptop, but only 7 units are available. Competing Order #ORD-102 (Standard) is requesting 5 units.',
    rootCause: 'High concurrent demand exceeded immediate on-hand inventory.',
    detectedAt: new Date(Date.now() - 15 * 60000).toISOString(),
    status: 'Action Required', // Action Required, In Progress, Resolved
    recommendedAction: {
      actionId: 'SMART_ALLOCATE_SPLIT',
      title: 'Allocate 7 units to Urgent ORD-101 & Trigger Backorder for remainder',
      details: 'Fulfill 70% of VIP order immediately. Generate PO for remaining 3 units. Queue ORD-102 on backorder queue.'
    }
  },
  {
    id: 'EXC-202',
    type: 'Damaged Stock in Bin',
    severity: 'Warning',
    entityId: 'BIN-A-01-02',
    sku: 'SKU-1001',
    title: 'Damaged Unit Detected During Pre-Pick Inspection',
    description: '1 unit in Bin A-01-02 reported cracked chassis seal during inventory cycle check.',
    rootCause: 'Pallet handling vibration during incoming freight transfer.',
    detectedAt: new Date(Date.now() - 30 * 60000).toISOString(),
    status: 'Action Required',
    recommendedAction: {
      actionId: 'ISOLATE_DAMAGED_TRANSFER',
      title: 'Move unit to Quarantine Bin Q-01 & update system count',
      details: 'Quarantine damaged unit and decrement active saleable inventory.'
    }
  },
  {
    id: 'EXC-203',
    type: 'Packing Stage Bottleneck',
    severity: 'Attention',
    entityId: 'STATION-PACK-02',
    sku: 'ALL',
    title: 'Packing Station Queue Backlog (+42% vs baseline)',
    description: 'Average packing time per order increased from 4.5m to 9.2m due to bulky carton assembling on Station 2.',
    rootCause: 'Heavy volume of multi-item fragile orders queued simultaneously.',
    detectedAt: new Date(Date.now() - 25 * 60000).toISOString(),
    status: 'Action Required',
    recommendedAction: {
      actionId: 'REALLOCATE_PICKER_TO_PACK',
      title: 'Divert 1 Picker (Sarah Lin) to Packing Station 2',
      details: 'Temporarily reinforce packing throughput to clear queue before 12:00 carrier cutoff.'
    }
  }
];

export const WAREHOUSE_ZONES = [
  { id: 'ZONE-A', name: 'Zone A: High-Tech Electronics', aisles: ['A-01', 'A-02', 'A-03', 'A-04'], color: '#38bdf8', x: 50, y: 50, width: 220, height: 180 },
  { id: 'ZONE-B', name: 'Zone B: Peripherals & Accessories', aisles: ['B-01', 'B-02', 'B-03', 'B-04'], color: '#818cf8', x: 300, y: 50, width: 220, height: 180 },
  { id: 'ZONE-C', name: 'Zone C: Bulk Pallets & Furniture', aisles: ['C-01', 'C-02', 'C-03', 'C-04'], color: '#fb923c', x: 550, y: 50, width: 220, height: 180 },
  { id: 'ZONE-D', name: 'Zone D: Supplies & Packaging', aisles: ['D-01', 'D-02', 'D-03', 'D-04'], color: '#34d399', x: 50, y: 260, width: 220, height: 180 },
  { id: 'ZONE-E', name: 'Zone E: Packing & QA Stations', stations: ['Pack-1', 'Pack-2', 'QA-1', 'QA-2'], color: '#f472b6', x: 300, y: 260, width: 220, height: 180 },
  { id: 'ZONE-F', name: 'Zone F: Outbound Dispatch Docks', docks: ['Dock-01', 'Dock-02', 'Dock-03', 'Dock-04'], color: '#a78bfa', x: 550, y: 260, width: 220, height: 180 }
];

export const WAREHOUSE_WORKERS = [
  { id: 'W-01', name: 'Marcus Vance', role: 'Picker', status: 'Active Picking', currentZone: 'Zone A', efficiencyScore: 94, tasksCompletedToday: 38 },
  { id: 'W-02', name: 'Sarah Lin', role: 'Picker', status: 'Idle', currentZone: 'Zone B', efficiencyScore: 91, tasksCompletedToday: 42 },
  { id: 'W-03', name: 'Elena Rostova', role: 'Packer', status: 'Active Packing', currentZone: 'Zone E', efficiencyScore: 89, tasksCompletedToday: 45 },
  { id: 'W-04', name: 'David Chen', role: 'QA Inspector', status: 'Active QA', currentZone: 'Zone E', efficiencyScore: 98, tasksCompletedToday: 51 },
  { id: 'W-05', name: 'Jamal Washington', role: 'Dispatcher', status: 'Active Staging', currentZone: 'Zone F', efficiencyScore: 95, tasksCompletedToday: 60 }
];
