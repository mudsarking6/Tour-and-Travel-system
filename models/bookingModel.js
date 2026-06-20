const { pool } = require('../config/db');

async function create({ userId, tourId, travelersCount, bookingDate, notes }) {
  const [result] = await pool.execute(
    `INSERT INTO bookings (user_id, tour_id, travelers_count, booking_date, notes)
     VALUES (?, ?, ?, ?, ?)`,
    [userId, tourId, travelersCount, bookingDate, notes || null]
  );

  return findById(result.insertId);
}

async function findAll() {
  const [rows] = await pool.execute(
    `SELECT b.*, u.name AS user_name, t.title AS tour_title
     FROM bookings b
     JOIN users u ON u.id = b.user_id
     JOIN tours t ON t.id = b.tour_id
     ORDER BY b.created_at DESC`
  );
  return rows;
}

async function findByUser(userId) {
  const [rows] = await pool.execute(
    `SELECT b.*, t.title AS tour_title, t.destination
     FROM bookings b
     JOIN tours t ON t.id = b.tour_id
     WHERE b.user_id = ?
     ORDER BY b.created_at DESC`,
    [userId]
  );
  return rows;
}

async function findById(id) {
  const [rows] = await pool.execute('SELECT * FROM bookings WHERE id = ? LIMIT 1', [id]);
  return rows[0] || null;
}

async function update(id, data) {
  await pool.execute(
    `UPDATE bookings SET
      travelers_count = ?,
      booking_date = ?,
      status = ?,
      notes = ?
     WHERE id = ?`,
    [data.travelersCount, data.bookingDate, data.status, data.notes || null, id]
  );

  return findById(id);
}

async function remove(id) {
  const [result] = await pool.execute('DELETE FROM bookings WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

module.exports = {
  create,
  findAll,
  findByUser,
  findById,
  update,
  remove
};
