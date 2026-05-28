import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Check, Filter, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import './styles.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
const STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed'];

const emptyForm = {
  title: '',
  description: '',
  priority: 3,
  status: 'Open'
};

function statusClasses(status) {
  return {
    Open: 'bg-blue-50 text-blue-700 ring-blue-200',
    'In Progress': 'bg-amber-50 text-amber-700 ring-amber-200',
    Resolved: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    Closed: 'bg-zinc-100 text-zinc-700 ring-zinc-200'
  }[status];
}

function validateTicket(ticket) {
  const errors = {};

  if (!ticket.title.trim()) errors.title = 'Title is required';
  if (!ticket.description.trim()) errors.description = 'Description is required';
  if (Number(ticket.priority) < 1 || Number(ticket.priority) > 5) {
    errors.priority = 'Priority must be between 1 and 5';
  }

  return errors;
}

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  });

  if (response.status === 204) return null;

  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload.error?.details?.join(', ') || payload.error?.message || 'Request failed');
  }

  return payload.data;
}

function PriorityIndicator({ value }) {
  return (
    <div className="flex items-center gap-1" aria-label={`Priority ${value}`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <span
          key={index}
          className={`h-2.5 w-2.5 rounded-full ${index < value ? 'bg-red-500' : 'bg-zinc-200'}`}
        />
      ))}
    </div>
  );
}

