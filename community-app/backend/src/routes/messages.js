const express = require('express');
const { body } = require('express-validator');
const db = require('../database/db');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validation');

const router = express.Router();

// Get user's conversations
router.get('/conversations', authenticate, async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT DISTINCT c.*, 
              CASE 
                WHEN c.type = 'direct' THEN (
                  SELECT u.full_name 
                  FROM conversation_participants cp2
                  JOIN users u ON cp2.user_id = u.id
                  WHERE cp2.conversation_id = c.id AND cp2.user_id != $1
                  LIMIT 1
                )
                WHEN c.type = 'group' THEN g.name
              END as conversation_name,
              CASE 
                WHEN c.type = 'direct' THEN (
                  SELECT u.avatar_url 
                  FROM conversation_participants cp2
                  JOIN users u ON cp2.user_id = u.id
                  WHERE cp2.conversation_id = c.id AND cp2.user_id != $1
                  LIMIT 1
                )
              END as conversation_avatar,
              (SELECT content FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message,
              (SELECT created_at FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message_time,
              (SELECT COUNT(*) FROM messages m 
               WHERE m.conversation_id = c.id 
               AND m.created_at > cp.last_read_at 
               AND m.sender_id != $1) as unread_count
       FROM conversations c
       JOIN conversation_participants cp ON c.id = cp.conversation_id
       LEFT JOIN groups g ON c.group_id = g.id
       WHERE cp.user_id = $1
       ORDER BY last_message_time DESC NULLS LAST`,
      [req.user.userId]
    );

    res.json({ conversations: result.rows });
  } catch (error) {
    next(error);
  }
});

// Create or get direct conversation
router.post('/conversations/direct', authenticate, [
  body('user_id').isInt().withMessage('Valid user ID required'),
  validate
], async (req, res, next) => {
  const client = await db.pool.connect();
  
  try {
    await client.query('BEGIN');

    const { user_id } = req.body;

    if (user_id === req.user.userId) {
      return res.status(400).json({ error: 'Cannot create conversation with yourself' });
    }

    // Check if conversation already exists
    const existing = await client.query(
      `SELECT c.* FROM conversations c
       JOIN conversation_participants cp1 ON c.id = cp1.conversation_id
       JOIN conversation_participants cp2 ON c.id = cp2.conversation_id
       WHERE c.type = 'direct'
       AND cp1.user_id = $1
       AND cp2.user_id = $2`,
      [req.user.userId, user_id]
    );

    if (existing.rows.length > 0) {
      await client.query('COMMIT');
      return res.json({ conversation: existing.rows[0] });
    }

    // Create new conversation
    const convResult = await client.query(
      'INSERT INTO conversations (type) VALUES ($1) RETURNING *',
      ['direct']
    );

    const conversation = convResult.rows[0];

    // Add participants
    await client.query(
      'INSERT INTO conversation_participants (conversation_id, user_id) VALUES ($1, $2), ($1, $3)',
      [conversation.id, req.user.userId, user_id]
    );

    await client.query('COMMIT');

    res.status(201).json({
      message: 'Conversation created',
      conversation
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
});

// Get messages in a conversation
router.get('/conversations/:id/messages', authenticate, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { limit = 50, before } = req.query;

    // Verify user is participant
    const participant = await db.query(
      'SELECT id FROM conversation_participants WHERE conversation_id = $1 AND user_id = $2',
      [id, req.user.userId]
    );

    if (participant.rows.length === 0) {
      return res.status(403).json({ error: 'Not a participant in this conversation' });
    }

    let query = `
      SELECT m.*, u.username, u.full_name, u.avatar_url
      FROM messages m
      JOIN users u ON m.sender_id = u.id
      WHERE m.conversation_id = $1
    `;
    const params = [id];

    if (before) {
      params.push(before);
      query += ` AND m.id < $${params.length}`;
    }

    query += ` ORDER BY m.created_at DESC LIMIT $${params.length + 1}`;
    params.push(limit);

    const result = await db.query(query, params);

    // Update last_read_at
    await db.query(
      'UPDATE conversation_participants SET last_read_at = CURRENT_TIMESTAMP WHERE conversation_id = $1 AND user_id = $2',
      [id, req.user.userId]
    );

    res.json({ messages: result.rows.reverse() });
  } catch (error) {
    next(error);
  }
});

// Send message
router.post('/conversations/:id/messages', authenticate, [
  body('content').trim().notEmpty().withMessage('Message content required'),
  validate
], async (req, res, next) => {
  try {
    const { id } = req.params;
    const { content, attachments } = req.body;

    // Verify user is participant
    const participant = await db.query(
      'SELECT id FROM conversation_participants WHERE conversation_id = $1 AND user_id = $2',
      [id, req.user.userId]
    );

    if (participant.rows.length === 0) {
      return res.status(403).json({ error: 'Not a participant in this conversation' });
    }

    const result = await db.query(
      `INSERT INTO messages (conversation_id, sender_id, content, attachments)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [id, req.user.userId, content, attachments]
    );

    const message = result.rows[0];

    // Update conversation updated_at
    await db.query(
      'UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = $1',
      [id]
    );

    // Get sender info for socket emit
    const userResult = await db.query(
      'SELECT username, full_name, avatar_url FROM users WHERE id = $1',
      [req.user.userId]
    );

    const messageWithUser = {
      ...message,
      ...userResult.rows[0]
    };

    // Emit via socket.io (will be handled by socket server)
    if (req.app.get('io')) {
      req.app.get('io').to(`conversation_${id}`).emit('new_message', messageWithUser);
    }

    res.status(201).json({
      message: 'Message sent',
      data: messageWithUser
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
