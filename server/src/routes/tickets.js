const express = require('express');
const { AppError } = require('../errors');
const {
  createTicket,
  deleteTicket,
  getTicket,
  listTickets,
  updateTicket
} = require('../ticketsRepository');
const { validateStatusFilter, validateTicketInput } = require('../validation');

const router = express.Router();

router.get('/', validateStatusFilter, async (req, res, next) => {
  try {
    const tickets = await listTickets(req.query.status);
    res.json({ data: tickets });
  } catch (error) {
    next(error);
  }
});

router.post('/', validateTicketInput(), async (req, res, next) => {
  try {
    const ticket = await createTicket(req.validatedTicket);
    res.status(201).json({ data: ticket });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const ticket = await getTicket(req.params.id);

    if (!ticket) {
      throw new AppError('Ticket not found', 404);
    }

    res.json({ data: ticket });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', validateTicketInput({ partial: true }), async (req, res, next) => {
  try {
    const ticket = await updateTicket(req.params.id, req.validatedTicket);

    if (!ticket) {
      throw new AppError('Ticket not found', 404);
    }

    res.json({ data: ticket });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await deleteTicket(req.params.id);

    if (!deleted) {
      throw new AppError('Ticket not found', 404);
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

module.exports = router;
