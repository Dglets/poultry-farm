const { TABLES, scan } = require('../db');

exports.getSummary = async (req, res) => {
  try {
    const db = req.db;

    const batches = await scan(db, TABLES.batches, {
      FilterExpression: '#s = :active',
      ExpressionAttributeNames: { '#s': 'status' },
      ExpressionAttributeValues: { ':active': 'active' }
    });
    batches.sort((a, b) => b.created_at.localeCompare(a.created_at));
    const activeBatch = batches[0] || null;

    let totalBirds = 0, totalMortality = 0, totalSoldBirds = 0;
    let totalExpenses = 0, totalRevenue = 0;
    let mortalityTrend = [], feedTrend = [], salesTrend = [];

    if (activeBatch) {
      const bid = activeBatch.id;
      totalBirds = activeBatch.chicks_count;

      const records = await scan(db, TABLES.records, {
        FilterExpression: 'batch_id = :bid',
        ExpressionAttributeValues: { ':bid': bid }
      });
      totalMortality = records.reduce((s, r) => s + (r.mortality || 0), 0);
      const dailyExp   = records.reduce((s, r) => s + (r.daily_expense || 0), 0);

      const expenses = await scan(db, TABLES.expenses, {
        FilterExpression: 'batch_id = :bid',
        ExpressionAttributeValues: { ':bid': bid }
      });
      totalExpenses = activeBatch.chick_cost +
        expenses.reduce((s, e) => s + (e.amount || 0), 0) + dailyExp;

      const sales = await scan(db, TABLES.sales, {
        FilterExpression: 'batch_id = :bid',
        ExpressionAttributeValues: { ':bid': bid }
      });
      totalSoldBirds = sales.reduce((s, s2) => s + (s2.birds_sold || 0), 0);
      totalRevenue   = sales.reduce((s, s2) => s + (s2.total_revenue || 0), 0);

      records.sort((a, b) => a.date.localeCompare(b.date));
      mortalityTrend = records.slice(-10).map(r => ({ date: r.date, mortality: r.mortality }));
      feedTrend      = records.slice(-10).map(r => ({ date: r.date, feed_used: r.feed_used }));
      sales.sort((a, b) => a.date.localeCompare(b.date));
      salesTrend     = sales.map(s => ({ date: s.date, total_revenue: s.total_revenue }));
    }

    res.json({
      activeBatch,
      totalBirds,
      remainingBirds: Math.max(0, totalBirds - totalMortality - totalSoldBirds),
      totalMortality,
      totalSoldBirds,
      totalExpenses,
      totalRevenue,
      profit: totalRevenue - totalExpenses,
      charts: { mortalityTrend, feedTrend, salesTrend }
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
};
