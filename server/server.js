import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from './config/db.js';
import { UPLOADS_BASE } from './config/storage.js';
import projectRoutes from './routes/projects.js';
import employeeRoutes from './routes/employees.js';
import contractorRoutes from './routes/contractors.js';
import equipmentRoutes from './routes/equipment.js';
import documentRoutes from './routes/documents.js';
import siteReportRoutes from './routes/siteReports.js';
import incidentRoutes from './routes/incidents.js';
import dashboardRoutes from './routes/dashboard.js';

dotenv.config();
connectDB();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Serve uploaded files as static assets ─────────────────────────────────────
// Files saved to server/uploads/ are reachable at  GET /uploads/<subfolder>/<filename>
app.use('/uploads', express.static(UPLOADS_BASE));

// ── API routes ─────────────────────────────────────────────────────────────────
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/contractors', contractorRoutes);
app.use('/api/equipment', equipmentRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/site-reports', siteReportRoutes);
app.use('/api/incidents', incidentRoutes);

app.get('/api/health', (req, res) =>
  res.json({ status: 'OK', message: 'BuildTrack API running (local storage mode)' })
);

// ── Global error handler ───────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: err.message || 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`BuildTrack server running on port ${PORT}`));

export default app;
