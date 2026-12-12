import StatusBadge from "./StatusBadge";

export default function TicketCard({ ticket, children }) {
  return (
    <div className="card ticket">
      <div className="ticket-head">
        <h3>{ticket.title}</h3>
        <StatusBadge status={ticket.status} />
      </div>
      <p>{ticket.description}</p>
      <div className="meta">
        <span className="tag">{ticket.category}</span>
        <span className={`tag priority-${ticket.priority}`}>{ticket.priority} priority</span>
        <span className="muted">{new Date(ticket.createdAt).toLocaleString()}</span>
      </div>
      {children}
    </div>
  );
}
