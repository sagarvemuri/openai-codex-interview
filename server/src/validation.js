const { AppError } = require('./errors');

const STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed'];

function normalizeString(value) {
  return typeof value === 'string' ? value.trim() : value;
}

function validateTicketInput({ partial = false } = {}) {
  return (req, res, next) => {
    const errors = [];
    const body = req.body || {};
    const allowedFields = ['title', 'description', 'priority', 'status'];

    Object.keys(body).forEach((field) => {
      if (!allowedFields.includes(field)) {
        errors.push(`${field} is not allowed`);
      }
    });

    const title = normalizeString(body.title);
    const description = normalizeString(body.description);
    const priority = Number(body.priority);
    const hasPriority = Object.prototype.hasOwnProperty.call(body, 'priority');
    const status = body.status;

    if (!partial || Object.prototype.hasOwnProperty.call(body, 'title')) {
      if (!title || typeof title !== 'string') {
        errors.push('title is required');
      } else if (title.length > 120) {
        errors.push('title must be 120 characters or fewer');
      }
    }

    if (!partial || Object.prototype.hasOwnProperty.call(body, 'description')) {
      if (!description || typeof description !== 'string') {
        errors.push('description is required');
      } else if (description.length > 2000) {
        errors.push('description must be 2000 characters or fewer');
      }
    }

    if (!partial || hasPriority) {
      if (!Number.isInteger(priority) || priority < 1 || priority > 5) {
        errors.push('priority must be an integer between 1 and 5');
      }
    }

    if (!partial || Object.prototype.hasOwnProperty.call(body, 'status')) {
      if (!STATUSES.includes(status)) {
        errors.push(`status must be one of: ${STATUSES.join(', ')}`);
      }
    }

    if (partial && allowedFields.every((field) => !Object.prototype.hasOwnProperty.call(body, field))) {
      errors.push('at least one ticket field is required');
    }

    if (errors.length > 0) {
      next(new AppError('Validation failed', 400, errors));
      return;
    }

    req.validatedTicket = {
      ...(Object.prototype.hasOwnProperty.call(body, 'title') ? { title } : {}),
      ...(Object.prototype.hasOwnProperty.call(body, 'description') ? { description } : {}),
      ...(hasPriority ? { priority } : {}),
      ...(Object.prototype.hasOwnProperty.call(body, 'status') ? { status } : {})
    };

    next();
  };
}

function validateStatusFilter(req, res, next) {
  const { status } = req.query;

  if (status && !STATUSES.includes(status)) {
    next(new AppError(`status must be one of: ${STATUSES.join(', ')}`, 400));
    return;
  }

  next();
}

module.exports = {
  STATUSES,
  validateStatusFilter,
  validateTicketInput
};
