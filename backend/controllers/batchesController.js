exports.getAll = (req, res) => {
  try {
    const batches = req.db.prepare('SELECT * FROM batches ORDER BY created_at DESC').all();
    res.json(batches);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.getActive = (req, res) => {
  try {
    const batches = req.db.prepare("SELECT * FROM batches WHERE status = 'active' ORDER BY created_at DESC").all();
    res.json(batches);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.getOne = (req, res) => {
  try {
    const batch = req.db.prepare('SELECT * FROM batches WHERE id = ?').get(req.params.id);
    if (!batch) return res.status(404).json({ error: 'Batch not found' });
    res.json(batch);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.create = (req, res) => {
  const { name, breed, chicks_count, chick_cost, start_date } = req.body;
  if (!name || !breed || !chicks_count || !chick_cost || !start_date) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  try {
    const result = req.db.prepare(`
      INSERT INTO batches (name, breed, chicks_count, chick_cost, start_date)
      VALUES (?, ?, ?, ?, ?)
    `).run(name, breed, Number(chicks_count), Number(chick_cost), start_date);
    const batch = req.db.prepare('SELECT * FROM batches WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(batch);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.close = (req, res) => {
  try {
    const batch = req.db.prepare('SELECT * FROM batches WHERE id = ?').get(req.params.id);
    if (!batch) return res.status(404).json({ error: 'Batch not found' });
    req.db.prepare("UPDATE batches SET status = 'closed' WHERE id = ?").run(req.params.id);
    res.json({ message: 'Batch closed successfully' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.remove = (req, res) => {
  try {
    req.db.prepare('DELETE FROM daily_records WHERE batch_id = ?').run(req.params.id);
    req.db.prepare('DELETE FROM expenses WHERE batch_id = ?').run(req.params.id);
    req.db.prepare('DELETE FROM sales WHERE batch_id = ?').run(req.params.id);
    req.db.prepare('DELETE FROM batches WHERE id = ?').run(req.params.id);
    res.json({ message: 'Batch deleted' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
