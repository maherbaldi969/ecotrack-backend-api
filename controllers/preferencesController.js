const pool = require('../config/db');

exports.setPreferences = async (req, res) => {
  const { user_id, activity_types, budget, duration, languages } = req.body;
  try {
    await pool.execute(
      `REPLACE INTO ec_user_preferences (user_id, activity_types, budget, duration, languages)
       VALUES (?, ?, ?, ?, ?)`,
      [user_id, activity_types, budget, duration, languages]
    );
    res.status(200).json({ message: 'Préférences enregistrées.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getPreferences = async (req, res) => {
  const { user_id } = req.params;
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM ec_user_preferences WHERE user_id = ?',
      [user_id]
    );
    res.status(200).json(rows[0] || {});
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.reinitialiserPreferences = async (req, res) => {
  const { user_id } = req.body;

  try {
    await pool.execute('DELETE FROM ec_user_preferences WHERE user_id = ?', [user_id]);
    res.status(200).json({ message: 'Préférences utilisateur réinitialisées.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updatePreferences = async (req, res) => {
  const {
    user_id,
    activity_types = null,
    budget = null,
    duration = null
  } = req.body;

  if (!user_id) {
    return res.status(400).json({ error: 'user_id est requis.' });
  }

  try {
    const [result] = await pool.execute(
      `UPDATE ec_user_preferences
       SET activity_types = ?, budget = ?, duration = ?
       WHERE user_id = ?`,
      [activity_types, budget, duration, user_id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Préférences non trouvées pour cet utilisateur.' });
    }

    res.status(200).json({ message: 'Préférences mises à jour.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
