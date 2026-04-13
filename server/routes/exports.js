import { Router } from 'express';
import { exportProjectPdf } from '../services/exportPdf.js';
import { exportProjectExcel } from '../services/exportExcel.js';

const router = Router();

router.get('/projects/:id/export/pdf', async (req, res) => {
  try {
    const buffer = await exportProjectPdf(req.params.id);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="bom-project-${req.params.id}.pdf"`);
    res.send(buffer);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/projects/:id/export/excel', (req, res) => {
  try {
    const buffer = exportProjectExcel(req.params.id);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="bom-project-${req.params.id}.xlsx"`);
    res.send(buffer);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
