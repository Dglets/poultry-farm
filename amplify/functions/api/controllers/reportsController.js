const { TABLES, get, scan } = require('../db');

exports.getBatchReport = async (req, res) => {
  try {
    const db = req.db;
    const batchId = req.params.batchId;

    const batch = await get(db, TABLES.batches, { id: batchId });
    if (!batch) return res.status(404).json({ error: 'Batch not found' });

    const records = await scan(db, TABLES.records, {
      FilterExpression: 'batch_id = :bid',
      ExpressionAttributeValues: { ':bid': batchId }
    });
    const expenses = await scan(db, TABLES.expenses, {
      FilterExpression: 'batch_id = :bid',
      ExpressionAttributeValues: { ':bid': batchId }
    });
    const sales = await scan(db, TABLES.sales, {
      FilterExpression: 'batch_id = :bid',
      ExpressionAttributeValues: { ':bid': batchId }
    });

    const totalFeed      = records.reduce((s, r) => s + (r.feed_used || 0), 0);
    const totalMortality = records.reduce((s, r) => s + (r.mortality || 0), 0);
    const totalDailyExp  = records.reduce((s, r) => s + (r.daily_expense || 0), 0);
    const totalExpFromTable = expenses.reduce((s, e) => s + (e.amount || 0), 0);
    const totalRevenue   = sales.reduce((s, s2) => s + (s2.total_revenue || 0), 0);
    const totalBirdsSold = sales.reduce((s, s2) => s + (s2.birds_sold || 0), 0);

    const expensesByType = expenses.reduce((acc, e) => {
      acc[e.type] = (acc[e.type] || 0) + e.amount;
      return acc;
    }, {});
    const expensesByTypeArr = Object.entries(expensesByType).map(([type, total]) => ({ type, total }));

    const totalCost    = batch.chick_cost + totalExpFromTable + totalDailyExp;
    const profit       = totalRevenue - totalCost;
    const mortalityPct = batch.chicks_count > 0
      ? ((totalMortality / batch.chicks_count) * 100).toFixed(2) : 0;
    const costPerBird  = batch.chicks_count > 0
      ? (totalCost / batch.chicks_count).toFixed(2) : 0;
    const profitPerBird = totalBirdsSold > 0
      ? (profit / totalBirdsSold).toFixed(2) : 0;

    expenses.sort((a, b) => a.date.localeCompare(b.date));
    sales.sort((a, b) => a.date.localeCompare(b.date));

    res.json({
      batch, totalFeed, totalMortality, mortalityPct,
      expensesByType: expensesByTypeArr, totalExpenses: totalCost,
      totalRevenue, totalBirdsSold, profit, costPerBird, profitPerBird,
      salesRecords: sales, expenseRecords: expenses
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
};
