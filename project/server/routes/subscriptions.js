const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

// Subscribe to premium
router.post('/premium', authenticateToken, [
  body('planType').isIn(['basic']),
  body('paymentReference').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { planType, paymentReference } = req.body;
    const userId = req.user.id;

    // Calculate end date (30 days for basic plan)
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 30);

    // Create subscription
    const subscriptionResult = await pool.query(
      'INSERT INTO subscriptions (user_id, plan_type, amount, end_date, payment_reference, status) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [userId, planType, 50.00, endDate, paymentReference, 'active']
    );

    // Update user premium status
    await pool.query(
      'UPDATE users SET is_premium = true, premium_expires_at = $1 WHERE id = $2',
      [endDate, userId]
    );

    res.status(201).json({
      message: 'Premium subscription activated successfully!',
      subscription: subscriptionResult.rows[0]
    });

  } catch (error) {
    console.error('Subscribe premium error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user subscriptions
router.get('/my-subscriptions', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      'SELECT * FROM subscriptions WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );

    res.json(result.rows);

  } catch (error) {
    console.error('Get subscriptions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;