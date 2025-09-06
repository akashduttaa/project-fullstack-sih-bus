const express = require('express');
const pool = require('../config/database');
const { authenticateToken, requirePremium } = require('../middleware/auth');
const router = express.Router();

// Get random advertisement (for non-premium users)
router.get('/random', authenticateToken, async (req, res) => {
  try {
    // Check if user is premium
    if (req.user.is_premium && new Date() < new Date(req.user.premium_expires_at)) {
      return res.json({ message: 'Premium user - no ads' });
    }

    const result = await pool.query(`
      SELECT * FROM advertisements 
      WHERE is_active = true 
      ORDER BY RANDOM() 
      LIMIT 1
    `);

    if (result.rows.length === 0) {
      return res.json({ message: 'No ads available' });
    }

    const ad = result.rows[0];

    // Record impression
    await pool.query(
      'INSERT INTO ad_impressions (ad_id, user_id, ip_address, user_agent) VALUES ($1, $2, $3, $4)',
      [ad.id, req.user.id, req.ip, req.get('User-Agent')]
    );

    // Update impression count
    await pool.query(
      'UPDATE advertisements SET impressions = impressions + 1 WHERE id = $1',
      [ad.id]
    );

    res.json(ad);

  } catch (error) {
    console.error('Get ad error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Record ad click
router.post('/click/:adId', authenticateToken, async (req, res) => {
  try {
    const { adId } = req.params;

    // Update click count
    await pool.query(
      'UPDATE advertisements SET clicks = clicks + 1 WHERE id = $1',
      [adId]
    );

    res.json({ message: 'Click recorded' });

  } catch (error) {
    console.error('Record ad click error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;