exports.getByBatch = (req, res) => {
  try {
    const sales = req.db.prepare(
      'SELECT * FROM sales WHERE batch_id = ? ORDER BY date DESC'
    ).all(req.params.batchId);
    res.json(sales);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.create = (req, res) => {
  const { batch_id, birds_sold, price_per_bird, date, notes } = req.body;
  if (!batch_id || !birds_sold || !price_per_bird || !date) {
    return res.status(400).json({ error: 'batch_id, birds_sold, price_per_bird and date are required' });
  }
  const total_revenue = Number(birds_sold) * Number(price_per_bird);
  try {
    const result = req.db.prepare(`
      INSERT INTO sales (batch_id, birds_sold, price_per_bird, total_revenue, date, notes)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(batch_id, Number(birds_sold), Number(price_per_bird), total_revenue, date, notes || null);
    const sale = req.db.prepare('SELECT * FROM sales WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(sale);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.remove = (req, res) => {
  try {
    req.db.prepare('DELETE FROM sales WHERE id = ?').run(req.params.id);
    res.json({ message: 'Sale deleted' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
