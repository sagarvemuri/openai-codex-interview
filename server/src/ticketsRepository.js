const { randomUUID } = require('crypto');
const { all, get, run } = require('./db');

function now() {
  return new Date().toISOString();
}

async function listTickets(status) {
  if (status) {
    return all('SELECT * FROM tickets WHERE status = ? ORDER BY created_at DESC', [status]);
  }

  return all('SELECT * FROM tickets ORDER BY created_at DESC');
}

function getTicket(id) {
  return get('SELECT * FROM tickets WHERE id = ?', [id]);
}

async function createTicket(ticket) {
  const timestamp = now();
  const id = randomUUID();

  await run(
    `INSERT INTO tickets (id, title, description, priority, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, ticket.title, ticket.description, ticket.priority, ticket.status, timestamp, timestamp]
  );

  return getTicket(id);
}

async function updateTicket(id, updates) {
  const existing = await getTicket(id);

  if (!existing) {
    return null;
  }

  const nextTicket = {
    ...existing,
    ...updates,
    updated_at: now()
  };

  await run(
    `UPDATE tickets
     SET title = ?, description = ?, priority = ?, status = ?, updated_at = ?
     WHERE id = ?`,
    [
      nextTicket.title,
      nextTicket.description,
      nextTicket.priority,
      nextTicket.status,
      nextTicket.updated_at,
      id
    ]
  );

  return getTicket(id);
}

async function deleteTicket(id) {
  const result = await run('DELETE FROM tickets WHERE id = ?', [id]);
  return result.changes > 0;
}

module.exports = {
  createTicket,
  deleteTicket,
  getTicket,
  listTickets,
  updateTicket
};
