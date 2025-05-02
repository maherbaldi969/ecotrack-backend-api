const pool = require('../config/db');

const Program = {
  findByUserId: async (user_id) => {
    const sql = 'SELECT * FROM ec_programs WHERE user_id = ?';
    const [rows] = await pool.execute(sql, [user_id]);
    return rows;
  },

  create: async (program) => {
    const { user_id, name } = program;
    const sql = 'INSERT INTO ec_programs (user_id, name) VALUES (?, ?)';
    const [result] = await pool.execute(sql, [user_id, name]);
    return { id: result.insertId, user_id, name };
  },

  findByIdWithActivities: async (id) => {
    const sql = `
      SELECT p.id as program_id, p.user_id, p.name as program_name, p.created_at,
             a.id as activity_id, a.name as activity_name, a.description, a.duration, a.price, a.category, a.created_at as activity_created_at
      FROM ec_programs p
      LEFT JOIN ec_program_activities pa ON p.id = pa.program_id
      LEFT JOIN ec_activities_programme a ON pa.activity_id = a.id
      WHERE p.id = ?
    `;
    const [rows] = await pool.execute(sql, [id]);
    if (rows.length === 0) return null;

    // Format the result: program info + activities array
    const program = {
      id: rows[0].program_id,
      user_id: rows[0].user_id,
      name: rows[0].program_name,
      created_at: rows[0].created_at,
      activities: []
    };

    rows.forEach(row => {
      if (row.activity_id) {
        program.activities.push({
          id: row.activity_id,
          name: row.activity_name,
          description: row.description,
          duration: row.duration,
          price: row.price,
          category: row.category,
          created_at: row.activity_created_at
        });
      }
    });

    return program;
  },

  updateName: async (id, user_id, name) => {
    const sql = 'UPDATE ec_programs SET name = ? WHERE id = ? AND user_id = ?';
    const [result] = await pool.execute(sql, [name, id, user_id]);
    return result.affectedRows;
  },

  update: async (id, user_id, data) => {
    // Build dynamic query based on data keys
    const fields = [];
    const values = [];
    for (const key in data) {
      fields.push(`${key} = ?`);
      values.push(data[key]);
    }
    if (fields.length === 0) return 0;
    const sql = `UPDATE ec_programs SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`;
    values.push(id, user_id);
    const [result] = await pool.execute(sql, values);
    return result.affectedRows;
  },

  deleteByIdAndUser: async (id, user_id) => {
    const sql = 'DELETE FROM ec_programs WHERE id = ? AND user_id = ?';
    const [result] = await pool.execute(sql, [id, user_id]);
    return result.affectedRows;
  }
};

module.exports = Program;
