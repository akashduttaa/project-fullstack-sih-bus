const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../config/database');
const { authenticateToken, requireDriver } = require('../middleware/auth');
const router = express.Router();

// Start journey (Driver only)
router.post('/start', authenticateToken, requireDriver, [
  body('busId').isUUID(),
  body('routeId').isUUID(),
  body('location').isObject()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { busId, routeId, location } = req.body;
    const driverId = req.user.id;

    // Check if driver has an active journey
    const activeJourney = await pool.query(
      'SELECT id FROM journeys WHERE driver_id = $1 AND status = $2',
      [driverId, 'active']
    );

    if (activeJourney.rows.length > 0) {
      return res.status(400).json({ error: 'You already have an active journey' });
    }

    // Start new journey
    const result = await pool.query(
      'INSERT INTO journeys (bus_id, route_id, driver_id, current_location, status) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [busId, routeId, driverId, JSON.stringify(location), 'active']
    );

    const journey = result.rows[0];

    // Create pending reward
    await pool.query(
      'INSERT INTO rewards (driver_id, journey_id, amount, status) VALUES ($1, $2, $3, $4)',
      [driverId, journey.id, 100.00, 'pending']
    );

    res.status(201).json({
      message: 'Journey started successfully',
      journey
    });

  } catch (error) {
    console.error('Start journey error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update journey location (Driver only)
router.put('/update-location', authenticateToken, requireDriver, [
  body('journeyId').isUUID(),
  body('location').isObject(),
  body('passengerCount').optional().isInt({ min: 0 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { journeyId, location, passengerCount } = req.body;
    const driverId = req.user.id;

    // Update journey
    const result = await pool.query(
      'UPDATE journeys SET current_location = $1, passenger_count = COALESCE($2, passenger_count), updated_at = now() WHERE id = $3 AND driver_id = $4 AND status = $5 RETURNING *',
      [JSON.stringify(location), passengerCount, journeyId, driverId, 'active']
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Active journey not found' });
    }

    res.json({
      message: 'Location updated successfully',
      journey: result.rows[0]
    });

  } catch (error) {
    console.error('Update location error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// End journey (Driver only)
router.put('/end/:journeyId', authenticateToken, requireDriver, async (req, res) => {
  try {
    const { journeyId } = req.params;
    const driverId = req.user.id;

    // End journey
    const result = await pool.query(
      'UPDATE journeys SET status = $1, end_time = now(), updated_at = now() WHERE id = $2 AND driver_id = $3 AND status = $4 RETURNING *',
      ['completed', journeyId, driverId, 'active']
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Active journey not found' });
    }

    // Mark reward as ready for payment
    await pool.query(
      'UPDATE rewards SET status = $1 WHERE journey_id = $2 AND status = $3',
      ['paid', journeyId, 'pending']
    );

    res.json({
      message: 'Journey completed successfully. Reward of ₹100 has been credited!',
      journey: result.rows[0]
    });

  } catch (error) {
    console.error('End journey error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get active journeys for passengers
router.get('/active', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        j.id,
        j.current_location,
        j.passenger_count,
        j.start_time,
        b.bus_number,
        b.bus_name,
        b.capacity,
        r.route_name,
        r.start_location,
        r.end_location,
        r.fare,
        u.name as driver_name
      FROM journeys j
      JOIN buses b ON j.bus_id = b.id
      JOIN routes r ON j.route_id = r.id
      JOIN users u ON j.driver_id = u.id
      WHERE j.status = 'active'
      ORDER BY j.start_time DESC
    `);

    res.json(result.rows);

  } catch (error) {
    console.error('Get active journeys error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get driver's journey history
router.get('/my-journeys', authenticateToken, requireDriver, async (req, res) => {
  try {
    const driverId = req.user.id;
    
    const result = await pool.query(`
      SELECT 
        j.*,
        b.bus_number,
        b.bus_name,
        r.route_name,
        r.start_location,
        r.end_location,
        r.fare,
        rew.amount as reward_amount,
        rew.status as reward_status
      FROM journeys j
      JOIN buses b ON j.bus_id = b.id
      JOIN routes r ON j.route_id = r.id
      LEFT JOIN rewards rew ON j.id = rew.journey_id
      WHERE j.driver_id = $1
      ORDER BY j.start_time DESC
      LIMIT 50
    `, [driverId]);

    res.json(result.rows);

  } catch (error) {
    console.error('Get driver journeys error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;