function TicketForm({ initialValue = emptyForm, onSubmit, onCancel, submitLabel }) {
  const [form, setForm] = useState(initialValue);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm(initialValue);
    setErrors({});
  }, [initialValue]);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validateTicket(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      onSubmit({ ...form, priority: Number(form.priority) });
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label className="block">
        <span className="label">Title</span>
        <input
          className="input"
          value={form.title}
          onChange={(event) => updateField('title', event.target.value)}
          maxLength={120}
        />
        {errors.title && <span className="field-error">{errors.title}</span>}
      </label>

      <label className="block">
        <span className="label">Description</span>
        <textarea
          className="input min-h-28 resize-y"
          value={form.description}
          onChange={(event) => updateField('description', event.target.value)}
          maxLength={2000}
        />
        {errors.description && <span className="field-error">{errors.description}</span>}
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="label">Priority</span>
          <input
            className="input"
            type="number"
            min="1"
            max="5"
            value={form.priority}
            onChange={(event) => updateField('priority', event.target.value)}
          />
          {errors.priority && <span className="field-error">{errors.priority}</span>}
        </label>

        <label className="block">
          <span className="label">Status</span>
          <select
            className="input"
            value={form.status}
            onChange={(event) => updateField('status', event.target.value)}
          >
            {STATUSES.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex gap-2">
        <button className="primary-button" type="submit">
          <Save className="h-4 w-4" />
          {submitLabel}
        </button>
        {onCancel && (
          <button className="secondary-button" type="button" onClick={onCancel}>
            <X className="h-4 w-4" />
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

function App() {
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const selectedForm = useMemo(() => {
    if (!selectedTicket) return emptyForm;

    return {
      title: selectedTicket.title,
      description: selectedTicket.description,
      priority: selectedTicket.priority,
      status: selectedTicket.status
    };
  }, [selectedTicket]);

  async function loadTickets(filter = statusFilter) {
    setIsLoading(true);
    setError('');

    try {
      const query = filter ? `?status=${encodeURIComponent(filter)}` : '';
      const data = await apiRequest(`/tickets${query}`);
      setTickets(data);

      if (selectedTicket && !data.some((ticket) => ticket.id === selectedTicket.id)) {
        setSelectedTicket(null);
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  }

  async function loadTicketDetail(ticketId) {
    setError('');

    try {
      const ticket = await apiRequest(`/tickets/${ticketId}`);
      setSelectedTicket(ticket);
      setIsEditing(false);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  useEffect(() => {
    loadTickets();
  }, []);

  async function createTicket(ticket) {
    try {
      const created = await apiRequest('/tickets', {
        method: 'POST',
        body: JSON.stringify(ticket)
      });
      await loadTickets();
      setSelectedTicket(created);
      setIsEditing(false);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function updateTicket(ticket) {
    try {
      const updated = await apiRequest(`/tickets/${selectedTicket.id}`, {
        method: 'PUT',
        body: JSON.stringify(ticket)
      });
      setSelectedTicket(updated);
      setIsEditing(false);
      await loadTickets();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function deleteSelectedTicket() {
    try {
      await apiRequest(`/tickets/${selectedTicket.id}`, { method: 'DELETE' });
      setSelectedTicket(null);
      setIsEditing(false);
      await loadTickets();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  function changeFilter(nextFilter) {
    setStatusFilter(nextFilter);
    loadTickets(nextFilter);
  }

  return (
    <main className="min-h-screen bg-stone-50 text-zinc-950">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_430px]">
        <section className="min-w-0">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-3xl font-semibold tracking-normal">Support Tickets</h1>
              <p className="mt-1 text-sm text-zinc-600">Track incoming requests from intake to resolution.</p>
            </div>
            <label className="flex w-full items-center gap-2 sm:w-64">
              <Filter className="h-4 w-4 text-zinc-500" />
              <select className="input" value={statusFilter} onChange={(event) => changeFilter(event.target.value)}>
                <option value="">All statuses</option>
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {error && <div className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">{error}</div>}

          <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
            {isLoading ? (
              <div className="p-8 text-sm text-zinc-500">Loading tickets...</div>
            ) : tickets.length === 0 ? (
              <div className="p-8 text-sm text-zinc-500">No tickets match this filter.</div>
            ) : (
              <ul className="divide-y divide-zinc-200">
                {tickets.map((ticket) => (
                  <li key={ticket.id}>
                    <button
                      className={`block w-full px-4 py-4 text-left transition hover:bg-zinc-50 ${
                        selectedTicket?.id === ticket.id ? 'bg-zinc-50' : ''
                      }`}
                      onClick={() => loadTicketDetail(ticket.id)}
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <h2 className="truncate text-base font-medium">{ticket.title}</h2>
                          <p className="mt-1 line-clamp-2 text-sm text-zinc-600">{ticket.description}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${statusClasses(ticket.status)}`}>
                            {ticket.status}
                          </span>
                          <PriorityIndicator value={ticket.priority} />
                        </div>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <aside className="space-y-6">
          <section className="rounded-lg border border-zinc-200 bg-white p-5">
            <div className="mb-4 flex items-center gap-2">
              <Plus className="h-5 w-5 text-zinc-600" />
              <h2 className="text-lg font-semibold">Create Ticket</h2>
            </div>
            <TicketForm submitLabel="Create" onSubmit={createTicket} />
          </section>

          <section className="rounded-lg border border-zinc-200 bg-white p-5">
            {!selectedTicket ? (
              <div className="py-10 text-center text-sm text-zinc-500">Select a ticket to view details.</div>
            ) : isEditing ? (
              <>
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-semibold">Edit Ticket</h2>
                </div>
                <TicketForm
                  initialValue={selectedForm}
                  submitLabel="Save"
                  onSubmit={updateTicket}
                  onCancel={() => setIsEditing(false)}
                />
              </>
            ) : (
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-lg font-semibold">{selectedTicket.title}</h2>
                    <p className="mt-1 text-xs text-zinc-500">Updated {new Date(selectedTicket.updated_at).toLocaleString()}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${statusClasses(selectedTicket.status)}`}>
                    {selectedTicket.status}
                  </span>
                </div>

                <p className="whitespace-pre-wrap text-sm leading-6 text-zinc-700">{selectedTicket.description}</p>

                <div className="flex items-center justify-between rounded-md bg-zinc-50 px-3 py-2">
                  <span className="text-sm font-medium text-zinc-600">Priority</span>
                  <PriorityIndicator value={selectedTicket.priority} />
                </div>

                <div className="flex flex-wrap gap-2">
                  <button className="secondary-button" type="button" onClick={() => setIsEditing(true)}>
                    <Pencil className="h-4 w-4" />
                    Edit
                  </button>
                  <button className="danger-button" type="button" onClick={deleteSelectedTicket}>
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>
                  {selectedTicket.status !== 'Closed' && (
                    <button
                      className="primary-button"
                      type="button"
                      onClick={() => updateTicket({ ...selectedForm, status: 'Closed' })}
                    >
                      <Check className="h-4 w-4" />
                      Close
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>
        </aside>
      </div>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
