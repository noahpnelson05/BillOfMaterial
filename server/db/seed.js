import { getDb } from './database.js';

const db = getDb();

const parts = [
  // Lumber
  { sku: 'LBR-2x6x16', name: '2x6x16 Pressure Treated Lumber', description: 'PT lumber for decking and framing', category: 'Lumber', unit_of_measure: 'ea', unit_cost: 18.50 },
  { sku: 'LBR-2x8x16', name: '2x8x16 Pressure Treated Lumber', description: 'PT lumber for joists and beams', category: 'Lumber', unit_of_measure: 'ea', unit_cost: 24.75 },
  { sku: 'LBR-4x6x16', name: '4x6x16 Pressure Treated Post', description: 'PT post for dock framing', category: 'Lumber', unit_of_measure: 'ea', unit_cost: 42.00 },
  { sku: 'LBR-6x6x8', name: '6x6x8 Pressure Treated Post', description: 'Heavy duty PT post', category: 'Lumber', unit_of_measure: 'ea', unit_cost: 38.50 },

  // Decking
  { sku: 'DK-5/4x6x16', name: '5/4x6x16 Composite Decking', description: 'Gray composite deck board', category: 'Decking', unit_of_measure: 'ea', unit_cost: 32.00 },
  { sku: 'DK-5/4x6x12', name: '5/4x6x12 Composite Decking', description: 'Gray composite deck board', category: 'Decking', unit_of_measure: 'ea', unit_cost: 24.00 },

  // Flotation
  { sku: 'FLT-2448', name: 'Flotation Billet 24"x48"', description: 'EPS foam flotation billet, 24x48x12 inches', category: 'Flotation', unit_of_measure: 'ea', unit_cost: 85.00 },
  { sku: 'FLT-2460', name: 'Flotation Billet 24"x60"', description: 'EPS foam flotation billet, 24x60x12 inches', category: 'Flotation', unit_of_measure: 'ea', unit_cost: 105.00 },
  { sku: 'FLT-SHELL', name: 'Flotation Billet Shell/Enclosure', description: 'HDPE shell for enclosing flotation billets', category: 'Flotation', unit_of_measure: 'ea', unit_cost: 65.00 },

  // Fasteners
  { sku: 'FST-LG3.5', name: '3.5" Structural Lag Screws (50 ct)', description: 'Stainless structural lag screws', category: 'Fasteners', unit_of_measure: 'box', unit_cost: 28.00 },
  { sku: 'FST-SS3', name: '3" Stainless Deck Screws (5 lb)', description: 'Type 316 SS deck screws', category: 'Fasteners', unit_of_measure: 'box', unit_cost: 42.00 },
  { sku: 'FST-HB58', name: '5/8" Galv Carriage Bolts w/ Nuts (25 ct)', description: 'Hot-dip galvanized, 5/8" x 6"', category: 'Fasteners', unit_of_measure: 'box', unit_cost: 35.00 },

  // Hardware
  { sku: 'HW-CLEAT24', name: 'Dock Cleat 24"', description: 'Aluminum dock cleat, 24 inch', category: 'Hardware', unit_of_measure: 'ea', unit_cost: 55.00 },
  { sku: 'HW-HINGE', name: 'Aluminum Gangway Hinge', description: 'Heavy duty aluminum hinge for gangway/ramp', category: 'Hardware', unit_of_measure: 'ea', unit_cost: 78.00 },
  { sku: 'HW-BUMPER6', name: 'Dock Bumper 6"x12"', description: 'Rubber dock bumper', category: 'Hardware', unit_of_measure: 'ea', unit_cost: 22.00 },

  // Anchoring
  { sku: 'ANC-PIPE2', name: '2" Galv Steel Pipe 10ft', description: 'Schedule 40 galvanized pipe for pipe piling', category: 'Anchoring', unit_of_measure: 'ea', unit_cost: 95.00 },
  { sku: 'ANC-AUGER12', name: '12" Helical Screw Anchor', description: 'Helical screw anchor with 3" shaft', category: 'Anchoring', unit_of_measure: 'ea', unit_cost: 185.00 },
];

const insert = db.prepare(`
  INSERT OR IGNORE INTO parts (sku, name, description, category, unit_of_measure, unit_cost)
  VALUES (@sku, @name, @description, @category, @unit_of_measure, @unit_cost)
`);

const insertMany = db.transaction((parts) => {
  for (const part of parts) {
    insert.run(part);
  }
});

insertMany(parts);
console.log(`Seeded ${parts.length} parts into the parts library.`);
