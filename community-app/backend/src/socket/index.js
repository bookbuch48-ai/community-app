const jwt = require('jsonwebtoken');
const db = require('../database/db');

const initializeSocket = (io) => {
  // Authentication middleware for socket connections
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication required'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.userId;
      socket.username = decoded.username;
      
      next();
    } catch (error) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', async (socket) => {
    console.log(`✓ User connected: ${socket.username} (${socket.userId})`);

    // Join user's personal room
    socket.join(`user_${socket.userId}`);

    // Join user's conversations
    try {
      const conversations = await db.query(
        `SELECT conversation_id FROM conversation_participants WHERE user_id = $1`,
        [socket.userId]
      );
      
      conversations.rows.forEach(row => {
        socket.join(`conversation_${row.conversation_id}`);
      });
    } catch (error) {
      console.error('Error joining conversations:', error);
    }

    // Handle joining a conversation room
    socket.on('join_conversation', (conversationId) => {
      socket.join(`conversation_${conversationId}`);
      console.log(`User ${socket.username} joined conversation ${conversationId}`);
    });

    // Handle leaving a conversation room
    socket.on('leave_conversation', (conversationId) => {
      socket.leave(`conversation_${conversationId}`);
      console.log(`User ${socket.username} left conversation ${conversationId}`);
    });

    // Handle typing indicators
    socket.on('typing_start', (conversationId) => {
      socket.to(`conversation_${conversationId}`).emit('user_typing', {
        userId: socket.userId,
        username: socket.username,
        conversationId
      });
    });

    socket.on('typing_stop', (conversationId) => {
      socket.to(`conversation_${conversationId}`).emit('user_stopped_typing', {
        userId: socket.userId,
        conversationId
      });
    });

    // Handle online status
    socket.on('status_update', (status) => {
      io.emit('user_status_changed', {
        userId: socket.userId,
        status
      });
    });

    // Notify user is online
    io.emit('user_online', {
      userId: socket.userId,
      username: socket.username
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`✗ User disconnected: ${socket.username} (${socket.userId})`);
      
      io.emit('user_offline', {
        userId: socket.userId,
        username: socket.username
      });
    });

    // Handle message read receipts
    socket.on('message_read', async ({ conversationId, messageId }) => {
      try {
        await db.query(
          'UPDATE conversation_participants SET last_read_at = CURRENT_TIMESTAMP WHERE conversation_id = $1 AND user_id = $2',
          [conversationId, socket.userId]
        );

        socket.to(`conversation_${conversationId}`).emit('message_read_by', {
          userId: socket.userId,
          messageId,
          conversationId
        });
      } catch (error) {
        console.error('Error updating read receipt:', error);
      }
    });
  });

  return io;
};

module.exports = initializeSocket;
