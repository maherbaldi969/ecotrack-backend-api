const pool = require('../config/db');

const ProgramActivity = {
  addActivityToProgram: async (program_id, activity_id) => {
    const sql = 'INSERT INTO ec_program_activities (program_id, activity_id) VALUES (?, ?)';
    const [result] = await pool.execute(sql, [program_id, activity_id]);
    return { id: result.insertId, program_id, activity_id };
  },

  removeActivityFromProgram: async (program_id, activity_id) => {
    const sql = 'DELETE FROM ec_program_activities WHERE program_id = ? AND activity_id = ?';
    const [result] = await pool.execute(sql, [program_id, activity_id]);
    return result.affectedRows;
  }
};

module.exports = ProgramActivity;

module.exports = ProgramActivity;
