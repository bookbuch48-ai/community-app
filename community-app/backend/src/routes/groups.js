const express = require('express');
const { body } = require('express-validator');
const db = require('../database/db');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validation');

const router = express.Router();

// Get all groups
router.get('/', async (req, res, next) => {
  try {
    const { search, limit = 20, offset = 0 } = req.query;
    
    let query = `
      SELECT g.*, u.username as creator_username, u.full_name as creator_name,
             (SELECT COUNT(*) FROM group_members WHERE group_id = g.id) as member_count
      FROM groups g
      JOIN users u ON g.created_by = u.id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      params.push(`%${search}%`);
      query += ` AND (LOWER(g.name) LIKE LOWER($1) OR LOWER(g.description) LIKE LOWER($1))`;
    }

    query += ` ORDER BY g.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const result = await db.query(query, params);

    res.json({ groups: result.rows, count: result.rows.length });
  } catch (error) {
    next(error);
  }
});

// Create group
router.post('/', authenticate, [
  body('name').trim().isLength({ min: 3, max: 100 }).withMessage('Name must be 3-100 characters'),
  body('description').optional().trim(),
  body('is_private').optional().isBoolean(),
  validate
], async (req, res, next) => {
  try {
    const { name, description, is_private } = req.body;

    const result = await db.query(
      `INSERT INTO groups (name, description, created_by, is_private)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [name, description, req.user.userId, is_private || false]
    );

    const group = result.rows[0];

    // Add creator as admin member
    await db.query(
      `INSERT INTO group_members (group_id, user_id, role)
       VALUES ($1, $2, $3)`,
      [group.id, req.user.userId, 'admin']
    );

    res.status(201).json({
      message: 'Group created successfully',
      group
    });
  } catch (error) {
    next(error);
  }
});

// Get group by ID
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `SELECT g.*, u.username as creator_username, u.full_name as creator_name,
              (SELECT COUNT(*) FROM group_members WHERE group_id = g.id) as member_count
       FROM groups g
       JOIN users u ON g.created_by = u.id
       WHERE g.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Group not found' });
    }

    res.json({ group: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

// Join group
router.post('/:id/join', authenticate, async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if already a member
    const existing = await db.query(
      'SELECT id FROM group_members WHERE group_id = $1 AND user_id = $2',
      [id, req.user.userId]
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({ error: 'Already a member' });
    }

    await db.query(
      'INSERT INTO group_members (group_id, user_id) VALUES ($1, $2)',
      [id, req.user.userId]
    );

    res.json({ message: 'Joined group successfully' });
  } catch (error) {
    next(error);
  }
});

// Leave group
router.post('/:id/leave', authenticate, async (req, res, next) => {
  try {
    const { id } = req.params;

    await db.query(
      'DELETE FROM group_members WHERE group_id = $1 AND user_id = $2',
      [id, req.user.userId]
    );

    res.json({ message: 'Left group successfully' });
  } catch (error) {
    next(error);
  }
});

// Get group members
router.get('/:id/members', async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `SELECT u.id, u.username, u.full_name, u.avatar_url, u.profession,
              gm.role, gm.joined_at
       FROM group_members gm
       JOIN users u ON gm.user_id = u.id
       WHERE gm.group_id = $1
       ORDER BY gm.joined_at DESC`,
      [id]
    );

    res.json({ members: result.rows });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
