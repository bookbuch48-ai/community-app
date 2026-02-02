const express = require('express');
const { body } = require('express-validator');
const db = require('../database/db');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validation');

const router = express.Router();

// Get all marketplace items
router.get('/', async (req, res, next) => {
  try {
    const { type, category, search, limit = 20, offset = 0 } = req.query;
    
    let query = `
      SELECT m.*, u.username as seller_username, u.full_name as seller_name,
             u.avatar_url as seller_avatar
      FROM marketplace_items m
      JOIN users u ON m.seller_id = u.id
      WHERE m.is_active = true
    `;
    const params = [];

    if (type) {
      params.push(type);
      query += ` AND m.type = $${params.length}`;
    }

    if (category) {
      params.push(category);
      query += ` AND LOWER(m.category) = LOWER($${params.length})`;
    }

    if (search) {
      params.push(`%${search}%`);
      query += ` AND (
        LOWER(m.title) LIKE LOWER($${params.length}) OR 
        LOWER(m.description) LIKE LOWER($${params.length})
      )`;
    }

    query += ` ORDER BY m.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const result = await db.query(query, params);

    res.json({ items: result.rows, count: result.rows.length });
  } catch (error) {
    next(error);
  }
});

// Create marketplace item
router.post('/', authenticate, [
  body('title').trim().isLength({ min: 3, max: 200 }).withMessage('Title must be 3-200 characters'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('type').isIn(['product', 'service']).withMessage('Type must be product or service'),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be positive'),
  body('category').optional().trim(),
  validate
], async (req, res, next) => {
  try {
    const { 
      title, description, type, category, price, currency, 
      images, location_name, latitude, longitude 
    } = req.body;

    const result = await db.query(
      `INSERT INTO marketplace_items (seller_id, title, description, type, category, 
                                      price, currency, images, location_name, latitude, longitude)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [req.user.userId, title, description, type, category, 
       price, currency || 'USD', images, location_name, latitude, longitude]
    );

    res.status(201).json({
      message: 'Item listed successfully',
      item: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
});

// Get marketplace item by ID
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `SELECT m.*, u.username as seller_username, u.full_name as seller_name,
              u.avatar_url as seller_avatar, u.email as seller_email
       FROM marketplace_items m
       JOIN users u ON m.seller_id = u.id
       WHERE m.id = $1 AND m.is_active = true`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Item not found' });
    }

    res.json({ item: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

// Update marketplace item
router.put('/:id', authenticate, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, price, is_active } = req.body;

    const updates = [];
    const params = [];
    let paramCount = 0;

    if (title !== undefined) {
      paramCount++;
      updates.push(`title = $${paramCount}`);
      params.push(title);
    }
    if (description !== undefined) {
      paramCount++;
      updates.push(`description = $${paramCount}`);
      params.push(description);
    }
    if (price !== undefined) {
      paramCount++;
      updates.push(`price = $${paramCount}`);
      params.push(price);
    }
    if (is_active !== undefined) {
      paramCount++;
      updates.push(`is_active = $${paramCount}`);
      params.push(is_active);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    params.push(id, req.user.userId);

    const query = `
      UPDATE marketplace_items 
      SET ${updates.join(', ')}
      WHERE id = $${paramCount + 1} AND seller_id = $${paramCount + 2}
      RETURNING *
    `;

    const result = await db.query(query, params);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Item not found or unauthorized' });
    }

    res.json({
      message: 'Item updated successfully',
      item: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
});

// Delete marketplace item
router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      'UPDATE marketplace_items SET is_active = false WHERE id = $1 AND seller_id = $2 RETURNING id',
      [id, req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Item not found or unauthorized' });
    }

    res.json({ message: 'Item deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// Get categories
router.get('/meta/categories', async (req, res, next) => {
  try {
    const result = await db.query(`
      SELECT DISTINCT category, COUNT(*) as count
      FROM marketplace_items
      WHERE category IS NOT NULL AND is_active = true
      GROUP BY category
      ORDER BY count DESC
    `);

    res.json({ categories: result.rows });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
