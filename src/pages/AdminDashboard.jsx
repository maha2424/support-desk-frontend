import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api/axios";
import TicketCard from "../components/TicketCard";

const STATUSES = ["open", "in_progress", "resolved", "closed"];

function AdminTicket({ ticket, onChanged, onError }) {
  const [reply, setReply] = useState(ticket.finalReply || ticket.aiSuggestedReply || "");
  const [busy, setBusy] = useState(false);

  const run = async (fn) => {
    setBusy(true);
    try {
      await fn();
      await onChanged();
    } catch (err) {
      onError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const changeStatus = (status) =>
    run(() => api.patch(`/api/tickets/${ticket._id}/status`, { status }));
  const approve = () =>
    run(() => api.patch(`/api/tickets/${ticket._id}/reply`, { finalReply: reply }));
  const remove = () => {
    if (window.confirm("Delete this ticket?")) run(() => api.delete(`/api/tickets/${ticket._id}`));
  };

  return (
    <TicketCard ticket={ticket}>
      <p className="muted">From: {ticket.createdBy?.name} ({ticket.createdBy?.email})</p>

      <div className="row">
        <label>Status</label>
        <select value={ticket.status} disabled={busy} onChange={(e) => changeStatus(e.target.value)}>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s.replace("_", " ")}</option>
          ))}
        </select>
        <button className="btn btn-danger" disabled={busy} onClick={remove}>Delete</button>
      </div>

      <div className="reply">
        <strong>
          {ticket.aiReplyApproved ? "Approved reply" : "AI suggested reply (edit, then approve)"}
        </strong>
        <textarea rows={5} value={reply} onChange={(e) => setReply(e.target.value)} />
        <button className="btn" disabled={busy || !reply.trim()} onClick={approve}>
          {ticket.aiReplyApproved ? "Update reply" : "Approve & send"}
        </button>
      </div>
    </TicketCard>
  );
}

export default function AdminDashboard() {
  const [tickets, setTickets] = useState([]);
  const [filters, setFilters] = useState({ status: "", category: "", priority: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTickets = async () => {
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
      const { data } = await api.get("/api/tickets", { params });
      setTickets(data.tickets);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  const onFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  const counts = STATUSES.map((s) => ({ s, n: tickets.filter((t) => t.status === s).length }));

  return (
    <div className="container">
      <h2>Admin dashboard</h2>
      {error && <div className="alert">{error}</div>}

      <div className="stats">
        {counts.map(({ s, n }) => (
          <div key={s} className="card stat">
            <div className="stat-num">{n}</div>
            <div className="muted">{s.replace("_", " ")}</div>
          </div>
        ))}
      </div>

      <div className="card filters">
        <select name="status" value={filters.status} onChange={onFilter}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
        </select>
        <select name="category" value={filters.category} onChange={onFilter}>
          <option value="">All categories</option>
          {["Billing", "Technical", "Account", "Feature Request", "General", "Uncategorized"].map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select name="priority" value={filters.priority} onChange={onFilter}>
          <option value="">All priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      {loading && <p className="muted">Loading...</p>}
      {!loading && tickets.length === 0 && <p className="muted">No tickets found.</p>}
      {tickets.map((t) => (
        <AdminTicket key={t._id} ticket={t} onChanged={loadTickets} onError={setError} />
      ))}
    </div>
  );
}
