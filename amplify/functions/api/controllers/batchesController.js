const { TABLES, now, id, put, get, remove, scan, update } = require('../db');

const TABLE = TABLES.batches;

exports.getAll = async (req, res) => {
  try {
    const items = await scan(req.db, TABLE);
    items.sort((a, b) => b.created_at.localeCompare(a.created_at));
    res.json(items);
  } catch (e) { res.status(500).json({ error: e.message }); }
};

exports.getActive = async (req, res) => {
  try {
    const items = await scan(req.db, TABLE, {
      FilterExpression: '#s = :active',
      ExpressionAttributeNames: { '#s': 'status' },
      ExpressionAttributeValues: { ':active': 'active' }
    });
    items.sort((a, b) => b.created_at.localeCompare(a.created_at));
    res.json(items);
  } catch (e) { res.status(500).json({ error: e.message }); }
};

exports.getOne = async (req, res) => {
  try {
    const batch = await get(req.db, TABLE, { id: req.params.id });
    if (!batch) return res.status(404).json({ error: 'Batch not found' });
    res.json(batch);
  } catch (e) { res.status(500).json({ error: e.message }); }
};

exports.create = async (req, res) => {
  const { name, breed, chicks_count, chick_cost, start_date } = req.body;
  if (!name || !breed || !chicks_count || !chick_cost || !start_date)
    return res.status(400).json({ error: 'All fields are required' });
  try {
    const item = { id: id(), name, breed, chicks_count: Number(chicks_count),
      chick_cost: Number(chick_cost), start_date, status: 'active', created_at: now() };
    await put(req.db, TABLE, item);
    res.status(201).json(item);
  } catch (e) { res.status(500).json({ error: e.message }); }
};

exports.close = async (req, res) => {
  try {
    const batch = await get(req.db, TABLE, { id: req.params.id });
    if (!batch) return res.status(404).json({ error: 'Batch not found' });
    await update(req.db, TABLE, { id: req.params.id },
      'SET #s = :closed',
      { ':closed': 'closed' },
      { '#s': 'status' }
    );
    res.json({ message: 'Batch closed successfully' });
  } catch (e) { res.status(500).json({ error: e.message }); }
};

exports.remove = async (req, res) => {
  try {
    const batchId = req.params.id;
    // Delete related records, expenses, sales
    for (const table of [TABLES.records, TABLES.expenses, TABLES.sales]) {
      const items = await scan(req.db, table, {
        FilterExpression: 'batch_id = :bid',
        ExpressionAttributeValues: { ':bid': batchId }
      });
      await Promise.all(items.map(i => remove(req.db, table, { id: i.id })));
    }
    await remove(req.db, TABLE, { id: batchId });
    res.json({ message: 'Batch deleted' });
  } catch (e) { res.status(500).json({ error: e.message }); }
};
