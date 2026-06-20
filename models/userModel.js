const { pool } = require('../config/db');

async function create({ name, email, passwordHash, role = 'customer', phone = null }) {
  const [result] = await pool.execute(
    'INSERT INTO users (name, email, password_hash, role, phone) VALUES (?, ?, ?, ?, ?)',
    [name, email, passwordHash, role, phone]
  );

  return findById(result.insertId);
}

async function findByEmail(email) {
  const [rows] = await pool.execute('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);
  return rows[0] || null;
}

async function findById(id) {
  const [rows] = await pool.execute(
    'SELECT id, name, email, role, phone, created_at, updated_at FROM users WHERE id = ? LIMIT 1',
    [id]
  );
  return rows[0] || null;
}

module.exports = {
  create,
  findByEmail,
  findById
};
