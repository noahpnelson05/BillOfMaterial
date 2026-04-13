import { Router } from 'express';
import { getDb } from '../db/database.js';

const router = Router();

// List all parts with optional ?q= search and ?category= filter
router.get('/parts', (req, res) => {
  try {
    const db = getDb();
    const { q, category } = req.query;
    let sql = 'SELECT * FROM parts WHERE 1=1';
    const params = [];

    if (q) {
      sql += ' AND (name LIKE ? OR sku LIKE ? OR description LIKE ?)';
      const like = `%${q}%`;
      params.push(like, like, like);
    }
    if (category) {
      sql += ' AND category = ?';
      params.push(category);
    }
    sql += ' ORDER BY category, name';

    const rows = db.prepare(sql).all(...params);
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Create a part
router.post('/parts', (req, res) => {
  try {
    const db = getDb();
    const { sku, name, description, category, unit_of_measure, unit_cost } = req.body;
    if (!name) return res.status(400).json({ error: 'name is required' });

    const result = db.prepare(`
      INSERT INTO parts (sku, name, description, category, unit_of_measure, unit_cost)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      sku || null,
      name,
      description || null,
      category || 'General',
      unit_of_measure || 'ea',
      unit_cost != null ? Number(unit_cost) : 0
    );
    const part = db.prepare('SELECT * FROM parts WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(part);
  } catch (e) {
    if (e.message.includes('UNIQUE')) {
      return res.status(409).json({ error: `SKU "${req.body.sku}" already exists` });
    }
    res.status(500).json({ error: e.message });
  }
});

// Get a single part
router.get('/parts/:id', (req, res) => {
  try {
    const db = getDb();
    const part = db.prepare('SELECT * FROM parts WHERE id = ?').get(req.params.id);
    if (!part) return res.status(404).json({ error: 'Part not found' });
    res.json(part);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Update a part
router.put('/parts/:id', (req, res) => {
  try {
    const db = getDb();
    const existing = db.prepare('SELECT * FROM parts WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Part not found' });

    const { sku, name, description, category, unit_of_measure, unit_cost } = req.body;

    db.prepare(`
      UPDATE parts
      SET sku = ?, name = ?, description = ?, category = ?, unit_of_measure = ?, unit_cost = ?
      WHERE id = ?
    `).run(
      sku !== undefined ? (sku || null) : existing.sku,
      name ?? existing.name,
      description !== undefined ? description : existing.description,
      category ?? existing.category,
      unit_of_measure ?? existing.unit_of_measure,
      unit_cost != null ? Number(unit_cost) : existing.unit_cost,
      req.params.id
    );
    const updated = db.prepare('SELECT * FROM parts WHERE id = ?').get(req.params.id);
    res.json(updated);
  } catch (e) {
    if (e.message.includes('UNIQUE')) {
      return res.status(409).json({ error: `SKU "${req.body.sku}" already exists` });
    }
    res.status(500).json({ error: e.message });
  }
});

// Delete a part — 409 if referenced in any BOM
router.delete('/parts/:id', (req, res) => {
  try {
    const db = getDb();
    const inUse = db.prepare('SELECT COUNT(*) as cnt FROM bom_items WHERE part_id = ?').get(req.params.id);
    if (inUse.cnt > 0) {
      return res.status(409).json({ error: 'Part is used in one or more BOMs and cannot be deleted.' });
    }
    const result = db.prepare('DELETE FROM parts WHERE id = ?').run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Part not found' });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
