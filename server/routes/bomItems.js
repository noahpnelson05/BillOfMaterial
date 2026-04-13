import { Router } from 'express';
import { getDb } from '../db/database.js';

const router = Router();

const ITEM_SELECT = `
  SELECT
    bi.id,
    bi.project_id,
    bi.part_id,
    bi.quantity,
    bi.unit_cost_override,
    bi.notes,
    bi.sort_order,
    pa.sku,
    pa.name        AS part_name,
    pa.description AS part_description,
    pa.category,
    pa.unit_of_measure,
    pa.unit_cost   AS catalog_unit_cost,
    COALESCE(bi.unit_cost_override, pa.unit_cost) AS effective_unit_cost,
    bi.quantity * COALESCE(bi.unit_cost_override, pa.unit_cost) AS line_total
  FROM bom_items bi
  JOIN parts pa ON pa.id = bi.part_id
`;

// List all BOM items for a project
router.get('/projects/:projectId/items', (req, res) => {
  try {
    const db = getDb();
    const items = db.prepare(ITEM_SELECT + ' WHERE bi.project_id = ? ORDER BY bi.sort_order, bi.id').all(req.params.projectId);
    res.json(items);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Add item to a project BOM
router.post('/projects/:projectId/items', (req, res) => {
  try {
    const db = getDb();
    const { part_id, quantity, unit_cost_override, notes } = req.body;
    if (!part_id) return res.status(400).json({ error: 'part_id is required' });
    if (!quantity || Number(quantity) <= 0) return res.status(400).json({ error: 'quantity must be > 0' });

    const project = db.prepare('SELECT id FROM projects WHERE id = ?').get(req.params.projectId);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const part = db.prepare('SELECT id FROM parts WHERE id = ?').get(part_id);
    if (!part) return res.status(404).json({ error: 'Part not found' });

    const maxOrder = db.prepare(
      'SELECT COALESCE(MAX(sort_order), -1) AS max FROM bom_items WHERE project_id = ?'
    ).get(req.params.projectId);

    const result = db.prepare(`
      INSERT INTO bom_items (project_id, part_id, quantity, unit_cost_override, notes, sort_order)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      req.params.projectId,
      part_id,
      Number(quantity),
      unit_cost_override != null && unit_cost_override !== '' ? Number(unit_cost_override) : null,
      notes || null,
      maxOrder.max + 1
    );

    const item = db.prepare(ITEM_SELECT + ' WHERE bi.id = ?').get(result.lastInsertRowid);
    res.status(201).json(item);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Update a BOM item
router.put('/bom-items/:id', (req, res) => {
  try {
    const db = getDb();
    const existing = db.prepare('SELECT * FROM bom_items WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'BOM item not found' });

    const { quantity, unit_cost_override, notes, sort_order } = req.body;

    db.prepare(`
      UPDATE bom_items
      SET quantity = ?, unit_cost_override = ?, notes = ?, sort_order = ?
      WHERE id = ?
    `).run(
      quantity != null ? Number(quantity) : existing.quantity,
      unit_cost_override !== undefined
        ? (unit_cost_override === '' || unit_cost_override === null ? null : Number(unit_cost_override))
        : existing.unit_cost_override,
      notes !== undefined ? (notes || null) : existing.notes,
      sort_order != null ? Number(sort_order) : existing.sort_order,
      req.params.id
    );

    const updated = db.prepare(ITEM_SELECT + ' WHERE bi.id = ?').get(req.params.id);
    res.json(updated);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Delete a BOM item
router.delete('/bom-items/:id', (req, res) => {
  try {
    const db = getDb();
    const result = db.prepare('DELETE FROM bom_items WHERE id = ?').run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: 'BOM item not found' });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
