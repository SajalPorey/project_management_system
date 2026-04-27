const pool = require('../db/pool');

const getAll = async ({ search = '', page = 1, limit = 20 }) => {
  const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  const lim = parseInt(limit, 10);
  let where = 'WHERE 1=1';
  const params = [];

  if (search) {
    where += ' AND (name LIKE ? OR email LIKE ? OR contact_person LIKE ?)';
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  const [rows] = await pool.query(
    `SELECT * FROM Clients
     ${where}
     ORDER BY name
     LIMIT ${lim} OFFSET ${offset}`,
    params
  );

  const [[{ total }]] = await pool.execute(
    `SELECT COUNT(*) AS total FROM Clients ${where}`, params
  );

  return { clients: rows, total, page: Number(page), limit: Number(limit) };
};

const getById = async (client_id) => {
  const [rows] = await pool.execute(
    `SELECT * FROM Clients WHERE client_id = ?`,
    [client_id]
  );
  if (rows.length === 0) throw new Error('Client not found');
  return rows[0];
};

const create = async ({ name, contact_person, email, phone, address }, actor_id) => {
  const [result] = await pool.execute(
    `INSERT INTO Clients (name, contact_person, email, phone, address)
     VALUES (?, ?, ?, ?, ?)`,
    [name, contact_person || null, email || null, phone || null, address || null]
  );
  const client_id = result.insertId;

  await pool.execute(
    `INSERT INTO Audit_Logs (user_id, action, entity, entity_id) VALUES (?, 'CLIENT_CREATED', 'Clients', ?)`,
    [actor_id, client_id]
  );

  return client_id;
};

const update = async (client_id, { name, contact_person, email, phone, address }, actor_id) => {
  const fields = [];
  const params = [];

  if (name !== undefined)           { fields.push('name = ?');           params.push(name); }
  if (contact_person !== undefined) { fields.push('contact_person = ?'); params.push(contact_person); }
  if (email !== undefined)          { fields.push('email = ?');          params.push(email); }
  if (phone !== undefined)          { fields.push('phone = ?');          params.push(phone); }
  if (address !== undefined)        { fields.push('address = ?');        params.push(address); }

  if (fields.length === 0) throw new Error('No fields to update');
  params.push(client_id);

  await pool.execute(`UPDATE Clients SET ${fields.join(', ')} WHERE client_id = ?`, params);
  
  await pool.execute(
    `INSERT INTO Audit_Logs (user_id, action, entity, entity_id) VALUES (?, 'CLIENT_UPDATED', 'Clients', ?)`,
    [actor_id, client_id]
  );
};

const remove = async (client_id, actor_id) => {
  await pool.execute(`DELETE FROM Clients WHERE client_id = ?`, [client_id]);
  await pool.execute(
    `INSERT INTO Audit_Logs (user_id, action, entity, entity_id) VALUES (?, 'CLIENT_DELETED', 'Clients', ?)`,
    [actor_id, client_id]
  );
};

module.exports = { getAll, getById, create, update, remove };
