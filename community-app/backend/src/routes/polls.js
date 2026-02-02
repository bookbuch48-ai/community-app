const express = require('express');
const { body } = require('express-validator');
const db = require('../database/db');
const { authenticate, optionalAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validation');

const router = express.Router();

// Get all polls
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { group_id, limit = 20, offset = 0 } = req.query;
    
    let query = `
      SELECT p.*, u.username as creator_username, u.full_name as creator_name,
             g.name as group_name,
             (SELECT COUNT(DISTINCT user_id) FROM poll_votes WHERE poll_id = p.id) as total_votes
    `;
    
    if (req.user) {
      query += `,
             (SELECT COUNT(*) FROM poll_votes WHERE poll_id = p.id AND user_id = $${1}) as user_voted
      `;
    }
    
    query += `
      FROM polls p
      JOIN users u ON p.created_by = u.id
      LEFT JOIN groups g ON p.group_id = g.id
      WHERE 1=1
    `;
    
    const params = req.user ? [req.user.userId] : [];

    if (group_id) {
      params.push(group_id);
      query += ` AND p.group_id = $${params.length}`;
    }

    query += ` ORDER BY p.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const result = await db.query(query, params);

    res.json({ polls: result.rows, count: result.rows.length });
  } catch (error) {
    next(error);
  }
});

// Create poll
router.post('/', authenticate, [
  body('question').trim().notEmpty().withMessage('Question is required'),
  body('options').isArray({ min: 2 }).withMessage('At least 2 options required'),
  body('allow_multiple').optional().isBoolean(),
  body('ends_at').optional().isISO8601(),
  validate
], async (req, res, next) => {
  const client = await db.pool.connect();
  
  try {
    await client.query('BEGIN');

    const { question, description, options, allow_multiple, ends_at, group_id } = req.body;

    // Create poll
    const pollResult = await client.query(
      `INSERT INTO polls (created_by, group_id, question, description, allow_multiple, ends_at)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [req.user.userId, group_id, question, description, allow_multiple || false, ends_at]
    );

    const poll = pollResult.rows[0];

    // Create options
    const optionPromises = options.map(optionText =>
      client.query(
        'INSERT INTO poll_options (poll_id, option_text) VALUES ($1, $2) RETURNING *',
        [poll.id, optionText]
      )
    );

    const optionResults = await Promise.all(optionPromises);
    const createdOptions = optionResults.map(r => r.rows[0]);

    await client.query('COMMIT');

    res.status(201).json({
      message: 'Poll created successfully',
      poll: {
        ...poll,
        options: createdOptions
      }
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
});

// Get poll by ID
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const { id } = req.params;

    // Get poll
    let pollQuery = `
      SELECT p.*, u.username as creator_username, u.full_name as creator_name,
             g.name as group_name,
             (SELECT COUNT(DISTINCT user_id) FROM poll_votes WHERE poll_id = p.id) as total_votes
    `;
    
    if (req.user) {
      pollQuery += `,
             (SELECT COUNT(*) FROM poll_votes WHERE poll_id = p.id AND user_id = $2) as user_voted
      `;
    }
    
    pollQuery += `
      FROM polls p
      JOIN users u ON p.created_by = u.id
      LEFT JOIN groups g ON p.group_id = g.id
      WHERE p.id = $1
    `;

    const pollParams = req.user ? [id, req.user.userId] : [id];
    const pollResult = await db.query(pollQuery, pollParams);

    if (pollResult.rows.length === 0) {
      return res.status(404).json({ error: 'Poll not found' });
    }

    // Get options with vote counts
    const optionsResult = await db.query(
      `SELECT po.*, 
              (SELECT COUNT(*) FROM poll_votes WHERE option_id = po.id) as vote_count
       FROM poll_options po
       WHERE po.poll_id = $1
       ORDER BY po.id`,
      [id]
    );

    res.json({
      poll: {
        ...pollResult.rows[0],
        options: optionsResult.rows
      }
    });
  } catch (error) {
    next(error);
  }
});

// Vote on poll
router.post('/:id/vote', authenticate, [
  body('option_ids').isArray({ min: 1 }).withMessage('At least one option required'),
  validate
], async (req, res, next) => {
  const client = await db.pool.connect();
  
  try {
    await client.query('BEGIN');

    const { id } = req.params;
    const { option_ids } = req.body;

    // Check if poll allows multiple votes
    const pollResult = await client.query(
      'SELECT allow_multiple, ends_at FROM polls WHERE id = $1',
      [id]
    );

    if (pollResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Poll not found' });
    }

    const poll = pollResult.rows[0];

    // Check if poll has ended
    if (poll.ends_at && new Date(poll.ends_at) < new Date()) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Poll has ended' });
    }

    // Check if multiple votes allowed
    if (!poll.allow_multiple && option_ids.length > 1) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Multiple votes not allowed for this poll' });
    }

    // Remove existing votes
    await client.query(
      'DELETE FROM poll_votes WHERE poll_id = $1 AND user_id = $2',
      [id, req.user.userId]
    );

    // Add new votes
    const votePromises = option_ids.map(optionId =>
      client.query(
        'INSERT INTO poll_votes (poll_id, option_id, user_id) VALUES ($1, $2, $3)',
        [id, optionId, req.user.userId]
      )
    );

    await Promise.all(votePromises);

    await client.query('COMMIT');

    res.json({ message: 'Vote recorded successfully' });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
});

module.exports = router;
