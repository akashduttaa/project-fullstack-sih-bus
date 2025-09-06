const express = require('express');
const pool = require('../config/database');
const router = express.Router();

// Get all active routes
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        r.*,
        COALESCE(
          json_agg(
            json_build_object(
              'bus_id', b.id,
              'bus_number', b.bus_number,
              'bus_name', b.bus_name,
              'capacity', b.capacity,
              'driver_name', u.name
            )
          ) FILTER (WHERE b.id IS NOT NULL), 
          '[]'
        ) as buses
      FROM routes r
      LEFT JOIN bus_routes br ON r.id = br.route_id
      LEFT JOIN buses b ON br.bus_id = b.id AND b.is_active = true
      LEFT JOIN users u ON b.driver_id = u.id
      WHERE r.is_active = true
      GROUP BY r.id
      ORDER BY r.route_name
    `);

    res.json(result.rows);

  } catch (error) {
    console.error('Get routes error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get route details
router.get('/:routeId', async (req, res) => {
  try {
    const { routeId } = req.params;

    const result = await pool.query(`
      SELECT 
        r.*,
        COALESCE(
          json_agg(
            json_build_object(
              'bus_id', b.id,
              'bus_number', b.bus_number,
              'bus_name', b.bus_name,
              'capacity', b.capacity,
              'driver_name', u.name,
              'is_active', CASE WHEN j.id IS NOT NULL THEN true ELSE false END,
              'current_location', j.current_location,
              'passenger_count', j.passenger_count,
              'journey_id', j.id
            )
          ) FILTER (WHERE b.id IS NOT NULL), 
          '[]'
        ) as buses
      FROM routes r
      LEFT JOIN bus_routes br ON r.id = br.route_id
      LEFT JOIN buses b ON br.bus_id = b.id AND b.is_active = true
      LEFT JOIN users u ON b.driver_id = u.id
      LEFT JOIN journeys j ON b.id = j.bus_id AND j.status = 'active'
      WHERE r.id = $1 AND r.is_active = true
      GROUP BY r.id
    `, [routeId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Route not found' });
    }

    res.json(result.rows[0]);

  } catch (error) {
    console.error('Get route details error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;