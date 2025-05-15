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
  const { senderId, receiverId, contenu, latitude, longitude } = req.body;

  console.log('Received latitude:', latitude, 'longitude:', longitude);

  if (!senderId || !receiverId || !contenu) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    const sql = 'INSERT INTO ec_messages (senderId, receiverId, contenu, latitude, longitude, date) VALUES (?, ?, ?, ?, ?, NOW())';
    const [result] = await pool.query(sql, [senderId, receiverId, contenu, latitude || null, longitude || null]);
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

// Get recent conversations for a user with last message per conversation, including senderName and receiverName
exports.getRecentConversations = async (req, res) => {
  const { userId } = req.params;

  if (!userId) {
    return res.status(400).json({ message: 'Missing userId' });
  }

  try {
    const sql = `
      SELECT m1.*, sender.user_login AS senderName, receiver.user_login AS receiverName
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
      LEFT JOIN wp_users sender ON m1.senderId = sender.ID
      LEFT JOIN wp_users receiver ON m1.receiverId = receiver.ID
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

// Get recent conversations for a guide with last message per conversation, including senderName and receiverName
exports.getRecentConversationsForGuide = async (req, res) => {
  const { guideId } = req.params;

  if (!guideId) {
    return res.status(400).json({ message: 'Missing guideId' });
  }

  try {
    const sql = `
      SELECT m1.*, sender.user_login AS senderName, receiver.user_login AS receiverName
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
      LEFT JOIN wp_users sender ON m1.senderId = sender.ID
      LEFT JOIN wp_users receiver ON m1.receiverId = receiver.ID
      ORDER BY m1.date DESC
    `;
    const [rows] = await pool.query(sql, [guideId, guideId, guideId, guideId, guideId]);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching recent conversations for guide:', error);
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

exports.getMessagesBetweenUserAndGuide = async (req, res) => {
  const { userId, guideId } = req.params;

  if (!userId || !guideId) {
    return res.status(400).json({ message: 'Missing userId or guideId' });
  }

  try {
    const sql = `
      SELECT 
        m.id, 
        m.senderId, 
        m.receiverId, 
        m.contenu, 
        m.date, 
        sender.user_login AS senderName, 
        receiver.user_login AS receiverName
      FROM ec_messages m
      LEFT JOIN wp_users sender ON m.senderId = sender.ID
      LEFT JOIN wp_users receiver ON m.receiverId = receiver.ID
      WHERE (m.senderId = ? AND m.receiverId = ?)
         OR (m.senderId = ? AND m.receiverId = ?)
      ORDER BY m.date ASC
    `;
    const [rows] = await pool.query(sql, [userId, guideId, guideId, userId]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'No messages found between the user and the guide' });
    }

    res.status(200).json(rows);
  } catch (error) {
    console.error('Error fetching messages between user and guide:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.getGuidesForUser = async (req, res) => {
  const { userId } = req.params;

  if (!userId) {
    return res.status(400).json({ message: 'Missing userId' });
  }

  try {
    const sql = `
      SELECT 
        conv.guideId,
        u.user_login AS guideName,
        m.contenu AS lastMessage,
        m.date AS lastDate
      FROM (
        SELECT 
          CASE 
            WHEN senderId = ? THEN receiverId 
            ELSE senderId 
          END AS guideId,
          MAX(id) AS lastMessageId
        FROM ec_messages
        WHERE senderId = ? OR receiverId = ?
        GROUP BY guideId
      ) conv
      JOIN ec_messages m ON m.id = conv.lastMessageId
      LEFT JOIN wp_users u ON u.ID = conv.guideId
      ORDER BY m.date DESC
    `;
    const [rows] = await pool.query(sql, [userId, userId, userId]);

    res.status(200).json(rows);
  } catch (error) {
    console.error('Error fetching guides for user:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.getUsersForGuide = async (req, res) => {
  const { guideId } = req.params;

  if (!guideId) {
    return res.status(400).json({ message: 'Missing guideId' });
  }

  try {
    const sql = `
      SELECT 
        conv.userId,
        u.user_login AS userName,
        m.contenu AS lastMessage,
        m.date AS lastDate
      FROM (
        SELECT 
          CASE 
            WHEN senderId = ? THEN receiverId 
            ELSE senderId 
          END AS userId,
          MAX(id) AS lastMessageId
        FROM ec_messages
        WHERE senderId = ? OR receiverId = ?
        GROUP BY userId
      ) conv
      JOIN ec_messages m ON m.id = conv.lastMessageId
      LEFT JOIN wp_users u ON u.ID = conv.userId
      ORDER BY m.date DESC
    `;
    const [rows] = await pool.query(sql, [guideId, guideId, guideId]);

    res.status(200).json(rows);
  } catch (error) {
    console.error('Error fetching users for guide:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get the last message with a guide for a specific user (only one result)
exports.getLastGuideMessageForUser = async (req, res) => {
  const { userId } = req.params;

  if (!userId) {
    return res.status(400).json({ message: 'Missing userId' });
  }

  try {
    const sql = `
      SELECT 
        conv.guideId,
        u.user_login AS guideName,
        m.contenu AS lastMessage,
        m.date AS lastDate
      FROM (
        SELECT 
          CASE 
            WHEN senderId = ? THEN receiverId 
            ELSE senderId 
          END AS guideId,
          MAX(id) AS lastMessageId
        FROM ec_messages
        WHERE senderId = ? OR receiverId = ?
        GROUP BY guideId
      ) conv
      JOIN ec_messages m ON m.id = conv.lastMessageId
      LEFT JOIN wp_users u ON u.ID = conv.guideId
      ORDER BY m.date DESC
      LIMIT 1
    `;
    const [rows] = await pool.query(sql, [userId, userId, userId]);

    res.status(200).json(rows);
  } catch (error) {
    console.error('Error fetching last guide message for user:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};



// Ajouter ces nouvelles fonctions à votre messages.controller.js existant

// Envoyer un message à un groupe
exports.sendGroupMessage = async (req, res) => {
  const { senderId, groupId, contenu, latitude, longitude } = req.body;

  if (!senderId || !groupId || !contenu) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    // Vérifier que l'expéditeur est membre du groupe
    const [memberCheck] = await pool.query(
      'SELECT * FROM ec_chat_group_members WHERE group_id = ? AND user_id = ?',
      [groupId, senderId]
    );
    
    if (memberCheck.length === 0) {
      return res.status(403).json({ message: 'User is not a member of this group' });
    }
    
    const sql = 'INSERT INTO ec_messages (senderId, group_id, contenu, latitude, longitude, date) VALUES (?, ?, ?, ?, ?, NOW())';
    const [result] = await pool.query(sql, [senderId, groupId, contenu, latitude || null, longitude || null]);
    
    res.status(201).json({ 
      message: 'Group message created', 
      messageId: result.insertId 
    });
  } catch (error) {
    console.error('Error creating group message:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Récupérer les messages d'un groupe
exports.getGroupMessages = async (req, res) => {
  const { groupId } = req.params;

  if (!groupId) {
    return res.status(400).json({ message: 'Missing groupId' });
  }

  try {
    const sql = `
      SELECT 
        m.id, 
        m.senderId, 
        m.contenu, 
        m.latitude,
        m.longitude,
        m.date, 
        u.user_login AS senderName
      FROM ec_messages m
      LEFT JOIN wp_users u ON m.senderId = u.ID
      WHERE m.group_id = ?
      ORDER BY m.date ASC
    `;
    const [rows] = await pool.query(sql, [groupId]);
    
    res.json(rows);
  } catch (error) {
    console.error('Error fetching group messages:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Récupérer les groupes d'un utilisateur
exports.getUserGroups = async (req, res) => {
  const { userId } = req.params;

  if (!userId) {
    return res.status(400).json({ message: 'Missing userId' });
  }

  try {
    const sql = `
      SELECT 
        g.id,
        g.name,
        g.guide_id,
        g.created_at,
        u.user_login AS guide_name,
        (
          SELECT COUNT(*) 
          FROM ec_chat_group_members 
          WHERE group_id = g.id
        ) AS member_count,
        (
          SELECT m.contenu
          FROM ec_messages m
          WHERE m.group_id = g.id
          ORDER BY m.date DESC
          LIMIT 1
        ) AS last_message,
        (
          SELECT m.date
          FROM ec_messages m
          WHERE m.group_id = g.id
          ORDER BY m.date DESC
          LIMIT 1
        ) AS last_message_date
      FROM ec_chat_groups g
      JOIN ec_chat_group_members m ON g.id = m.group_id
      JOIN wp_users u ON g.guide_id = u.ID
      WHERE m.user_id = ?
      ORDER BY last_message_date DESC
    `;
    const [rows] = await pool.query(sql, [userId]);
    
    res.json(rows);
  } catch (error) {
    console.error('Error fetching user groups:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Mettre à jour un message de groupe - version améliorée
exports.updateGroupMessage = async (req, res) => {
  const { messageId } = req.params;
  const { senderId, contenu } = req.body;

  if (!messageId || !senderId || !contenu) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    // Mettre à jour le message avec toutes les conditions
    const [result] = await pool.query(
      'UPDATE ec_messages SET contenu = ? WHERE id = ? AND senderId = ? AND group_id IS NOT NULL',
      [contenu, messageId, senderId]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        message: 'Message not found or you are not authorized to modify this message' 
      });
    }
    
    res.status(200).json({ 
      message: 'Group message updated successfully',
      messageId: messageId
    });
  } catch (error) {
    console.error('Error updating group message:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Supprimer un message de groupe
exports.deleteGroupMessage = async (req, res) => {
  const { messageId, senderId } = req.params;

  if (!messageId || !senderId) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    // Exécuter la même requête SQL que celle que vous avez testée
    const [result] = await pool.query(
      'DELETE FROM ec_messages WHERE id = ? AND senderId = ? AND group_id IS NOT NULL',
      [messageId, senderId]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        message: 'Message not found or you are not authorized to delete this message' 
      });
    }
    
    res.status(200).json({ 
      message: 'Group message deleted successfully' 
    });
  } catch (error) {
    console.error('Error deleting group message:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
