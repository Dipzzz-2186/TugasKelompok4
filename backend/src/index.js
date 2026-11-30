const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { uploadDir } = require('./config/upload');
const authRoutes = require('./routes/auth');
const masterRoutes = require('./routes/master');
const itemRoutes = require('./routes/items');
const procurementRoutes = require('./routes/procurements');
const loanRoutes = require('./routes/loans');
const maintenanceRoutes = require('./routes/maintenance');
const dashboardRoutes = require('./routes/dashboard');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadDir));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'si-tkb-backend' });
});

app.use('/api/auth', authRoutes);
app.use('/api/master', masterRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/procurements', procurementRoutes);
app.use('/api/loans', loanRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(400).json({ message: err.message || 'Terjadi kesalahan pada permintaan.' });
});

if (!process.env.VERCEL && require.main === module) {
  app.listen(PORT, () => {
    console.log(`SI-TKB Backend running on http://localhost:${PORT}`);
  });
}

module.exports = app;
