import express from 'express';
import cors from 'cors';
import { getDb } from './db/database.js';
import projectsRouter from './routes/projects.js';
import partsRouter from './routes/parts.js';
import bomItemsRouter from './routes/bomItems.js';
import exportsRouter from './routes/exports.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Initialize DB on startup
getDb();

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api', projectsRouter);
app.use('/api', partsRouter);
app.use('/api', bomItemsRouter);
app.use('/api', exportsRouter);

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
