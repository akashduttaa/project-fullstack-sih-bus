const express = require('express');
const pool = require('../config/database');
const { authenticateToken, requireDriver } = require('../middleware/auth');
const router = express.Router();

// Get driver rewards
router.get('/my-rewards', authenticateToken, requireDriver, async (req, res) => {
  try {
    const driverId = req.user.id;

    const result = await pool.query(`
      SELECT 
        r.*,
        j.start_time,
        j.end_time,
        rt.route_name,
        b.bus_number
      FROM rewards r
      JOIN journeys j ON r.journey_id = j.id
      JOIN routes rt ON j.route_id = rt.id
      JOIN buses b ON j.bus_id = b.id
      WHERE r.driver_id = $1
      ORDER BY r.created_at DESC
    `, [driverId]);

    // Calculate totals
    const totals = await pool.query(`
      SELECT 
        COALESCE(SUM(amount), 0) as total_earned,
        COALESCE(SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END), 0) as total_paid,
        COALESCE(SUM(CASE WHEN status = 'pending' THEN amount ELSE 0 END), 0) as total_pending
      FROM rewards 
      WHERE driver_id = $1
    `, [driverId]);

    res.json({
      rewards: result.rows,
      summary: totals.rows[0]
    });

  } catch (error) {
    console.error('Get rewards error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;