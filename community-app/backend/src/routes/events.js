const express = require('express');
const { body } = require('express-validator');
const db = require('../database/db');
const { authenticate, optionalAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validation');

const router = express.Router();

// Get all events
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { group_id, upcoming, limit = 20, offset = 0 } = req.query;
    
    let query = `
      SELECT e.*, u.username as creator_username, u.full_name as creator_name,
             g.name as group_name,
             (SELECT COUNT(*) FROM event_rsvps WHERE event_id = e.id AND status = 'going') as going_count,
             (SELECT COUNT(*) FROM event_rsvps WHERE event_id = e.id AND status = 'interested') as interested_count
    `;
    
    if (req.user) {
      query += `,
             (SELECT status FROM event_rsvps WHERE event_id = e.id AND user_id = $${1}) as user_rsvp_status
      `;
    }
    
    query += `
      FROM events e
      JOIN users u ON e.created_by = u.id
      LEFT JOIN groups g ON e.group_id = g.id
      WHERE 1=1
    `;
    
    const params = req.user ? [req.user.userId] : [];

    if (group_id) {
      params.push(group_id);
      query += ` AND e.group_id = $${params.length}`;
    }

    if (upcoming === 'true') {
      query += ` AND e.start_time > NOW()`;
    }

    query += ` ORDER BY e.start_time ASC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const result = await db.query(query, params);

    res.json({ events: result.rows, count: result.rows.length });
  } catch (error) {
    next(error);
  }
});

// Create event
router.post('/', authenticate, [
  body('title').trim().isLength({ min: 3, max: 200 }).withMessage('Title must be 3-200 characters'),
  body('description').optional().trim(),
  body('start_time').isISO8601().withMessage('Valid start time required'),
  body('end_time').optional().isISO8601(),
  body('location_name').optional().trim(),
  body('latitude').optional().isFloat(),
  body('longitude').optional().isFloat(),
  body('max_attendees').optional().isInt({ min: 1 }),
  validate
], async (req, res, next) => {
  try {
    const { 
      title, description, group_id, location_name, 
      latitude, longitude, start_time, end_time, max_attendees 
    } = req.body;

    const result = await db.query(
      `INSERT INTO events (title, description, created_by, group_id, location_name, 
                          latitude, longitude, start_time, end_time, max_attendees)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [title, description, req.user.userId, group_id, location_name, 
       latitude, longitude, start_time, end_time, max_attendees]
    );

    res.status(201).json({
      message: 'Event created successfully',
      event: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
});

// Get event by ID
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const { id } = req.params;

    let query = `
      SELECT e.*, u.username as creator_username, u.full_name as creator_name,
             g.name as group_name,
             (SELECT COUNT(*) FROM event_rsvps WHERE event_id = e.id AND status = 'going') as going_count,
             (SELECT COUNT(*) FROM event_rsvps WHERE event_id = e.id AND status = 'interested') as interested_count
    `;
    
    if (req.user) {
      query += `,
             (SELECT status FROM event_rsvps WHERE event_id = e.id AND user_id = $2) as user_rsvp_status
      `;
    }
    
    query += `
      FROM events e
      JOIN users u ON e.created_by = u.id
      LEFT JOIN groups g ON e.group_id = g.id
      WHERE e.id = $1
    `;

    const params = req.user ? [id, req.user.userId] : [id];
    const result = await db.query(query, params);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json({ event: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

// RSVP to event
router.post('/:id/rsvp', authenticate, [
  body('status').isIn(['going', 'interested', 'not_going']).withMessage('Invalid RSVP status'),
  validate
], async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    await db.query(
      `INSERT INTO event_rsvps (event_id, user_id, status)
       VALUES ($1, $2, $3)
       ON CONFLICT (event_id, user_id)
       DO UPDATE SET status = $3, created_at = CURRENT_TIMESTAMP`,
      [id, req.user.userId, status]
    );

    res.json({ message: 'RSVP updated successfully' });
  } catch (error) {
    next(error);
  }
});

// Get event attendees
router.get('/:id/attendees', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.query;

    let query = `
      SELECT u.id, u.username, u.full_name, u.avatar_url, u.profession,
             er.status, er.created_at
      FROM event_rsvps er
      JOIN users u ON er.user_id = u.id
      WHERE er.event_id = $1
    `;
    const params = [id];

    if (status) {
      params.push(status);
      query += ` AND er.status = $2`;
    }

    query += ` ORDER BY er.created_at DESC`;

    const result = await db.query(query, params);

    res.json({ attendees: result.rows });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
