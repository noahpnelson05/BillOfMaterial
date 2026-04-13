import { jsPDF } from 'jspdf';
import { applyPlugin } from 'jspdf-autotable';
applyPlugin(jsPDF);
import { getDb } from '../db/database.js';

export async function exportProjectPdf(projectId) {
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

  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'letter' });

  // Header
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('Bill of Materials', 14, 18);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(`Project: ${project.name}`, 14, 26);
  if (project.client_name) doc.text(`Client: ${project.client_name}`, 14, 32);
  if (project.location) doc.text(`Location: ${project.location}`, 14, project.client_name ? 38 : 32);

  const statusY = project.client_name && project.location ? 44 : project.client_name || project.location ? 38 : 32;
  doc.text(`Status: ${project.status.replace('_', ' ')}`, 14, statusY);
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, statusY + 6);

  // BOM table
  doc.autoTable({
    startY: statusY + 14,
    head: [['SKU', 'Part Name', 'Category', 'UoM', 'Qty', 'Unit Cost', 'Line Total', 'Notes']],
    body: items.map(i => [
      i.sku || '',
      i.part_name,
      i.category,
      i.unit_of_measure,
      i.quantity,
      `$${i.effective_unit_cost.toFixed(2)}`,
      `$${i.line_total.toFixed(2)}`,
      i.notes || '',
    ]),
    foot: [['', '', '', '', `${items.length} items`, '', `$${totalCost.toFixed(2)}`, '']],
    styles: { fontSize: 9 },
    headStyles: { fillColor: [30, 64, 175], textColor: 255 },
    footStyles: { fillColor: [243, 244, 246], textColor: [17, 24, 39], fontStyle: 'bold' },
    columnStyles: {
      4: { halign: 'right' },
      5: { halign: 'right' },
      6: { halign: 'right' },
    },
  });

  return Buffer.from(doc.output('arraybuffer'));
}
