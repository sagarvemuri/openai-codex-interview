const fs = require('fs');
const path = require('path');
const { initDb, run, closeDb } = require('../src/db');
const { createTicket } = require('../src/ticketsRepository');

const dataDir = path.join(__dirname, '..', 'data');

const tickets = [
  {
    title: 'Cannot reset password',
    description: 'Customer reports the reset link expires immediately after delivery.',
    priority: 4,
    status: 'Open'
  },
  {
    title: 'Billing invoice mismatch',
    description: 'March invoice total does not match the subscribed seat count.',
    priority: 3,
    status: 'In Progress'
  },
  {
    title: 'Export job stuck',
    description: 'CSV export has shown processing for more than two hours.',
    priority: 5,
    status: 'Open'
  },
  {
    title: 'Missing notification email',
    description: 'Assignee did not receive an email when a ticket was reassigned.',
    priority: 2,
    status: 'Resolved'
  },
  {
    title: 'Mobile layout issue',
    description: 'Ticket details overlap on narrow screens in Safari.',
    priority: 2,
    status: 'In Progress'
  },
  {
    title: 'Account locked after SSO migration',
    description: 'Enterprise admin cannot access the workspace after enabling SAML.',
    priority: 5,
    status: 'Open'
  },
  {
    title: 'Duplicate webhook delivery',
    description: 'Integration receives duplicate ticket.updated events.',
    priority: 3,
    status: 'Closed'
  },
  {
    title: 'Search returns stale tickets',
    description: 'Resolved tickets still appear in Open status searches for several minutes.',
    priority: 3,
    status: 'Resolved'
  },
  {
    title: 'Attachment upload fails',
    description: 'PDF attachments over 10 MB fail without a useful error message.',
    priority: 4,
    status: 'Open'
  }
];

async function seed() {
  fs.mkdirSync(dataDir, { recursive: true });
  await initDb();
  await run('DELETE FROM tickets');

  for (const ticket of tickets) {
    await createTicket(ticket);
  }

  await closeDb();
  console.log(`Seeded ${tickets.length} tickets`);
}

seed().catch(async (error) => {
  console.error(error);
  await closeDb();
  process.exit(1);
});
