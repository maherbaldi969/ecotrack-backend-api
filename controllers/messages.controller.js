const pool = require('../config/db');

// Get all messages
exports.getAllMessages = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM ec_messages');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get message by id
exports.getMessageById = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.query('SELECT * FROM ec_messages WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Message not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching message by id:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Create a new message
exports.createMessage = async (req, res) => {
  const { senderId, receiverId, contenu, date } = req.body;

  if (!senderId || !receiverId || !contenu) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const messageDate = date || new Date();

  try {
    const sql = 'INSERT INTO ec_messages (senderId, receiverId, contenu, date) VALUES (?, ?, ?, ?)';
    const [result] = await pool.query(sql, [senderId, receiverId, contenu, messageDate]);
    res.status(201).json({ message: 'Message created', messageId: result.insertId });
  } catch (error) {
    console.error('Error creating message:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get messages exchanged between two users ordered by date ascending
exports.getMessages = async (req, res) => {
  const { senderId, receiverId } = req.params;

  if (!senderId || !receiverId) {
    return res.status(400).json({ message: 'Missing senderId or receiverId' });
  }

  try {
    const sql = `
      SELECT * FROM ec_messages
      WHERE (senderId = ? AND receiverId = ?)
         OR (senderId = ? AND receiverId = ?)
      ORDER BY date ASC
    `;
    const [rows] = await pool.query(sql, [senderId, receiverId, receiverId, senderId]);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching messages between users:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get recent conversations for a user with last message per conversation
exports.getRecentConversations = async (req, res) => {
  const { userId } = req.params;

  if (!userId) {
    return res.status(400).json({ message: 'Missing userId' });
  }

  try {
    const sql = `
      SELECT m1.*
      FROM ec_messages m1
      INNER JOIN (
        SELECT 
          CASE 
            WHEN senderId = ? THEN receiverId 
            ELSE senderId 
          END AS conversation_partner,
          MAX(date) AS last_date
        FROM ec_messages
        WHERE senderId = ? OR receiverId = ?
        GROUP BY conversation_partner
      ) m2 ON (
        (m1.senderId = ? AND m1.receiverId = m2.conversation_partner)
        OR (m1.receiverId = ? AND m1.senderId = m2.conversation_partner)
      ) AND m1.date = m2.last_date
      ORDER BY m1.date DESC
    `;
    const [rows] = await pool.query(sql, [userId, userId, userId, userId, userId]);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching recent conversations:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Delete a message by id
exports.deleteMessage = async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await pool.query('DELETE FROM ec_messages WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Message not found' });
    }
    res.json({ message: 'Message deleted' });
  } catch (error) {
    console.error('Error deleting message:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Update message content by id
exports.updateMessage = async (req, res) => {
  const { id } = req.params;
  const { contenu } = req.body;

  if (!contenu) {
    return res.status(400).json({ message: 'Missing contenu' });
  }

  try {
    const [result] = await pool.query('UPDATE ec_messages SET contenu = ? WHERE id = ?', [contenu, id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Message not found' });
    }
    res.json({ message: 'Message updated' });
  } catch (error) {
    console.error('Error updating message:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
