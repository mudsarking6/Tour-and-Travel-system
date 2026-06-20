const { pool } = require('../config/db');

async function create({ userId, tourId, rating, comment }) {
  const [result] = await pool.execute(
    'INSERT INTO reviews (user_id, tour_id, rating, comment) VALUES (?, ?, ?, ?)',
    [userId, tourId, rating, comment || null]
  );

  return findById(result.insertId);
}

async function findAll() {
  const [rows] = await pool.execute(
    `SELECT r.*, u.name AS user_name, t.title AS tour_title
     FROM reviews r
     JOIN users u ON u.id = r.user_id
     JOIN tours t ON t.id = r.tour_id
     ORDER BY r.created_at DESC`
  );
  return rows;
}

async function findByTour(tourId) {
  const [rows] = await pool.execute(
    `SELECT r.*, u.name AS user_name
     FROM reviews r
     JOIN users u ON u.id = r.user_id
     WHERE r.tour_id = ?
     ORDER BY r.created_at DESC`,
    [tourId]
  );
  return rows;
}

async function findById(id) {
  const [rows] = await pool.execute('SELECT * FROM reviews WHERE id = ? LIMIT 1', [id]);
  return rows[0] || null;
}

async function update(id, data) {
  await pool.execute('UPDATE reviews SET rating = ?, comment = ? WHERE id = ?', [
    data.rating,
    data.comment || null,
    id
  ]);

  return findById(id);
}

async function remove(id) {
  const [result] = await pool.execute('DELETE FROM reviews WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

module.exports = {
  create,
  findAll,
  findByTour,
  findById,
  update,
  remove
};
