exports.getBatchReport = (req, res) => {
  try {
    const db = req.db;
    const batchId = req.params.batchId;

    const batch = db.prepare('SELECT * FROM batches WHERE id = ?').get(batchId);
    if (!batch) return res.status(404).json({ error: 'Batch not found' });

    const totalFeed = db.prepare(
      'SELECT COALESCE(SUM(feed_used),0) as total FROM daily_records WHERE batch_id = ?'
    ).get(batchId).total;

    const totalMortality = db.prepare(
      'SELECT COALESCE(SUM(mortality),0) as total FROM daily_records WHERE batch_id = ?'
    ).get(batchId).total;

    const expensesByType = db.prepare(
      'SELECT type, COALESCE(SUM(amount),0) as total FROM expenses WHERE batch_id = ? GROUP BY type'
    ).all(batchId);

    const totalExpensesFromTable = db.prepare(
      'SELECT COALESCE(SUM(amount),0) as total FROM expenses WHERE batch_id = ?'
    ).get(batchId).total;

    const totalDailyExpenses = db.prepare(
      'SELECT COALESCE(SUM(daily_expense),0) as total FROM daily_records WHERE batch_id = ?'
    ).get(batchId).total;

    const totalRevenue = db.prepare(
      'SELECT COALESCE(SUM(total_revenue),0) as total FROM sales WHERE batch_id = ?'
    ).get(batchId).total;

    const totalBirdsSold = db.prepare(
      'SELECT COALESCE(SUM(birds_sold),0) as total FROM sales WHERE batch_id = ?'
    ).get(batchId).total;

    const salesRecords = db.prepare(
      'SELECT * FROM sales WHERE batch_id = ? ORDER BY date ASC'
    ).all(batchId);

    const expenseRecords = db.prepare(
      'SELECT * FROM expenses WHERE batch_id = ? ORDER BY date ASC'
    ).all(batchId);

    const totalCost = batch.chick_cost + totalExpensesFromTable + totalDailyExpenses;
    const profit = totalRevenue - totalCost;
    const mortalityPct = batch.chicks_count > 0
      ? ((totalMortality / batch.chicks_count) * 100).toFixed(2)
      : 0;
    const costPerBird = batch.chicks_count > 0
      ? (totalCost / batch.chicks_count).toFixed(2)
      : 0;
    const profitPerBird = totalBirdsSold > 0
      ? (profit / totalBirdsSold).toFixed(2)
      : 0;

    res.json({
      batch,
      totalFeed,
      totalMortality,
      mortalityPct,
      expensesByType,
      totalExpenses: totalCost,
      totalRevenue,
      totalBirdsSold,
      profit,
      costPerBird,
      profitPerBird,
      salesRecords,
      expenseRecords
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
