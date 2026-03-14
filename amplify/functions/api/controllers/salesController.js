const { TABLES, now, id, put, get, remove, scan } = require('../db');

const TABLE = TABLES.sales;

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
  const { batch_id, birds_sold, price_per_bird, date, notes } = req.body;
  if (!batch_id || !birds_sold || !price_per_bird || !date)
    return res.status(400).json({ error: 'batch_id, birds_sold, price_per_bird and date are required' });
  try {
    const total_revenue = Number(birds_sold) * Number(price_per_bird);
    const item = { id: id(), batch_id, birds_sold: Number(birds_sold),
      price_per_bird: Number(price_per_bird), total_revenue, date,
      notes: notes || null, created_at: now() };
    await put(req.db, TABLE, item);
    res.status(201).json(item);
  } catch (e) { res.status(500).json({ error: e.message }); }
};

exports.remove = async (req, res) => {
  try {
    await remove(req.db, TABLE, { id: req.params.id });
    res.json({ message: 'Sale deleted' });
  } catch (e) { res.status(500).json({ error: e.message }); }
};
