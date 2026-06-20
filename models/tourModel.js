const { pool } = require('../config/db');

async function create(data) {
  const [result] = await pool.execute(
    `INSERT INTO tours
      (title, description, destination, duration_days, price, available_slots, start_date, end_date, image_url)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.title,
      data.description,
      data.destination,
      data.durationDays,
      data.price,
      data.availableSlots,
      data.startDate,
      data.endDate,
      data.imageUrl || null
    ]
  );

  return findById(result.insertId);
}

async function findAll() {
  const [rows] = await pool.execute('SELECT * FROM tours ORDER BY created_at DESC');
  return rows;
}

async function findById(id) {
  const [rows] = await pool.execute('SELECT * FROM tours WHERE id = ? LIMIT 1', [id]);
  return rows[0] || null;
}

async function update(id, data) {
  await pool.execute(
    `UPDATE tours SET
      title = ?,
      description = ?,
      destination = ?,
      duration_days = ?,
      price = ?,
      available_slots = ?,
      start_date = ?,
      end_date = ?,
      image_url = ?
     WHERE id = ?`,
    [
      data.title,
      data.description,
      data.destination,
      data.durationDays,
      data.price,
      data.availableSlots,
      data.startDate,
      data.endDate,
      data.imageUrl || null,
      id
    ]
  );

  return findById(id);
}

async function remove(id) {
  const [result] = await pool.execute('DELETE FROM tours WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

module.exports = {
  create,
  findAll,
  findById,
  update,
  remove
};
