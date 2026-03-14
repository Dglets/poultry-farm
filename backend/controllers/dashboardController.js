exports.getSummary = (req, res) => {
  try {
    const db = req.db;

    // Active batch summary
    const activeBatch = db.prepare("SELECT * FROM batches WHERE status = 'active' ORDER BY created_at DESC LIMIT 1").get();

    let totalBirds = 0, totalMortality = 0, totalSoldBirds = 0;
    let totalExpenses = 0, totalRevenue = 0;
    let mortalityTrend = [], feedTrend = [], salesTrend = [];

    if (activeBatch) {
      const id = activeBatch.id;
      totalBirds = activeBatch.chicks_count;

      const mortalityRow = db.prepare('SELECT COALESCE(SUM(mortality),0) as total FROM daily_records WHERE batch_id = ?').get(id);
      totalMortality = mortalityRow.total;

      const soldRow = db.prepare('SELECT COALESCE(SUM(birds_sold),0) as total FROM sales WHERE batch_id = ?').get(id);
      totalSoldBirds = soldRow.total;

      const expRow = db.prepare('SELECT COALESCE(SUM(amount),0) as total FROM expenses WHERE batch_id = ?').get(id);
      const dailyExpRow = db.prepare('SELECT COALESCE(SUM(daily_expense),0) as total FROM daily_records WHERE batch_id = ?').get(id);
      totalExpenses = expRow.total + dailyExpRow.total + activeBatch.chick_cost;

      const revRow = db.prepare('SELECT COALESCE(SUM(total_revenue),0) as total FROM sales WHERE batch_id = ?').get(id);
      totalRevenue = revRow.total;

      // Chart data - last 10 daily records
      mortalityTrend = db.prepare(
        'SELECT date, mortality FROM daily_records WHERE batch_id = ? ORDER BY date ASC LIMIT 10'
      ).all(id);

      feedTrend = db.prepare(
        'SELECT date, feed_used FROM daily_records WHERE batch_id = ? ORDER BY date ASC LIMIT 10'
      ).all(id);

      salesTrend = db.prepare(
        'SELECT date, total_revenue FROM sales WHERE batch_id = ? ORDER BY date ASC'
      ).all(id);
    }

    const remainingBirds = totalBirds - totalMortality - totalSoldBirds;
    const profit = totalRevenue - totalExpenses;

    res.json({
      activeBatch,
      totalBirds,
      remainingBirds: Math.max(0, remainingBirds),
      totalMortality,
      totalSoldBirds,
      totalExpenses,
      totalRevenue,
      profit,
      charts: { mortalityTrend, feedTrend, salesTrend }
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
