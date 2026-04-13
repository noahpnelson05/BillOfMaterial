import { Router } from 'express';
import { getDb } from '../db/database.js';

const router = Router();

// List all projects with computed total_cost and item_count
router.get('/projects', (req, res) => {
  try {
    const db = getDb();
    const rows = db.prepare(`
      SELECT p.*,
        COALESCE(SUM(bi.quantity * COALESCE(bi.unit_cost_override, pa.unit_cost)), 0) AS total_cost,
        COUNT(bi.id) AS item_count
      FROM projects p
      LEFT JOIN bom_items bi ON bi.project_id = p.id
      LEFT JOIN parts pa     ON pa.id = bi.part_id
      GROUP BY p.id
      ORDER BY p.created_at DESC
    `).all();
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Create a project
router.post('/projects', (req, res) => {
  try {
    const db = getDb();
    const { name, client_name, description, location } = req.body;
    if (!name) return res.status(400).json({ error: 'name is required' });
    const result = db.prepare(`
      INSERT INTO projects (name, client_name, description, location)
      VALUES (?, ?, ?, ?)
    `).run(name, client_name || null, description || null, location || null);
    const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(project);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Get single project
router.get('/projects/:id', (req, res) => {
  try {
    const db = getDb();
    const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    res.json(project);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Update a project
router.put('/projects/:id', (req, res) => {
  try {
    const db = getDb();
    const { name, client_name, description, location, status } = req.body;
    const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    db.prepare(`
      UPDATE projects
      SET name = ?, client_name = ?, description = ?, location = ?, status = ?
      WHERE id = ?
    `).run(
      name ?? project.name,
      client_name !== undefined ? client_name : project.client_name,
      description !== undefined ? description : project.description,
      location !== undefined ? location : project.location,
      status ?? project.status,
      req.params.id
    );
    const updated = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
    res.json(updated);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Delete a project (cascades to bom_items via FK)
router.delete('/projects/:id', (req, res) => {
  try {
    const db = getDb();
    const result = db.prepare('DELETE FROM projects WHERE id = ?').run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Project not found' });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
