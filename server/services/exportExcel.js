import * as XLSX from 'xlsx';
import { getDb } from '../db/database.js';

export function exportProjectExcel(projectId) {
  const db = getDb();

  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(projectId);
  if (!project) throw new Error('Project not found');

  const items = db.prepare(`
    SELECT
      pa.sku,
      pa.name AS part_name,
      pa.category,
      pa.unit_of_measure,
      bi.quantity,
      COALESCE(bi.unit_cost_override, pa.unit_cost) AS effective_unit_cost,
      bi.quantity * COALESCE(bi.unit_cost_override, pa.unit_cost) AS line_total,
      bi.notes
    FROM bom_items bi
    JOIN parts pa ON pa.id = bi.part_id
    WHERE bi.project_id = ?
    ORDER BY bi.sort_order, bi.id
  `).all(projectId);

  const totalCost = items.reduce((sum, i) => sum + i.line_total, 0);

  // Build rows
  const headerMeta = [
    ['Bill of Materials'],
    [`Project: ${project.name}`],
    project.client_name ? [`Client: ${project.client_name}`] : null,
    project.location ? [`Location: ${project.location}`] : null,
    [`Status: ${project.status}`],
    [`Generated: ${new Date().toLocaleDateString()}`],
    [],
    ['SKU', 'Part Name', 'Category', 'Unit', 'Qty', 'Unit Cost', 'Line Total', 'Notes'],
  ].filter(Boolean);

  const dataRows = items.map(i => [
    i.sku || '',
    i.part_name,
    i.category,
    i.unit_of_measure,
    i.quantity,
    i.effective_unit_cost,
    i.line_total,
    i.notes || '',
  ]);

  const totalRow = ['', '', '', '', `${items.length} items`, '', totalCost, ''];

  const allRows = [...headerMeta, ...dataRows, [], totalRow];

  const ws = XLSX.utils.aoa_to_sheet(allRows);

  // Column widths
  ws['!cols'] = [
    { wch: 16 },  // SKU
    { wch: 36 },  // Part Name
    { wch: 14 },  // Category
    { wch: 8 },   // Unit
    { wch: 8 },   // Qty
    { wch: 12 },  // Unit Cost
    { wch: 12 },  // Line Total
    { wch: 30 },  // Notes
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'BOM');

  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}
