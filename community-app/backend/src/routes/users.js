const express = require('express');
const { body, query } = require('express-validator');
const db = require('../database/db');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validation');

const router = express.Router();

// Get all users with filters (for map)
router.get('/', async (req, res, next) => {
  try {
    const { profession, skills, search, limit = 50, offset = 0 } = req.query;
    
    let query = `
      SELECT id, username, full_name, bio, profession, skills, 
             latitude, longitude, location_name, avatar_url, created_at
      FROM users 
      WHERE is_active = true
    `;
    const params = [];
    let paramCount = 0;

    if (profession) {
      paramCount++;
      query += ` AND LOWER(profession) = LOWER($${paramCount})`;
      params.push(profession);
    }

    if (skills) {
      paramCount++;
      query += ` AND skills && $${paramCount}::text[]`;
      params.push(skills.split(','));
    }

    if (search) {
      paramCount++;
      query += ` AND (
        LOWER(full_name) LIKE LOWER($${paramCount}) OR 
        LOWER(username) LIKE LOWER($${paramCount}) OR 
        LOWER(bio) LIKE LOWER($${paramCount})
      )`;
      params.push(`%${search}%`);
    }

    query += ` ORDER BY created_at DESC LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
    params.push(limit, offset);

    const result = await db.query(query, params);

    res.json({
      users: result.rows,
      count: result.rows.length
    });
  } catch (error) {
    next(error);
  }
});

// Get user by ID or username
router.get('/:identifier', async (req, res, next) => {
  try {
    const { identifier } = req.params;
    
    const query = `
      SELECT id, username, full_name, bio, profession, skills,
             latitude, longitude, location_name, avatar_url, created_at
      FROM users
      WHERE (id = $1 OR username = $2) AND is_active = true
    `;
    
    const result = await db.query(query, [
      isNaN(identifier) ? null : identifier,
      identifier
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

// Update user profile
router.put('/profile', authenticate, [
  body('full_name').optional().trim().notEmpty(),
  body('bio').optional().trim(),
  body('profession').optional().trim(),
  body('skills').optional().isArray(),
  body('latitude').optional().isFloat(),
  body('longitude').optional().isFloat(),
  body('location_name').optional().trim(),
  validate
], async (req, res, next) => {
  try {
    const { full_name, bio, profession, skills, latitude, longitude, location_name, avatar_url } = req.body;
    
    const updates = [];
    const params = [];
    let paramCount = 0;

    if (full_name !== undefined) {
      paramCount++;
      updates.push(`full_name = $${paramCount}`);
      params.push(full_name);
    }
    if (bio !== undefined) {
      paramCount++;
      updates.push(`bio = $${paramCount}`);
      params.push(bio);
    }
    if (profession !== undefined) {
      paramCount++;
      updates.push(`profession = $${paramCount}`);
      params.push(profession);
    }
    if (skills !== undefined) {
      paramCount++;
      updates.push(`skills = $${paramCount}`);
      params.push(skills);
    }
    if (latitude !== undefined) {
      paramCount++;
      updates.push(`latitude = $${paramCount}`);
      params.push(latitude);
    }
    if (longitude !== undefined) {
      paramCount++;
      updates.push(`longitude = $${paramCount}`);
      params.push(longitude);
    }
    if (location_name !== undefined) {
      paramCount++;
      updates.push(`location_name = $${paramCount}`);
      params.push(location_name);
    }
    if (avatar_url !== undefined) {
      paramCount++;
      updates.push(`avatar_url = $${paramCount}`);
      params.push(avatar_url);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    paramCount++;
    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    params.push(req.user.userId);

    const query = `
      UPDATE users 
      SET ${updates.join(', ')}
      WHERE id = $${paramCount}
      RETURNING id, username, email, full_name, bio, profession, skills,
                latitude, longitude, location_name, avatar_url, updated_at
    `;

    const result = await db.query(query, params);

    res.json({
      message: 'Profile updated successfully',
      user: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
});

// Get professions list (for filters)
router.get('/meta/professions', async (req, res, next) => {
  try {
    const result = await db.query(`
      SELECT DISTINCT profession, COUNT(*) as count
      FROM users
      WHERE profession IS NOT NULL AND is_active = true
      GROUP BY profession
      ORDER BY count DESC
    `);

    res.json({ professions: result.rows });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
