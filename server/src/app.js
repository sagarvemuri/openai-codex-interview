const cors = require('cors');
const express = require('express');
const ticketsRouter = require('./routes/tickets');
const { errorHandler, notFound } = require('./errors');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/tickets', ticketsRouter);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
