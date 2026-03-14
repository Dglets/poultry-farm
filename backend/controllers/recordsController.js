exports.getByBatch = (req, res) => {
  try {
    const records = req.db.prepare(
      'SELECT * FROM daily_records WHERE batch_id = ? ORDER BY date DESC'
    ).all(req.params.batchId);
    res.json(records);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.create = (req, res) => {
  const { batch_id, date, feed_used, mortality, medication, daily_expense, notes } = req.body;
  if (!batch_id || !date) return res.status(400).json({ error: 'batch_id and date are required' });
  try {
    const result = req.db.prepare(`
      INSERT INTO daily_records (batch_id, date, feed_used, mortality, medication, daily_expense, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(batch_id, date, feed_used || 0, mortality || 0, medication || null, daily_expense || 0, notes || null);
    const record = req.db.prepare('SELECT * FROM daily_records WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(record);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.remove = (req, res) => {
  try {
    req.db.prepare('DELETE FROM daily_records WHERE id = ?').run(req.params.id);
    res.json({ message: 'Record deleted' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
