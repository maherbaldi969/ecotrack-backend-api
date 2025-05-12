const pool = require('../config/db');

// Créer un nouveau groupe
exports.createGroup = async (req, res) => {
  const { name, guide_id, member_ids } = req.body;
  
  if (!name || !guide_id || !member_ids || !Array.isArray(member_ids) || member_ids.length < 2) {
    return res.status(400).json({ 
      message: 'Nom du groupe, ID du guide et au moins 2 membres sont requis' 
    });
  }

  try {
    // Commencer une transaction
    await pool.query('START TRANSACTION');
    
    // Créer le groupe
    const [groupResult] = await pool.query(
      'INSERT INTO ec_chat_groups (name, guide_id) VALUES (?, ?)',
      [name, guide_id]
    );
    
    const groupId = groupResult.insertId;
    
    // Ajouter les membres au groupe
    const memberValues = member_ids.map(userId => [groupId, userId]);
    await pool.query(
      'INSERT INTO ec_chat_group_members (group_id, user_id) VALUES ?',
      [memberValues]
    );
    
    // Ajouter également le guide comme membre s'il n'est pas déjà dans la liste
    if (!member_ids.includes(guide_id)) {
      await pool.query(
        'INSERT INTO ec_chat_group_members (group_id, user_id) VALUES (?, ?)',
        [groupId, guide_id]
      );
    }
    
    // Valider la transaction
    await pool.query('COMMIT');
    
    res.status(201).json({
      message: 'Groupe créé avec succès',
      groupId: groupId
    });
  } catch (error) {
    // Annuler la transaction en cas d'erreur
    await pool.query('ROLLBACK');
    console.error('Erreur lors de la création du groupe:', error);
    res.status(500).json({
      message: 'Erreur lors de la création du groupe',
      error: error.message
    });
  }
};

// Récupérer les groupes d'un guide
exports.getGuideGroups = async (req, res) => {
  const { guideId } = req.params;
  
  try {
    const [groups] = await pool.query(
      `SELECT g.*, COUNT(m.user_id) as member_count
       FROM ec_chat_groups g
       LEFT JOIN ec_chat_group_members m ON g.id = m.group_id
       WHERE g.guide_id = ?
       GROUP BY g.id
       ORDER BY g.created_at DESC`,
      [guideId]
    );
    
    res.json(groups);
  } catch (error) {
    console.error('Erreur lors de la récupération des groupes:', error);
    res.status(500).json({
      message: 'Erreur lors de la récupération des groupes',
      error: error.message
    });
  }
};

// Récupérer les membres d'un groupe
exports.getGroupMembers = async (req, res) => {
  const { groupId } = req.params;
  
  try {
    const [members] = await pool.query(
      `SELECT m.user_id, m.joined_at, u.user_login, u.user_email
       FROM ec_chat_group_members m
       JOIN wp_users u ON m.user_id = u.ID
       WHERE m.group_id = ?
       ORDER BY m.joined_at`,
      [groupId]
    );
    
    res.json(members);
  } catch (error) {
    console.error('Erreur lors de la récupération des membres:', error);
    res.status(500).json({
      message: 'Erreur lors de la récupération des membres',
      error: error.message
    });
  }
};

// Ajouter un membre à un groupe
exports.addMember = async (req, res) => {
  const { groupId } = req.params;
  const { userId } = req.body;
  
  if (!groupId || !userId) {
    return res.status(400).json({ 
      message: 'ID du groupe et ID de l\'utilisateur sont requis' 
    });
  }
  
  try {
    await pool.query(
      'INSERT INTO ec_chat_group_members (group_id, user_id) VALUES (?, ?)',
      [groupId, userId]
    );
    
    res.status(201).json({
      message: 'Membre ajouté au groupe avec succès'
    });
  } catch (error) {
    console.error('Erreur lors de l\'ajout du membre:', error);
    res.status(500).json({
      message: 'Erreur lors de l\'ajout du membre',
      error: error.message
    });
  }
};

// Supprimer un membre d'un groupe
exports.removeMember = async (req, res) => {
  const { groupId, userId } = req.params;
  
  try {
    const [result] = await pool.query(
      'DELETE FROM ec_chat_group_members WHERE group_id = ? AND user_id = ?',
      [groupId, userId]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Membre non trouvé dans ce groupe' });
    }
    
    res.json({ message: 'Membre supprimé du groupe avec succès' });
  } catch (error) {
    console.error('Erreur lors de la suppression du membre:', error);
    res.status(500).json({
      message: 'Erreur lors de la suppression du membre',
      error: error.message
    });
  }
};

// Supprimer un groupe
exports.deleteGroup = async (req, res) => {
  const { groupId } = req.params;
  
  try {
    const [result] = await pool.query(
      'DELETE FROM ec_chat_groups WHERE id = ?',
      [groupId]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Groupe non trouvé' });
    }
    
    res.json({ message: 'Groupe supprimé avec succès' });
  } catch (error) {
    console.error('Erreur lors de la suppression du groupe:', error);
    res.status(500).json({
      message: 'Erreur lors de la suppression du groupe',
      error: error.message
    });
  }
};
