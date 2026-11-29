const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { uploadDir } = require('./config/upload');
const authRoutes = require('./routes/auth');
const masterRoutes = require('./routes/master');
const assignmentRoutes = require('./routes/assignments');
const auditRoutes = require('./routes/audit');
const findingRoutes = require('./routes/findings');
const dashboardRoutes = require('./routes/dashboard');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadDir));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'si-ami-backend' });
});

app.use('/api/auth', authRoutes);
app.use('/api/master', masterRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/findings', findingRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Global error handler (including multer file size/format errors)
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(400).json({ message: err.message || 'Terjadi kesalahan pada permintaan.' });
});

app.listen(PORT, () => {
  console.log(`SI-AMI Backend running on http://localhost:${PORT}`);
});
