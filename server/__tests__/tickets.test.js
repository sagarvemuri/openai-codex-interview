const request = require('supertest');
const app = require('../src/app');
const { closeDb, initDb, resetDb } = require('../src/db');
const { createTicket } = require('../src/ticketsRepository');

const sampleTicket = {
  title: 'Login fails',
  description: 'User cannot log in with a valid password.',
  priority: 4,
  status: 'Open'
};

beforeAll(async () => {
  await initDb();
});

beforeEach(async () => {
  await resetDb();
});

afterAll(async () => {
  await closeDb();
});

describe('tickets API', () => {
  test('POST /api/tickets creates a ticket', async () => {
    const response = await request(app).post('/api/tickets').send(sampleTicket).expect(201);

    expect(response.body.data).toMatchObject(sampleTicket);
    expect(response.body.data.id).toEqual(expect.any(String));
    expect(response.body.data.created_at).toEqual(expect.any(String));
    expect(response.body.data.updated_at).toEqual(expect.any(String));
  });

  test('POST /api/tickets rejects invalid input', async () => {
    const response = await request(app)
      .post('/api/tickets')
      .send({ title: '', description: 'Missing fields', priority: 9, status: 'Waiting' })
      .expect(400);

    expect(response.body.error.message).toBe('Validation failed');
    expect(response.body.error.details).toEqual(
      expect.arrayContaining([
        'title is required',
        'priority must be an integer between 1 and 5',
        'status must be one of: Open, In Progress, Resolved, Closed'
      ])
    );
  });

  test('GET /api/tickets returns all tickets', async () => {
    await createTicket(sampleTicket);
    await createTicket({ ...sampleTicket, title: 'Export fails', status: 'Resolved' });

    const response = await request(app).get('/api/tickets').expect(200);

    expect(response.body.data).toHaveLength(2);
  });

  test('GET /api/tickets filters by status', async () => {
    await createTicket(sampleTicket);
    await createTicket({ ...sampleTicket, title: 'Export fails', status: 'Resolved' });

    const response = await request(app).get('/api/tickets?status=Resolved').expect(200);

    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0].status).toBe('Resolved');
  });

  test('GET /api/tickets rejects invalid status filter', async () => {
    const response = await request(app).get('/api/tickets?status=Waiting').expect(400);

    expect(response.body.error.message).toContain('status must be one of');
  });

  test('GET /api/tickets/:id returns one ticket', async () => {
    const created = await createTicket(sampleTicket);

    const response = await request(app).get(`/api/tickets/${created.id}`).expect(200);

    expect(response.body.data).toMatchObject(sampleTicket);
  });

  test('GET /api/tickets/:id returns 404 for missing ticket', async () => {
    const response = await request(app).get('/api/tickets/missing-id').expect(404);

    expect(response.body.error.message).toBe('Ticket not found');
  });

  test('PUT /api/tickets/:id updates a ticket', async () => {
    const created = await createTicket(sampleTicket);

    const response = await request(app)
      .put(`/api/tickets/${created.id}`)
      .send({ status: 'In Progress', priority: 5 })
      .expect(200);

    expect(response.body.data.status).toBe('In Progress');
    expect(response.body.data.priority).toBe(5);
    expect(response.body.data.title).toBe(sampleTicket.title);
  });

  test('PUT /api/tickets/:id rejects empty updates', async () => {
    const created = await createTicket(sampleTicket);

    const response = await request(app).put(`/api/tickets/${created.id}`).send({}).expect(400);

    expect(response.body.error.details).toContain('at least one ticket field is required');
  });

  test('PUT /api/tickets/:id returns 404 for missing ticket', async () => {
    const response = await request(app)
      .put('/api/tickets/missing-id')
      .send({ status: 'Closed' })
      .expect(404);

    expect(response.body.error.message).toBe('Ticket not found');
  });

  test('DELETE /api/tickets/:id deletes a ticket', async () => {
    const created = await createTicket(sampleTicket);

    await request(app).delete(`/api/tickets/${created.id}`).expect(204);
    await request(app).get(`/api/tickets/${created.id}`).expect(404);
  });

  test('DELETE /api/tickets/:id returns 404 for missing ticket', async () => {
    const response = await request(app).delete('/api/tickets/missing-id').expect(404);

    expect(response.body.error.message).toBe('Ticket not found');
  });
});
