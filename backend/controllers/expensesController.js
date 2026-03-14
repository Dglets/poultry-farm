exports.getByBatch = (req, res) => {
  try {
    const expenses = req.db.prepare(
      'SELECT * FROM expenses WHERE batch_id = ? ORDER BY date DESC'
    ).all(req.params.batchId);
    res.json(expenses);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.create = (req, res) => {
  const { batch_id, type, amount, date, description } = req.body;
  if (!batch_id || !type || !amount || !date) {
    return res.status(400).json({ error: 'batch_id, type, amount and date are required' });
  }
  try {
    const result = req.db.prepare(`
      INSERT INTO expenses (batch_id, type, amount, date, description)
      VALUES (?, ?, ?, ?, ?)
    `).run(batch_id, type, Number(amount), date, description || null);
    const expense = req.db.prepare('SELECT * FROM expenses WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(expense);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.remove = (req, res) => {
  try {
    req.db.prepare('DELETE FROM expenses WHERE id = ?').run(req.params.id);
    res.json({ message: 'Expense deleted' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
