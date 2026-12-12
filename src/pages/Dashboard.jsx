import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api/axios";
import TicketCard from "../components/TicketCard";

export default function Dashboard() {
  const [tickets, setTickets] = useState([]);
  const [form, setForm] = useState({ title: "", description: "", priority: "medium" });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadTickets = async () => {
    try {
      const { data } = await api.get("/api/tickets");
      setTickets(data.tickets);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await api.post("/api/tickets", form); // AI categorization happens on the server
      setForm({ title: "", description: "", priority: "medium" });
      await loadTickets();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Raise a new ticket</h2>
        {error && <div className="alert">{error}</div>}
        <form onSubmit={handleSubmit}>
          <label>Title</label>
          <input name="title" value={form.title} onChange={onChange} required />
          <label>Describe your issue</label>
          <textarea name="description" rows={4} value={form.description} onChange={onChange} required />
          <label>Priority</label>
          <select name="priority" value={form.priority} onChange={onChange}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <button className="btn" disabled={submitting}>
            {submitting ? "Submitting (AI is categorizing)..." : "Submit ticket"}
          </button>
        </form>
      </div>

      <h2>My tickets</h2>
      {loading && <p className="muted">Loading...</p>}
      {!loading && tickets.length === 0 && <p className="muted">No tickets yet.</p>}
      {tickets.map((t) => (
        <TicketCard key={t._id} ticket={t}>
          {t.aiReplyApproved && t.finalReply && (
            <div className="reply">
              <strong>Support reply</strong>
              <p>{t.finalReply}</p>
            </div>
          )}
        </TicketCard>
      ))}
    </div>
  );
}
