const express = require('express');
const path = require('path');
const { initDB } = require('./database/db');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

initDB().then(db => {
  app.use((req, res, next) => { req.db = db; next(); });

  app.use('/api/batches',   require('./routes/batches'));
  app.use('/api/records',   require('./routes/records'));
  app.use('/api/expenses',  require('./routes/expenses'));
  app.use('/api/sales',     require('./routes/sales'));
  app.use('/api/dashboard', require('./routes/dashboard'));
  app.use('/api/reports',   require('./routes/reports'));

  app.get('*', (req, res) =>
    res.sendFile(path.join(__dirname, '../frontend/dashboard.html'))
  );

  const server = app.listen(PORT, () => {
    console.log(`\n🐔 Poultry Farm Manager running at http://localhost:${PORT}\n`);
  });
  server.on('error', err => console.error('Server error:', err.message));
}).catch(err => {
  console.error('Failed to initialize database:', err);
});
