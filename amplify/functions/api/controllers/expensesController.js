const { TABLES, now, id, put, get, remove, scan } = require('../db');

const TABLE = TABLES.expenses;

exports.getByBatch = async (req, res) => {
  try {
    const items = await scan(req.db, TABLE, {
      FilterExpression: 'batch_id = :bid',
      ExpressionAttributeValues: { ':bid': req.params.batchId }
    });
    items.sort((a, b) => b.date.localeCompare(a.date));
    res.json(items);
  } catch (e) { res.status(500).json({ error: e.message }); }
};

exports.create = async (req, res) => {
  const { batch_id, type, amount, date, description } = req.body;
  if (!batch_id || !type || !amount || !date)
    return res.status(400).json({ error: 'batch_id, type, amount and date are required' });
  try {
    const item = { id: id(), batch_id, type, amount: Number(amount),
      date, description: description || null, created_at: now() };
    await put(req.db, TABLE, item);
    res.status(201).json(item);
  } catch (e) { res.status(500).json({ error: e.message }); }
};

exports.remove = async (req, res) => {
  try {
    await remove(req.db, TABLE, { id: req.params.id });
    res.json({ message: 'Expense deleted' });
  } catch (e) { res.status(500).json({ error: e.message }); }
};
